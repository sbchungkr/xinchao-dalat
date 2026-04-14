import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, boolean, timestamp, jsonb, index, serial } from "drizzle-orm/pg-core";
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

// Users Table with OAuth support
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique(),
  password: text("password"),
  displayName: text("display_name"),
  profileImage: text("profile_image"),
  
  // OAuth fields
  providerType: text("provider_type").notNull().default("email"),
  providerId: text("provider_id"),
  
  // Role and Tier
  role: text("role").notNull().default("general"),
  tier: text("tier").notNull().default("premium"),
  status: text("status").notNull().default("active"),
  
  // Subscription
  subscriptionStatus: text("subscription_status").default("none"),
  subscriptionPlan: text("subscription_plan"), // 30day, 6month, 1year, lifetime
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  
  // Password management
  passwordLastChangedAt: timestamp("password_last_changed_at"),
  passwordChangeRemindedAt: timestamp("password_change_reminded_at"),
  
  // Security question for ID recovery
  securityQuestion: text("security_question"),
  securityAnswer: text("security_answer"),
  
  // Tracking
  lastLoginAt: timestamp("last_login_at"),
  lastLoginIp: text("last_login_ip"),
  lastLoginCountry: text("last_login_country"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Password Reset Tokens Table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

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
  expiresAt: timestamp("expires_at").notNull(),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  country: text("country"),
  lastActiveAt: timestamp("last_active_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("sessions_user_id_idx").on(table.userId),
  expiresAtIdx: index("sessions_expires_at_idx").on(table.expiresAt),
  userIdExpiresAtIdx: index("sessions_user_id_expires_at_idx").on(table.userId, table.expiresAt),
}));

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

// Business Profiles for business owners
export const businessProfiles = pgTable("business_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  businessName: text("business_name").notNull(),
  placeIds: text("place_ids").array(),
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
  exchangeRateId: varchar("exchange_rate_id"),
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

// Analytics Events
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(),
  userId: varchar("user_id"),
  sessionId: varchar("session_id"),
  placeId: varchar("place_id"),
  metadata: jsonb("metadata"),
  ipAddress: text("ip_address"),
  country: text("country"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("analytics_events_user_id_idx").on(table.userId),
  placeIdIdx: index("analytics_events_place_id_idx").on(table.placeId),
  createdAtIdx: index("analytics_events_created_at_idx").on(table.createdAt),
  eventTypeIdx: index("analytics_events_event_type_idx").on(table.eventType),
  userIdCreatedAtIdx: index("analytics_events_user_id_created_at_idx").on(table.userId, table.createdAt),
  placeIdCreatedAtIdx: index("analytics_events_place_id_created_at_idx").on(table.placeId, table.createdAt),
}));

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;

// Daily Traffic Stats (aggregated)
export const dailyTrafficStats = pgTable("daily_traffic_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  totalViews: integer("total_views").default(0),
  uniqueUsers: integer("unique_users").default(0),
  koreaUsers: integer("korea_users").default(0),
  vietnamUsers: integer("vietnam_users").default(0),
  otherUsers: integer("other_users").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  dateIdx: index("daily_traffic_stats_date_idx").on(table.date),
}));

export type DailyTrafficStat = typeof dailyTrafficStats.$inferSelect;

// Place Stats (per place analytics)
export const placeStats = pgTable("place_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  placeId: varchar("place_id").notNull(),
  date: text("date").notNull(),
  cardClicks: integer("card_clicks").default(0),
  detailViews: integer("detail_views").default(0),
  kakaoClicks: integer("kakao_clicks").default(0),
  mapClicks: integer("map_clicks").default(0),
  grabClicks: integer("grab_clicks").default(0),
  couponUses: integer("coupon_uses").default(0),
  reservationClicks: integer("reservation_clicks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  placeIdIdx: index("place_stats_place_id_idx").on(table.placeId),
  dateIdx: index("place_stats_date_idx").on(table.date),
  placeIdDateIdx: index("place_stats_place_id_date_idx").on(table.placeId, table.date),
}));

export type PlaceStat = typeof placeStats.$inferSelect;

// Coupon Usages
export const couponUsages = pgTable("coupon_usages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  placeId: varchar("place_id").notNull(),
  alertId: varchar("alert_id").notNull(),
  usedAt: timestamp("used_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("coupon_usages_user_id_idx").on(table.userId),
  placeIdIdx: index("coupon_usages_place_id_idx").on(table.placeId),
  userPlaceIdx: index("coupon_usages_user_place_idx").on(table.userId, table.placeId),
}));

export type CouponUsage = typeof couponUsages.$inferSelect;

// Subscriptions for premium users
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  planType: text("plan_type").notNull(),
  status: text("status").notNull().default("active"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelledAt: timestamp("cancelled_at"),
  provider: text("provider"),
  providerSubscriptionId: text("provider_subscription_id"),
  billingKey: text("billing_key"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("subscriptions_user_id_idx").on(table.userId),
  statusIdx: index("subscriptions_status_idx").on(table.status),
  userIdStatusIdx: index("subscriptions_user_id_status_idx").on(table.userId, table.status),
}));

export type Subscription = typeof subscriptions.$inferSelect;

// Payments for tracking transactions
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subscriptionId: varchar("subscription_id"),
  paymentType: text("payment_type"),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("KRW"),
  status: text("status").notNull(),
  provider: text("provider"),
  providerPaymentId: text("provider_payment_id"),
  providerOrderId: text("provider_order_id"),
  metadata: text("metadata"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("payments_user_id_idx").on(table.userId),
  statusIdx: index("payments_status_idx").on(table.status),
  createdAtIdx: index("payments_created_at_idx").on(table.createdAt),
}));

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Payment Types for different use cases
export const paymentTypes = ["subscription", "business_entry", "advertisement", "featured_listing", "premium_upgrade"] as const;
export type PaymentType = typeof paymentTypes[number];

