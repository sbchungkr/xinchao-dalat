import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { premiumSections, premiumCategories, premiumItems, premiumBarbershops, premiumKoreanRestaurants, communicationCards } from "@shared/schema";
import { eq, asc } from "drizzle-orm";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/destinations", async (req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch destinations" });
    }
  });

  app.get("/api/destinations/:id", async (req, res) => {
    try {
      const destination = await storage.getDestination(req.params.id);
      if (!destination) {
        return res.status(404).json({ error: "Destination not found" });
      }
      res.json(destination);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch destination" });
    }
  });

  app.get("/api/restaurants", async (req, res) => {
    try {
      const restaurants = await storage.getRestaurants();
      res.json(restaurants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch restaurants" });
    }
  });

  app.get("/api/restaurants/:id", async (req, res) => {
    try {
      const restaurant = await storage.getRestaurant(req.params.id);
      if (!restaurant) {
        return res.status(404).json({ error: "Restaurant not found" });
      }
      res.json(restaurant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch restaurant" });
    }
  });

  app.get("/api/accommodations", async (req, res) => {
    try {
      const accommodations = await storage.getAccommodations();
      res.json(accommodations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accommodations" });
    }
  });

  app.get("/api/accommodations/:id", async (req, res) => {
    try {
      const accommodation = await storage.getAccommodation(req.params.id);
      if (!accommodation) {
        return res.status(404).json({ error: "Accommodation not found" });
      }
      res.json(accommodation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch accommodation" });
    }
  });

  app.get("/api/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exchange rates" });
    }
  });

  app.put("/api/exchange-rates", async (req, res) => {
    try {
      const { shopName, usdAmount, usdToVnd, krwAmount, krwToVnd, lastUpdated } = req.body;
      if (!shopName || !usdToVnd || !krwToVnd || !lastUpdated) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const rate = await storage.upsertExchangeRate({
        shopName,
        usdAmount: usdAmount || 100,
        usdToVnd,
        krwAmount: krwAmount || 50000,
        krwToVnd,
        lastUpdated,
      });
      res.json(rate);
    } catch (error) {
      res.status(500).json({ error: "Failed to update exchange rate" });
    }
  });

  app.get("/api/business-inquiries", async (req, res) => {
    try {
      const inquiries = await storage.getBusinessInquiries();
      res.json(inquiries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/business-inquiries/:id", async (req, res) => {
    try {
      const inquiry = await storage.getBusinessInquiry(req.params.id);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiry" });
    }
  });

  app.post("/api/business-inquiries", async (req, res) => {
    try {
      const { category, title, content, contactEmail, contactPhone } = req.body;
      if (!category || !title || !content) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const inquiry = await storage.createBusinessInquiry({
        category,
        title,
        content,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
      });
      res.status(201).json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create inquiry" });
    }
  });

  app.patch("/api/business-inquiries/:id/feedback", async (req, res) => {
    try {
      const { feedback } = req.body;
      if (!feedback) {
        return res.status(400).json({ error: "Feedback is required" });
      }
      const inquiry = await storage.updateBusinessInquiryFeedback(req.params.id, feedback);
      if (!inquiry) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to update feedback" });
    }
  });

  // Premium Content API Endpoints
  
  // Get all premium sections (filters)
  app.get("/api/premium/sections", async (req, res) => {
    try {
      const sections = await db.select().from(premiumSections).orderBy(asc(premiumSections.sortOrder));
      res.json(sections);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch premium sections" });
    }
  });

  // Get all categories (optionally filtered by section)
  app.get("/api/premium/categories", async (req, res) => {
    try {
      const { sectionId } = req.query;
      let categories;
      if (sectionId) {
        categories = await db.select().from(premiumCategories)
          .where(eq(premiumCategories.section, String(sectionId)))
          .orderBy(asc(premiumCategories.sortOrder));
      } else {
        categories = await db.select().from(premiumCategories)
          .orderBy(asc(premiumCategories.sortOrder));
      }
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch premium categories" });
    }
  });

  // Get items for a specific category
  app.get("/api/premium/categories/:categoryId/items", async (req, res) => {
    try {
      const items = await db.select().from(premiumItems)
        .where(eq(premiumItems.categoryId, req.params.categoryId))
        .orderBy(asc(premiumItems.sortOrder));
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch premium items" });
    }
  });

  // Get all barbershops
  app.get("/api/premium/barbershops", async (req, res) => {
    try {
      const barbershops = await db.select().from(premiumBarbershops)
        .orderBy(asc(premiumBarbershops.sortOrder));
      res.json(barbershops);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch barbershops" });
    }
  });

  // Get all Korean restaurants
  app.get("/api/premium/korean-restaurants", async (req, res) => {
    try {
      const restaurants = await db.select().from(premiumKoreanRestaurants)
        .orderBy(asc(premiumKoreanRestaurants.sortOrder));
      res.json(restaurants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Korean restaurants" });
    }
  });

  // Get communication cards (optionally filtered by category)
  app.get("/api/premium/communication-cards", async (req, res) => {
    try {
      const { category } = req.query;
      let cards;
      if (category) {
        cards = await db.select().from(communicationCards)
          .where(eq(communicationCards.category, String(category)))
          .orderBy(asc(communicationCards.sortOrder));
      } else {
        cards = await db.select().from(communicationCards)
          .orderBy(asc(communicationCards.sortOrder));
      }
      res.json(cards);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch communication cards" });
    }
  });

  // Get full premium data structure (for backward compatibility)
  app.get("/api/premium/data", async (req, res) => {
    try {
      const sections = await db.select().from(premiumSections).orderBy(asc(premiumSections.sortOrder));
      const categories = await db.select().from(premiumCategories).orderBy(asc(premiumCategories.sortOrder));
      const items = await db.select().from(premiumItems).orderBy(asc(premiumItems.sortOrder));
      const barbershops = await db.select().from(premiumBarbershops).orderBy(asc(premiumBarbershops.sortOrder));
      const koreanRestaurants = await db.select().from(premiumKoreanRestaurants).orderBy(asc(premiumKoreanRestaurants.sortOrder));
      const cards = await db.select().from(communicationCards).orderBy(asc(communicationCards.sortOrder));
      
      // Transform to format matching frontend expectations
      const sectionFilters = sections.map(s => ({
        id: s.id,
        name: s.title,
        icon: s.icon
      }));
      
      const categoriesWithItems = categories.map(cat => ({
        id: cat.id,
        title: cat.title,
        icon: cat.icon,
        section: cat.section,
        isSpecialLink: cat.isSpecialLink,
        linkTo: cat.linkTo,
        linkType: cat.linkType,
        isRestaurantList: cat.isRestaurantList,
        isCommunicationCard: cat.isCommunicationCard,
        restaurantCategories: cat.restaurantCategories,
        cardCategories: cat.cardCategories,
        expanded: false,
        items: items.filter(item => item.categoryId === cat.id).map(item => ({
          title: item.title,
          content: item.description
        }))
      }));
      
      const barbershopList = barbershops.map(b => ({
        name: b.name,
        menu: b.menu,
        category: b.category,
        mapUrl: b.mapUrl,
        badge: b.badge
      }));
      
      const restaurantList = koreanRestaurants.map(r => ({
        name: r.name,
        category: r.category,
        menu: r.menu,
        mapUrl: r.mapUrl,
        badge: r.badge
      }));
      
      // Group communication cards by category
      const cardsByCategory: Record<string, any[]> = {};
      cards.forEach(card => {
        if (!cardsByCategory[card.category]) {
          cardsByCategory[card.category] = [];
        }
        cardsByCategory[card.category].push({
          korean: card.korean,
          vietnamese: card.vietnamese,
          image: card.image
        });
      });
      
      res.json({
        sectionFilters,
        categories: categoriesWithItems,
        barbershops: barbershopList,
        koreanRestaurants: restaurantList,
        communicationCards: cardsByCategory
      });
    } catch (error) {
      console.error("Failed to fetch premium data:", error);
      res.status(500).json({ error: "Failed to fetch premium data" });
    }
  });

  return httpServer;
}
