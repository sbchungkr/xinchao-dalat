import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User Roles Enum
export const userRoles = ["general", "business", "exchange", "subadmin", "admin"] as const;
export type UserRole = typeof userRoles[number];

// User Tiers Enum (subscription levels)
export const userTiers = ["guest", "free", "premium"] as const;
export type UserTier = typeof userTiers[number];

// Auth Provider Enum
export const authProviders = ["google", "kakao", "email"] as const;
export type AuthProvider = typeof authProviders[number];

// Extended Users Table with OAuth support
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique(),
  displayName: text("display_name"),
  profileImage: text("profile_image"),
  
  // OAuth fields
  providerType: text("provider_type").notNull().default("email"), // google, kakao, email
  providerId: text("provider_id"), // OAuth provider's user ID
  
  // Role and Tier
  role: text("role").notNull().default("general"), // general, business, exchange, subadmin, admin
  tier: text("tier").notNull().default("free"), // guest, free, premium
  
  // Subscription
  subscriptionStatus: text("subscription_status").default("none"), // none, active, cancelled, expired
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  
  // Legacy fields for backward compatibility
  username: text("username").unique(),
  password: text("password"),
  
  // Tracking
  lastLoginAt: timestamp("last_login_at"),
  lastLoginIp: text("last_login_ip"),
  lastLoginCountry: text("last_login_country"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  status: text("status").notNull().default("active"), // active, suspended, deleted
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Sessions Table for authentication
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  token: text("token").notNull().unique(),
  refreshToken: text("refresh_token"),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  country: text("country"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
  lastActiveAt: true,
});

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

