const { Client } = require('pg');
const fs = require('fs');

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  
  const result = await client.query(
    'SELECT id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at FROM community_posts ORDER BY created_at'
  );
  
  const posts = result.rows;
  const batchSize = 5;
  const totalBatches = Math.ceil(posts.length / batchSize);
  
  for (let batch = 0; batch < totalBatches; batch++) {
    const start = batch * batchSize;
    const end = Math.min(start + batchSize, posts.length);
    const batchPosts = posts.slice(start, end);
    
    let sql = '-- Batch ' + (batch + 1) + '/' + totalBatches + ' (Posts ' + (start + 1) + '-' + end + ')\n';
    sql += '-- Run this in production database SQL tab\n\n';
    
    for (const post of batchPosts) {
      const escapeStr = (s) => s ? s.replace(/'/g, "''") : '';
      
      // Convert images array to proper PostgreSQL array format
      let imagesArray = 'ARRAY[]::text[]';
      if (post.images && Array.isArray(post.images) && post.images.length > 0) {
        const escaped = post.images.map(img => "'" + escapeStr(img) + "'").join(', ');
        imagesArray = 'ARRAY[' + escaped + ']::text[]';
      }
      
      sql += 'INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)\n';
      sql += 'VALUES (\n';
      sql += "  '" + escapeStr(post.id) + "',\n";
      sql += "  '" + escapeStr(post.category) + "',\n";
      sql += "  '" + escapeStr(post.title) + "',\n";
      sql += "  '" + escapeStr(post.content) + "',\n";
      sql += "  '" + escapeStr(post.cover_image || '') + "',\n";
      sql += '  ' + imagesArray + ',\n';
      sql += "  '" + escapeStr(post.author_id) + "',\n";
      sql += "  '" + escapeStr(post.author_name) + "',\n";
      sql += '  ' + post.is_pinned + ',\n';
      sql += '  ' + post.is_active + ',\n';
      sql += '  ' + (post.view_count || 0) + ',\n';
      sql += "  '" + post.created_at.toISOString() + "',\n";
      sql += "  '" + post.updated_at.toISOString() + "'\n";
      sql += ') ON CONFLICT (id) DO UPDATE SET\n';
      sql += '  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,\n';
      sql += '  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,\n';
      sql += '  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,\n';
      sql += '  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;\n\n';
    }
    
    fs.writeFileSync('community_posts_batch_' + (batch + 1) + '.sql', sql);
    console.log('Created batch ' + (batch + 1) + ': posts ' + (start + 1) + '-' + end);
  }
  
  console.log('\nTotal: ' + posts.length + ' posts in ' + totalBatches + ' files');
  await client.end();
}

main().catch(console.error);
