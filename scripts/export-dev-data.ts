import { db } from "../server/db";
import { 
  businessRegistrations, 
  categories, 
  users,
  premiumGuides,
  premiumSections,
  premiumItems,
  premiumCategories,
  premiumSectionFilters,
  premiumKoreanRestaurants,
  premiumBarbershops
} from "../shared/schema";
import * as fs from "fs";
import * as path from "path";

async function exportData() {
  console.log("Starting data export from development database...\n");
  
  const exportDir = path.join(process.cwd(), "migration-data");
  if (!fs.existsSync(exportDir)) {
    fs.mkdirSync(exportDir, { recursive: true });
  }
  
  try {
    // Export business registrations
    console.log("Exporting business_registrations...");
    const businesses = await db.select().from(businessRegistrations);
    fs.writeFileSync(
      path.join(exportDir, "business_registrations.json"),
      JSON.stringify(businesses, null, 2)
    );
    console.log(`  - Exported ${businesses.length} business registrations`);
    
    // Export categories
    console.log("Exporting categories...");
    const cats = await db.select().from(categories);
    fs.writeFileSync(
      path.join(exportDir, "categories.json"),
      JSON.stringify(cats, null, 2)
    );
    console.log(`  - Exported ${cats.length} categories`);
    
    // Export users (admin accounts)
    console.log("Exporting users...");
    const userList = await db.select().from(users);
    fs.writeFileSync(
      path.join(exportDir, "users.json"),
      JSON.stringify(userList, null, 2)
    );
    console.log(`  - Exported ${userList.length} users`);
    
    // Export premium guides
    console.log("Exporting premium_guides...");
    const guides = await db.select().from(premiumGuides);
    fs.writeFileSync(
      path.join(exportDir, "premium_guides.json"),
      JSON.stringify(guides, null, 2)
    );
    console.log(`  - Exported ${guides.length} premium guides`);
    
    // Export premium sections
    console.log("Exporting premium_sections...");
    const sections = await db.select().from(premiumSections);
    fs.writeFileSync(
      path.join(exportDir, "premium_sections.json"),
      JSON.stringify(sections, null, 2)
    );
    console.log(`  - Exported ${sections.length} premium sections`);
    
    // Export premium items
    console.log("Exporting premium_items...");
    const items = await db.select().from(premiumItems);
    fs.writeFileSync(
      path.join(exportDir, "premium_items.json"),
      JSON.stringify(items, null, 2)
    );
    console.log(`  - Exported ${items.length} premium items`);
    
    // Export premium categories
    console.log("Exporting premium_categories...");
    const premCats = await db.select().from(premiumCategories);
    fs.writeFileSync(
      path.join(exportDir, "premium_categories.json"),
      JSON.stringify(premCats, null, 2)
    );
    console.log(`  - Exported ${premCats.length} premium categories`);
    
    // Export premium section filters
    console.log("Exporting premium_section_filters...");
    const filters = await db.select().from(premiumSectionFilters);
    fs.writeFileSync(
      path.join(exportDir, "premium_section_filters.json"),
      JSON.stringify(filters, null, 2)
    );
    console.log(`  - Exported ${filters.length} premium section filters`);
    
    // Export premium korean restaurants
    console.log("Exporting premium_korean_restaurants...");
    const koreanRests = await db.select().from(premiumKoreanRestaurants);
    fs.writeFileSync(
      path.join(exportDir, "premium_korean_restaurants.json"),
      JSON.stringify(koreanRests, null, 2)
    );
    console.log(`  - Exported ${koreanRests.length} premium korean restaurants`);
    
    // Export premium barbershops
    console.log("Exporting premium_barbershops...");
    const barbershops = await db.select().from(premiumBarbershops);
    fs.writeFileSync(
      path.join(exportDir, "premium_barbershops.json"),
      JSON.stringify(barbershops, null, 2)
    );
    console.log(`  - Exported ${barbershops.length} premium barbershops`);
    
    console.log("\n✅ Data export completed!");
    console.log(`📁 Files saved to: ${exportDir}`);
    console.log("\nNext steps:");
    console.log("1. Commit and push these JSON files to your repository");
    console.log("2. Deploy (publish) the app to production");
    console.log("3. Access: https://xinchao.co.kr/api/admin/migrate-from-json");
    console.log("   (You must be logged in as admin)");
    
  } catch (error) {
    console.error("Export failed:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

exportData();
