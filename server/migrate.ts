import pg from "pg";
import { readFileSync, existsSync } from "fs";
import path from "path";

const { Pool } = pg;

function parseStatements(sql: string): string[] {
  const statements: string[] = [];
  let currentStatement = "";
  let inComment = false;
  
  const lines = sql.split("\n");
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine.startsWith("--")) {
      continue;
    }
    
    if (trimmedLine.length === 0) {
      continue;
    }
    
    currentStatement += line + "\n";
    
    if (trimmedLine.endsWith(";")) {
      const stmt = currentStatement.trim();
      if (stmt.length > 0 && !stmt.startsWith("--")) {
        statements.push(stmt.replace(/;$/, ""));
      }
      currentStatement = "";
    }
  }
  
  if (currentStatement.trim().length > 0) {
    statements.push(currentStatement.trim().replace(/;$/, ""));
  }
  
  return statements.filter(s => s.length > 0);
}

export async function runMigrations() {
  if (!process.env.DATABASE_URL) {
    console.log("DATABASE_URL not found, skipping migrations");
    return;
  }

  const indexMigrationPath = path.resolve(process.cwd(), "migrations/0001_add_indexes.sql");
  
  if (!existsSync(indexMigrationPath)) {
    console.log("No index migration file found, skipping");
    return;
  }

  console.log("Running database index migrations...");
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    const sql = readFileSync(indexMigrationPath, "utf-8");
    const statements = parseStatements(sql);

    let successCount = 0;
    let skipCount = 0;
    
    for (const statement of statements) {
      try {
        await pool.query(statement);
        successCount++;
      } catch (error: any) {
        if (error.message?.includes("already exists")) {
          skipCount++;
        } else {
          console.error(`Failed to execute statement:`, error.message);
        }
      }
    }
    
    console.log(`Index migrations completed: ${successCount} applied, ${skipCount} already exist`);
    
    // Migrate postNumber for community posts
    await migratePostNumbers(pool);
    
    // Seed default exchange rates if table is empty
    await seedExchangeRates(pool);

    // Rename exchange shop names if outdated
    await migrateExchangeShopNames(pool);

    // Add delivery_k_url column to business_registrations if not exists
    await migrateDeliverykUrlColumn(pool);

    // Migrate vn-restaurant categories and businesses
    await migrateVnRestaurantData(pool);

    // Migrate vn-cafe categories and businesses
    await migrateVnCafeData(pool);

    // Migrate vn-hotel categories and businesses
    await migrateVnHotelData(pool);

    // Upsert Prime 환전소 business registration
    await migratePrimeExchangeBusiness(pool);

    // Migrate vn-* categories (all Vietnamese categories)
    await migrateVnCategories(pool);

    // Migrate all remaining vn-* businesses (bar, club, mart, etc.)
    await migrateVnOtherBusinesses(pool);

    // Full sync: upsert ALL categories and businesses from dev DB snapshot
    await migrateAllCategories(pool);
    await migrateAllBusinesses(pool);

    // Migrate specific transport/sim businesses that require exact short_id assignment
    await migrateTransportAndSimBusinesses(pool);

    // Remove categories that exist in DB but are NOT in dev snapshot (orphaned)
    await cleanupExtraCategories(pool);
    
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

async function migratePostNumbers(pool: pg.Pool) {
  try {
    // Check if there are posts without postNumber
    const result = await pool.query(
      "SELECT COUNT(*) as count FROM community_posts WHERE post_number IS NULL"
    );
    const count = parseInt(result.rows[0]?.count || "0");
    
    if (count > 0) {
      console.log(`Migrating ${count} community posts with postNumber...`);
      
      // Assign sequential postNumber to posts ordered by createdAt
      await pool.query(`
        WITH numbered_posts AS (
          SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
          FROM community_posts
          WHERE post_number IS NULL
        )
        UPDATE community_posts
        SET post_number = (
          SELECT COALESCE(MAX(post_number), 0) FROM community_posts WHERE post_number IS NOT NULL
        ) + numbered_posts.rn
        FROM numbered_posts
        WHERE community_posts.id = numbered_posts.id
      `);
      
      console.log("Community posts postNumber migration completed");
    } else {
      console.log("No community posts need postNumber migration");
    }
  } catch (error: any) {
    console.log("PostNumber migration skipped:", error.message);
  }
}

async function migrateExchangeShopNames(pool: pg.Pool) {
  try {
    // Compute current ICT (UTC+7) timestamp string for last_updated
    const ictNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
    const y = ictNow.getUTCFullYear();
    const mo = ictNow.getUTCMonth() + 1;
    const d = ictNow.getUTCDate();
    const hh = String(ictNow.getUTCHours()).padStart(2, '0');
    const mn = String(ictNow.getUTCMinutes()).padStart(2, '0');
    const ictStr = `${y}.${mo}.${d} ${hh}:${mn}`;

    // Fix Kim Gia: normalize to 'KimGia 환전소(한시장)' from any old variant
    const kimGiaResult = await pool.query(
      "UPDATE exchange_rates SET shop_name = 'KimGia 환전소(한시장)' WHERE id = 'kim-gia' AND shop_name != 'KimGia 환전소(한시장)'"
    );
    if (kimGiaResult.rowCount && kimGiaResult.rowCount > 0) {
      console.log("Updated exchange_rates shop name → KimGia 환전소(한시장)");
    }

    // Fix Prime: normalize to 'Prime 환전소(안트엉)' (with space) from any old variant
    const primeResult = await pool.query(
      "UPDATE exchange_rates SET shop_name = 'Prime 환전소(안트엉)' WHERE id = 'kim-yen' AND shop_name != 'Prime 환전소(안트엉)'"
    );
    if (primeResult.rowCount && primeResult.rowCount > 0) {
      console.log("Updated exchange_rates shop name → Prime 환전소(안트엉)");
    }

    // Fix last_updated: if it's date-only format (YYYY-MM-DD, 10 chars), add ICT time
    const timeFixResult = await pool.query(
      `UPDATE exchange_rates SET last_updated = $1 WHERE last_updated ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'`,
      [ictStr]
    );
    if (timeFixResult.rowCount && timeFixResult.rowCount > 0) {
      console.log(`Fixed last_updated format to include time: ${ictStr}`);
    }

    // Update history table: normalize all legacy Prime names
    await pool.query(
      "UPDATE shop_exchange_rate_history SET shop_name = 'Prime 환전소(안트엉)' WHERE shop_name IN ('Kim Yen 환전소', 'Kim My Kim 환전소', 'Prime환전소(안트엉)')"
    );

    // Update history table: normalize Kim Gia name to 'KimGia 환전소(한시장)'
    await pool.query(
      "UPDATE shop_exchange_rate_history SET shop_name = 'KimGia 환전소(한시장)' WHERE shop_name IN ('Kim Gia 환전소', 'Kim Gia 환전소(한시장)')"
    );

    // Update business_registrations name for Kim Gia exchange listings
    await pool.query(
      "UPDATE business_registrations SET name = 'KimGia 환전소(한시장)' WHERE id IN ('kim-gia-exchange', 'vn-kim-gia-exchange') AND name != 'KimGia 환전소(한시장)'"
    );
  } catch (error: any) {
    console.log("Exchange shop name migration skipped:", error.message);
  }
}

async function migratePrimeExchangeBusiness(pool: pg.Pool) {
  try {
    await pool.query(`
      INSERT INTO business_registrations (
        id, user_id, name, category_id, subcategory_id, description,
        main_image, gallery_images, services, phone, address, map_url,
        latitude, longitude, business_hours, status, is_active,
        is_featured, "order", business_origin, gps_location, is_premium, is_paid,
        view_count, created_at, updated_at
      ) VALUES (
        'vn-prime-exchange',
        'b1eb1ff2-dc8f-44f0-a11f-59dcf54fd0ac',
        'Prime 환전소(안트엉)',
        'exchange',
        NULL,
        '다낭 안트엉 외국인 거리에 위치한 환전소 입니다. 환전, 오토바이렌탈, 비자런 서비스등을 제공합니다. 환전율은 한시장과 거의 동일하거나 약간 좋을때가 있습니다.',
        '/currency-images/prime-exchange.jpg',
        ARRAY[]::text[],
        ARRAY['환전', '오토바이렌탈', '비자런서비스'],
        '0395276967',
        '28 Le Lo, Ngũ Hanh Son, Da Nang',
        'https://maps.app.goo.gl/Bd9HmwFcMbRoovft9',
        16.053247,
        108.24497,
        '{"holiday": "", "weekday": "매일 08:00 ~ 19:00", "weekend": "매일 08:00 ~ 19:00", "breakTime": ""}'::jsonb,
        'approved',
        true,
        false,
        205,
        'vietnamese',
        '16.053248264526324, 108.24497335765989',
        false,
        false,
        0,
        NOW(),
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        main_image = EXCLUDED.main_image,
        services = EXCLUDED.services,
        phone = EXCLUDED.phone,
        address = EXCLUDED.address,
        map_url = EXCLUDED.map_url,
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude,
        business_hours = EXCLUDED.business_hours,
        updated_at = NOW()
    `);
    console.log("Prime 환전소 business upserted successfully");
  } catch (error: any) {
    console.error("Prime exchange migration error:", error.message);
  }
}

async function migrateDeliverykUrlColumn(pool: pg.Pool) {
  try {
    await pool.query(
      "ALTER TABLE business_registrations ADD COLUMN IF NOT EXISTS delivery_k_url text"
    );
    console.log("delivery_k_url column ensured in business_registrations");
  } catch (error: any) {
    console.log("DeliverykUrl column migration skipped:", error.message);
  }
}

async function migrateVnRestaurantData(pool: pg.Pool) {
  try {
    // Step 1: Fix subcategories - delete old ones
    await pool.query(`
      DELETE FROM categories 
      WHERE id IN (
        'vn-restaurant-korean', 
        'vn-restaurant-japanese', 
        'vn-restaurant-chinese', 
        'vn-restaurant-western', 
        'vn-restaurant-buffet'
      )
    `);

    // Rename seafood from 씨푸드 to 해산물
    await pool.query(`
      UPDATE categories SET name = '해산물', sort_order = 1, updated_at = NOW()
      WHERE id = 'vn-restaurant-seafood' AND name != '해산물'
    `);

    // Add new subcategories
    const newSubcats = [
      { id: 'vn-restaurant-banhxeo', name: '반쎄오', sortOrder: 2 },
      { id: 'vn-restaurant-pho', name: '쌀국수/면요리', sortOrder: 3 },
      { id: 'vn-restaurant-traditional', name: '전통 베트남요리', sortOrder: 4 },
      { id: 'vn-restaurant-homestyle', name: '베트남가정식', sortOrder: 5 },
      { id: 'vn-restaurant-banhmi', name: '반미', sortOrder: 6 },
      { id: 'vn-restaurant-bunjja', name: '분짜', sortOrder: 7 },
      { id: 'vn-restaurant-pizza', name: '피자/햄버거', sortOrder: 8 },
      { id: 'vn-restaurant-steak', name: '스테이크', sortOrder: 9 },
      { id: 'vn-restaurant-comtam', name: '껌땀', sortOrder: 10 },
    ];
    for (const sub of newSubcats) {
      await pool.query(
        `INSERT INTO categories (id, name, parent_id, level, sort_order, is_active, business_origin, created_at, updated_at)
         VALUES ($1, $2, 'vn-restaurant', 2, $3, true, 'vietnamese', NOW(), NOW())
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, sort_order = EXCLUDED.sort_order, updated_at = NOW()`,
        [sub.id, sub.name, sub.sortOrder]
      );
    }
    console.log('vn-restaurant subcategories updated');

    // Step 2: Delete old sample businesses with obsolete subcategoryIds
    await pool.query(`
      DELETE FROM business_registrations
      WHERE category_id = 'vn-restaurant'
      AND subcategory_id IN ('korean', 'japanese', 'chinese', 'western', 'buffet')
    `);

    // Step 3: Upsert 27 real businesses
    const businesses = [
      { id: 'a6cdbae5-ab79-4e20-a23d-c86c7064fe03', name: '남단 해산물식당(Hải sản Năm Đảnh)', sub: 'seafood', img: '/restaurant-images/nam-dan-seafood.jpg', desc: '로컬사람들만 아는 가성비 해산물 식당, 한글메뉴판 없으니 주의', addr: '139/59/38 Trần Quang Khải, Phường, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/gB79BLd264JMteYy6', gps: '16.10251796775687, 108.25337177301634', lat: 16.102518, lng: 108.25337, hours: '매일 AM 10:00~PM 9:00' },
      { id: 'efb37255-52bf-4769-942d-0affa4dc6060', name: '냐 벱 쓰어(Nhà Bếp Xưa)', sub: 'traditional', img: '/restaurant-images/nha-bep-xua.jpg', desc: '여러 베트남 음식을 합리적인 가격에 먹을수 있음. 쌀국수, 미꽝, 반쎄오, 볶음밥등이 인기', addr: '64B Hà Bổng, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/xShqk4neKnGSWu2v5', gps: '16.06629510994063, 108.2443377527781', lat: 16.066296, lng: 108.24434, hours: '매일 AM 10:00~PM 9:30' },
      { id: '49f3a614-7fbe-4539-b04f-144a29bbfd06', name: '냐벱 한시장점(Nhà hàng NHÀ BẾP)', sub: 'traditional', img: '/restaurant-images/nyabep-chojang.jpg', desc: '한시장 바로인근 한국인 입맛에 최적화된 베트남음식 식당', addr: '7 Hoàng Diệu, Hải Châu 1, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/6MZgHG5VsFzCCxhg7', gps: '16.06617, 108.22358', lat: 16.06617, lng: 108.22358, hours: '매일 AM 9:00~PM 10:00' },
      { id: '509d8f88-7692-420f-ac20-207612fded09', name: '마담란 (Madame Lan)', sub: 'homestyle', img: '/restaurant-images/madame-lan.jpg', desc: '한국인 관광객에게 유명한 베트남 가정식 레스토랑. 다양한 베트남 요리를 합리적인 가격에 즐길 수 있음', addr: '4 Bạch Đằng, Hải Châu 1, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/g1PwwgKuVc5kK8h58', gps: '16.06882, 108.22516', lat: 16.06882, lng: 108.22516, hours: '매일 AM 9:00~PM 10:00' },
      { id: '60e93b9e-938e-4852-871a-5a1e24110462', name: '목 식당 (Moc Seafood)', sub: 'seafood', img: '/restaurant-images/moc-seafood.jpg', desc: '저녁에 운영하는 야외 해산물 식당. 홍등이 가득한 분위기 좋은 곳. 한글메뉴 있음', addr: '26 Hiền Thành, Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/2rMUPepMjMxSgDYU6', gps: '16.03604, 108.24903', lat: 16.03604, lng: 108.24903, hours: '매일 PM 4:00~PM 11:00' },
      { id: '5f4e71b0-3871-4470-a541-f99c8b014b0d', name: '미꽝 1A (Mi Quang 1A)', sub: 'pho', img: '/restaurant-images/mi-quang-1a.jpg', desc: '다낭에서 가장 유명한 미꽝 맛집. 현지인들도 즐겨찾는 로컬 맛집', addr: '1 Hải Phòng, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/mWQqE1t7XqJiWFGR8', gps: '16.07236, 108.22312', lat: 16.07236, lng: 108.22312, hours: '매일 AM 7:00~PM 5:00' },
      { id: '2bb25e2d-68bd-4dde-8ea2-ac5f76882e8c', name: '미한 씨푸드 (My Hanh Seafood)', sub: 'seafood', img: '/restaurant-images/my-hanh-seafood.jpg', desc: '한국인에게 유명한 씨푸드 식당. 신선한 해산물을 저렴하게 즐길 수 있음. 한글메뉴 있음', addr: '99 Ngô Thì Nhậm, Hòa Thuận Đông, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/Cs4kBJq4MBfK2P7y7', gps: '16.05173, 108.21694', lat: 16.05173, lng: 108.21694, hours: '매일 PM 11:00~PM 11:00' },
      { id: '4f6e1d3a-0299-440f-91d7-2f6f2ac707e5', name: '바빌론 스테이크(Babylon Steak)', sub: 'steak', img: '/restaurant-images/babylon-steak.jpg', desc: '한국인 여행자들에게 인기 있는 현지 스테이크 레스토랑. 합리적인 가격에 스테이크를 즐길 수 있음', addr: '25 Hồ Nghinh, Phước Mỹ, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/Gn5WqAWYqp4v8YXNA', gps: '16.06449, 108.24601', lat: 16.06449, lng: 108.24601, hours: '매일 PM 10:00~PM 10:00' },
      { id: '20ec3968-d1aa-434c-a878-6f90c554b564', name: '반미 꼬 띠엔(Bánh mì Cô Tiên)', sub: 'banhmi', img: '/restaurant-images/banhmi-co-tien.jpg', desc: '한국인에게 입소문난 반미 맛집. 저렴하고 맛있는 반미를 즐길 수 있음', addr: 'K280/37 Xuân Diệu, Thọ Quang, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/fJFRtb5djrSfRKYf8', gps: '16.10033, 108.23919', lat: 16.10033, lng: 108.23919, hours: '매일 AM 6:30~PM 12:00' },
      { id: '2ea3ea1f-2554-42c0-b374-2c4594a24443', name: '반미 해피브레드(Bánh mì Happy Bread)', sub: 'banhmi', img: '/restaurant-images/happy-bread.jpg', desc: '한시장 인근의 반미 가게. 다양한 종류의 반미를 판매함', addr: '93 Hùng Vương, Hải Châu 1, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/9mmhGHXx2Ai7nBJA7', gps: '16.06783, 108.22238', lat: 16.06783, lng: 108.22238, hours: '매일 AM 6:00~PM 9:00' },
      { id: 'b13232f6-ec6e-4961-9ed1-a53c7bccade7', name: '반쎄오 바 즈엉 (Banh Xeo Ba Duong)', sub: 'banhxeo', img: '/restaurant-images/banhxeo-ba-duong.jpg', desc: '다낭 최고의 반쎄오 맛집으로 알려진 곳. 현지인과 관광객 모두에게 인기', addr: 'K280/23 Hoàng Diệu, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/vBtSvCfaUPDRjbxF6', gps: '16.06602, 108.21774', lat: 16.06602, lng: 108.21774, hours: '매일 AM 9:00~PM 9:00' },
      { id: 'f504bf6b-f6ed-4aaa-8f04-a2e877f445bf', name: '버거브로스(Burger Bros)', sub: 'pizza', img: '/restaurant-images/burger-bros.jpg', desc: '다낭에서 인기 있는 수제버거 레스토랑. 두꺼운 패티와 신선한 재료로 만든 수제버거', addr: '24 Hồ Nghinh, Phước Mỹ, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/5oqzEpNPKW2Tm5bN7', gps: '16.06457, 108.24600', lat: 16.06457, lng: 108.24600, hours: '매일 PM 10:00~PM 10:00' },
      { id: 'aabb464e-b0a0-4dc7-85c4-f3bf1d748c60', name: '벱꾸온 (Bếp Cuốn)', sub: 'traditional', img: '/restaurant-images/bep-cuon.jpg', desc: '베트남 전통 쌈 요리 전문점. 신선한 채소와 함께 다양한 재료를 직접 싸먹는 체험형 식당', addr: '122 Trần Phú, Hải Châu 2, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/gfqN3JsAuBvQ5xMp8', gps: '16.06494, 108.22396', lat: 16.06494, lng: 108.22396, hours: '매일 AM 10:00~PM 10:00' },
      { id: '50b0c571-1038-403f-a146-589b68bed7bd', name: '벱헨 (Bep Hen)', sub: 'homestyle', img: '/restaurant-images/bep-hen.jpg', desc: '다낭 로컬 가정식 맛집. 현지인들이 즐겨찾는 정갈한 베트남 가정식을 맛볼 수 있음', addr: '19 Lê Hồng Phong, Phước Ninh, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/3b2d9Xe7fYHr7E2e8', gps: '16.07084, 108.22031', lat: 16.07084, lng: 108.22031, hours: '매일 AM 7:00~PM 9:00' },
      { id: '20c1f59d-ba2e-419a-800d-09438096e21c', name: '분짜까 109 (Bun Cha Ca 109)', sub: 'pho', img: '/restaurant-images/bun-cha-ca-109.jpg', desc: '다낭 로컬 생선 어묵 쌀국수 맛집. 현지인들이 즐겨찾는 아침식사 맛집', addr: '109 Nguyễn Chí Thanh, Hải Châu 2, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/UrQHCQGJ9Xhq8cHr7', gps: '16.06494, 108.22396', lat: 16.06494, lng: 108.22396, hours: '매일 AM 6:00~PM 2:00' },
      { id: 'bd9fe9b1-6bc8-4279-9cdb-2683b503f14f', name: '브릴리언트 씨푸드(Brilliant Seafood)', sub: 'seafood', img: '/restaurant-images/brilliant-seafood.jpg', desc: '한국인 관광객들 사이에서 유명한 해산물 레스토랑. 다양한 해산물을 즐길 수 있음. 한글메뉴 있음', addr: '65 Hồ Nghinh, Phước Mỹ, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/Rh9SaYP6a4KLjqtQ7', gps: '16.06413, 108.24564', lat: 16.06413, lng: 108.24564, hours: '매일 AM 10:00~PM 10:00' },
      { id: 'dbed08b0-85e5-46ed-a18c-a3289ef383df', name: '씀모이가든(XÓM MỚI Garden)', sub: 'traditional', img: '/restaurant-images/xom-moi-garden.jpg', desc: '야외 정원에서 베트남 전통 요리를 즐길 수 있는 레스토랑. 분위기 좋은 데이트 코스로도 추천', addr: '36 Hồ Xuân Hương, Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/M1kDyXs8cZ3QcvJF7', gps: '16.03960, 108.24596', lat: 16.03960, lng: 108.24596, hours: '매일 PM 4:00~PM 11:00' },
      { id: '1398e53c-bfae-4feb-81e0-9e5524c1489e', name: '안 토이 (An Thoi)', sub: 'traditional', img: '/restaurant-images/an-thoi.jpg', desc: '다낭 현지 베트남 전통 요리 레스토랑. 신선한 재료로 만든 정통 베트남 요리를 즐길 수 있음', addr: '78 Trần Phú, Hải Châu 2, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/Z5Nxrs2y7cXEbkYQ7', gps: '16.06550, 108.22350', lat: 16.06550, lng: 108.22350, hours: '매일 AM 10:00~PM 10:00' },
      { id: '62fe2831-9dc7-452a-9439-9f8c318d2e56', name: '외할머니 주방(Bếp Của Ngoại)', sub: 'homestyle', img: '/restaurant-images/bep-cua-ngoai.jpg', desc: '외할머니의 손맛을 느낄 수 있는 베트남 가정식 레스토랑. 소박하고 정갈한 베트남 가정식', addr: '281 Hà Huy Tập, Thanh Khê Đông, Thanh Khê, Đà Nẵng', map: 'https://maps.app.goo.gl/dKQmYmjZ7kLEGfW76', gps: '16.06988, 108.20993', lat: 16.06988, lng: 108.20993, hours: '매일 AM 10:00~PM 9:00' },
      { id: 'b38876b4-9c11-40ae-8875-170b46d47e4c', name: '음반미 (Ùmm Banh Mi & Café)', sub: 'banhmi', img: '/restaurant-images/umm-banhmi.jpg', desc: '현대적인 감각의 반미 카페. 다양한 반미 메뉴와 커피를 즐길 수 있는 힙한 공간', addr: '145 Đỗ Thúc Tịnh, Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/9N5PFvSJaRuF3Krs5', gps: '16.04285, 108.24289', lat: 16.04285, lng: 108.24289, hours: '매일 AM 7:00~PM 9:00' },
      { id: 'e0c7172d-43dc-414f-9335-9c12cdf98502', name: '톤낀분짜(Tonkin Bún Chả)', sub: 'bunjja', img: '/restaurant-images/tonkin-buncha.jpg', desc: '분짜 전문 레스토랑. 숯불에 구운 돼지고기와 함께 먹는 하노이식 분짜가 인기메뉴', addr: '180 Trần Phú, Hải Châu 2, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/8kLWzXFy6f5GsLkK6', gps: '16.06369, 108.22289', lat: 16.06369, lng: 108.22289, hours: '매일 AM 9:00~PM 9:00' },
      { id: '5e7c40f0-01fb-4707-a8a4-7aa0142f1bec', name: '투 레이디스 키친(2 Ladies Kitchen)', sub: 'banhmi', img: '/restaurant-images/2ladies-kitchen.jpg', desc: '한국인 여행자들에게 인기 있는 베트남 길거리 음식 전문점. 반미와 스프링롤이 인기', addr: '30 Nguyễn Thị Minh Khai, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/oQoFiJzFb8TeFcKT8', gps: '16.07186, 108.22354', lat: 16.07186, lng: 108.22354, hours: '매일 AM 9:00~PM 9:00' },
      { id: 'f8e6eb11-f101-4d13-b720-b6b57908113b', name: '티아고 (Thia Go)', sub: 'traditional', img: '/restaurant-images/thia-go.jpg', desc: '다낭 현지 맛집으로 유명한 베트남 전통 요리 레스토랑', addr: '130 Nguyễn Chí Thanh, Hải Châu 2, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/hHk8BpJg2UF9N8QQ8', gps: '16.06506, 108.22381', lat: 16.06506, lng: 108.22381, hours: '매일 AM 10:00~PM 10:00' },
      { id: '98e9e69c-5b68-4679-b8e2-6c7b0ff32de5', name: '퍼홍 쌀국수(Quán Phở Hồng)', sub: 'pho', img: '/restaurant-images/pho-hong.jpg', desc: '다낭에서 유명한 쌀국수 맛집. 진한 육수와 부드러운 고기가 일품', addr: '31 Lý Tự Trọng, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/PqZE2x8xePSfqkrP9', gps: '16.07319, 108.22173', lat: 16.07319, lng: 108.22173, hours: '매일 AM 6:00~PM 11:00' },
      { id: '3b867ca8-f481-4737-b1f1-87e9b931b9e9', name: '포 박 하이 (Pho Bac Hai)', sub: 'pho', img: '/restaurant-images/pho-bac-hai.jpg', desc: '북부 스타일의 쌀국수를 맛볼 수 있는 레스토랑. 진한 소고기 육수가 특징', addr: '62 Lý Thường Kiệt, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/TKvgYKH5Gha2mgim6', gps: '16.07386, 108.22197', lat: 16.07386, lng: 108.22197, hours: '매일 AM 6:00~PM 9:00' },
      { id: '748fe2ec-015d-4650-ad24-f66265b95140', name: '피자 4P\'s(Pizza 4P\'s)', sub: 'pizza', img: '/restaurant-images/pizza-4ps.jpg', desc: '베트남에서 가장 유명한 피자 레스토랑 체인. 화덕피자와 수제치즈가 인기. 예약 필수', addr: '6 Lê Duẩn, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/NkFnjxTHCFKSFBHS8', gps: '16.07488, 108.22420', lat: 16.07488, lng: 108.22420, hours: '매일 PM 11:00~PM 10:30' },
      { id: 'b224b339-df62-4600-bc57-2fb451b8d580', name: '하이산 24h (Hai San 24h)', sub: 'seafood', img: '/restaurant-images/hai-san-24h.jpg', desc: '탁 트인 해변 전망을 감상하며 신선한 해산물을 즐길 수 있고, 최대 1,000명 수용 가능한 대형 레스토랑', addr: '260 Võ Nguyên Giáp, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/Y2Ra65fk8Jc2HbDc9', gps: '16.057447769192457, 108.24681605277794', lat: 16.057447, lng: 108.24682, hours: '매일 AM 10:00~AM 3:00' },
      // --- 신규 24개 업소 ---
      // 쌀국수/면요리
      { id: '953971fc-727e-479f-83d6-9bea2e5c999b', name: '포박63 (Phở Bắc 63)', sub: 'pho', img: '/restaurant-images/pho-bac-63.jpg', desc: '아는 사람들만 아는 로컬 쌀국수 맛집, 일반적인 관광식당 쌀국수 맛이 아닌 로컬 쌀국수맛 체험가능', addr: '203 Đống Đa, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/7BUq9fTdX5MTizJx5', gps: '16.07640513495989, 108.21572649955115', lat: 16.076405, lng: 108.215726, hours: '매일 AM 5:30~PM 10:30' },
      { id: '82cd8da3-419a-41f1-97d4-9b73c066482f', name: '후띠유믁 오징어 쌀국수(Hủ tiếu mực Thuận Thành)', sub: 'pho', img: '/restaurant-images/hu-tieu-muc.jpg', desc: '한국사람이면 호불호 없이 좋아할 만한 오징어 쌀국수식당', addr: '226-228 Hồ Nghinh, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/GnB4zhpWFtyWVaZ67', gps: '16.067237722328965, 108.24296746928466', lat: 16.067238, lng: 108.242967, hours: '매일 AM 6:30~PM 9:30' },
      { id: 'e7ffa6a5-a2fb-4b63-96c6-9f624fa307e0', name: '퍼짱(Phở Trang)', sub: 'pho', img: '/restaurant-images/pho-trang.jpg', desc: '맛, 가격, 위생까지 겸비한 조용한 주택가에 위치한 숨겨진 쌀국수 맛집', addr: '32 Thủ Khoa Huân, An Hải Đông, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/SGvxeYZDDEBcr1VU6', gps: '16.058535618147804, 108.24090752885968', lat: 16.058536, lng: 108.240908, hours: '매일 AM 5:30~PM 7:30' },
      // 전통 베트남요리
      { id: '995eafff-136a-4d41-840f-7a605b51e8d5', name: '란조(Lan Gio)', sub: 'traditional', img: '/restaurant-images/lan-gio.jpg', desc: '핑크성당 바로앞에 위치한 깔끔하고 위생적인 식당, 인테리어가 예쁘고 친절한 베트남 전통요리 식당', addr: '169 Trần Phú, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/2Dc8UwoqxBpHxma36', gps: '16.066687815097044, 108.22381978354157', lat: 16.066688, lng: 108.223820, hours: '매일 AM 10:30~PM 10:30' },
      { id: 'ac5cf5c0-bb2a-4a6d-b5f5-e6d6ccf66aab', name: '파 라운지(FA Loung)', sub: 'traditional', img: '/restaurant-images/fa-lounge.jpg', desc: '한국사장님이 운영하는 베트남 식당, 반허이, 파기름 굴구이, 총알오징어볶음 추천', addr: '17 Đỗ Bá, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/AptnUJQDD5WYqMaS7', gps: '16.05185199551052, 108.24620476626971', lat: 16.051852, lng: 108.246205, hours: '매일 AM 11:00~PM 10:00' },
      { id: '1f3a8584-1c1d-46f8-8401-20f26b45146e', name: '응온티 화(Ngon Thi Hoa)', sub: 'traditional', img: '/restaurant-images/ngon-thi-hoa.jpg', desc: '베트남 전통 인테리어가 특징인 베트남음식 식당', addr: '100 Lê Quang Đạo, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/rPEK3EsTziFCJ4tq6', gps: '16.049120909030542, 108.24587332441934', lat: 16.049121, lng: 108.245873, hours: '매일 AM 6:00~PM 10:00' },
      // 해산물
      { id: 'cb8bd802-8367-4710-ad7e-da91a00d14cc', name: '해산물 바 로 (Hải sản Bà Rô)', sub: 'seafood', img: '/restaurant-images/hai-san-ba-ro.jpg', desc: '로컬들이 바글바글한 가성비 끝판왕 해산물 맛집, 한글 메뉴판이 없어서 주문이 어려울 수 있음', addr: '115 Lý Tử Tấn, Thọ Quang, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/DQpJ7Gm3J91FEYjr8', gps: '16.0930, 108.2541', lat: 16.093000, lng: 108.254100, hours: '매일 AM 10:00~PM 10:00' },
      // 반미
      { id: 'd5b8d3b0-9dfb-4fd5-adf5-2c5acac468a1', name: '항아리 돼지고기 반미(Ông Phú Đạt)', sub: 'banhmi', img: '/restaurant-images/ong-phu-dat.jpg', desc: '항아리 삼겹살이 들어간 독특한 로컬 반미, 로컬반미는 기본으로 고수가 들어가니 빼달라고 요청', addr: '128 Nguyễn Duy Hiệu, An Hải Đông, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/NYRuMup5PUKfNuoZA', gps: '16.05644584020864, 108.2404362576722', lat: 16.056446, lng: 108.240436, hours: '매일 AM 5:30~PM 6:30' },
      { id: 'ed4f6069-a11e-4161-b41d-0d1346407c40', name: '반미카페(TIỆM BÁNH MÌ CÀ PHÊ)', sub: 'banhmi', img: '/restaurant-images/banhmi-cafe.jpg', desc: '관광지 반미의 절반도 안되는 착한가격, 맛도 좋음', addr: '68 Hoàng Kế Viêm, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/FFcR5Tym5ZG19gQX7', gps: '16.048748771719946, 108.24352201964466', lat: 16.048749, lng: 108.243522, hours: '매일 AM 7:30~PM 7:30' },
      // 분짜
      { id: 'f5a39c3d-4d6e-451a-a1d8-ffb553346552', name: '분짜하노이 쓰어(Bún Chả Hà Nội Xưa)', sub: 'bunjja', img: '/restaurant-images/bun-cha-ha-noi-xua.jpg', desc: '안트엉에 위치한 분짜식당, 분짜이외에 쌀국수도 추천', addr: '21 Ngô Thì Sĩ, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/CCv14W1P2quo8nGJA', gps: '16.04778574004112, 108.24251521531713', lat: 16.047786, lng: 108.242515, hours: '매일 AM 6:00~PM 9:00' },
      { id: '6dc6890d-c4be-40bb-846f-9b926dea83f3', name: '또 꽌(TÔ QUÁN)', sub: 'bunjja', img: '/restaurant-images/to-quan.jpg', desc: '깔끔하고 위생적인 분짜식당', addr: '80 Quang Trung, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/QWhEhmFaPEr22cpu7', gps: '16.07469537929147, 108.21880899570087', lat: 16.074695, lng: 108.218809, hours: '매일 AM 6:00~PM 9:00' },
      { id: '3b519664-af94-42c8-9e42-b252e3326271', name: '떠이호 꽌(TÂY HỒ QUÁN)', sub: 'bunjja', img: '/restaurant-images/tay-ho-quan.jpg', desc: '갖구운 돼지고기의 분짜, 분리에우도 맛있음', addr: '86 Quang Trung, Thạch Thang, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/J21VCmFq3UEzpvkZ9', gps: '16.074916890297995, 108.21862636664545', lat: 16.074917, lng: 108.218626, hours: '매일 AM 6:00~PM 8:30' },
      // 껌땀
      { id: '67d37b6d-f85f-4fbf-ad11-52c5d3f111ef', name: '껌땀 사이공(Cơm tấm Sài Gòn)', sub: 'comtam', img: '/restaurant-images/comtam-saigon.jpg', desc: '안트엉 외국인 거리에 위치한 깔끔한 껌땀식당, 껌땀은 쌀알이 부서진 밥으로 만든 베트남 대표음식', addr: '100 Mai Thúc Lân, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/jFp4FpcfFE8FsPa87', gps: '16.05249546321409, 108.24237791531718', lat: 16.052495, lng: 108.242378, hours: '매일 AM 10:00~PM 2:30, PM 5:00~8:00' },
      { id: '3056c307-5f1f-4edb-8531-09fe63cdd8f8', name: '껌땀 쓰언 꺼이(Cơm Tấm Sườn Cây Trinh)', sub: 'comtam', img: '/restaurant-images/comtam-suon-cay.jpg', desc: '현지인도 많이 찾는 껌땀맛집, 화로에서 바로구워주는 불향 가득한 갈비구이가 진미', addr: '179/1 Nguyễn Văn Thoại, An Hải Đông, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/nzeaYmvD9E1osHbv8', gps: '16.055755822405303, 108.24214854117028', lat: 16.055756, lng: 108.242149, hours: '매일 AM 7:30~PM 10:00' },
      { id: '91e32f88-08e4-48bc-b10a-9aec632b742c', name: '껌땀 옵렛 1940(Cơm Tấm Ốp Lết 1940)', sub: 'comtam', img: '/restaurant-images/comtam-op-let-1940.jpg', desc: '깔끔하고 위생적인 분위기의 껌땀식당, 가격은 좀 비쌈', addr: '89 Yên Bái, Phước Ninh, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/TRuBSzicMK9KVqzd7', gps: '16.065175688509925, 108.22246023066133', lat: 16.065176, lng: 108.222460, hours: '매일 AM 10:00~PM 2:00, PM 4:30~10:00' },
      { id: 'b47e395e-0aa4-4c77-9ac1-72ec88d7148a', name: '껌땀 바랑(Cơm tấm Bà Lang)', sub: 'comtam', img: '/restaurant-images/comtam-ba-lang.jpg', desc: '전통을 자랑하는 한시장 근처의 껌땀식당', addr: '120 Yên Bái, Phước Ninh, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/Bk1zTtsRvrPBjYg29', gps: '16.065999727076466, 108.22232953066134', lat: 16.066000, lng: 108.222330, hours: '매일 AM 9:00~PM 9:00' },
      { id: '21ee5515-83a3-4546-9fb8-b39882670f1b', name: '껌땀 더이(Cơm Tấm Đây)', sub: 'comtam', img: '/restaurant-images/comtam-day.jpg', desc: '매운곱창쌀국수와 불향 가득한 껌땀 추천', addr: '5 Phạm Phú Thứ, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/hJvGLcB9a1xAUD7h9', gps: '16.06818539385497, 108.22447529787004', lat: 16.068185, lng: 108.224475, hours: '매일 AM 9:00~PM 12:00' },
      // 피자/햄버거
      { id: '199b899c-15c0-4d14-9f4f-0c435e9611d2', name: '비키니바텀 익스프레스(Bikini Bottom Express)', sub: 'pizza', img: '/restaurant-images/bikini-bottom.jpg', desc: '육즙 가득한 패티와 친절한 직원들의 서양인들이 좋아하는 햄버거 식당', addr: '45-47 An Thượng 2, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/9rikV9MJVFm44x4T6', gps: '16.048948777120568, 108.24754349548095', lat: 16.048949, lng: 108.247543, hours: '매일 AM 8:00~PM 10:45' },
      { id: 'ba8255a8-d5c7-41c7-b791-c9b64fa84b74', name: '피자헛(Pizza Hut)', sub: 'pizza', img: '/restaurant-images/pizza-hut.jpg', desc: '배달과 포장이 가능한 인기 체인점으로 피자, 닭 날개 요리, 파스타, 사이드, 디저트로 유명', addr: '62 Nguyễn Văn Thoại, Mỹ An, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/', gps: '16.056191348415958, 108.23972846925763', lat: 16.056191, lng: 108.239728, hours: '매일 AM 10:00~PM 9:30' },
      { id: '4f5eb2fd-84bf-45f6-a91e-1ec5fd95d1bc', name: '맥도널드(McDonald\'s)', sub: 'pizza', img: '/restaurant-images/mcdonalds.jpg', desc: '버거와 치킨, 감자튀김이 있는 패스트푸드 체인점', addr: '229 Nguyễn Văn Thoại, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/', gps: '16.056729883313746, 108.24522846350035', lat: 16.056730, lng: 108.245228, hours: '매일 AM 7:00~AM 12:00' },
      { id: 'ddff84d5-81c8-4a3c-98b5-462f24609a47', name: '졸리비(Jollibee)', sub: 'pizza', img: '/restaurant-images/jollibee.jpg', desc: '베트남 음식이 질릴때 한번쯤 방문하면 좋은 필리핀 체인 패스트푸드', addr: '32 Tiểu La, Hoà Cường Bắc, Hải Châu, Đà Nẵng', map: 'https://maps.app.goo.gl/', gps: '16.048452723742322, 108.22123719994597', lat: 16.048453, lng: 108.221237, hours: '매일 AM 9:00~PM 9:30' },
      { id: '2eb18e4e-3082-47b2-9b67-f721472db87c', name: 'KFC', sub: 'pizza', img: '/restaurant-images/kfc.jpg', desc: '통에 든 프라이드치킨으로 유명한 레스토랑 체인점', addr: '125 Nguyễn Văn Thoại, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/', gps: '16.056433347345184, 108.24013710016587', lat: 16.056433, lng: 108.240137, hours: '매일 AM 9:00~PM 9:30' },
      // 스테이크
      { id: '43db9bf9-a94a-47ea-bb17-9ba43d7f5555', name: '보 스테이크(Bo steak)', sub: 'steak', img: '/restaurant-images/bo-steak.jpg', desc: '가성비 스테이크 맛집, 맛에 놀라고 가격에 놀람', addr: '17 Nguyễn Thiếp, An Hải Tây, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/qsWLwokuXAuurCqK6', gps: '16.05424363473614, 108.23437025140282', lat: 16.054244, lng: 108.234370, hours: '매일 AM 10:00~PM 10:00' },
      { id: 'fc47efd4-4f59-4677-8860-8b9584d06b1d', name: '파파 스테이크(PapaSteak Võ Văn Kiệt)', sub: 'steak', img: '/restaurant-images/papa-steak.jpg', desc: '미케비치에서 가까운 가성비 스테이크 맛집', addr: '37 Võ Văn Kiệt, An Hải, Sơn Trà, Đà Nẵng', map: 'https://maps.app.goo.gl/cogMQcNz8wbCGTgW6', gps: '16.063547205716546, 108.24414614222711', lat: 16.063547, lng: 108.244146, hours: '매일 AM 7:00~PM 10:00' },
    ];

    for (const b of businesses) {
      const hours = JSON.stringify({ holiday: '', weekday: b.hours, weekend: '', breakTime: '', emergencyClosure: '' });
      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description, business_origin,
          main_image, gallery_images, services, menu_title, menu_items,
          phone, address, map_url, gps_location, latitude, longitude,
          business_hours, alerts, status, is_active, is_featured, is_premium, is_paid,
          "order", view_count, created_at, updated_at
        ) VALUES (
          $1, '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3', $2, 'vn-restaurant', $3, $4, 'vietnamese',
          $5, ARRAY[]::text[], ARRAY[]::text[], '메뉴', '[]'::jsonb,
          '', $6, $7, $8, $9, $10,
          $11::jsonb, '[]'::jsonb, 'approved', true, false, false, false,
          200, 0, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          subcategory_id = EXCLUDED.subcategory_id,
          main_image = EXCLUDED.main_image,
          address = EXCLUDED.address,
          map_url = EXCLUDED.map_url,
          gps_location = EXCLUDED.gps_location,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          business_hours = EXCLUDED.business_hours,
          updated_at = NOW()`,
        [b.id, b.name, b.sub, b.desc, b.img, b.addr, b.map, b.gps, b.lat, b.lng, hours]
      );
    }
    console.log('vn-restaurant migration completed: subcategories and 51 businesses upserted');
  } catch (error: any) {
    console.error('vn-restaurant data migration error:', error.message);
  }
}

async function migrateVnCafeData(pool: pg.Pool) {
  const DEF = '/category-images/cafe.jpeg';
  try {
    // Subcategories
    const subcategories = [
      { id: 'vn-cafe-franchise', name: '프랜차이즈', sortOrder: 8 },
      { id: 'vn-cafe-garden',    name: '정원카페',   sortOrder: 9 },
      { id: 'vn-cafe-specialty', name: '스페셜티',   sortOrder: 10 },
      { id: 'vn-cafe-coworking', name: '코워킹스페이스', sortOrder: 11 },
      { id: 'vn-cafe-juice',     name: '쥬스샵',    sortOrder: 12 },
    ];
    for (const s of subcategories) {
      await pool.query(`
        INSERT INTO categories (id, name, parent_id, level, sort_order, is_active, business_origin, created_at, updated_at)
        VALUES ($1, $2, 'vn-cafe', 2, $3, true, 'vietnamese', NOW(), NOW())
        ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, sort_order=EXCLUDED.sort_order, updated_at=NOW()
      `, [s.id, s.name, s.sortOrder]);
    }
    console.log('vn-cafe subcategories updated');

    const businesses: { id: string; name: string; sub: string; img: string; desc: string; addr: string; map: string; gps: string; lat: number; lng: number; hours: string }[] = [
      // 프랜차이즈
      { id: 'b1a2c3d4-0001-4000-a001-000000000001', name: '하이랜드커피 (Highlands Coffee)', sub: 'franchise', img: DEF,                                   desc: '베트남 최대 프랜차이즈 카페 체인, 분위기 깔끔하고 시내에 여러군데 있으니 잠깐 휴식을 취하기 좋은 카페', addr: '233 Nguyễn Văn Thoại, An Hải, Sơn Trà, Đà Nẵng',           map: 'https://maps.app.goo.gl/', gps: '16.056494, 108.245820', lat: 16.056494, lng: 108.245820, hours: '매일 AM 6:00~PM 11:00' },
      { id: 'b1a2c3d4-0002-4000-a001-000000000002', name: '콩카페 (Cong Ca Phe)',           sub: 'franchise', img: DEF,                                   desc: '베트콩 복장의 직원들과 1970년대 베트남 분위기를 재현한 카페, 한시장쪽에 2곳·안트엉에 1곳',              addr: '98-96 Bạch Đằng, Hải Châu, Đà Nẵng',                      map: 'https://maps.app.goo.gl/ZtYePj6eiodDtLYP8', gps: '16.069830, 108.224874', lat: 16.069830, lng: 108.224874, hours: '매일 AM 7:00~PM 11:30' },
      { id: 'b1a2c3d4-0003-4000-a001-000000000003', name: '스타벅스 (Starbucks Coffee)',    sub: 'franchise', img: DEF,                                   desc: '다낭 시내 4곳, 바나힐 1곳 등 여러 지점이 있는 글로벌 커피 체인',                                    addr: '268 Võ Nguyên Giáp, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',  map: 'https://maps.app.goo.gl/', gps: '16.056299, 108.246902', lat: 16.056299, lng: 108.246902, hours: '매일 AM 7:00~PM 10:00' },
      { id: 'b1a2c3d4-0004-4000-a001-000000000004', name: '카티낫 (KATINAT Caphe)',         sub: 'franchise', img: DEF,                                   desc: '최근 베트남 MZ세대들에게 인기있는 감성 카페 체인',                                                    addr: '9 Nguyễn Văn Linh, Bình Hiên, Hải Châu, Đà Nẵng',          map: 'https://maps.app.goo.gl/', gps: '16.062537, 108.221791', lat: 16.062537, lng: 108.221791, hours: '매일 AM 7:00~PM 10:00' },
      // 정원카페
      { id: 'b1a2c3d4-0005-4000-a001-000000000005', name: '카페프엉(Caphe Phuong)',         sub: 'garden',    img: DEF,                                   desc: '안트엉 시내 한가운데 위치한 조용한 정원 카페',                                                        addr: 'Lô 1-2 An Thượng 29, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/WHYMuAFDzC5qGuRz6', gps: '16.052625, 108.245369', lat: 16.052625, lng: 108.245369, hours: '매일 AM 7:00~PM 10:00' },
      { id: 'b1a2c3d4-0006-4000-a001-000000000006', name: '윈드가든(Wind Garden)',          sub: 'garden',    img: DEF,                                   desc: '주택단지 골목 안쪽에 위치한 연못과 정원이 있는 조용한 카페',                                          addr: '72 Lê Mạnh Trinh, An Hải, Sơn Trà, Đà Nẵng',              map: 'https://maps.app.goo.gl/ogn7bXg37MUgPaJS9', gps: '16.075357, 108.243418', lat: 16.075357, lng: 108.243418, hours: '매일 AM 7:00~PM 10:00' },
      // 스페셜티
      { id: 'b1a2c3d4-0007-4000-a001-000000000007', name: '루 커피(Lu Coffee)',             sub: 'specialty', img: '/cafe-images/lu-coffee.jpg',           desc: '시원한 에어컨과 모던한 분위기 속에서 고품질 아라비카 원두 커피를 즐길 수 있는 카페',                    addr: '62 Lê Quang Đạo, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/yKApZ9ykMgjmXrjEA', gps: '16.051153, 108.245157', lat: 16.051153, lng: 108.245157, hours: '매일 AM 7:00~PM 10:00' },
      { id: 'b1a2c3d4-0008-4000-a001-000000000008', name: 'Z! 카페(Z! Ca Phe)',            sub: 'specialty', img: '/cafe-images/z-coffee.jpg',            desc: '안트엉에 위치한 아담한 로스터리 카페, 직접 로스팅한 원두로 만드는 스페셜티 커피 전문점',                addr: '109 Hoàng Kế Viêm, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',   map: 'https://maps.app.goo.gl/cwv29iVQojyMSqKS9', gps: '16.057533, 108.245640', lat: 16.057533, lng: 108.245640, hours: '매일 AM 6:30~PM 10:30' },
      { id: 'b1a2c3d4-0009-4000-a001-000000000009', name: '43 Factory(43 Factory Coffee Roaster)', sub: 'specialty', img: '/cafe-images/43-factory.jpg', desc: '수입 아라비카 스페셜티 원두를 직접 로스팅한 커피를 맛볼 수 있는 고급 커피샵',                         addr: '422 Ngô Thì Sĩ, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng',       map: 'https://maps.app.goo.gl/qZ8rHc4NjtrHcnmv9', gps: '16.048275, 108.246041', lat: 16.048275, lng: 108.246041, hours: '매일 AM 6:30~PM 10:30' },
      { id: 'b1a2c3d4-0010-4000-a001-000000000010', name: '에어로코(Aeroco)',               sub: 'specialty', img: '/cafe-images/aeroco.jpg',              desc: '베트남산 아라비카 원두로 만든 커피를 즐길 수 있는 카페, 콜드브루가 인기',                               addr: '9 An Thượng 40, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',       map: 'https://maps.app.goo.gl/KbMsDDVBioBz4tyU7', gps: '16.050814, 108.243477', lat: 16.050814, lng: 108.243477, hours: '매일 AM 7:00~PM 9:00' },
      // 코워킹
      { id: 'b1a2c3d4-0011-4000-a001-000000000011', name: 'Hi4 COFFEE & WORKSPACE',        sub: 'coworking', img: DEF,                                   desc: '공부하거나 혼자 일하면서 커피 마시기 좋은 카페, 단독 룸이 많아서 편함',                                addr: '120 Mai Thúc Lân, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/7RrgWZH44CCfgJFSA', gps: '16.049283, 108.243040', lat: 16.049283, lng: 108.243040, hours: '매일 24시간 영업' },
      { id: 'b1a2c3d4-0012-4000-a001-000000000012', name: '다나솔(Danasol - Eatery & Cafe & Workspace)', sub: 'coworking', img: DEF,                    desc: '현지 느낌 물씬 나는 브런치·커피 카페, 외국인 손님 많음, 코워킹 스페이스 제공',                          addr: '117 Đặng Vũ Hỷ, An Hải, Sơn Trà, Đà Nẵng',               map: 'https://maps.app.goo.gl/ZfvkJdGxbEaSWtes5', gps: '16.058050, 108.240445', lat: 16.058050, lng: 108.240445, hours: '화~토 AM 8:00~PM 8:00' },
      { id: 'b1a2c3d4-0013-4000-a001-000000000013', name: '네스트(Nest Coffee & Co-Working Space)', sub: 'coworking', img: DEF,                         desc: '주택가에 위치하여 조용하게 공부나 일을 할 수 있는 코워킹 스페이스',                                     addr: '20 Phan Tứ, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng',           map: 'https://maps.app.goo.gl/GrMkxndGqSGH6W4N6', gps: '16.046108, 108.244767', lat: 16.046108, lng: 108.244767, hours: '매일 AM 6:00~PM 11:00' },
      // 과일디저트
      { id: 'b1a2c3d4-0014-4000-a001-000000000014', name: '로켓푸르츠(Rocket Fruits)',     sub: 'fruit',     img: '/cafe-images/rocket-fruits.jpg',       desc: '목식당에서 운영하는 신선한 생과일 판매샵, 망고 등 열대과일을 저렴하게 구입 가능',                        addr: '26 Tô Hiến Thành, An Hải, Sơn Trà, Đà Nẵng',              map: 'https://maps.app.goo.gl/hixKfJyrd1wJmsiY9', gps: '16.064150, 108.241614', lat: 16.064150, lng: 108.241614, hours: '매일 AM 10:00~PM 10:30' },
      { id: 'b1a2c3d4-0015-4000-a001-000000000015', name: '부부후르츠(BuBu Fruit)',        sub: 'fruit',     img: '/cafe-images/bubu-fruit.jpg',          desc: '안트엉 외국인 거리에 위치한 과일주스·자른 과일 판매 가게, 매장 깔끔하고 직원들이 친절함',                addr: '03-B4, An Thượng 38, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/Mr6QCGUdM9gVM9VE8', gps: '16.051260, 108.244355', lat: 16.051260, lng: 108.244355, hours: '매일 AM 8:30~PM 10:30' },
      // 쥬스샵
      { id: 'b1a2c3d4-0016-4000-a001-000000000016', name: '하늘이네',                      sub: 'juice',     img: '/cafe-images/haenline.jpg',            desc: '한국어 유창한 사장님이 운영하는 자른과일·주스샵, 배달 가능',                                           addr: '10-B2 An Thượng 37, Ngũ Hành Sơn, Đà Nẵng',               map: 'https://maps.app.goo.gl/qTA6tYhMU5zZVM7k9', gps: '16.051103, 108.244861', lat: 16.051103, lng: 108.244861, hours: '매일 AM 7:00~PM 8:00' },
      { id: 'b1a2c3d4-0017-4000-a001-000000000017', name: '팅팅 후르츠(Ting Ting Fruits)', sub: 'juice',     img: '/cafe-images/ting-ting.jpg',           desc: '가격 저렴하고 과일도 신선한 쥬스샵',                                                                  addr: '24 Mỹ Đa Đông 8, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng',      map: 'https://maps.app.goo.gl/xRwcnZSfTcGvsLzW6', gps: '16.043675, 108.242400', lat: 16.043675, lng: 108.242400, hours: '매일 AM 8:00~PM 9:30' },
      // 로컬카페
      { id: 'b1a2c3d4-0018-4000-a001-000000000018', name: '토마토 카페(Tomato Caphe)',     sub: 'local',     img: '/cafe-images/tomato-cafe.jpg',         desc: '조용한 골목에 위치한 한국인들이 자주 찾는 로컬 카페',                                                   addr: '22 Lê Lộ, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',           map: 'https://maps.app.goo.gl/x6ZWJmS5b3JN9q7C6', gps: '16.054204, 108.244713', lat: 16.054204, lng: 108.244713, hours: '매일 AM 6:30~PM 10:00' },
      { id: 'b1a2c3d4-0019-4000-a001-000000000019', name: '만남의 광장',                   sub: 'local',     img: DEF,                                   desc: '팜반동 중심가의 야외 카페, 한국인들이 즐겨 찾는 만남 장소',                                             addr: '148A D. Đình Nghệ, An Hải, Sơn Trà, Đà Nẵng',              map: 'https://maps.app.goo.gl/MSoavHbjzFEAaQHe7', gps: '16.070079, 108.235792', lat: 16.070079, lng: 108.235792, hours: '매일 AM 7:00~AM 2:00' },
      { id: 'b1a2c3d4-0020-4000-a001-000000000020', name: '쥬스언니',                      sub: 'local',     img: DEF,                                   desc: '블루비치 호텔 옆의 쥬스 가게',                                                                       addr: '121 D. Đình Nghệ, An Hải, Sơn Trà, Đà Nẵng',               map: 'https://maps.app.goo.gl/L1oGwoghSHozQWZQ8', gps: '16.068615, 108.238267', lat: 16.068615, lng: 108.238267, hours: '매일 AM 7:00~PM 8:00' },
      { id: 'b1a2c3d4-0021-4000-a001-000000000021', name: '모퉁이 작은카페',               sub: 'local',     img: '/cafe-images/corner-cafe.jpg',         desc: '안트엉 주택가 골목에 위치한 아담한 골목 카페',                                                         addr: '26XV+VR8, An Thượng 39, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/UBQ7Go4yKuMpoTPr9', gps: '16.049912, 108.244479', lat: 16.049912, lng: 108.244479, hours: '매일 AM 6:30~PM 5:00' },
    ];

    for (const b of businesses) {
      const hours = JSON.stringify({ holiday: '', weekday: b.hours, weekend: '', breakTime: '', emergencyClosure: '' });
      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description, business_origin,
          main_image, gallery_images, services, menu_title, menu_items,
          phone, address, map_url, gps_location, latitude, longitude,
          business_hours, alerts, status, is_active, is_featured, is_premium, is_paid,
          "order", view_count, created_at, updated_at
        ) VALUES (
          $1, '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3', $2, 'vn-cafe', $3, $4, 'vietnamese',
          $5, ARRAY[]::text[], ARRAY[]::text[], '메뉴', '[]'::jsonb,
          '', $6, $7, $8, $9, $10,
          $11::jsonb, '[]'::jsonb, 'approved', true, false, false, false,
          200, 0, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          subcategory_id = EXCLUDED.subcategory_id,
          main_image = EXCLUDED.main_image,
          address = EXCLUDED.address,
          map_url = EXCLUDED.map_url,
          gps_location = EXCLUDED.gps_location,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          business_hours = EXCLUDED.business_hours,
          updated_at = NOW()`,
        [b.id, b.name, b.sub, b.desc, b.img, b.addr, b.map, b.gps, b.lat, b.lng, hours]
      );
    }
    console.log('vn-cafe migration completed: subcategories and 21 businesses upserted');
  } catch (error: any) {
    console.error('vn-cafe data migration error:', error.message);
  }
}

