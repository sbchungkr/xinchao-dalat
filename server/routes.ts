import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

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

  return httpServer;
}
