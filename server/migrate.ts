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