// Advertisement Types
export const adTypes = ["banner_top", "banner_bottom", "featured_list", "category_highlight", "search_boost"] as const;
export type AdType = typeof adTypes[number];

// Ad Purchase Status
export const adPurchaseStatuses = ["pending_payment", "active", "expired", "cancelled", "refunded"] as const;
export type AdPurchaseStatus = typeof adPurchaseStatuses[number];

// Advertisement Purchases - 광고 구매 (단건 선불 결제)
export const adPurchases = pgTable("ad_purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  businessId: varchar("business_id"), // 광고할 업소 ID (businessRegistrations)
  paymentId: varchar("payment_id"), // 연결된 결제 ID
  
  // 광고 타입 및 설정
  adType: text("ad_type").notNull(), // banner_top, banner_bottom, featured_list, category_highlight, search_boost
  title: text("title").notNull(), // 광고 제목
  description: text("description"), // 광고 설명
  imageUrl: text("image_url"), // 배너 이미지 URL
  linkUrl: text("link_url"), // 클릭 시 이동 URL
  targetCategoryId: text("target_category_id"), // 타겟 카테고리 (특정 카테고리에만 노출)
  
  // 광고 기간
  duration: integer("duration").notNull(), // 광고 기간 (일수)
  startDate: timestamp("start_date"), // 광고 시작일 (결제 완료 후 설정)
  endDate: timestamp("end_date"), // 광고 종료일
  
  // 가격
  amount: integer("amount").notNull(), // 결제 금액 (KRW)
  
  // 상태
  status: text("status").notNull().default("pending_payment"), // pending_payment, active, expired, cancelled, refunded
  
  // 통계
  impressions: integer("impressions").default(0), // 노출 수
  clicks: integer("clicks").default(0), // 클릭 수
  
  // 추적
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  activatedAt: timestamp("activated_at"), // 광고 활성화 시점
}, (table) => ({
  userIdIdx: index("ad_purchases_user_id_idx").on(table.userId),
  businessIdIdx: index("ad_purchases_business_id_idx").on(table.businessId),
  statusIdx: index("ad_purchases_status_idx").on(table.status),
  adTypeIdx: index("ad_purchases_ad_type_idx").on(table.adType),
  endDateIdx: index("ad_purchases_end_date_idx").on(table.endDate),
}));

export const insertAdPurchaseSchema = createInsertSchema(adPurchases).omit({
  id: true,
  impressions: true,
  clicks: true,
  createdAt: true,
  updatedAt: true,
  activatedAt: true,
});

export type InsertAdPurchase = z.infer<typeof insertAdPurchaseSchema>;
export type AdPurchase = typeof adPurchases.$inferSelect;

