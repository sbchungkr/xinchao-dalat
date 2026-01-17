import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const THUMB_WIDTH = 400;
const THUMB_QUALITY = 80;
const SOURCE_DIR = 'attached_assets';
const THUMB_DIR = 'attached_assets/thumbnails';

const cardImages = [
  'thumb_01_1768683552434.jpg',
  '다운로드_1768686176845.jpeg',
  'Vietnamese-Currency-1_1768687843245.png',
  'stock_images/airport_terminal_arr_0b7ece18.jpg',
  'b4a12d1d608341cf8f3cfca61fd751a4_1768683413920.webp',
  'stock_images/travel_planning_map__f5f388b7.jpg',
  'da-nang-vietnam-nightlife-09_1686936400_1768687807822.webp',
  'premium_1768685864477.jpg',
  'image_1768686255091.png',
  'image_1768686537346.png'
];

async function generateThumbnails() {
  if (!fs.existsSync(THUMB_DIR)) {
    fs.mkdirSync(THUMB_DIR, { recursive: true });
  }

  console.log('Generating thumbnails...\n');

  for (const imagePath of cardImages) {
    const sourcePath = path.join(SOURCE_DIR, imagePath);
    const fileName = path.basename(imagePath, path.extname(imagePath));
    const thumbPath = path.join(THUMB_DIR, `${fileName}_thumb.webp`);

    try {
      if (!fs.existsSync(sourcePath)) {
        console.log(`⚠️  Source not found: ${sourcePath}`);
        continue;
      }

      const originalStats = fs.statSync(sourcePath);
      const originalSize = (originalStats.size / 1024).toFixed(1);

      await sharp(sourcePath)
        .resize(THUMB_WIDTH, null, { withoutEnlargement: true })
        .webp({ quality: THUMB_QUALITY })
        .toFile(thumbPath);

      const thumbStats = fs.statSync(thumbPath);
      const thumbSize = (thumbStats.size / 1024).toFixed(1);
      const reduction = ((1 - thumbStats.size / originalStats.size) * 100).toFixed(0);

      console.log(`✅ ${fileName}`);
      console.log(`   Original: ${originalSize}KB → Thumbnail: ${thumbSize}KB (${reduction}% smaller)\n`);
    } catch (error) {
      console.error(`❌ Error processing ${imagePath}:`, error.message);
    }
  }

  console.log('Done! Thumbnails saved to:', THUMB_DIR);
}

generateThumbnails();
