import { db } from "./db";
import {
  premiumSectionFilters,
  premiumCategories,
  premiumItems,
  premiumBarbershops,
  premiumKoreanRestaurants,
  communicationCards,
} from "@shared/schema";
import premiumData from "./premium-data.json";

interface PremiumDataJson {
  sectionFilters: Array<{ id: string; title: string; icon: string }>;
  categories: Array<{
    id: string;
    title: string;
    icon: string;
    section: string;
    isSpecialLink?: boolean;
    linkTo?: string;
    linkType?: string;
    isRestaurantList?: boolean;
    restaurantCategories?: string[];
    isCommunicationCard?: boolean;
    cardCategories?: string[];
    items?: Array<{ title: string; description?: string }>;
    barbershops?: Array<{ name: string; menu?: string; category?: string; mapUrl?: string; badge?: string }>;
    restaurants?: Array<{ name: string; menu?: string; category?: string; mapUrl?: string; badge?: string }>;
    cards?: Record<string, Array<{ korean: string; vietnamese: string; image?: string }>>;
  }>;
}

export async function migratePremiumDataToDatabase() {
  const data = premiumData as PremiumDataJson;
  console.log("Starting premium data migration...");

  try {
    await db.delete(premiumSectionFilters);
    await db.delete(premiumItems);
    await db.delete(premiumCategories);
    await db.delete(premiumBarbershops);
    await db.delete(premiumKoreanRestaurants);
    await db.delete(communicationCards);
    console.log("Cleared existing data");

    for (let i = 0; i < data.sectionFilters.length; i++) {
      const filter = data.sectionFilters[i];
      await db.insert(premiumSectionFilters).values({
        id: filter.id,
        name: filter.title,
        icon: filter.icon,
        order: i,
        isActive: true,
      });
    }
    console.log(`Inserted ${data.sectionFilters.length} section filters`);

    let categoryOrder = 0;
    for (const cat of data.categories) {
      await db.insert(premiumCategories).values({
        id: cat.id,
        section: cat.section,
        title: cat.title,
        icon: cat.icon,
        isSpecialLink: cat.isSpecialLink || false,
        linkTo: cat.linkTo || null,
        linkType: cat.linkType || null,
        isRestaurantList: cat.isRestaurantList || false,
        restaurantCategories: cat.restaurantCategories || null,
        isCommunicationCard: cat.isCommunicationCard || false,
        cardCategories: cat.cardCategories || null,
        order: categoryOrder++,
        isActive: true,
      });

      if (cat.items && !cat.isRestaurantList && !cat.isCommunicationCard) {
        for (let j = 0; j < cat.items.length; j++) {
          const item = cat.items[j];
          await db.insert(premiumItems).values({
            categoryId: cat.id,
            title: item.title,
            description: item.description || null,
            order: j,
            isActive: true,
          });
        }
      }

      if (cat.id === "barbershops" && cat.barbershops) {
        for (let j = 0; j < cat.barbershops.length; j++) {
          const shop = cat.barbershops[j];
          await db.insert(premiumBarbershops).values({
            name: shop.name,
            menu: shop.menu || null,
            category: shop.category || null,
            mapUrl: shop.mapUrl || null,
            badge: shop.badge || null,
            order: j,
            isActive: true,
          });
        }
        console.log(`Inserted ${cat.barbershops.length} barbershops`);
      }

      if (cat.id === "korean-restaurants" && cat.restaurants) {
        for (let j = 0; j < cat.restaurants.length; j++) {
          const rest = cat.restaurants[j];
          await db.insert(premiumKoreanRestaurants).values({
            name: rest.name,
            menu: rest.menu || null,
            category: rest.category || null,
            mapUrl: rest.mapUrl || null,
            badge: rest.badge || null,
            order: j,
            isActive: true,
          });
        }
        console.log(`Inserted ${cat.restaurants.length} korean restaurants`);
      }

      if (cat.id === "communication-cards" && cat.cards) {
        let cardOrder = 0;
        for (const [category, cards] of Object.entries(cat.cards)) {
          for (const card of cards) {
            await db.insert(communicationCards).values({
              category: category,
              korean: card.korean,
              vietnamese: card.vietnamese,
              image: card.image || null,
              order: cardOrder++,
              isActive: true,
            });
          }
        }
        console.log(`Inserted ${cardOrder} communication cards`);
      }
    }
    console.log(`Inserted ${data.categories.length} categories`);

    console.log("Premium data migration completed successfully!");
    return { success: true };
  } catch (error) {
    console.error("Migration error:", error);
    throw error;
  }
}

const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  migratePremiumDataToDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
