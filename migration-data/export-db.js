const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function exportData() {
  const client = await pool.connect();
  try {
    // Export business registrations
    const bizResult = await client.query(`
      SELECT * FROM business_registrations ORDER BY id
    `);
    require('fs').writeFileSync(
      'migration-data/business_registrations_new.json',
      JSON.stringify(bizResult.rows, null, 2)
    );
    console.log('Exported', bizResult.rows.length, 'businesses');
    
    // Export categories
    const catResult = await client.query(`
      SELECT * FROM categories ORDER BY id
    `);
    require('fs').writeFileSync(
      'migration-data/categories_new.json', 
      JSON.stringify(catResult.rows, null, 2)
    );
    console.log('Exported', catResult.rows.length, 'categories');
    
    // Export premium guides
    const guideResult = await client.query(`
      SELECT * FROM premium_guides ORDER BY id
    `);
    require('fs').writeFileSync(
      'migration-data/premium_guides_new.json',
      JSON.stringify(guideResult.rows, null, 2)
    );
    console.log('Exported', guideResult.rows.length, 'guides');
    
  } finally {
    client.release();
    await pool.end();
  }
}

exportData().catch(console.error);
