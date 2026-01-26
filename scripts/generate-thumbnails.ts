import { db } from "../server/db";
import { businessRegistrations } from "../shared/schema";
import { objectStorageClient } from "../server/replit_integrations/object_storage/objectStorage";
import sharp from "sharp";

async function generateThumbnails() {
  console.log("[Thumbnail Migration] Starting...");
  
  const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
  const privateDirParts = privateDir.split("/").filter(Boolean);
  const bucketName = privateDirParts[0];
  const prefix = privateDirParts.slice(1).join("/");
  
  if (!bucketName) {
    console.error("[Thumbnail Migration] Error: PRIVATE_OBJECT_DIR not set");
    process.exit(1);
  }
  
  console.log(`[Thumbnail Migration] Bucket: ${bucketName}, Prefix: ${prefix}`);
  
  const bucket = objectStorageClient.bucket(bucketName);
  
  const businesses = await db.select().from(businessRegistrations);
  console.log(`[Thumbnail Migration] Found ${businesses.length} businesses`);
  
  let processed = 0;
  let skipped = 0;
  let errors = 0;
  
  const processImage = async (imageUrl: string) => {
    if (!imageUrl.includes('/objects/uploads/')) {
      return { status: 'skipped', reason: 'not object storage' };
    }
    
    const match = imageUrl.match(/\/objects\/(.+)$/);
    if (!match) {
      return { status: 'skipped', reason: 'invalid url format' };
    }
    
    const objectName = match[1];
    
    let thumbObjectName: string;
    const hasExtension = /\.[^.]+$/.test(objectName);
    
    if (hasExtension) {
      thumbObjectName = objectName.replace(/(\.[^.]+)$/, '_thumb$1');
    } else {
      thumbObjectName = `${objectName}_thumb`;
    }
    
    const fullObjectName = prefix ? `${prefix}/${objectName}` : objectName;
    const fullThumbObjectName = prefix ? `${prefix}/${thumbObjectName}` : thumbObjectName;
    
    const [thumbExists] = await bucket.file(fullThumbObjectName).exists();
    if (thumbExists) {
      return { status: 'skipped', reason: 'thumbnail exists' };
    }
    
    try {
      const [originalBuffer] = await bucket.file(fullObjectName).download();
      
      const thumbnailBuffer = await sharp(originalBuffer)
        .resize(200, 200, { fit: "cover" })
        .jpeg({ quality: 75 })
        .toBuffer();
      
      const thumbFile = bucket.file(fullThumbObjectName);
      await thumbFile.save(thumbnailBuffer, {
        contentType: "image/jpeg",
        metadata: { isThumbnail: "true" },
      });
      
      return { status: 'success', thumbName: thumbObjectName };
    } catch (err) {
      return { status: 'error', error: String(err) };
    }
  };
  
  for (const biz of businesses) {
    if (biz.mainImage && typeof biz.mainImage === 'string') {
      const result = await processImage(biz.mainImage);
      if (result.status === 'success') {
        processed++;
        console.log(`  Created: ${result.thumbName}`);
      } else if (result.status === 'error') {
        errors++;
        console.log(`  Error: ${biz.mainImage} - ${result.error}`);
      } else {
        skipped++;
      }
    }
    
    const galleryImages = biz.galleryImages as string[] | null;
    if (galleryImages && galleryImages.length > 0) {
      for (const imageUrl of galleryImages) {
        const result = await processImage(imageUrl);
        if (result.status === 'success') {
          processed++;
          console.log(`  Created: ${result.thumbName}`);
        } else if (result.status === 'error') {
          errors++;
          console.log(`  Error: ${imageUrl} - ${result.error}`);
        } else {
          skipped++;
        }
      }
    }
  }
  
  console.log(`\n[Thumbnail Migration] Complete!`);
  console.log(`  Processed: ${processed}`);
  console.log(`  Skipped: ${skipped}`);
  console.log(`  Errors: ${errors}`);
  
  process.exit(0);
}

generateThumbnails().catch(err => {
  console.error("[Thumbnail Migration] Fatal error:", err);
  process.exit(1);
});
