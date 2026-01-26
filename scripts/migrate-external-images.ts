import { db } from "../server/db";
import { businessRegistrations } from "../shared/schema";
import { objectStorageClient } from "../server/replit_integrations/object_storage/objectStorage";
import sharp from "sharp";
import { eq } from "drizzle-orm";
import crypto from "crypto";

async function migrateExternalImages() {
  console.log("[Image Migration] Starting external image migration...");
  
  const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
  const privateDirParts = privateDir.split("/").filter(Boolean);
  const bucketName = privateDirParts[0];
  const prefix = privateDirParts.slice(1).join("/");
  
  if (!bucketName) {
    console.error("[Image Migration] Error: PRIVATE_OBJECT_DIR not set");
    process.exit(1);
  }
  
  console.log(`[Image Migration] Bucket: ${bucketName}, Prefix: ${prefix}`);
  
  const bucket = objectStorageClient.bucket(bucketName);
  
  const businesses = await db.select().from(businessRegistrations);
  console.log(`[Image Migration] Found ${businesses.length} businesses`);
  
  let processed = 0;
  let skipped = 0;
  let errors = 0;
  
  for (const biz of businesses) {
    if (!biz.mainImage) {
      skipped++;
      continue;
    }
    
    // Skip if already using Object Storage
    if (biz.mainImage.includes('/objects/uploads/')) {
      skipped++;
      continue;
    }
    
    // Only process external URLs (http/https)
    if (!biz.mainImage.startsWith('http://') && !biz.mainImage.startsWith('https://')) {
      skipped++;
      continue;
    }
    
    try {
      console.log(`  Processing: ${biz.name} (${biz.mainImage.substring(0, 50)}...)`);
      
      // Download the external image
      const response = await fetch(biz.mainImage);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const originalBuffer = Buffer.from(arrayBuffer);
      
      // Generate UUID for the new image
      const objectId = crypto.randomUUID();
      
      // Create optimized main image (800px)
      const optimizedBuffer = await sharp(originalBuffer)
        .resize(800, 800, { 
          fit: "inside", 
          withoutEnlargement: true 
        })
        .jpeg({ quality: 80 })
        .toBuffer();
      
      // Create thumbnail (200px)
      const thumbnailBuffer = await sharp(originalBuffer)
        .resize(200, 200, { 
          fit: "cover"
        })
        .jpeg({ quality: 75 })
        .toBuffer();
      
      const objectName = `uploads/${objectId}.jpg`;
      const thumbObjectName = `uploads/${objectId}_thumb.jpg`;
      
      const fullObjectName = prefix ? `${prefix}/${objectName}` : objectName;
      const fullThumbObjectName = prefix ? `${prefix}/${thumbObjectName}` : thumbObjectName;
      
      // Save main image
      const file = bucket.file(fullObjectName);
      await file.save(optimizedBuffer, {
        contentType: "image/jpeg",
        metadata: {
          originalUrl: biz.mainImage,
          businessId: biz.id,
        },
      });
      
      // Save thumbnail
      const thumbFile = bucket.file(fullThumbObjectName);
      await thumbFile.save(thumbnailBuffer, {
        contentType: "image/jpeg",
        metadata: {
          isThumbnail: "true",
        },
      });
      
      // Update database with new URL
      const newImageUrl = `/objects/${objectName}`;
      await db.update(businessRegistrations)
        .set({ mainImage: newImageUrl })
        .where(eq(businessRegistrations.id, biz.id));
      
      console.log(`    ✓ Migrated to: ${newImageUrl}`);
      processed++;
      
    } catch (err) {
      console.log(`    ✗ Error: ${err}`);
      errors++;
    }
  }
  
  console.log(`\n[Image Migration] Complete!`);
  console.log(`  Processed: ${processed}`);
  console.log(`  Skipped: ${skipped}`);
  console.log(`  Errors: ${errors}`);
  
  process.exit(0);
}

migrateExternalImages().catch(err => {
  console.error("[Image Migration] Fatal error:", err);
  process.exit(1);
});
