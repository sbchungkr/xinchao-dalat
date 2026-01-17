import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const THUMB_WIDTH = 400;
const THUMB_QUALITY = 80;
const SOURCE_DIR = 'attached_assets';
const THUMB_DIR = 'attached_assets/thumbnails';

const spotImages = [
  '한시장_1766918297380.jpg',
  '핑크성당_1766918317369.webp',
  '용다리_1766918328508.jpg',
  '한강유람선_1766918333679.jpg',
  '미케비치_1766918344466.webp',
  '선짜야시장_1766918356696.jpeg',
  '영응사_1766918366938.jpg',
  '바나힐_1766918371227.jpg',
  '오행산_1766918378345.jpg',
  '안방비치_1766918383751.jpg',
  '바구니배_1766918396528.jpg',
  '호이안올드타운_1766918408887.jpg',
  '소원배_1766918421058.jpg',
  '미카즈키온천_1766918427816.jpg',
  '핫스프링파크_1766918431636.jpg',
  '미선유적지_1766918441358.jpg'
];

async function generateThumbnails() {
  if (!fs.existsSync(THUMB_DIR)) {
    fs.mkdirSync(THUMB_DIR, { recursive: true });
  }

  console.log('Generating spot thumbnails...\n');
  let totalOriginal = 0;
  let totalThumb = 0;

  for (const imagePath of spotImages) {
    const sourcePath = path.join(SOURCE_DIR, imagePath);
    const fileName = path.basename(imagePath, path.extname(imagePath));
    const thumbPath = path.join(THUMB_DIR, `${fileName}_thumb.webp`);

    try {
      if (!fs.existsSync(sourcePath)) {
        console.log(`⚠️  Source not found: ${sourcePath}`);
        continue;
      }

      const originalStats = fs.statSync(sourcePath);
      const originalSize = originalStats.size / 1024;
      totalOriginal += originalSize;

      await sharp(sourcePath)
        .resize(THUMB_WIDTH, null, { withoutEnlargement: true })
        .webp({ quality: THUMB_QUALITY })
        .toFile(thumbPath);

      const thumbStats = fs.statSync(thumbPath);
      const thumbSize = thumbStats.size / 1024;
      totalThumb += thumbSize;
      const reduction = ((1 - thumbStats.size / originalStats.size) * 100).toFixed(0);

      console.log(`✅ ${fileName}`);
      console.log(`   ${originalSize.toFixed(1)}KB → ${thumbSize.toFixed(1)}KB (${reduction}% smaller)\n`);
    } catch (error) {
      console.error(`❌ Error processing ${imagePath}:`, error.message);
    }
  }

  console.log('='.repeat(50));
  console.log(`Total: ${totalOriginal.toFixed(0)}KB → ${totalThumb.toFixed(0)}KB (${((1 - totalThumb/totalOriginal) * 100).toFixed(0)}% smaller)`);
  console.log('Done! Thumbnails saved to:', THUMB_DIR);
}

generateThumbnails();