// Business Entry Fee Plans - 입점비 플랜
export const businessEntryPlans = pgTable("business_entry_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // 플랜 이름 (기본, 스탠다드, 프리미엄)
  description: text("description"),
  amount: integer("amount").notNull(), // 가격 (KRW)
  duration: integer("duration").notNull(), // 기간 (일수)
  features: text("features").array(), // 포함 기능
  isFeatured: boolean("is_featured").default(false), // 메인 노출 여부
  isPremium: boolean("is_premium").default(false), // 프리미엄 섹션 노출 여부
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBusinessEntryPlanSchema = createInsertSchema(businessEntryPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertBusinessEntryPlan = z.infer<typeof insertBusinessEntryPlanSchema>;
export type BusinessEntryPlan = typeof businessEntryPlans.$inferSelect;

// Ad Price Plans - 광고 가격 플랜
export const adPricePlans = pgTable("ad_price_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adType: text("ad_type").notNull(), // banner_top, banner_bottom, featured_list, etc.
  name: text("name").notNull(), // 플랜 이름
  description: text("description"),
  amount: integer("amount").notNull(), // 가격 (KRW)
  duration: integer("duration").notNull(), // 기간 (일수)
  features: text("features").array(), // 포함 기능
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAdPricePlanSchema = createInsertSchema(adPricePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAdPricePlan = z.infer<typeof insertAdPricePlanSchema>;
export type AdPricePlan = typeof adPricePlans.$inferSelect;

// Pending Orders - 결제 대기 주문 (보안 검증용)
export const pendingOrders = pgTable("pending_orders", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull().unique(), // 토스페이먼츠 orderId
  userId: text("user_id").notNull(),
  paymentType: text("payment_type").notNull(), // advertisement, business_entry
  planId: text("plan_id"), // 플랜 ID (ad_price_plans 또는 business_entry_plans)
  amount: integer("amount").notNull(), // 결제 금액
  businessId: integer("business_id"), // 관련 비즈니스 ID
  adTitle: text("ad_title"), // 광고 제목
  adDescription: text("ad_description"),
  adLinkUrl: text("ad_link_url"),
  adImageUrl: text("ad_image_url"),
  targetCategoryId: text("target_category_id"),
  status: text("status").default("pending"), // pending, completed, expired, cancelled
  expiresAt: timestamp("expires_at").notNull(), // 주문 만료 시간 (30분)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPendingOrderSchema = createInsertSchema(pendingOrders).omit({
  id: true,
  createdAt: true,
});

export type InsertPendingOrder = z.infer<typeof insertPendingOrderSchema>;
export type PendingOrder = typeof pendingOrders.$inferSelect;

// Destinations Schema
export const destinations = pgTable("destinations", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  koreanName: text("korean_name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull(),
  reviews: integer("reviews").notNull(),
  category: text("category").notNull(),
  location: text("location").notNull(),
  openingHours: text("opening_hours"),
  entryFee: text("entry_fee"),
  tips: text("tips").array(),
});

export const insertDestinationSchema = createInsertSchema(destinations).omit({
  id: true,
});

export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = typeof destinations.$inferSelect;

// Restaurants Schema
export const restaurants = pgTable("restaurants", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  koreanName: text("korean_name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull(),
  reviews: integer("reviews").notNull(),
  cuisine: text("cuisine").notNull(),
  priceRange: text("price_range").notNull(),
  location: text("location").notNull(),
  openingHours: text("opening_hours"),
  mustTry: text("must_try").array(),
});

export const insertRestaurantSchema = createInsertSchema(restaurants).omit({
  id: true,
});

export type InsertRestaurant = z.infer<typeof insertRestaurantSchema>;
export type Restaurant = typeof restaurants.$inferSelect;

// Accommodations Schema
export const accommodations = pgTable("accommodations", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  koreanName: text("korean_name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  rating: real("rating").notNull(),
  reviews: integer("reviews").notNull(),
  type: text("type").notNull(),
  priceRange: text("price_range").notNull(),
  location: text("location").notNull(),
  amenities: text("amenities").array(),
  nearbyAttractions: text("nearby_attractions").array(),
});

export const insertAccommodationSchema = createInsertSchema(accommodations).omit({
  id: true,
});

export type InsertAccommodation = z.infer<typeof insertAccommodationSchema>;
export type Accommodation = typeof accommodations.$inferSelect;

// Exchange Rates Schema
export const exchangeRates = pgTable("exchange_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shopName: text("shop_name").notNull(),
  usdAmount: integer("usd_amount").default(100),
  usdToVnd: text("usd_to_vnd").notNull(),
  krwAmount: integer("krw_amount").default(50000),
  krwToVnd: text("krw_to_vnd").notNull(),
  transferRate: text("transfer_rate"),
  lastUpdated: text("last_updated"),
});

export type ExchangeRate = typeof exchangeRates.$inferSelect;

// Exchange Rate History
export const exchangeRateHistory = pgTable("exchange_rate_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  rate: real("rate").notNull(),
  source: text("source").default("market"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type ExchangeRateHistoryEntry = typeof exchangeRateHistory.$inferSelect;

// Shop-specific Exchange Rate History (for individual shops like Kim Gia)
export const shopExchangeRateHistory = pgTable("shop_exchange_rate_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shopName: text("shop_name").notNull(),
  usdToVnd: integer("usd_to_vnd").notNull(),
  krwToVnd: integer("krw_to_vnd").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow(),
}, (table) => ({
  shopNameIdx: index("shop_exchange_rate_history_shop_name_idx").on(table.shopName),
  recordedAtIdx: index("shop_exchange_rate_history_recorded_at_idx").on(table.recordedAt),
}));

export type ShopExchangeRateHistoryEntry = typeof shopExchangeRateHistory.$inferSelect;
export type InsertShopExchangeRateHistory = typeof shopExchangeRateHistory.$inferInsert;

// Business Inquiries
export const businessInquiries = pgTable("business_inquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  category: text("category").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("pending"),
  adminFeedback: text("admin_feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
}, (table) => ({
  userIdIdx: index("business_inquiries_user_id_idx").on(table.userId),
  statusIdx: index("business_inquiries_status_idx").on(table.status),
  createdAtIdx: index("business_inquiries_created_at_idx").on(table.createdAt),
}));

export const insertBusinessInquirySchema = createInsertSchema(businessInquiries).omit({
  id: true,
  status: true,
  adminFeedback: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertBusinessInquiry = z.infer<typeof insertBusinessInquirySchema>;
export type BusinessInquiry = typeof businessInquiries.$inferSelect;

// Premium Section Filters (sectionFilters from JSON)
export const premiumSectionFilters = pgTable("premium_section_filters", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertPremiumSectionFilterSchema = createInsertSchema(premiumSectionFilters);
export type InsertPremiumSectionFilter = z.infer<typeof insertPremiumSectionFilterSchema>;
export type PremiumSectionFilter = typeof premiumSectionFilters.$inferSelect;

// Premium Sections (legacy - keep for compatibility)
export const premiumSections = pgTable("premium_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  icon: text("icon"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export type PremiumSection = typeof premiumSections.$inferSelect;

// Premium Categories (main content categories)
export const premiumCategories = pgTable("premium_categories", {
  id: varchar("id").primaryKey(),
  section: text("section").notNull(),
  title: text("title").notNull(),
  icon: text("icon"),
  isSpecialLink: boolean("is_special_link").default(false),
  linkTo: text("link_to"),
  linkType: text("link_type"),
  isRestaurantList: boolean("is_restaurant_list").default(false),
  restaurantCategories: text("restaurant_categories").array(),
  isCommunicationCard: boolean("is_communication_card").default(false),
  cardCategories: text("card_categories").array(),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertPremiumCategorySchema = createInsertSchema(premiumCategories);
export type InsertPremiumCategory = z.infer<typeof insertPremiumCategorySchema>;
export type PremiumCategory = typeof premiumCategories.$inferSelect;

// Premium Items (items within categories)
export const premiumItems = pgTable("premium_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertPremiumItemSchema = createInsertSchema(premiumItems).omit({ id: true });
export type InsertPremiumItem = z.infer<typeof insertPremiumItemSchema>;
export type PremiumItem = typeof premiumItems.$inferSelect;

// Premium Barbershops (from JSON barbershops array)
export const premiumBarbershops = pgTable("premium_barbershops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menu: text("menu"),
  category: text("category"),
  mapUrl: text("map_url"),
  badge: text("badge"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertPremiumBarbershopSchema = createInsertSchema(premiumBarbershops).omit({ id: true });
export type InsertPremiumBarbershop = z.infer<typeof insertPremiumBarbershopSchema>;
export type PremiumBarbershop = typeof premiumBarbershops.$inferSelect;

// Premium Korean Restaurants (from JSON koreanRestaurants array)
export const premiumKoreanRestaurants = pgTable("premium_korean_restaurants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  menu: text("menu"),
  category: text("category"),
  mapUrl: text("map_url"),
  badge: text("badge"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertPremiumKoreanRestaurantSchema = createInsertSchema(premiumKoreanRestaurants).omit({ id: true });
export type InsertPremiumKoreanRestaurant = z.infer<typeof insertPremiumKoreanRestaurantSchema>;
export type PremiumKoreanRestaurant = typeof premiumKoreanRestaurants.$inferSelect;

// Communication Cards
export const communicationCards = pgTable("communication_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(),
  korean: text("korean").notNull(),
  vietnamese: text("vietnamese").notNull(),
  image: text("image"),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertCommunicationCardSchema = createInsertSchema(communicationCards).omit({ id: true });
export type InsertCommunicationCard = z.infer<typeof insertCommunicationCardSchema>;
export type CommunicationCard = typeof communicationCards.$inferSelect;

// Premium Guides - Text-based content with media (월간 다낭 생활, 여행 코스, 드라이브 루트 등)
export const premiumGuides = pgTable("premium_guides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").references(() => users.id), // Author of the guide
  categoryId: varchar("category_id"),
  guideType: text("guide_type").notNull(), // 'monthly', 'travel_course', 'drive_route', 'living_guide'
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  content: text("content"), // Main text content (rich text/markdown)
  summary: text("summary"), // Short summary for card display
  coverImage: text("cover_image"), // Main cover image path
  images: text("images").array(), // Array of image paths from App Storage
  videos: text("videos").array(), // Array of video paths from App Storage
  duration: text("duration"), // e.g. "2시간", "반나절"
  difficulty: text("difficulty"), // e.g. "쉬움", "보통", "어려움"
  highlights: text("highlights").array(), // Key highlights
  locations: jsonb("locations"), // Array of location objects with lat/lng
  tags: text("tags").array(),
  viewCount: integer("view_count").default(0),
  order: integer("order").default(0),
  isActive: boolean("is_active").default(true),
  isPremiumOnly: boolean("is_premium_only").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  guideTypeIdx: index("premium_guides_guide_type_idx").on(table.guideType),
  isActiveIdx: index("premium_guides_is_active_idx").on(table.isActive),
  categoryIdIdx: index("premium_guides_category_id_idx").on(table.categoryId),
  guideTypeActiveIdx: index("premium_guides_guide_type_active_idx").on(table.guideType, table.isActive),
}));

export const insertPremiumGuideSchema = createInsertSchema(premiumGuides).omit({
  id: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPremiumGuide = z.infer<typeof insertPremiumGuideSchema>;
export type PremiumGuide = typeof premiumGuides.$inferSelect;

// Business Registration Status
export const businessRegistrationStatuses = ["pending", "approved", "rejected", "suspended"] as const;
export type BusinessRegistrationStatus = typeof businessRegistrationStatuses[number];

// Business Origin Type - 업소 운영 유형 (한인업소/베트남업소/기타)
export const businessOrigins = ["korean", "vietnamese", "other"] as const;
export type BusinessOrigin = typeof businessOrigins[number];

// Business Registrations - 업소 등록 요청 및 승인된 업소 정보
export const businessRegistrations = pgTable("business_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // 업소 소유자
  
  // 기본 정보
  name: text("name").notNull(), // 업소 이름
  categoryId: text("category_id").notNull(), // 카테고리 ID (massage, restaurant 등)
  subcategoryId: text("subcategory_id"), // 서브카테고리 ID
  description: text("description"), // 업소 설명 (최대 200자)
  
  // 업소 운영 유형 (한인업소/베트남업소/기타)
  businessOrigin: text("business_origin").notNull().default("korean"), // korean, vietnamese, other
  
  // 이미지
  mainImage: text("main_image"), // 대표 사진 (카드 및 상단 이미지)
  galleryImages: text("gallery_images").array(), // 추가 사진 (최대 4장)
  
  // 서비스 배지 (최대 8개, 각 10자 이내)
  services: text("services").array(),
  
  // 메뉴/가격 정보
  menuTitle: text("menu_title"), // 메뉴 섹션 타이틀 (예: 추천메뉴, 대표메뉴, 서비스가격)
  menuItems: jsonb("menu_items"), // [{name: string, price: string}] 최대 5개
  
  // 연락처
  phone: text("phone"), // 전화번호 (베트남/한국)
  kakaoUrl: text("kakao_url"), // 카카오톡 오픈채팅 링크
  affiliateBusinessIds: text("affiliate_business_ids").array(), // 유튜버 제휴업체 ID 목록
  kakaoChannelUrl: text("kakao_channel_url"), // 카카오톡 채널 링크
  kakaoGroupUrl: text("kakao_group_url"), // 카카오톡 단톡방 링크
  zaloUrl: text("zalo_url"), // Zalo 링크
  naverCafeUrl: text("naver_cafe_url"), // 네이버 카페 링크
  youtubeUrl: text("youtube_url"), // 유튜브 채널 링크
  website: text("website"), // 홈페이지 (있는 경우만)
  deliverykUrl: text("delivery_k_url"), // 배달K 앱 링크 (식당 카테고리만)
  
  // 위치 정보
  address: text("address"), // 구글 주소
  mapUrl: text("map_url"), // 구글맵 URL
  gpsLocation: text("gps_location"), // GPS 좌표 (예: 16.0544, 108.2022)
  latitude: real("latitude"),
  longitude: real("longitude"),
  
  // 영업시간
  businessHours: jsonb("business_hours"), // {weekday: string, weekend: string, breakTime: string, holiday: string, emergencyClosure: string}
  
  // 업소 알림 (공지, 이벤트, 할인쿠폰)
  alerts: jsonb("alerts"), // [{id, type, title, message, details, discountRate, isActive}]
  
  // 상태 관리
  status: text("status").notNull().default("pending"), // pending, approved, rejected, suspended
  rejectionReason: text("rejection_reason"), // 거절 사유
  
  // 노출 설정
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false), // 메인화면 노출 업소 여부
  isPremium: boolean("is_premium").default(false), // 프리미엄화면 노출 업소 여부
  isPaid: boolean("is_paid").default(false), // 유료 입점 업소 여부
  order: integer("order").default(0),
  
  // 숫자 단축 ID (한국: 1001~, 베트남: 2001~, 기타: 3001~)
  shortId: integer("short_id").unique(),
  
  // 추적
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
  approvedBy: varchar("approved_by"),
}, (table) => ({
  userIdIdx: index("business_registrations_user_id_idx").on(table.userId),
  statusIdx: index("business_registrations_status_idx").on(table.status),
  categoryIdIdx: index("business_registrations_category_id_idx").on(table.categoryId),
  businessOriginIdx: index("business_registrations_business_origin_idx").on(table.businessOrigin),
  createdAtIdx: index("business_registrations_created_at_idx").on(table.createdAt),
  statusCategoryIdx: index("business_registrations_status_category_idx").on(table.status, table.categoryId),
  statusOriginIdx: index("business_registrations_status_origin_idx").on(table.status, table.businessOrigin),
  statusActiveIdx: index("business_registrations_status_active_idx").on(table.status, table.isActive),
  statusActiveCategoryIdx: index("business_registrations_status_active_category_idx").on(table.status, table.isActive, table.categoryId),
  statusActiveOriginIdx: index("business_registrations_status_active_origin_idx").on(table.status, table.isActive, table.businessOrigin),
  statusActiveOrderIdx: index("business_registrations_status_active_order_idx").on(table.status, table.isActive, table.order),
}));

export const insertBusinessRegistrationSchema = createInsertSchema(businessRegistrations).omit({
  id: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
  approvedAt: true,
  approvedBy: true,
});

export type InsertBusinessRegistration = z.infer<typeof insertBusinessRegistrationSchema>;
export type BusinessRegistration = typeof businessRegistrations.$inferSelect;

// Business Registration Claims - 기존 업소 소유권 요청
export const businessClaims = pgTable("business_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  businessId: varchar("business_id").notNull(), // businessRegistrations id
  verificationDocument: text("verification_document"), // 사업자등록증 등
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  processedAt: timestamp("processed_at"),
  processedBy: varchar("processed_by"),
});

export type BusinessClaim = typeof businessClaims.$inferSelect;

// Categories Table - 카테고리 관리 (places.json 대체)
export const categories = pgTable("categories", {
  id: varchar("id", { length: 50 }).primaryKey(), // massage, restaurant, korean, baekban 등
  name: text("name").notNull(), // 마사지&네일샵, 식당, 한식당, 백반 등
  icon: text("icon"), // Sparkles, Utensils 등 (Lucide 아이콘 이름)
  parentId: varchar("parent_id", { length: 50 }), // 부모 카테고리 ID (최상위면 null)
  level: integer("level").notNull().default(1), // 1: 최상위, 2: 서브, 3: 서브서브
  sortOrder: integer("sort_order").default(0), // 정렬 순서
  isActive: boolean("is_active").default(true),
  businessOrigin: text("business_origin").notNull().default("korean"), // korean, vietnamese - 한인업소/베트남업소 분리
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  parentIdIdx: index("categories_parent_id_idx").on(table.parentId),
  businessOriginIdx: index("categories_business_origin_idx").on(table.businessOrigin),
  levelIdx: index("categories_level_idx").on(table.level),
}));

export const insertCategorySchema = createInsertSchema(categories).omit({
  createdAt: true,
  updatedAt: true,
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

// Reservation Status
export const reservationStatuses = ["pending", "confirmed", "completed", "cancelled"] as const;
export type ReservationStatus = typeof reservationStatuses[number];

// Reservations Table - 예약 관리
export const reservations = pgTable("reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // 예약 고객
  businessId: varchar("business_id").notNull(), // 업소 ID (business_registrations)
  businessOwnerId: varchar("business_owner_id").notNull(), // 업소 사업자 ID
  
  // 예약자 정보
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  
  // 예약 정보
  reservationDate: text("reservation_date").notNull(), // YYYY-MM-DD
  reservationTime: text("reservation_time").notNull(), // HH:mm
  partySize: integer("party_size").notNull().default(1), // 인원수
  requestNote: text("request_note"), // 요청사항
  
  // 파트너 대리예약
  partnerId: varchar("partner_id"), // youtuber-seodori 등 파트너 ID
  
  // 상태
  status: text("status").notNull().default("pending"), // pending, confirmed, completed, cancelled
  
  // 리마인더
  reminderSentAt: timestamp("reminder_sent_at"), // 리마인더 발송 시간
  customerAction: text("customer_action"), // confirm, cancel (고객 응답)
  customerActionAt: timestamp("customer_action_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("reservations_user_id_idx").on(table.userId),
  businessIdIdx: index("reservations_business_id_idx").on(table.businessId),
  businessOwnerIdIdx: index("reservations_business_owner_id_idx").on(table.businessOwnerId),
  statusIdx: index("reservations_status_idx").on(table.status),
  reservationDateIdx: index("reservations_reservation_date_idx").on(table.reservationDate),
}));

export const insertReservationSchema = createInsertSchema(reservations).omit({
  id: true,
  reminderSentAt: true,
  customerAction: true,
  customerActionAt: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type Reservation = typeof reservations.$inferSelect;

// Notification Types
export const notificationTypes = ["reservation_new", "reservation_confirmed", "reservation_cancelled", "reservation_reminder", "reservation_customer_action", "system"] as const;
export type NotificationType = typeof notificationTypes[number];

// Notifications Table - 앱 내 알림
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // 알림 수신자
  
  type: text("type").notNull(), // notification type
  title: text("title").notNull(),
  message: text("message").notNull(),
  
  // 관련 데이터 참조
  relatedId: varchar("related_id"), // 예약 ID 등
  relatedType: text("related_type"), // reservation, business 등
  
  // 상태
  isRead: boolean("is_read").default(false),
  readAt: timestamp("read_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("notifications_user_id_idx").on(table.userId),
  isReadIdx: index("notifications_is_read_idx").on(table.isRead),
  userIdIsReadIdx: index("notifications_user_id_is_read_idx").on(table.userId, table.isRead),
  createdAtIdx: index("notifications_created_at_idx").on(table.createdAt),
}));

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  isRead: true,
  readAt: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// News Articles - insidevina.com 뉴스 클리핑
export const newsArticles = pgTable("news_articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rank: integer("rank").notNull(), // 1-5 순위
  title: text("title").notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  source: text("source").notNull().default("insidevina.com"),
  fetchedAt: timestamp("fetched_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  rankIdx: index("news_articles_rank_idx").on(table.rank),
  fetchedAtIdx: index("news_articles_fetched_at_idx").on(table.fetchedAt),
}));

export const insertNewsArticleSchema = createInsertSchema(newsArticles).omit({
  id: true,
  createdAt: true,
});

export type InsertNewsArticle = z.infer<typeof insertNewsArticleSchema>;
export type NewsArticle = typeof newsArticles.$inferSelect;

// Announcement Target Types
export const announcementTargets = ["all", "guest", "general", "premium", "business"] as const;
export type AnnouncementTarget = typeof announcementTargets[number];

// Announcement Types
export const announcementTypes = ["urgent", "warning", "info", "event"] as const;
export type AnnouncementType = typeof announcementTypes[number];

// Announcements - 긴급공지 시스템
export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  linkText: text("link_text"),
  type: text("type").notNull().default("info"), // urgent, warning, info, event
  target: text("target").notNull().default("all"), // all, guest, general, premium, business
  startAt: timestamp("start_at").defaultNow(),
  endAt: timestamp("end_at"),
  isActive: boolean("is_active").notNull().default(true),
  priority: integer("priority").notNull().default(0), // higher = more important
  viewCount: integer("view_count").notNull().default(0),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  isActiveIdx: index("announcements_is_active_idx").on(table.isActive),
  targetIdx: index("announcements_target_idx").on(table.target),
  startAtIdx: index("announcements_start_at_idx").on(table.startAt),
  endAtIdx: index("announcements_end_at_idx").on(table.endAt),
}));

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcements.$inferSelect;

// Embassy Notice Sources
export const embassyNoticeSources = ["embassy", "consulate"] as const;
export type EmbassyNoticeSource = typeof embassyNoticeSources[number];

// Embassy Notices - 대사관/영사관 공지
export const embassyNotices = pgTable("embassy_notices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  source: text("source").notNull(), // embassy (주 베트남 대사관), consulate (주다낭총영사관)
  originalUrl: text("original_url").notNull(), // 외교부 원본 링크
  publishedAt: timestamp("published_at").notNull(), // 원본 공지 게시일
  isPinned: boolean("is_pinned").notNull().default(false), // 상단 고정 여부
  isActive: boolean("is_active").notNull().default(true),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  sourceIdx: index("embassy_notices_source_idx").on(table.source),
  isActiveIdx: index("embassy_notices_is_active_idx").on(table.isActive),
  publishedAtIdx: index("embassy_notices_published_at_idx").on(table.publishedAt),
  isPinnedIdx: index("embassy_notices_is_pinned_idx").on(table.isPinned),
}));

export const insertEmbassyNoticeSchema = createInsertSchema(embassyNotices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEmbassyNotice = z.infer<typeof insertEmbassyNoticeSchema>;
export type EmbassyNotice = typeof embassyNotices.$inferSelect;

// Community Board Categories
export const communityCategories = [
  "free",      // 자유게시판
  "travel",    // 여행정보
  "shopping",  // 쇼핑정보
  "living",    // 생활정보
  "recommend", // 추천업소
  "sports",    // 스포츠/취미
  "learning",  // 학습
  "festival",  // 축제/이벤트
  "realestate",// 부동산
  "community", // 커뮤니티
  "nightlife", // 유흥정보
  "companion", // 동행/모임
  "fleamarket",// 벼룩시장
  "qna",       // 묻고답하기
] as const;
export type CommunityCategory = typeof communityCategories[number];

// Community Posts - 자유게시판/커뮤니티 글
// Fleamarket Types (콩마켓 거래 유형)
export const fleamarketTypes = ["free_share", "sell", "buy"] as const;
export type FleamarketType = typeof fleamarketTypes[number];

export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postNumber: integer("post_number").unique(), // 순차 번호 (URL용)
  category: text("category").notNull().default("free"),
  subcategory: text("subcategory"), // 추천업소 하위 카테고리 (restaurant, cafe, massage)
  fleamarketType: text("fleamarket_type"), // 콩마켓 거래 유형 (free_share, sell, buy)
  isCompleted: boolean("is_completed").notNull().default(false), // 거래완료 여부
  title: text("title").notNull(),
  content: text("content"),
  coverImage: text("cover_image"),
  images: text("images").array(),
  authorId: varchar("author_id").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").default("general"), // admin, sub_admin, business, general
  isPinned: boolean("is_pinned").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  postNumberIdx: index("community_posts_post_number_idx").on(table.postNumber),
  categoryIdx: index("community_posts_category_idx").on(table.category),
  subcategoryIdx: index("community_posts_subcategory_idx").on(table.subcategory),
  fleamarketTypeIdx: index("community_posts_fleamarket_type_idx").on(table.fleamarketType),
  isCompletedIdx: index("community_posts_is_completed_idx").on(table.isCompleted),
  authorIdIdx: index("community_posts_author_id_idx").on(table.authorId),
  isPinnedIdx: index("community_posts_is_pinned_idx").on(table.isPinned),
  isActiveIdx: index("community_posts_is_active_idx").on(table.isActive),
  createdAtIdx: index("community_posts_created_at_idx").on(table.createdAt),
}));

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  postNumber: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;

// Community Comments Table (supports nested replies)
export const communityComments = pgTable("community_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull(),
  parentId: varchar("parent_id"), // null for top-level comments, comment id for replies
  content: text("content").notNull(),
  authorId: varchar("author_id").notNull(),
  authorName: text("author_name").notNull(),
  isDeleted: boolean("is_deleted").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  postIdIdx: index("community_comments_post_id_idx").on(table.postId),
  parentIdIdx: index("community_comments_parent_id_idx").on(table.parentId),
  authorIdIdx: index("community_comments_author_id_idx").on(table.authorId),
  createdAtIdx: index("community_comments_created_at_idx").on(table.createdAt),
}));

export const insertCommunityCommentSchema = createInsertSchema(communityComments).omit({
  id: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCommunityComment = z.infer<typeof insertCommunityCommentSchema>;
export type CommunityComment = typeof communityComments.$inferSelect;

// Partner Board Posts Table (사업자 회원 전용 게시판)
export const partnerBoardPosts = pgTable("partner_board_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content"),
  coverImage: text("cover_image"),
  authorId: varchar("author_id").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull().default("admin"), // admin, sub_admin
  isPinned: boolean("is_pinned").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  authorIdIdx: index("partner_board_posts_author_id_idx").on(table.authorId),
  isPinnedIdx: index("partner_board_posts_is_pinned_idx").on(table.isPinned),
  isActiveIdx: index("partner_board_posts_is_active_idx").on(table.isActive),
  createdAtIdx: index("partner_board_posts_created_at_idx").on(table.createdAt),
}));