async function migrateVnHotelData(pool: pg.Pool) {
  const DEF = '/category-images/hotel.jpg';
  try {
    const businesses: { id: string; name: string; sub: string; img: string; desc: string; addr: string; map: string; gps: string; lat: number; lng: number; hours: string }[] = [
      // 5성급
      { id: 'c2b3d4e5-0001-4000-b001-000000000001', name: '무엉탄 럭셔리 호텔 (Muong Thanh Luxury Danang)',   sub: '5star', img: '/hotel-images/muong-thanh.jpg',   desc: '미케비치 해변가의 호텔, 한국인 패키지 관광객들이 많이 숙박하는 호텔',                          addr: '270 Võ Nguyên Giáp, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',  map: 'https://maps.app.goo.gl/y2xY3doxPzi2wPBS6', gps: '16.053798, 108.247362', lat: 16.053798, lng: 108.247362, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0002-4000-b001-000000000002', name: 'TMS 호텔 (TMS Hotel Da Nang Beach)',               sub: '5star', img: '/hotel-images/tms-hotel.jpg',     desc: '미케비치 해변가의 호텔, 한국인 관광객들이 많이 숙박하고 안트엉 외국인거리와 가까워 식당, 마사지샵 접근성이 좋음', addr: '292 Võ Nguyên Giáp, Ngũ Hành Sơn, Đà Nẵng',               map: 'https://maps.app.goo.gl/jPWyHJaGjAEYfqkw8', gps: '16.051241, 108.248254', lat: 16.051241, lng: 108.248254, hours: '체크인: PM 2:00 체크아웃: AM 11:00' },
      { id: 'c2b3d4e5-0003-4000-b001-000000000003', name: 'M 호텔 (M Hotel Da Nang)',                         sub: '5star', img: '/hotel-images/m-hotel.jpg',       desc: '미케비치 해변가의 나무로 장식된 외관이 특징, 안트엉 외국인 거리접근성 좋음',                     addr: '286 Võ Nguyên Giáp, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',  map: 'https://maps.app.goo.gl/51P6P6EVPRF6p91M8', gps: '16.051771, 108.248020', lat: 16.051771, lng: 108.248020, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0004-4000-b001-000000000004', name: '포포인츠 바이 쉐라톤 (Four Points by Sheraton)',   sub: '5star', img: '/hotel-images/four-points.jpg',   desc: '팜반동 해변가의 호텔, 해변접근성이 좋고 시내와는 약간 거리가 있어서 조용하게 휴식하기 좋음',     addr: '118-120 Võ Nguyên Giáp, An Hải, Sơn Trà, Đà Nẵng',       map: 'https://maps.app.goo.gl/obsTiR9VB88w3xG58', gps: '16.078231, 108.245069', lat: 16.078231, lng: 108.245069, hours: '체크인: PM 3:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0005-4000-b001-000000000005', name: '멜리아빈펄 호텔 (Melia Vinpearl Danang Riverside)', sub: '5star', img: '/hotel-images/melia-vinpearl.jpg', desc: '한강 근처의 호텔, 한국인 관광객들이 많이 숙박하는 호텔',                                          addr: '341 Trần Hưng Đạo, Sơn Trà, Đà Nẵng',                     map: 'https://maps.app.goo.gl/MuiaBfiSCzzDynjv7', gps: '16.071042, 108.229146', lat: 16.071042, lng: 108.229146, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      // 4성급
      { id: 'c2b3d4e5-0006-4000-b001-000000000006', name: '알라까르트 호텔 (A La Carte Da Nang Beach)',       sub: '4star', img: '/hotel-images/a-la-carte.jpg',    desc: '팜반동 해변가의 호텔, 해변접근성이 좋고 팜반동 한국거리와 가까움',                               addr: '200 Võ Nguyên Giáp, An Hải, Sơn Trà, Đà Nẵng',            map: 'https://maps.app.goo.gl/4y6am1ujHVnT2R5h9', gps: '16.069009, 108.244629', lat: 16.069009, lng: 108.244629, hours: '체크인: PM 2:00 체크아웃: AM 11:00' },
      { id: 'c2b3d4e5-0007-4000-b001-000000000007', name: '하이안 비치호텔 (Haian Beach Hotel & Spa)',         sub: '4star', img: '/hotel-images/haian-beach.jpg',   desc: '미케비치 해변가의 호텔로 조식이 5성급보다 나은 평이 있음',                                       addr: '278 Võ Nguyên Giáp, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',  map: 'https://maps.app.goo.gl/w7zQxPMAvftUY79d7', gps: '16.053271, 108.247528', lat: 16.053271, lng: 108.247528, hours: '체크인: PM 2:00 체크아웃: AM 11:30' },
      { id: 'c2b3d4e5-0008-4000-b001-000000000008', name: '아리아그랜드 호텔 (Aria Grand Hotel & Spa)',        sub: '4star', img: '/hotel-images/aria-grand.jpg',    desc: '안트엉 외국인거리에 위치한 가성비 좋은 호텔',                                                     addr: '63-67 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/9HvQzH1QXhXMFF4j6', gps: '16.052312, 108.244286', lat: 16.052312, lng: 108.244286, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      // 3성급
      { id: 'c2b3d4e5-0009-4000-b001-000000000009', name: '아델라 부띠끄 호텔 (Adela Boutique Hotel)',         sub: '3star', img: '/hotel-images/adela.jpg',         desc: '미케비치 해변과 가깝고 조용한 3성급 가성비 호텔',                                                  addr: '10 An Thượng 36, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/pcYSaeuC7AosFj7N6', gps: '16.052877, 108.244075', lat: 16.052877, lng: 108.244075, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0010-4000-b001-000000000010', name: '카페시아 호텔 (Capecia Hotel & Apartment)',         sub: '3star', img: '/hotel-images/capecia.jpg',       desc: '미케비치 해변과 가까운 3성급 가성비 호텔',                                                          addr: '10-12 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/afPyKeE2aKDTFHqv9', gps: '16.052826, 108.246047', lat: 16.052826, lng: 108.246047, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0011-4000-b001-000000000011', name: '씨라이트 호텔 (Sea Light Hotel)',                   sub: '3star', img: '/hotel-images/sea-light.jpg',    desc: '미케비치 해변과 가까운 3성급 가성비 호텔',                                                          addr: 'Lô 45 An Thượng 29, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/zpoTroZH2cHeH3AW8', gps: '16.052316, 108.245253', lat: 16.052316, lng: 108.245253, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0012-4000-b001-000000000012', name: '하나미 호텔 (Hanami Hotel Danang)',                 sub: '3star', img: '/hotel-images/hanami.jpg',        desc: '다낭 경제대와 쩌우티빈떼 먹자골목과 가까운 3성급 가성비 호텔',                                    addr: '61-63 Hoàng Kế Viêm, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng', map: 'https://maps.app.goo.gl/oram632aJ9WeMB4j9', gps: '16.048834, 108.242393', lat: 16.048834, lng: 108.242393, hours: '체크인: PM 2:00 체크아웃: PM 12:00' },
      // 리조트
      { id: 'c2b3d4e5-0013-4000-b001-000000000013', name: '풀만비치 리조트 (Pullman Danang Beach Resort)',     sub: 'vn-resort', img: '/hotel-images/pullman.jpg',       desc: '다낭시내와 가깝고 가족단위 관광객에게 인기 많은 리조트',                                            addr: '101 Võ Nguyên Giáp, Khuê Mỹ, Ngũ Hành Sơn, Đà Nẵng',     map: 'https://maps.app.goo.gl/SMveb7FrX3HXKMRMA', gps: '16.040946, 108.249961', lat: 16.040946, lng: 108.249961, hours: '체크인: PM 3:00 체크아웃: PM 12:00' },
      { id: 'c2b3d4e5-0014-4000-b001-000000000014', name: '푸라마 리조트 (Furama Resort Danang)',              sub: 'vn-resort', img: '/hotel-images/furama.jpg',        desc: '다낭시내와 가깝고 가족단위 관광객에게 인기 많은 리조트',                                            addr: '105 Võ Nguyên Giáp, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng',   map: 'https://maps.app.goo.gl/NPLayudyGMKeGP5L6', gps: '16.040306, 108.251090', lat: 16.040306, lng: 108.251090, hours: '체크인: PM 2:00 체크아웃: AM 11:00' },
    ];

    for (const b of businesses) {
      const hours = JSON.stringify({ holiday: '', weekday: b.hours, weekend: '', breakTime: '', emergencyClosure: '' });
      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description, business_origin,
          main_image, gallery_images, services, menu_title, menu_items,
          phone, address, map_url, gps_location, latitude, longitude,
          business_hours, alerts, status, is_active, is_featured, is_premium, is_paid,
          "order", view_count, created_at, updated_at
        ) VALUES (
          $1, '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3', $2, 'vn-hotel', $3, $4, 'vietnamese',
          $5, ARRAY[]::text[], ARRAY[]::text[], '메뉴', '[]'::jsonb,
          '', $6, $7, $8, $9, $10,
          $11::jsonb, '[]'::jsonb, 'approved', true, false, false, false,
          200, 0, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          subcategory_id = EXCLUDED.subcategory_id,
          main_image = EXCLUDED.main_image,
          address = EXCLUDED.address,
          map_url = EXCLUDED.map_url,
          gps_location = EXCLUDED.gps_location,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          business_hours = EXCLUDED.business_hours,
          updated_at = NOW()`,
        [b.id, b.name, b.sub, b.desc, b.img, b.addr, b.map, b.gps, b.lat, b.lng, hours]
      );
    }
    console.log('vn-hotel migration completed: 14 businesses upserted');
  } catch (error: any) {
    console.error('vn-hotel data migration error:', error.message);
  }
}

async function seedExchangeRates(pool: pg.Pool) {
  try {
    // Check if exchange_rates table has any data
    const result = await pool.query("SELECT COUNT(*) as count FROM exchange_rates");
    const count = parseInt(result.rows[0]?.count || "0");
    
    if (count === 0) {
      console.log("Seeding default exchange rates...");
      
      // Compute ICT (UTC+7) timestamp for last_updated
      const ictNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
      const y = ictNow.getUTCFullYear();
      const mo = ictNow.getUTCMonth() + 1;
      const d = ictNow.getUTCDate();
      const hh = String(ictNow.getUTCHours()).padStart(2, '0');
      const mn = String(ictNow.getUTCMinutes()).padStart(2, '0');
      const ictStr = `${y}.${mo}.${d} ${hh}:${mn}`;

      await pool.query(
        `INSERT INTO exchange_rates (id, shop_name, usd_amount, usd_to_vnd, krw_amount, krw_to_vnd, last_updated)
         VALUES 
           ('kim-gia', 'KimGia 환전소(한시장)', 100, '2,630,000', 50000, '900,000', $1),
           ('kim-yen', 'Prime 환전소(안트엉)', 100, '2,650,000', 50000, '910,000', $1)
         ON CONFLICT (id) DO NOTHING`,
        [ictStr]
      );
      
      console.log("Exchange rates seeded successfully");
    }
  } catch (error: any) {
    console.log("Exchange rates seeding skipped:", error.message);
  }
}

async function migrateVnCategories(pool: pg.Pool) {
  try {
    const dataPath = path.resolve(process.cwd(), "server/data/vn-migration-data.json");
    if (!existsSync(dataPath)) {
      console.log("vn-migration-data.json not found, skipping vn categories migration");
      return;
    }
    const data = JSON.parse(readFileSync(dataPath, "utf-8"));
    const categories: any[] = data.categories || [];
    let upserted = 0;
    for (const cat of categories) {
      await pool.query(
        `INSERT INTO categories (id, name, icon, parent_id, level, sort_order, is_active, business_origin, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           icon = EXCLUDED.icon,
           parent_id = EXCLUDED.parent_id,
           level = EXCLUDED.level,
           sort_order = EXCLUDED.sort_order,
           is_active = EXCLUDED.is_active,
           business_origin = EXCLUDED.business_origin,
           updated_at = NOW()`,
        [
          cat.id,
          cat.name,
          cat.icon || null,
          cat.parent_id || null,
          cat.level || 1,
          cat.sort_order || 0,
          cat.is_active !== false,
          cat.business_origin || "vietnamese",
        ]
      );
      upserted++;
    }
    console.log(`vn categories migration completed: ${upserted} categories upserted`);
  } catch (error: any) {
    console.error("vn categories migration error:", error.message);
  }
}

async function migrateVnOtherBusinesses(pool: pg.Pool) {
  try {
    const dataPath = path.resolve(process.cwd(), "server/data/vn-migration-data.json");
    if (!existsSync(dataPath)) {
      console.log("vn-migration-data.json not found, skipping vn businesses migration");
      return;
    }
    const data = JSON.parse(readFileSync(dataPath, "utf-8"));
    const businesses: any[] = data.businesses || [];
    let upserted = 0;

    for (const b of businesses) {
      // Handle text[] arrays
      const gallery = Array.isArray(b.gallery_images) && b.gallery_images.length > 0
        ? b.gallery_images : [];
      const services = Array.isArray(b.services) && b.services.length > 0
        ? b.services : null;

      // Handle jsonb fields
      const menuItems = Array.isArray(b.menu_items) && b.menu_items.length > 0
        ? JSON.stringify(b.menu_items) : "[]";
      const alerts = Array.isArray(b.alerts) && b.alerts.length > 0
        ? JSON.stringify(b.alerts) : "[]";
      const hours = b.business_hours ? JSON.stringify(b.business_hours) : null;

      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description,
          main_image, gallery_images, services, phone, kakao_url, website,
          address, map_url, latitude, longitude, business_hours,
          menu_title, menu_items, alerts,
          status, is_active, is_featured, "order",
          business_origin, gps_location, is_premium, is_paid,
          view_count, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8::text[], $9::text[], $10, $11, $12,
          $13, $14, $15, $16, $17::jsonb,
          $18, $19::jsonb, $20::jsonb,
          'approved', true, $21, $22,
          $23, $24, $25, $26,
          0, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          category_id = EXCLUDED.category_id,
          subcategory_id = EXCLUDED.subcategory_id,
          main_image = EXCLUDED.main_image,
          gallery_images = EXCLUDED.gallery_images,
          services = EXCLUDED.services,
          phone = EXCLUDED.phone,
          kakao_url = EXCLUDED.kakao_url,
          website = EXCLUDED.website,
          address = EXCLUDED.address,
          map_url = EXCLUDED.map_url,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          business_hours = EXCLUDED.business_hours,
          menu_title = EXCLUDED.menu_title,
          menu_items = EXCLUDED.menu_items,
          alerts = EXCLUDED.alerts,
          is_featured = EXCLUDED.is_featured,
          "order" = EXCLUDED."order",
          business_origin = EXCLUDED.business_origin,
          gps_location = EXCLUDED.gps_location,
          is_premium = EXCLUDED.is_premium,
          is_paid = EXCLUDED.is_paid,
          updated_at = NOW()`,
        [
          b.id,
          b.user_id || "8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3",
          b.name,
          b.category_id,
          b.subcategory_id || null,
          b.description || "",
          b.main_image || null,
          gallery,
          services,
          b.phone || null,
          b.kakao_url || null,
          b.website || null,
          b.address || "",
          b.map_url || null,
          b.latitude || null,
          b.longitude || null,
          hours,
          b.menu_title || null,
          menuItems,
          alerts,
          b.is_featured || false,
          b.order || 0,
          b.business_origin || "vietnamese",
          b.gps_location || null,
          b.is_premium || false,
          b.is_paid || false,
        ]
      );
      upserted++;
    }
    console.log(`vn other businesses migration completed: ${upserted} businesses upserted`);
  } catch (error: any) {
    console.error("vn other businesses migration error:", error.message);
  }
}

// Full sync from dev DB snapshot — upserts ALL categories (Korean + Vietnamese)
async function migrateAllCategories(pool: pg.Pool) {
  try {
    const dataPath = path.resolve(process.cwd(), "server/data/all-categories.json");
    if (!existsSync(dataPath)) {
      console.log("all-categories.json not found, skipping full category sync");
      return;
    }
    const categories: any[] = JSON.parse(readFileSync(dataPath, "utf-8"));
    let upserted = 0;
    for (const cat of categories) {
      // camelCase(신규) 또는 snake_case(구버전) 둘 다 지원
      const parentId    = cat.parentId    ?? cat.parent_id    ?? null;
      const sortOrder   = cat.sortOrder   ?? cat.sort_order   ?? 0;
      const isActive    = cat.isActive    ?? cat.is_active    ?? true;
      const rawOrigin   = cat.businessOrigin || cat.business_origin || null;
      const businessOrigin = rawOrigin || (cat.id.startsWith("vn-") ? "vietnamese" : "korean");

      await pool.query(
        `INSERT INTO categories (id, name, icon, parent_id, level, sort_order, is_active, business_origin, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
         ON CONFLICT (id) DO UPDATE SET
           name            = EXCLUDED.name,
           icon            = EXCLUDED.icon,
           parent_id       = EXCLUDED.parent_id,
           level           = EXCLUDED.level,
           sort_order      = EXCLUDED.sort_order,
           is_active       = EXCLUDED.is_active,
           business_origin = EXCLUDED.business_origin,
           updated_at      = NOW()`,
        [
          cat.id,
          cat.name,
          cat.icon || null,
          parentId,
          cat.level ?? 1,
          sortOrder,
          isActive !== false,
          businessOrigin,
        ]
      );
      upserted++;
    }
    console.log(`Full category sync completed: ${upserted} categories upserted`);
  } catch (error: any) {
    console.error("Full category sync error:", error.message);
  }
}

// Full sync from dev DB snapshot — upserts ALL businesses
async function migrateAllBusinesses(pool: pg.Pool) {
  try {
    const dataPath = path.resolve(process.cwd(), "server/data/all-businesses.json");
    if (!existsSync(dataPath)) {
      console.log("all-businesses.json not found, skipping full business sync");
      return;
    }
    const businesses: any[] = JSON.parse(readFileSync(dataPath, "utf-8"));
    let upserted = 0;

    for (const b of businesses) {
      // camelCase(신규) 또는 snake_case(구버전) 둘 다 지원
      const userId        = b.userId        || b.user_id        || "8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3";
      const categoryId    = b.categoryId    || b.category_id    || null;
      const subcategoryId = b.subcategoryId || b.subcategory_id || null;
      const mainImage     = b.mainImage     || b.main_image     || null;
      const galleryRaw    = b.galleryImages || b.gallery_images || [];
      const kakaoUrl      = b.kakaoUrl      || b.kakao_url      || null;
      const kakaoChannel  = b.kakaoChannelUrl || b.kakao_channel_url || null;
      const kakaoGroup    = b.kakaoGroupUrl || b.kakao_group_url || null;
      const zaloUrl       = b.zaloUrl       || b.zalo_url       || null;
      const naverCafe     = b.naverCafeUrl  || b.naver_cafe_url || null;
      const youtubeUrl    = b.youtubeUrl    || b.youtube_url    || null;
      const deliveryK     = b.deliverykUrl  || b.delivery_k_url || null;
      const mapUrl        = b.mapUrl        || b.map_url        || null;
      const gpsLocation   = b.gpsLocation   || b.gps_location   || null;
      const businessHoursRaw = b.businessHours || b.business_hours || null;
      const menuTitle     = b.menuTitle     || b.menu_title     || null;
      const menuItemsRaw  = b.menuItems     || b.menu_items     || [];
      const isActive      = b.isActive      ?? b.is_active      ?? true;
      const isFeatured    = b.isFeatured    ?? b.is_featured    ?? false;
      const isPremium     = b.isPremium     ?? b.is_premium     ?? false;
      const isPaid        = b.isPaid        ?? b.is_paid        ?? false;
      const businessOrigin = b.businessOrigin || b.business_origin || "korean";

      const gallery = Array.isArray(galleryRaw) && galleryRaw.length > 0 ? galleryRaw : [];
      const services = Array.isArray(b.services) && b.services.length > 0 ? b.services : null;
      const menuItems = Array.isArray(menuItemsRaw) && menuItemsRaw.length > 0
        ? JSON.stringify(menuItemsRaw) : "[]";
      const alerts = Array.isArray(b.alerts) && b.alerts.length > 0
        ? JSON.stringify(b.alerts) : (b.alerts && typeof b.alerts === 'object' ? JSON.stringify(b.alerts) : "[]");
      const hours = businessHoursRaw
        ? (typeof businessHoursRaw === "string" ? businessHoursRaw : JSON.stringify(businessHoursRaw))
        : null;

      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description,
          main_image, gallery_images, services, phone, kakao_url, website,
          address, map_url, latitude, longitude, business_hours,
          menu_title, menu_items, alerts,
          status, is_active, is_featured, "order",
          business_origin, gps_location, is_premium, is_paid,
          view_count, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8::text[], $9::text[], $10, $11, $12,
          $13, $14, $15, $16, $17::jsonb,
          $18, $19::jsonb, $20::jsonb,
          $21, $22, $23, $24,
          $25, $26, $27, $28,
          0, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name            = EXCLUDED.name,
          category_id     = EXCLUDED.category_id,
          subcategory_id  = EXCLUDED.subcategory_id,
          main_image      = CASE WHEN EXCLUDED.main_image IS NOT NULL THEN EXCLUDED.main_image ELSE business_registrations.main_image END,
          gallery_images  = CASE WHEN array_length(EXCLUDED.gallery_images, 1) > 0 THEN EXCLUDED.gallery_images ELSE business_registrations.gallery_images END,
          services        = EXCLUDED.services,
          phone           = EXCLUDED.phone,
          kakao_url       = EXCLUDED.kakao_url,
          website         = EXCLUDED.website,
          address         = EXCLUDED.address,
          map_url         = EXCLUDED.map_url,
          latitude        = EXCLUDED.latitude,
          longitude       = EXCLUDED.longitude,
          business_hours  = EXCLUDED.business_hours,
          menu_title      = EXCLUDED.menu_title,
          menu_items      = EXCLUDED.menu_items,
          alerts          = EXCLUDED.alerts,
          is_featured     = EXCLUDED.is_featured,
          "order"         = EXCLUDED."order",
          business_origin = EXCLUDED.business_origin,
          gps_location    = EXCLUDED.gps_location,
          is_premium      = EXCLUDED.is_premium,
          is_paid         = EXCLUDED.is_paid,
          updated_at      = NOW()`,
        [
          b.id,
          userId,
          b.name,
          categoryId,
          subcategoryId,
          b.description || "",
          mainImage,
          gallery,
          services,
          b.phone || null,
          kakaoUrl,
          b.website || null,
          b.address || "",
          mapUrl,
          b.latitude || null,
          b.longitude || null,
          hours,
          menuTitle,
          menuItems,
          alerts,
          b.status || "approved",
          isActive !== false,
          isFeatured || false,
          b.order ?? 0,
          businessOrigin,
          gpsLocation,
          isPremium || false,
          isPaid || false,
        ]
      );
      upserted++;
    }
    console.log(`Full business sync completed: ${upserted} businesses upserted`);

    // ── Cleanup 0: 구 단축 subcategory_id 정규화 ──
    // vn-* 카테고리에 속한 업소 중 subcategory_id가 vn- 접두어 없는 단축 ID인 경우
    // {category_id}-{subcategory_id} 형식으로 일괄 변환
    // JSON 스냅샷과 무관하게 DB가 항상 올바른 상태를 유지하도록 보장
    const subcatNormResult = await pool.query(`
      UPDATE business_registrations
      SET subcategory_id = category_id || '-' || subcategory_id
      WHERE category_id LIKE 'vn-%'
        AND subcategory_id IS NOT NULL
        AND subcategory_id != ''
        AND subcategory_id NOT LIKE 'vn-%'
    `);
    if (subcatNormResult.rowCount && subcatNormResult.rowCount > 0) {
      console.log(`Cleanup: normalized ${subcatNormResult.rowCount} legacy subcategory IDs to vn-{cat}-{sub} format`);
    }

    // ── Cleanup 1: 구 샘플 업소 완전 제거 ──
    // 패턴 1: vn-ms-1774343896725-* — 타임스탬프 기반 임시 테스트 데이터
    // 패턴 2: vn-ms-001~006 — 초기 샘플 업소 (JSON에서 제거됐어도 혹시 남아있을 경우 보호)
    const stalePatternDeleted = await pool.query(
      `DELETE FROM business_registrations
       WHERE id ~ '^vn-ms-[0-9]{13}-'
          OR id ~ '^vn-ms-00[0-9]+$'
       RETURNING id, name`
    );
    if (stalePatternDeleted.rowCount && stalePatternDeleted.rowCount > 0) {
      console.log(
        `Cleanup: removed ${stalePatternDeleted.rowCount} stale timestamp-ID sample businesses:`,
        stalePatternDeleted.rows.map((r: any) => r.name).join(", ")
      );
    }

    // ── Cleanup 2: 스냅샷에 없는 순수 시더 계정 업소만 삭제 ──
    // 메인 어드민(8e38bea9-54f7...)은 SEEDER_IDS에서 제외:
    // 관리자가 프로덕션에서 직접 추가한 업소가 스냅샷에 없어도 삭제되지 않도록 보호
    const SEEDER_IDS = [
      "b1eb1ff2-dc8f-44f0-a11f-59dcf54fd0ac", // 시더 계정
      "3e07f9d1-5d31-462f-8555-36a50d22fb78", // 구 어드민 계정
    ];
    const snapshotIds = businesses.map((b: any) => b.id);
    if (snapshotIds.length > 0) {
      const deleted = await pool.query(
        `DELETE FROM business_registrations
         WHERE user_id = ANY($1::text[])
           AND id != ALL($2::text[])
         RETURNING id, name`,
        [SEEDER_IDS, snapshotIds]
      );
      if (deleted.rowCount && deleted.rowCount > 0) {
        console.log(
          `Cleanup: removed ${deleted.rowCount} stale seeder businesses:`,
          deleted.rows.map((r: any) => r.name).join(", ")
        );
      } else {
        console.log("Cleanup: no stale seeder businesses to remove");
      }
    }
  } catch (error: any) {
    console.error("Full business sync error:", error.message);
  }
}

// Migrate specific businesses that were added directly to dev DB (not via seed files)
// Uses safe max+1 short_id assignment to avoid conflicts with production
async function migrateTransportAndSimBusinesses(pool: pg.Pool) {
  const ADMIN_USER_ID = "8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3";

  const businesses = [
    {
      id: "8ee48f83-6d85-4923-b750-d9d8b9eeddf5",
      name: "베쎄레(Vexere)",
      categoryId: "vn-visarun",
      subcategoryId: "vn-visarun-transport",
      description: "베쎄레(Vexere)는 2013년 설립된 베트남 최대 규모의 온라인 교통편 예약 플랫폼입니다. 버스·기차·리무진·슬리핑버스 등 다양한 교통수단을 한 곳에서 검색하고 예약할 수 있으며, 베트남 전국 300개 이상의 도시와 1,500여 개 버스회사를 연결합니다. 다낭에서 호이안·호치민·하노이·냐짱 등 주요 도시 이동 시 가장 많이 활용되는 플랫폼으로, 실시간 좌석 확인과 전자티켓 발급이 가능합니다. 영어·베트남어로 서비스되며 신용카드 및 온라인 결제를 지원합니다. 취소·변경 정책이 유연하여 여행 일정이 바뀌어도 편리하게 대응할 수 있습니다.",
      mainImage: "/images/vexere.png",
      website: "https://vexere.com/en-US",
      businessOrigin: "vietnamese",
    },
    {
      id: "2a2b6dec-ad12-48da-8108-f8aeb8f66725",
      name: "12고(12go.asia)",
      categoryId: "vn-visarun",
      subcategoryId: "vn-visarun-transport",
      description: "12고(12go.asia)는 동남아시아 전역의 교통편을 한 번에 비교하고 예약할 수 있는 국제 멀티모달 교통 예약 플랫폼입니다. 버스·기차·페리·항공·공항셔틀·미니밴 등 다양한 이동 수단을 한 사이트에서 검색할 수 있으며, 태국·베트남·캄보디아·라오스·말레이시아·미얀마 등 동남아 주요 국가를 커버합니다. 다낭에서 호이안·후에·나트랑·달랏 등 베트남 여러 도시 간 이동뿐만 아니라, 국경을 넘는 육로 이동편 예약에도 유용합니다. 한국어를 포함한 다국어 서비스와 함께 신용카드·PayPal 등 다양한 결제 수단을 지원하며, 비자런 시 육로 국경 이동 버스 예약에도 많이 활용됩니다.",
      mainImage: "/images/12go.png",
      website: "https://12go.asia/ko",
      businessOrigin: "vietnamese",
    },
    {
      id: "2b330a13-48cc-4fc4-803d-43d5946349d0",
      name: "바오러우(Baolau)",
      categoryId: "vn-visarun",
      subcategoryId: "vn-visarun-transport",
      description: "바오러우(Baolau.com)는 베트남과 동남아시아 전역의 교통편을 편리하게 예약할 수 있는 멀티모달 여행 플랫폼입니다. 버스·기차·페리를 한 사이트에서 비교하고 바로 예약할 수 있어 복잡한 여행 계획을 간편하게 세울 수 있습니다. 베트남 내 주요 도시 간 이동은 물론, 캄보디아·라오스 등 인근 국가를 오가는 국제 노선도 취급합니다. 영어·중국어를 포함한 다국어를 지원하며, 신용카드와 다양한 온라인 결제 수단을 갖추고 있어 해외에서도 손쉽게 이용 가능합니다. 전자티켓으로 스마트폰만 있으면 바로 탑승할 수 있으며, 비자런 이동 수단 확보에도 많이 활용됩니다.",
      mainImage: "/images/baolau.png",
      website: "https://www.baolau.com/en",
      businessOrigin: "vietnamese",
    },
    {
      id: "e5e37434-71e2-4a21-ba14-5eb266d3b0b9",
      name: "베트남철도공사(DSVN)",
      categoryId: "vn-visarun",
      subcategoryId: "vn-visarun-transport",
      description: "베트남철도공사(DSVN, Đường Sắt Việt Nam)는 베트남 국영 철도를 운영하는 공식 기관으로, 공식 홈페이지에서 직접 기차 티켓을 예약할 수 있습니다. 하노이~다낭~호치민을 연결하는 통일열차(Reunification Express)를 비롯해 베트남 전국 노선의 시간표·요금·좌석 정보를 실시간으로 확인하고 예약할 수 있습니다. 공식 사이트를 통한 예약은 별도 수수료 없이 정가로 이용 가능하며, 하드시트·소프트시트·침대칸(4인실·6인실) 등 좌석 등급을 직접 선택할 수 있습니다. 특히 다낭에서 후에(Hue) 구간은 하이반 고개를 넘는 절경으로 유명하여 기차 여행 명소로 손꼽힙니다.",
      mainImage: "/images/dsvn.png",
      website: "https://dsvn.vn/",
      businessOrigin: "vietnamese",
    },
    {
      id: "vn-electronics-giahan",
      name: "지아헌 (Viettel 5G Sim Gia Hân)",
      categoryId: "vn-electronics",
      subcategoryId: "vn-electronics-sim",
      description: "다낭 현지 유심 구입을 원하는 여행자들에게 강력히 추천되는 Viettel 및 Vinaphone 공식 유심 전문점입니다. 4G/5G 유심을 포함한 다양한 요금제를 현장에서 즉시 개통해주며, 여행자에게 친숙한 방식으로 안내해줍니다. 단기 여행용 관광 유심부터 장기 체류자를 위한 데이터 무제한 요금제까지 폭넓은 선택지를 갖추고 있습니다. 심 번호 개통 절차가 빠르고 간편하며, 기존 유심을 교체하거나 새로 개통하는 모든 과정을 친절하게 도와줍니다. 다낭 오행산(응우하인선) 지역에 위치하여 한인타운 근처에서 쉽게 방문 가능하며, 매일 오전 7시부터 오후 9시 30분까지 운영합니다.",
      mainImage: "/images/giahan.jpg",
      phone: "0329 462 223",
      address: "186/2A Đỗ Bá, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng 550000",
      mapUrl: "https://maps.app.goo.gl/c2B5Kd3A5KvSp6Wu5",
      latitude: 16.052255217179347,
      longitude: 108.24014097357632,
      businessHours: JSON.stringify({ weekday: "07:00~21:30", weekend: "07:00~21:30", breakTime: "", holiday: "" }),
      businessOrigin: "vietnamese",
    },
    {
      id: "vn-electronics-viettel-sim",
      name: "비엣텔 심카드 (Viettel Sim Card)",
      categoryId: "vn-electronics",
      subcategoryId: "vn-electronics-sim",
      description: "베트남 최대 통신사 Viettel의 공식 직영점으로, 다낭 오행산(응우하인선) 지역에 위치한 유심 구입 및 통신 서비스 전문점입니다. 여행자용 단기 데이터 유심은 물론 장기 체류자를 위한 월정액 무제한 데이터 요금제까지 다양한 상품을 취급합니다. Viettel 5G 유심을 비롯해 선불(트라트럭)·후불(트라사우) 요금제 등 목적에 맞는 최적의 유심을 직원이 직접 추천하고 즉시 개통해줍니다. 인터넷 WIFI 개통, 디지털TV 가입, 정품 스마트폰 판매, 퀵 배송 서비스 등 종합 통신 서비스도 함께 제공합니다.",
      mainImage: "/images/viettel-simcard.jpg",
      phone: "0986 881 188",
      address: "85 Ngũ Hành Sơn, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng 550000",
      mapUrl: "https://maps.app.goo.gl/KZNpjJGnKkNKmWeU6",
      latitude: 16.047007496471053,
      longitude: 108.23937723213082,
      businessHours: JSON.stringify({ weekday: "07:30~21:30", weekend: "07:30~21:30", breakTime: "", holiday: "" }),
      businessOrigin: "vietnamese",
    },
  ];

  try {
    let inserted = 0;
    let updated = 0;

    for (const biz of businesses) {
      // Check if already exists
      const existing = await pool.query(
        `SELECT id, short_id FROM business_registrations WHERE id = $1`,
        [biz.id]
      );

      // Get next available short_id in Vietnamese range (2001~2999)
      const maxResult = await pool.query(
        `SELECT COALESCE(MAX(short_id), 2000) as max_id
         FROM business_registrations
         WHERE short_id >= 2001 AND short_id < 3000`
      );
      const nextShortId = (maxResult.rows[0].max_id as number) + 1;

      if (existing.rows.length > 0) {
        const currentShortId = existing.rows[0].short_id;
        // short_id가 없는 경우에만 부여, 나머지 필드 업데이트
        await pool.query(
          `UPDATE business_registrations
           SET subcategory_id = $2,
               name = $3,
               main_image = COALESCE($4, main_image),
               website = COALESCE($5, website),
               short_id = COALESCE(short_id, $6),
               updated_at = NOW()
           WHERE id = $1`,
          [biz.id, biz.subcategoryId, biz.name, (biz as any).mainImage || null, (biz as any).website || null, currentShortId ?? nextShortId]
        );
        if (!currentShortId) {
          console.log(`[transport/sim] Assigned short_id ${nextShortId} to existing: ${biz.name}`);
        }
        updated++;
        continue;
      }

      await pool.query(
        `INSERT INTO business_registrations (
          id, user_id, name, category_id, subcategory_id, description,
          main_image, website, phone, address, map_url,
          latitude, longitude, business_hours,
          gallery_images, menu_items, alerts,
          status, is_active, is_featured, "order",
          business_origin, is_premium, is_paid,
          short_id, view_count, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11,
          $12, $13, $14::jsonb,
          '{}'::text[], '[]'::jsonb, '[]'::jsonb,
          'approved', true, false, 0,
          $15, false, false,
          $16, 0, NOW(), NOW()
        )`,
        [
          biz.id,
          ADMIN_USER_ID,
          biz.name,
          biz.categoryId,
          biz.subcategoryId,
          biz.description,
          (biz as any).mainImage || null,
          (biz as any).website || null,
          (biz as any).phone || null,
          (biz as any).address || null,
          (biz as any).mapUrl || null,
          (biz as any).latitude || null,
          (biz as any).longitude || null,
          (biz as any).businessHours || null,
          biz.businessOrigin,
          nextShortId,
        ]
      );
      inserted++;
      console.log(`[transport/sim] Inserted: ${biz.name} (short_id: ${nextShortId})`);
    }

    console.log(`transport/sim migration: ${inserted} inserted, ${updated} updated`);
  } catch (error: any) {
    console.error("transport/sim migration error:", error.message);
  }
}

// Remove categories that are NOT in the dev DB snapshot and have no businesses
async function cleanupExtraCategories(pool: pg.Pool) {
  try {
    const dataPath = path.resolve(process.cwd(), "server/data/all-categories.json");
    if (!existsSync(dataPath)) {
      console.log("all-categories.json not found, skipping category cleanup");
      return;
    }
    const validIds: string[] = JSON.parse(readFileSync(dataPath, "utf-8")).map((c: any) => c.id);

    if (validIds.length === 0) return;

    // Build placeholder list
    const placeholders = validIds.map((_, i) => `$${i + 1}`).join(", ");

    // Find extra categories not in valid set
    const extra = await pool.query(
      `SELECT id FROM categories WHERE id NOT IN (${placeholders})`,
      validIds
    );

    if (extra.rows.length === 0) {
      console.log("Category cleanup: no extra categories found");
      return;
    }

    const extraIds = extra.rows.map((r: any) => r.id);
    console.log(`Category cleanup: found ${extraIds.length} extra categories:`, extraIds.join(", "));

    // Delete only those with NO businesses linked (category_id match)
    let deleted = 0;
    for (const catId of extraIds) {
      const bizCheck = await pool.query(
        `SELECT COUNT(*) FROM business_registrations WHERE category_id = $1 AND status = 'approved' AND is_active = true`,
        [catId]
      );
      const count = parseInt(bizCheck.rows[0].count, 10);
      if (count === 0) {
        await pool.query(`DELETE FROM categories WHERE id = $1`, [catId]);
        deleted++;
      } else {
        console.log(`Category cleanup: skipping ${catId} (has ${count} businesses)`);
      }
    }
    console.log(`Category cleanup completed: ${deleted} extra categories deleted`);
  } catch (error: any) {
    console.error("Category cleanup error:", error.message);
  }
}
