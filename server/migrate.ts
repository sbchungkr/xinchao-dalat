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
    // Update "Kim Yen 환전소" to "Kim My Kim 환전소" in exchange_rates
    const rateResult = await pool.query(
      "UPDATE exchange_rates SET shop_name = 'Kim My Kim 환전소' WHERE id = 'kim-yen' AND shop_name != 'Kim My Kim 환전소'"
    );
    if (rateResult.rowCount && rateResult.rowCount > 0) {
      console.log("Updated exchange_rates shop name: Kim Yen → Kim My Kim");
    }

    // Update history table as well
    const historyResult = await pool.query(
      "UPDATE shop_exchange_rate_history SET shop_name = 'Kim My Kim 환전소' WHERE shop_name = 'Kim Yen 환전소'"
    );
    if (historyResult.rowCount && historyResult.rowCount > 0) {
      console.log(`Updated ${historyResult.rowCount} history records: Kim Yen → Kim My Kim`);
    }
  } catch (error: any) {
    console.log("Exchange shop name migration skipped:", error.message);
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
          description = EXCLUDED.description,
          address = EXCLUDED.address,
          map_url = EXCLUDED.map_url,
          gps_location = EXCLUDED.gps_location,
          latitude = EXCLUDED.latitude,
          longitude = EXCLUDED.longitude,
          business_hours = EXCLUDED.business_hours,
          status = EXCLUDED.status,
          is_active = EXCLUDED.is_active,
          updated_at = NOW()`,
        [b.id, b.name, b.sub, b.desc, b.img, b.addr, b.map, b.gps, b.lat, b.lng, hours]
      );
    }
    console.log('vn-restaurant migration completed: subcategories and 27 businesses upserted');
  } catch (error: any) {
    console.error('vn-restaurant data migration error:', error.message);
  }
}

async function seedExchangeRates(pool: pg.Pool) {
  try {
    // Check if exchange_rates table has any data
    const result = await pool.query("SELECT COUNT(*) as count FROM exchange_rates");
    const count = parseInt(result.rows[0]?.count || "0");
    
    if (count === 0) {
      console.log("Seeding default exchange rates...");
      
      // Insert default exchange rates for Kim Gia and Kim Yen
      await pool.query(`
        INSERT INTO exchange_rates (id, shop_name, usd_amount, usd_to_vnd, krw_amount, krw_to_vnd, last_updated)
        VALUES 
          ('kim-gia', 'Kim Gia 환전소', 100, '2,630,000', 50000, '900,000', CURRENT_DATE),
          ('kim-yen', 'Kim My Kim 환전소', 100, '2,650,000', 50000, '910,000', CURRENT_DATE)
        ON CONFLICT (id) DO NOTHING
      `);
      
      console.log("Exchange rates seeded successfully");
    }
  } catch (error: any) {
    console.log("Exchange rates seeding skipped:", error.message);
  }
}