export const insertPartnerBoardPostSchema = createInsertSchema(partnerBoardPosts).omit({
  id: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPartnerBoardPost = z.infer<typeof insertPartnerBoardPostSchema>;
export type PartnerBoardPost = typeof partnerBoardPosts.$inferSelect;

// User Saved Items Table (My List - synced across devices)
export const userSavedItems = pgTable("user_saved_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  itemId: text("item_id").notNull(), // Original item ID (spot-1, exchange-2, custom-xxx, etc.)
  name: text("name").notNull(),
  type: text("type").notNull(), // spot, restaurant, hotel, exchange, card, atm, place, tip, premium, custom, info, emergency, airport
  category: text("category"),
  image: text("image"),
  mapUrl: text("map_url"),
  address: text("address"),
  memo: text("memo"),
  visitCount: integer("visit_count").default(0),
  latitude: real("latitude"),
  longitude: real("longitude"),
  isCustom: boolean("is_custom").default(false),
  url: text("url"), // For info items
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("user_saved_items_user_id_idx").on(table.userId),
  itemIdIdx: index("user_saved_items_item_id_idx").on(table.itemId),
  typeIdx: index("user_saved_items_type_idx").on(table.type),
  userIdItemIdIdx: index("user_saved_items_user_id_item_id_idx").on(table.userId, table.itemId),
}));

