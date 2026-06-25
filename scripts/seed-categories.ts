import "../server/env";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

type CategorySeed = {
  id: string;
  name: string;
  icon?: string | null;
  parentId?: string | null;
  parent_id?: string | null;
  level?: number;
  sortOrder?: number | null;
  sort_order?: number | null;
  isActive?: boolean | null;
  is_active?: boolean | null;
  businessOrigin?: string | null;
  business_origin?: string | null;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(__dirname, "../server/data/all-categories.json");

const raw = JSON.parse(fs.readFileSync(seedPath, "utf8"));
const seeds: CategorySeed[] = Array.isArray(raw) ? raw : raw.categories;
const excludedCategoryIds = new Set([
  "sauna",
  "realestate",
  "souvenir",
  "imitation",
  "talkingbar",
  "karaoke",
  "rentcar",
  "motorbike",
  "clinic",
  "sports",
  "bank",
  "youtuber",
  "navercafe",
  "vn-souvenir",
  "vn-talkingbar",
  "vn-rentcar",
]);

if (!Array.isArray(seeds)) {
  throw new Error("server/data/all-categories.json must contain a category array.");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to seed categories.");
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();

try {
  await client.query("begin");

  let insertedOrUpdated = 0;

  const categoriesToSeed = seeds.filter(
    (seed) => !excludedCategoryIds.has(seed.id) && !excludedCategoryIds.has(seed.parentId ?? seed.parent_id ?? ""),
  );

  for (const [index, seed] of categoriesToSeed.entries()) {
    if (!seed.id || !seed.name) {
      throw new Error(`Invalid category seed at index ${index}: id and name are required.`);
    }

    await client.query(
      `
        insert into categories (
          id,
          name,
          icon,
          parent_id,
          level,
          sort_order,
          is_active,
          business_origin,
          updated_at
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, now())
        on conflict (id) do update set
          name = excluded.name,
          icon = excluded.icon,
          parent_id = excluded.parent_id,
          level = excluded.level,
          sort_order = excluded.sort_order,
          is_active = excluded.is_active,
          business_origin = excluded.business_origin,
          updated_at = now()
      `,
      [
        seed.id,
        seed.name,
        seed.icon ?? null,
        seed.parentId ?? seed.parent_id ?? null,
        seed.level ?? (seed.parentId || seed.parent_id ? 2 : 1),
        seed.sortOrder ?? seed.sort_order ?? index,
        seed.isActive ?? seed.is_active ?? true,
        seed.businessOrigin ?? seed.business_origin ?? "korean",
      ],
    );

    insertedOrUpdated += 1;
  }

  await client.query("commit");

  const totals = await client.query(`
    select business_origin, count(*)::int as count
    from categories
    group by business_origin
    order by business_origin
  `);

  console.log(
    JSON.stringify(
      {
        source: path.relative(path.resolve(__dirname, ".."), seedPath),
        skipped: seeds.length - categoriesToSeed.length,
        insertedOrUpdated,
        totals: totals.rows,
      },
      null,
      2,
    ),
  );
} catch (error) {
  await client.query("rollback");
  throw error;
} finally {
  await client.end();
}