// Business Profiles for business owners
export const businessProfiles = pgTable("business_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  businessName: text("business_name").notNull(),
  placeIds: text("place_ids").array(), // Array of place IDs they manage
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBusinessProfileSchema = createInsertSchema(businessProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessProfile = z.infer<typeof insertBusinessProfileSchema>;
export type BusinessProfile = typeof businessProfiles.$inferSelect;

// Exchange Profiles for exchange shop owners
export const exchangeProfiles = pgTable("exchange_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  shopName: text("shop_name").notNull(),
  exchangeRateId: varchar("exchange_rate_id"), // Link to exchange_rates table
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertExchangeProfileSchema = createInsertSchema(exchangeProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertExchangeProfile = z.infer<typeof insertExchangeProfileSchema>;
export type ExchangeProfile = typeof exchangeProfiles.$inferSelect;

// Analytics Events Table
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(), // page_view, card_click, detail_view, kakao_click, map_click, grab_click, coupon_use
  userId: varchar("user_id"), // nullable for anonymous users
  sessionId: varchar("session_id"),
  placeId: varchar("place_id"), // for place-related events
  metadata: jsonb("metadata"), // additional event data
  ipAddress: text("ip_address"),
  country: text("country"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

// Daily Traffic Stats (aggregated)
export const dailyTrafficStats = pgTable("daily_traffic_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(), // YYYY-MM-DD format
  pageViews: integer("page_views").notNull().default(0),
  uniqueVisitors: integer("unique_visitors").notNull().default(0),
  registeredUsers: integer("registered_users").notNull().default(0),
  countryStats: jsonb("country_stats"), // { "KR": 50, "VN": 120, "OTHER": 10 }
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDailyTrafficStatsSchema = createInsertSchema(dailyTrafficStats).omit({
  id: true,
  createdAt: true,
});

export type InsertDailyTrafficStats = z.infer<typeof insertDailyTrafficStatsSchema>;
export type DailyTrafficStats = typeof dailyTrafficStats.$inferSelect;

// Place Stats (aggregated per place)
export const placeStats = pgTable("place_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  placeId: varchar("place_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD format
  cardClicks: integer("card_clicks").notNull().default(0),
  detailViews: integer("detail_views").notNull().default(0),
  kakaoClicks: integer("kakao_clicks").notNull().default(0),
  mapClicks: integer("map_clicks").notNull().default(0),
  grabClicks: integer("grab_clicks").notNull().default(0),
  couponUses: integer("coupon_uses").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPlaceStatsSchema = createInsertSchema(placeStats).omit({
  id: true,
  createdAt: true,
});

export type InsertPlaceStats = z.infer<typeof insertPlaceStatsSchema>;
export type PlaceStats = typeof placeStats.$inferSelect;

// Payments Table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  paymentType: text("payment_type").notNull(), // one_time, subscription
  amount: integer("amount").notNull(), // in KRW
  currency: text("currency").notNull().default("KRW"),
  status: text("status").notNull().default("pending"), // pending, completed, failed, refunded
  provider: text("provider").notNull().default("tosspayments"), // tosspayments
  providerPaymentId: text("provider_payment_id"), // Toss payment key
  providerOrderId: text("provider_order_id"),
  metadata: jsonb("metadata"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Subscriptions Table
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  planType: text("plan_type").notNull().default("monthly"), // monthly, yearly
  status: text("status").notNull().default("active"), // active, cancelled, expired, paused
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelledAt: timestamp("cancelled_at"),
  provider: text("provider").notNull().default("tosspayments"),
  providerSubscriptionId: text("provider_subscription_id"),
  billingKey: text("billing_key"), // For recurring payments
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;

// Coupons Table (for tracking coupon usage)
export const couponUsages = pgTable("coupon_usages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  placeId: varchar("place_id").notNull(),
  alertId: text("alert_id").notNull(), // Reference to the coupon alert
  usedAt: timestamp("used_at").defaultNow(),
});

export const insertCouponUsageSchema = createInsertSchema(couponUsages).omit({
  id: true,
  usedAt: true,
});

export type InsertCouponUsage = z.infer<typeof insertCouponUsageSchema>;
export type CouponUsage = typeof couponUsages.$inferSelect;

export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameKo: text("name_ko").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull().default(4.5),
  reviewCount: integer("review_count").notNull().default(0),
  price: integer("price"),
  address: text("address").notNull(),
  featured: boolean("featured").default(false),
});

export const insertDestinationSchema = createInsertSchema(destinations).omit({
  id: true,
});

export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = typeof destinations.$inferSelect;

export const restaurants = pgTable("restaurants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameKo: text("name_ko").notNull(),
  description: text("description").notNull(),
  cuisine: text("cuisine").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull().default(4.5),
  reviewCount: integer("review_count").notNull().default(0),
  priceRange: text("price_range").notNull(),
  address: text("address").notNull(),
  featured: boolean("featured").default(false),
});

export const insertRestaurantSchema = createInsertSchema(restaurants).omit({
  id: true,
});

export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type Restaurant = typeof restaurants.$inferSelect;

export const accommodations = pgTable("accommodations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameKo: text("name_ko").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull().default(4.5),
  reviewCount: integer("review_count").notNull().default(0),
  pricePerNight: integer("price_per_night").notNull(),
  address: text("address").notNull(),
  amenities: text("amenities").array(),
  featured: boolean("featured").default(false),
});

export const insertAccommodationSchema = createInsertSchema(accommodations).omit({
  id: true,
});

export type InsertAccommodation = z.infer<typeof insertAccommodationSchema>;
export type Accommodation = typeof accommodations.$inferSelect;

export type Category = {
  id: string;
  name: string;
  nameKo: string;
  icon: string;
  count: number;
};

export const exchangeRates = pgTable("exchange_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shopName: text("shop_name").notNull(),
  usdAmount: integer("usd_amount").notNull().default(100),
  usdToVnd: text("usd_to_vnd").notNull(),
  krwAmount: integer("krw_amount").notNull().default(50000),
  krwToVnd: text("krw_to_vnd").notNull(),
  lastUpdated: text("last_updated").notNull(),
});

export const insertExchangeRateSchema = createInsertSchema(exchangeRates).omit({
  id: true,
});

export type InsertExchangeRate = z.infer<typeof insertExchangeRateSchema>;
export type ExchangeRate = typeof exchangeRates.$inferSelect;

export const exchangeRateHistory = pgTable("exchange_rate_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shopName: text("shop_name").notNull(),
  usdToVnd: integer("usd_to_vnd").notNull(),
  krwToVnd: integer("krw_to_vnd").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const insertExchangeRateHistorySchema = createInsertSchema(exchangeRateHistory).omit({
  id: true,
  recordedAt: true,
});

export type InsertExchangeRateHistory = z.infer<typeof insertExchangeRateHistorySchema>;
export type ExchangeRateHistory = typeof exchangeRateHistory.$inferSelect;

export const businessInquiries = pgTable("business_inquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("pending"),
  adminFeedback: text("admin_feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBusinessInquirySchema = createInsertSchema(businessInquiries).omit({
  id: true,
  status: true,
  adminFeedback: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessInquiry = z.infer<typeof insertBusinessInquirySchema>;
export type BusinessInquiry = typeof businessInquiries.$inferSelect;

// Premium Section Filters (여행코스, 생활필수, 건강여가 등)
export const premiumSections = pgTable("premium_sections", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  icon: text("icon").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPremiumSectionSchema = createInsertSchema(premiumSections);
export type InsertPremiumSection = z.infer<typeof insertPremiumSectionSchema>;
export type PremiumSection = typeof premiumSections.$inferSelect;

// Premium Categories (카테고리 목록)
export const premiumCategories = pgTable("premium_categories", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  icon: text("icon").notNull(),
  section: text("section").notNull(),
  isSpecialLink: boolean("is_special_link").default(false),
  linkTo: text("link_to"),
  linkType: text("link_type"),
  isRestaurantList: boolean("is_restaurant_list").default(false),
  isCommunicationCard: boolean("is_communication_card").default(false),
  restaurantCategories: text("restaurant_categories").array(),
  cardCategories: text("card_categories").array(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPremiumCategorySchema = createInsertSchema(premiumCategories);
export type InsertPremiumCategory = z.infer<typeof insertPremiumCategorySchema>;
export type PremiumCategory = typeof premiumCategories.$inferSelect;

// Premium Items (각 카테고리의 아이템)
export const premiumItems = pgTable("premium_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPremiumItemSchema = createInsertSchema(premiumItems).omit({
  id: true,
});
export type InsertPremiumItem = z.infer<typeof insertPremiumItemSchema>;
export type PremiumItem = typeof premiumItems.$inferSelect;

// Premium Barbershops (이발소)
export const premiumBarbershops = pgTable("premium_barbershops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menu: text("menu"),
  category: text("category").notNull(),
  mapUrl: text("map_url"),
  badge: text("badge"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPremiumBarbershopSchema = createInsertSchema(premiumBarbershops).omit({
  id: true,
});
export type InsertPremiumBarbershop = z.infer<typeof insertPremiumBarbershopSchema>;
export type PremiumBarbershop = typeof premiumBarbershops.$inferSelect;

// Premium Korean Restaurants (한식 맛집)
export const premiumKoreanRestaurants = pgTable("premium_korean_restaurants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menu: text("menu"),
  category: text("category").notNull(),
  mapUrl: text("map_url"),
  badge: text("badge"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertPremiumKoreanRestaurantSchema = createInsertSchema(premiumKoreanRestaurants).omit({
  id: true,
});
export type InsertPremiumKoreanRestaurant = z.infer<typeof insertPremiumKoreanRestaurantSchema>;
export type PremiumKoreanRestaurant = typeof premiumKoreanRestaurants.$inferSelect;

// Communication Cards (소통카드)
export const communicationCards = pgTable("communication_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  korean: text("korean").notNull(),
  vietnamese: text("vietnamese").notNull(),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertCommunicationCardSchema = createInsertSchema(communicationCards).omit({
  id: true,
});
export type InsertCommunicationCard = z.infer<typeof insertCommunicationCardSchema>;
export type CommunicationCard = typeof communicationCards.$inferSelect;