export const insertUserSavedItemSchema = createInsertSchema(userSavedItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserSavedItem = z.infer<typeof insertUserSavedItemSchema>;
export type UserSavedItem = typeof userSavedItems.$inferSelect;

// User Category Memos Table (category-level notes)
export const userCategoryMemos = pgTable("user_category_memos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  category: text("category").notNull(), // The category/type key
  memo: text("memo"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("user_category_memos_user_id_idx").on(table.userId),
  userIdCategoryIdx: index("user_category_memos_user_id_category_idx").on(table.userId, table.category),
}));

export const insertUserCategoryMemoSchema = createInsertSchema(userCategoryMemos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserCategoryMemo = z.infer<typeof insertUserCategoryMemoSchema>;
export type UserCategoryMemo = typeof userCategoryMemos.$inferSelect;

// User Checklist Table (for cross-device sync)
export const userChecklist = pgTable("user_checklist", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  checkedItems: jsonb("checked_items").default({}).notNull(), // { "1": true, "2": false, ... }
  memo: text("memo"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("user_checklist_user_id_idx").on(table.userId),
}));

export const insertUserChecklistSchema = createInsertSchema(userChecklist).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema for checklist update requests (partial, stricter boolean map validation)
export const updateUserChecklistSchema = z.object({
  checkedItems: z.record(z.string(), z.boolean()).optional(),
  memo: z.string().optional(),
}).strict();

