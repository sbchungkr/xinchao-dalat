import { db } from "./db";
import {
  premiumSections,
  premiumCategories,
  premiumItems,
  premiumBarbershops,
  premiumKoreanRestaurants,
  communicationCards,
} from "@shared/schema";
import premiumData from "../client/src/data/premium-data.json";

async function migratePremiumData() {
  console.log("Starting premium data migration...");

  try {
    // 1. Migrate Section Filters
    console.log("\n1. Migrating section filters...");
    const sectionFilters = premiumData.sectionFilters;
    for (let i = 0; i < sectionFilters.length; i++) {
      const section = sectionFilters[i];
      await db.insert(premiumSections).values({
        id: section.id,
        title: section.title,
        icon: section.icon,
        sortOrder: i,
      }).onConflictDoNothing();
    }
    console.log(`   Inserted ${sectionFilters.length} sections`);

    // 2. Migrate Categories
    console.log("\n2. Migrating categories...");
    const categories = premiumData.categories;
    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i] as any;
      await db.insert(premiumCategories).values({
        id: cat.id,
        title: cat.title,
        icon: cat.icon,
        section: cat.section,
        isSpecialLink: cat.isSpecialLink || false,
        linkTo: cat.linkTo || null,
        linkType: cat.linkType || null,
        isRestaurantList: cat.isRestaurantList || false,
        isCommunicationCard: cat.isCommunicationCard || false,
        restaurantCategories: cat.restaurantCategories || null,
        cardCategories: cat.cardCategories || null,
        sortOrder: i,
      }).onConflictDoNothing();

      // 3. Migrate Items for each category
      if (cat.items && Array.isArray(cat.items) && !cat.isRestaurantList && !cat.isCommunicationCard) {
        for (let j = 0; j < cat.items.length; j++) {
          const item = cat.items[j];
          await db.insert(premiumItems).values({
            categoryId: cat.id,
            title: item.title,
            description: item.description,
            sortOrder: j,
          });
        }
        console.log(`   Category "${cat.title}": ${cat.items.length} items`);
      }

      // 4. Migrate Barbershops
      if (cat.id === "barbershops" && cat.restaurants) {
        console.log("\n3. Migrating barbershops...");
        for (let j = 0; j < cat.restaurants.length; j++) {
          const shop = cat.restaurants[j];
          await db.insert(premiumBarbershops).values({
            name: shop.name,
            menu: shop.menu || null,
            category: shop.category,
            mapUrl: shop.mapUrl || null,
            badge: shop.badge || null,
            sortOrder: j,
          });
        }
        console.log(`   Inserted ${cat.restaurants.length} barbershops`);
      }

      // 5. Migrate Korean Restaurants
      if (cat.id === "korean-restaurants" && cat.restaurants) {
        console.log("\n4. Migrating Korean restaurants...");
        for (let j = 0; j < cat.restaurants.length; j++) {
          const restaurant = cat.restaurants[j];
          await db.insert(premiumKoreanRestaurants).values({
            name: restaurant.name,
            menu: restaurant.menu || null,
            category: restaurant.category,
            mapUrl: restaurant.mapUrl || null,
            badge: restaurant.badge || null,
            sortOrder: j,
          });
        }
        console.log(`   Inserted ${cat.restaurants.length} Korean restaurants`);
      }

      // 6. Migrate Communication Cards
      if (cat.isCommunicationCard && cat.cards) {
        console.log("\n5. Migrating communication cards...");
        const cards = cat.cards as Record<string, any[]>;
        let totalCards = 0;
        for (const [category, cardList] of Object.entries(cards)) {
          if (Array.isArray(cardList)) {
            for (let j = 0; j < cardList.length; j++) {
              const card = cardList[j];
              await db.insert(communicationCards).values({
                category: category,
                korean: card.korean,
                vietnamese: card.vietnamese,
                image: card.image || null,
                sortOrder: j,
              });
              totalCards++;
            }
            console.log(`   Category "${category}": ${cardList.length} cards`);
          }
        }
        console.log(`   Total communication cards: ${totalCards}`);
      }
    }

    console.log(`\n   Total categories: ${categories.length}`);

    console.log("\n=== Migration completed successfully! ===");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

migratePremiumData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
