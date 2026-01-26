const { Client } = require('pg');
const fs = require('fs');

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  
  const [filters, categories, cards] = await Promise.all([
    client.query('SELECT * FROM premium_section_filters ORDER BY "order"'),
    client.query('SELECT * FROM premium_categories ORDER BY "order"'),
    client.query('SELECT * FROM communication_cards ORDER BY "order"')
  ]);
  
  const escapeStr = (s) => {
    if (s === null || s === undefined) return null;
    return String(s).replace(/'/g, "''");
  };
  
  let sql = '-- Premium Data Migration for Production\n';
  sql += '-- Run this in production database SQL tab\n\n';
  
  sql += '-- Premium Section Filters\n';
  for (const row of filters.rows) {
    sql += `INSERT INTO premium_section_filters (id, name, icon, "order", is_active) VALUES ('${escapeStr(row.id)}', '${escapeStr(row.name)}', '${escapeStr(row.icon)}', ${row.order}, ${row.is_active}) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, icon=EXCLUDED.icon, "order"=EXCLUDED."order", is_active=EXCLUDED.is_active;\n`;
  }
  
  sql += '\n-- Premium Categories\n';
  for (const row of categories.rows) {
    const cardCats = row.card_categories ? `'${escapeStr(row.card_categories)}'` : 'NULL';
    const restCats = row.restaurant_categories ? `'${escapeStr(row.restaurant_categories)}'` : 'NULL';
    const linkTo = row.link_to ? `'${escapeStr(row.link_to)}'` : 'NULL';
    const linkType = row.link_type ? `'${escapeStr(row.link_type)}'` : 'NULL';
    sql += `INSERT INTO premium_categories (id, section, title, icon, is_special_link, link_to, link_type, is_restaurant_list, restaurant_categories, is_communication_card, card_categories, "order", is_active) VALUES ('${escapeStr(row.id)}', '${escapeStr(row.section)}', '${escapeStr(row.title)}', '${escapeStr(row.icon)}', ${row.is_special_link}, ${linkTo}, ${linkType}, ${row.is_restaurant_list}, ${restCats}, ${row.is_communication_card}, ${cardCats}, ${row.order}, ${row.is_active}) ON CONFLICT (id) DO UPDATE SET section=EXCLUDED.section, title=EXCLUDED.title, icon=EXCLUDED.icon, is_special_link=EXCLUDED.is_special_link, link_to=EXCLUDED.link_to, link_type=EXCLUDED.link_type, is_restaurant_list=EXCLUDED.is_restaurant_list, restaurant_categories=EXCLUDED.restaurant_categories, is_communication_card=EXCLUDED.is_communication_card, card_categories=EXCLUDED.card_categories, "order"=EXCLUDED."order", is_active=EXCLUDED.is_active;\n`;
  }
  
  fs.writeFileSync('premium_data_migration.sql', sql);
  console.log('Created premium_data_migration.sql');
  
  let cardsSql = '-- Communication Cards Migration for Production\n';
  cardsSql += '-- Run this in production database SQL tab\n\n';
  
  for (const row of cards.rows) {
    const image = row.image ? `'${escapeStr(row.image)}'` : 'NULL';
    cardsSql += `INSERT INTO communication_cards (id, category, korean, vietnamese, image, "order") VALUES ('${escapeStr(row.id)}', '${escapeStr(row.category)}', '${escapeStr(row.korean)}', '${escapeStr(row.vietnamese)}', ${image}, ${row.order}) ON CONFLICT (id) DO UPDATE SET category=EXCLUDED.category, korean=EXCLUDED.korean, vietnamese=EXCLUDED.vietnamese, image=EXCLUDED.image, "order"=EXCLUDED."order";\n`;
  }
  
  fs.writeFileSync('communication_cards_migration.sql', cardsSql);
  console.log('Created communication_cards_migration.sql with ' + cards.rows.length + ' cards');
  
  await client.end();
}

main().catch(console.error);