export type InsertUserChecklist = z.infer<typeof insertUserChecklistSchema>;
export type UpdateUserChecklist = z.infer<typeof updateUserChecklistSchema>;
export type UserChecklist = typeof userChecklist.$inferSelect;

// User Itineraries Table (for cross-device sync)
export const userItineraries = pgTable("user_itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  templateId: text("template_id"),
  nights: integer("nights").notNull(),
  days: integer("days").notNull(),
  startDate: text("start_date"),
  endDate: text("end_date"),
  daysData: jsonb("days_data").default([]).notNull(), // Array of ItineraryDay
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("user_itineraries_user_id_idx").on(table.userId),
}));

export const insertUserItinerarySchema = createInsertSchema(userItineraries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserItinerary = z.infer<typeof insertUserItinerarySchema>;
export type UserItinerary = typeof userItineraries.$inferSelect;

// Sales Leads Table (영업 관리)
export const salesLeadStatuses = ["미방문", "상담중", "긍정적", "보류", "거절", "계약완료"] as const;
export type SalesLeadStatus = typeof salesLeadStatuses[number];

export const salesLeadInterestLevels = ["상", "중", "하"] as const;
export type SalesLeadInterestLevel = typeof salesLeadInterestLevels[number];

export const salesLeads = pgTable("sales_leads", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  businessName: text("business_name").notNull(),
  description: text("description").default(""),
  address: text("address").default(""),
  area: text("area").default(""),
  contactPhone: text("contact_phone").default(""),
  contactKakao: text("contact_kakao").default(""),
  contactZalo: text("contact_zalo").default(""),
  contactPerson: text("contact_person").default(""),
  contactPosition: text("contact_position").default(""),
  isKoreanOwned: boolean("is_korean_owned").default(false),
  visitCount: integer("visit_count").default(0),
  lastVisitDate: text("last_visit_date"),
  salesMethod: text("sales_method").default(""),
  consultationNotes: text("consultation_notes").default(""),
  proposedPlan: text("proposed_plan").default(""),
  proposedAmount: text("proposed_amount").default(""),
  status: text("status").default("미방문").notNull(),
  interestLevel: text("interest_level").default(""),
  rejectionReason: text("rejection_reason").default(""),
  followUpAction: text("follow_up_action").default(""),
  nextContactDate: text("next_contact_date"),
  contractDate: text("contract_date"),
  contractPlan: text("contract_plan").default(""),
  contractAmount: text("contract_amount").default(""),
  paymentStatus: text("payment_status").default(""),
  isRegistered: boolean("is_registered").default(false),
  memo: text("memo").default(""),
  priority: text("priority").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  categoryIdx: index("sales_leads_category_idx").on(table.category),
  statusIdx: index("sales_leads_status_idx").on(table.status),
}));

