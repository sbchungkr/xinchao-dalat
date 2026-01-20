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
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    await pool.end();
  }
}