export const insertSalesLeadSchema = createInsertSchema(salesLeads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSalesLead = z.infer<typeof insertSalesLeadSchema>;
export type SalesLead = typeof salesLeads.$inferSelect;

// Partner Managers Table - 파트너 관리자 (예: 서도리 채널 담당자)
export const partnerManagers = pgTable("partner_managers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // 관리자 user ID
  partnerId: varchar("partner_id").notNull(), // youtuber-seodori 등 파트너 ID
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userPartnerIdx: index("partner_managers_user_partner_idx").on(table.userId, table.partnerId),
}));

export const insertPartnerManagerSchema = createInsertSchema(partnerManagers).omit({
  id: true,
  createdAt: true,
});

export type InsertPartnerManager = z.infer<typeof insertPartnerManagerSchema>;
export type PartnerManager = typeof partnerManagers.$inferSelect;

// Partner Profiles Table - 파트너 (유튜버, 네이버카페 등)
export const partnerProfiles = pgTable("partner_profiles", {
  id: varchar("id").primaryKey(), // e.g. "youtuber-seodori"
  type: text("type").notNull(), // navercafe | youtuber | etc.
  name: text("name").notNull(),
  image: text("image"),
  color: text("color").default("#6C63FF"),
  discountRate: text("discount_rate"),
  discountNote: text("discount_note"),
  youtubeUrl: text("youtube_url"),
  subscriberText: text("subscriber_text"), // e.g. "구독자 2.06만명"
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPartnerProfileSchema = createInsertSchema(partnerProfiles).omit({ createdAt: true, updatedAt: true });
export type InsertPartnerProfile = z.infer<typeof insertPartnerProfileSchema>;
export type PartnerProfile = typeof partnerProfiles.$inferSelect;

// Partner Affiliate Businesses Table - 파트너-업소 제휴 관계
export const partnerAffiliateBusinesses = pgTable("partner_affiliate_businesses", {
  id: serial("id").primaryKey(),
  partnerId: varchar("partner_id").notNull(), // FK → partner_profiles.id
  businessId: varchar("business_id").notNull(), // business_registrations.id or short_id str
  discountRate: text("discount_rate"),
  note: text("note"),
  raw: boolean("raw").default(false), // true이면 discountRate를 그대로 표시
  badges: jsonb("badges"), // [{label, rate}] 형태
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  partnerBusinessIdx: index("partner_affiliate_partner_business_idx").on(table.partnerId, table.businessId),
}));

export const insertPartnerAffiliateBusinessSchema = createInsertSchema(partnerAffiliateBusinesses).omit({ id: true, createdAt: true });
export type InsertPartnerAffiliateBusiness = z.infer<typeof insertPartnerAffiliateBusinessSchema>;
export type PartnerAffiliateBusiness = typeof partnerAffiliateBusinesses.$inferSelect;

// Re-export chat models for OpenAI integration
export * from "./models/chat";
