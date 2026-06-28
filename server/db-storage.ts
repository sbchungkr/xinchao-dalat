import { db } from "./db";
import { eq, and, gte, lte, lt, like, or, desc, asc, sql, count } from "drizzle-orm";
import { 
  users, sessions, businessProfiles, exchangeProfiles, 
  analyticsEvents, dailyTrafficStats, placeStats, 
  payments, subscriptions, couponUsages,
  destinations, restaurants, accommodations, exchangeRates, businessInquiries,
  premiumGuides, businessRegistrations, passwordResetTokens,
  partnerProfiles, partnerAffiliateBusinesses,
  type User, type InsertUser,
  type Session, type InsertSession,
  type BusinessProfile, type InsertBusinessProfile,
  type ExchangeProfile, type InsertExchangeProfile,
  type AnalyticsEvent, type InsertAnalyticsEvent,
  type DailyTrafficStats, type InsertDailyTrafficStats,
  type PlaceStats, type InsertPlaceStats,
  type Payment, type InsertPayment,
  type Subscription, type InsertSubscription,
  type CouponUsage, type InsertCouponUsage,
  type Destination, type InsertDestination,
  type Restaurant, type InsertRestaurant,
  type Accommodation, type InsertAccommodation,
  type ExchangeRate, type InsertExchangeRate,
  type BusinessInquiry, type InsertBusinessInquiry,
  type PremiumGuide, type InsertPremiumGuide,
  type BusinessRegistration, type InsertBusinessRegistration,
  type PasswordResetToken, type InsertPasswordResetToken,
} from "@shared/schema";
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.displayName, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const normalizedEmail = email.toLowerCase().trim();
    const [user] = await db.select().from(users).where(
      sql`LOWER(${users.email}) = ${normalizedEmail}`
    );
    return user;
  }

  async getUserByDisplayName(displayName: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.displayName, displayName));
    return user;
  }

  async getUsersBySecurityQuestion(securityQuestion: string): Promise<User[]> {
    const matchedUsers = await db.select().from(users).where(eq(users.securityQuestion, securityQuestion));
    return matchedUsers;
  }

  async getUserByProviderId(providerType: string, providerId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(
      and(eq(users.providerType, providerType), eq(users.providerId, providerId))
    );
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async listUsers(options: { search?: string; role?: string; tier?: string; plan?: string; page?: number; limit?: number }): Promise<{ users: User[]; total: number }> {
    const { search, role, tier, plan, page = 1, limit = 10 } = options;
    
    const conditions = [];
    
    if (search) {
      conditions.push(or(
        like(users.email, `%${search}%`),
        like(users.displayName, `%${search}%`)
      ));
    }
    
    if (role && role !== "all") {
      conditions.push(eq(users.role, role));
    }
    
    if (tier && tier !== "all") {
      conditions.push(eq(users.tier, tier));
    }
    
    if (plan && plan !== "all") {
      conditions.push(eq(users.subscriptionPlan, plan));
    }
    
    const offset = (page - 1) * limit;
    
    let total = 0;
    let userList: User[] = [];
    
    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      const [countResult] = await db.select({ count: count() }).from(users).where(whereClause);
      total = countResult?.count || 0;
      userList = await db.select().from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      const [countResult] = await db.select({ count: count() }).from(users);
      total = countResult?.count || 0;
      userList = await db.select().from(users)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);
    }
    
    return { users: userList, total };
  }

  async countUsers(): Promise<{ total: number; byRole: Record<string, number>; byTier: Record<string, number> }> {
    const allUsers = await db.select().from(users);
    
    const byRole: Record<string, number> = {};
    const byTier: Record<string, number> = {};
    
    for (const user of allUsers) {
      byRole[user.role] = (byRole[user.role] || 0) + 1;
      byTier[user.tier] = (byTier[user.tier] || 0) + 1;
    }
    
    return { total: allUsers.length, byRole, byTier };
  }

  // Session methods
  async createSession(session: InsertSession): Promise<Session> {
    const [created] = await db.insert(sessions).values(session).returning();
    return created;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions).where(eq(sessions.token, token));
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.token, token));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.userId, userId));
  }

  async updateSessionActivity(token: string): Promise<void> {
    await db.update(sessions)
      .set({ lastActiveAt: new Date() })
      .where(eq(sessions.token, token));
  }

  // Business Profile methods
  async getBusinessProfile(userId: string): Promise<BusinessProfile | undefined> {
    const [profile] = await db.select().from(businessProfiles).where(eq(businessProfiles.userId, userId));
    return profile;
  }

  async createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile> {
    const [created] = await db.insert(businessProfiles).values(profile).returning();
    return created;
  }

  async updateBusinessProfile(userId: string, data: Partial<InsertBusinessProfile>): Promise<BusinessProfile | undefined> {
    const [updated] = await db.update(businessProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(businessProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Exchange Profile methods
  async getExchangeProfile(userId: string): Promise<ExchangeProfile | undefined> {
    const [profile] = await db.select().from(exchangeProfiles).where(eq(exchangeProfiles.userId, userId));
    return profile;
  }

  async createExchangeProfile(profile: InsertExchangeProfile): Promise<ExchangeProfile> {
    const [created] = await db.insert(exchangeProfiles).values(profile).returning();
    return created;
  }

  async updateExchangeProfile(userId: string, data: Partial<InsertExchangeProfile>): Promise<ExchangeProfile | undefined> {
    const [updated] = await db.update(exchangeProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(exchangeProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Analytics methods
  async createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [created] = await db.insert(analyticsEvents).values(event).returning();
    return created;
  }

  async getDailyTrafficStats(startDate: string, endDate: string): Promise<DailyTrafficStats[]> {
    return db.select().from(dailyTrafficStats)
      .where(and(gte(dailyTrafficStats.date, startDate), lt(dailyTrafficStats.date, endDate)));
  }

  async getPlaceStats(placeId: string, startDate: string, endDate: string): Promise<PlaceStats[]> {
    return db.select().from(placeStats)
      .where(and(
        eq(placeStats.placeId, placeId),
        gte(placeStats.date, startDate),
        lt(placeStats.date, endDate)
      ));
  }

  async getAllPlaceStats(startDate: string, endDate: string): Promise<PlaceStats[]> {
    return db.select().from(placeStats)
      .where(and(gte(placeStats.date, startDate), lt(placeStats.date, endDate)));
  }

  // Dashboard stats methods
  async getDashboardStats(): Promise<{
    totalUsers: number;
    todayVisitors: number;
    premiumUsers: number;
    totalRevenue: number;
    userGrowth: number;
    visitorGrowth: number;
    premiumGrowth: number;
    revenueGrowth: number;
  }> {
    const allUsers = await db.select().from(users);
    const allPayments = await db.select().from(payments);
    const allEvents = await db.select().from(analyticsEvents);

    const totalUsers = allUsers.length;
    const premiumUsers = allUsers.filter(u => u.tier === "premium").length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 오늘 방문자: analytics_events의 고유 session_id 수 (비회원·회원·관리자 모두 포함)
    const pageViewEvents = allEvents.filter(e => e.eventType === "page_view");
    const todayPageViews = pageViewEvents.filter(e => e.createdAt && new Date(e.createdAt) >= today);
    const todayVisitorSet = new Set(todayPageViews.map(e => e.sessionId || e.ipAddress || "unknown"));
    const todayVisitors = todayVisitorSet.size;

    const totalRevenue = allPayments
      .filter(p => p.status === "paid" || p.status === "completed")
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const thisWeekUsers = allUsers.filter(u => u.createdAt && new Date(u.createdAt) >= lastWeek).length;
    const lastWeekUsers = allUsers.filter(u => u.createdAt && new Date(u.createdAt) >= twoWeeksAgo && new Date(u.createdAt) < lastWeek).length;
    const userGrowth = lastWeekUsers > 0 ? Math.round(((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100 * 10) / 10 : (thisWeekUsers > 0 ? 100 : 0);

    // 방문자 증감: 이번 주 vs 지난 주 고유 session_id 수
    const thisWeekViews = pageViewEvents.filter(e => e.createdAt && new Date(e.createdAt) >= lastWeek);
    const lastWeekViews = pageViewEvents.filter(e => e.createdAt && new Date(e.createdAt) >= twoWeeksAgo && new Date(e.createdAt) < lastWeek);
    const thisWeekVisitors = new Set(thisWeekViews.map(e => e.sessionId || e.ipAddress || "unknown")).size;
    const lastWeekVisitors = new Set(lastWeekViews.map(e => e.sessionId || e.ipAddress || "unknown")).size;
    const visitorGrowth = lastWeekVisitors > 0 ? Math.round(((thisWeekVisitors - lastWeekVisitors) / lastWeekVisitors) * 100 * 10) / 10 : (thisWeekVisitors > 0 ? 100 : 0);

    const thisWeekPremium = allUsers.filter(u => u.tier === "premium" && u.updatedAt && new Date(u.updatedAt) >= lastWeek).length;
    const premiumGrowth = premiumUsers > 0 ? Math.round((thisWeekPremium / premiumUsers) * 100 * 10) / 10 : 0;

    const thisWeekRevenue = allPayments.filter(p => (p.status === "paid" || p.status === "completed") && p.createdAt && new Date(p.createdAt) >= lastWeek).reduce((sum, p) => sum + (p.amount || 0), 0);
    const lastWeekRevenue = allPayments.filter(p => (p.status === "paid" || p.status === "completed") && p.createdAt && new Date(p.createdAt) >= twoWeeksAgo && new Date(p.createdAt) < lastWeek).reduce((sum, p) => sum + (p.amount || 0), 0);
    const revenueGrowth = lastWeekRevenue > 0 ? Math.round(((thisWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100 * 10) / 10 : (thisWeekRevenue > 0 ? 100 : 0);

    return {
      totalUsers,
      todayVisitors,
      premiumUsers,
      totalRevenue,
      userGrowth,
      visitorGrowth,
      premiumGrowth,
      revenueGrowth
    };
  }

  async getTrafficTrends(days: number): Promise<Array<{ date: string; visitors: number; pageViews: number }>> {
    // analytics_events에서 직접 조회 — 비회원/관리자 포함 모든 방문자 반영
    const allEvents = await db.select().from(analyticsEvents);
    const pageViewEvents = allEvents.filter(e => e.eventType === "page_view");
    const result: Array<{ date: string; visitors: number; pageViews: number }> = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayEvents = pageViewEvents.filter(e => {
        if (!e.createdAt) return false;
        const created = new Date(e.createdAt);
        return created >= date && created < nextDate;
      });

      // 고유 session_id를 방문자 수로 계산 (같은 사람이 여러 페이지를 봐도 1명)
      const visitorSet = new Set(dayEvents.map(e => e.sessionId || e.ipAddress || "unknown"));
      const visitors = visitorSet.size;
      const pageViews = dayEvents.length;

      result.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        visitors,
        pageViews,
      });
    }

    return result;
  }

  async getWeeklyVisitors(): Promise<Array<{ day: string; visitors: number }>> {
    const allEvents = await db.select().from(analyticsEvents);
    const pageViewEvents = allEvents.filter(e => e.eventType === "page_view");
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result: Array<{ day: string; visitors: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayEvents = pageViewEvents.filter(e => {
        if (!e.createdAt) return false;
        const created = new Date(e.createdAt);
        return created >= date && created < nextDate;
      });

      const visitorSet = new Set(dayEvents.map(e => e.sessionId || e.ipAddress || "unknown"));
      result.push({
        day: dayNames[date.getDay()],
        visitors: visitorSet.size,
      });
    }

    return result;
  }

  async getCountryDistribution(): Promise<Array<{ country: string; count: number; color: string }>> {
    // analytics_events에서 국가별 고유 방문자 수 집계
    const allEvents = await db.select().from(analyticsEvents);
    const pageViewEvents = allEvents.filter(e => e.eventType === "page_view");
    const countryMap: Record<string, Set<string>> = {};

    const normalize = (raw: string | null | undefined): string => {
      if (!raw || raw.toLowerCase() === "unknown") return "기타";
      if (raw === "KR") return "한국";
      if (raw === "VN") return "베트남";
      if (raw === "JP") return "일본";
      if (raw === "US") return "미국";
      if (raw === "CN") return "중국";
      if (raw === "TH") return "태국";
      if (raw === "LOCAL") return "로컬";
      return raw;
    };

    const colorMap: Record<string, string> = {
      "한국": "#3B82F6",
      "베트남": "#10B981",
      "일본": "#F97316",
      "미국": "#F59E0B",
      "중국": "#EF4444",
      "태국": "#A855F7",
      "로컬": "#6366F1",
      "기타": "#94A3B8",
    };

    for (const e of pageViewEvents) {
      const label = normalize(e.country);
      if (!countryMap[label]) countryMap[label] = new Set();
      countryMap[label].add(e.sessionId || e.ipAddress || "unknown");
    }

    const result = Object.entries(countryMap)
      .map(([country, visitorSet]) => ({
        country,
        count: visitorSet.size,
        color: colorMap[country] || "#F59E0B",
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    if (result.length === 0) {
      return [{ country: "No Data", count: 0, color: "#94A3B8" }];
    }

    return result;
  }

  async getRecentActivity(limit: number): Promise<Array<{ action: string; user: string; time: string; type: string }>> {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt)).limit(10);
    const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt)).limit(10);
    const allCoupons = await db.select().from(couponUsages).orderBy(desc(couponUsages.usedAt)).limit(10);
    
    const activities: Array<{ action: string; user: string; time: Date; type: string }> = [];
    
    for (const user of allUsers) {
      const email = user.email || "Anonymous";
      const maskedEmail = email.includes("@") 
        ? email.substring(0, 3) + "***@" + email.split("@")[1] 
        : email;
      activities.push({
        action: "New User Signup",
        user: maskedEmail,
        time: new Date(user.createdAt || Date.now()),
        type: "user"
      });
    }
    
    for (const payment of allPayments) {
      if (payment.status === "paid" || payment.status === "completed") {
        const [user] = await db.select().from(users).where(eq(users.id, payment.userId));
        const email = user?.email || "Anonymous";
        const maskedEmail = email.includes("@")
          ? email.substring(0, 3) + "***@" + email.split("@")[1]
          : email;
        activities.push({
          action: "Premium Subscription",
          user: maskedEmail,
          time: new Date(payment.paidAt || payment.createdAt || Date.now()),
          type: "premium"
        });
      }
    }
    
    for (const coupon of allCoupons) {
      const [user] = await db.select().from(users).where(eq(users.id, coupon.userId));
      const email = user?.email || "Anonymous";
      const maskedEmail = email.includes("@")
        ? email.substring(0, 3) + "***@" + email.split("@")[1]
        : email;
      activities.push({
        action: "Coupon Download",
        user: maskedEmail,
        time: new Date(coupon.usedAt || Date.now()),
        type: "coupon"
      });
    }
    
    activities.sort((a, b) => b.time.getTime() - a.time.getTime());
    
    const formatTimeAgo = (date: Date): string => {
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      
      if (diffMins < 1) return "Just Now";
      if (diffMins < 60) return `${diffMins} min ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} hr ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} days ago`;
    };
    
    return activities.slice(0, limit).map(a => ({
      action: a.action,
      user: a.user,
      time: formatTimeAgo(a.time),
      type: a.type
    }));
  }

  // Payment methods
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [created] = await db.insert(payments).values(payment).returning();
    return created;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    return payment;
  }

  async updatePaymentStatus(id: string, status: string, paidAt?: Date): Promise<Payment | undefined> {
    const [updated] = await db.update(payments)
      .set({ status, paidAt: paidAt || null })
      .where(eq(payments.id, id))
      .returning();
    return updated;
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    return db.select().from(payments).where(eq(payments.userId, userId));
  }

  // Subscription methods
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId));
    return sub;
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [created] = await db.insert(subscriptions).values(subscription).returning();
    return created;
  }

  async updateSubscription(userId: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [updated] = await db.update(subscriptions)
      .set(data)
      .where(eq(subscriptions.userId, userId))
      .returning();
    return updated;
  }

  // Coupon usage methods
  async createCouponUsage(usage: InsertCouponUsage): Promise<CouponUsage> {
    const [created] = await db.insert(couponUsages).values(usage).returning();
    return created;
  }

  async getCouponUsages(placeId: string): Promise<CouponUsage[]> {
    return db.select().from(couponUsages).where(eq(couponUsages.placeId, placeId));
  }

  async getUserCouponUsages(userId: string): Promise<CouponUsage[]> {
    return db.select().from(couponUsages).where(eq(couponUsages.userId, userId));
  }

  // Destination methods
  async getDestinations(): Promise<Destination[]> {
    return db.select().from(destinations);
  }

  async getDestination(id: string): Promise<Destination | undefined> {
    const [dest] = await db.select().from(destinations).where(eq(destinations.id, id));
    return dest;
  }

  async createDestination(destination: InsertDestination): Promise<Destination> {
    const [created] = await db.insert(destinations).values(destination).returning();
    return created;
  }

  // Restaurant methods
  async getRestaurants(): Promise<Restaurant[]> {
    return db.select().from(restaurants);
  }

  async getRestaurant(id: string): Promise<Restaurant | undefined> {
    const [rest] = await db.select().from(restaurants).where(eq(restaurants.id, id));
    return rest;
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const [created] = await db.insert(restaurants).values(restaurant).returning();
    return created;
  }

  // Accommodation methods
  async getAccommodations(): Promise<Accommodation[]> {
    return db.select().from(accommodations);
  }

  async getAccommodation(id: string): Promise<Accommodation | undefined> {
    const [acc] = await db.select().from(accommodations).where(eq(accommodations.id, id));
    return acc;
  }

  async createAccommodation(accommodation: InsertAccommodation): Promise<Accommodation> {
    const [created] = await db.insert(accommodations).values(accommodation).returning();
    return created;
  }

  // Exchange rate methods
  async getExchangeRates(): Promise<ExchangeRate[]> {
    return db.select().from(exchangeRates);
  }

  async upsertExchangeRate(rate: InsertExchangeRate): Promise<ExchangeRate> {
    const existing = await db.select().from(exchangeRates).where(eq(exchangeRates.shopName, rate.shopName));
    if (existing.length > 0) {
      const [updated] = await db.update(exchangeRates)
        .set({ ...rate, updatedAt: new Date() })
        .where(eq(exchangeRates.shopName, rate.shopName))
        .returning();
      return updated;
    }
    const [created] = await db.insert(exchangeRates).values(rate).returning();
    return created;
  }

  // Business inquiry methods
  async getBusinessInquiries(): Promise<BusinessInquiry[]> {
    return db.select().from(businessInquiries);
  }

  async getBusinessInquiry(id: string): Promise<BusinessInquiry | undefined> {
    const [inquiry] = await db.select().from(businessInquiries).where(eq(businessInquiries.id, id));
    return inquiry;
  }

  async createBusinessInquiry(inquiry: InsertBusinessInquiry): Promise<BusinessInquiry> {
    const [created] = await db.insert(businessInquiries).values(inquiry).returning();
    return created;
  }

  async updateBusinessInquiryFeedback(id: string, feedback: string): Promise<BusinessInquiry | undefined> {
    const existing = await db.select().from(businessInquiries).where(eq(businessInquiries.id, id)).limit(1);
    if (!existing.length) return undefined;
    
    const existingFeedback = existing[0].adminFeedback;
    const timestamp = new Date().toLocaleString('ko-KR', { 
      year: 'numeric', month: '2-digit', day: '2-digit', 
      hour: '2-digit', minute: '2-digit' 
    });
    const newFeedback = existingFeedback 
      ? `${existingFeedback}\n\n---\n[추가 답변 - ${timestamp}]\n${feedback}`
      : feedback;
    
    const [updated] = await db.update(businessInquiries)
      .set({ adminFeedback: newFeedback, status: "answered", updatedAt: new Date() })
      .where(eq(businessInquiries.id, id))
      .returning();
    return updated;
  }

  // Premium Guides CRUD methods
  async getPremiumGuides(options: { guideType?: string; categoryId?: string; isActive?: boolean; page?: number; limit?: number }): Promise<{ guides: PremiumGuide[]; total: number }> {
    const { guideType, categoryId, isActive, page = 1, limit = 20 } = options;
    
    const conditions = [];
    
    if (guideType) {
      conditions.push(eq(premiumGuides.guideType, guideType));
    }
    if (categoryId) {
      conditions.push(eq(premiumGuides.categoryId, categoryId));
    }
    if (isActive !== undefined) {
      conditions.push(eq(premiumGuides.isActive, isActive));
    }
    
    const offset = (page - 1) * limit;
    
    let total = 0;
    let guideList: PremiumGuide[] = [];
    
    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      const [countResult] = await db.select({ count: count() }).from(premiumGuides).where(whereClause);
      total = countResult?.count || 0;
      guideList = await db.select().from(premiumGuides)
        .where(whereClause)
        .orderBy(asc(premiumGuides.order), desc(premiumGuides.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      const [countResult] = await db.select({ count: count() }).from(premiumGuides);
      total = countResult?.count || 0;
      guideList = await db.select().from(premiumGuides)
        .orderBy(asc(premiumGuides.order), desc(premiumGuides.createdAt))
        .limit(limit)
        .offset(offset);
    }
    
    return { guides: guideList, total };
  }

  async getPremiumGuide(id: string): Promise<PremiumGuide | undefined> {
    const [guide] = await db.select().from(premiumGuides).where(eq(premiumGuides.id, id));
    return guide;
  }

  async createPremiumGuide(guide: InsertPremiumGuide): Promise<PremiumGuide> {
    const [created] = await db.insert(premiumGuides).values(guide).returning();
    return created;
  }

  async updatePremiumGuide(id: string, data: Partial<InsertPremiumGuide>): Promise<PremiumGuide | undefined> {
    const [updated] = await db.update(premiumGuides)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(premiumGuides.id, id))
      .returning();
    return updated;
  }

  async deletePremiumGuide(id: string): Promise<boolean> {
    const result = await db.delete(premiumGuides).where(eq(premiumGuides.id, id)).returning();
    return result.length > 0;
  }

  async incrementGuideViewCount(id: string): Promise<void> {
    await db.update(premiumGuides)
      .set({ viewCount: sql`${premiumGuides.viewCount} + 1` })
      .where(eq(premiumGuides.id, id));
  }

  // Business Registration CRUD methods
  async getBusinessRegistrations(options: { 
    userId?: string; 
    status?: string; 
    categoryId?: string;
    page?: number; 
    limit?: number 
  }): Promise<{ registrations: BusinessRegistration[]; total: number }> {
    const { userId, status, categoryId, page = 1, limit = 20 } = options;
    
    const conditions = [];
    
    if (userId) {
      conditions.push(eq(businessRegistrations.userId, userId));
    }
    if (status && status !== "all") {
      conditions.push(eq(businessRegistrations.status, status));
    }
    if (categoryId) {
      conditions.push(eq(businessRegistrations.categoryId, categoryId));
    }
    
    const offset = (page - 1) * limit;
    
    let total = 0;
    let registrationList: BusinessRegistration[] = [];
    
    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      const [countResult] = await db.select({ count: count() }).from(businessRegistrations).where(whereClause);
      total = countResult?.count || 0;
      registrationList = await db.select().from(businessRegistrations)
        .where(whereClause)
        .orderBy(desc(businessRegistrations.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      const [countResult] = await db.select({ count: count() }).from(businessRegistrations);
      total = countResult?.count || 0;
      registrationList = await db.select().from(businessRegistrations)
        .orderBy(desc(businessRegistrations.createdAt))
        .limit(limit)
        .offset(offset);
    }
    
    return { registrations: registrationList, total };
  }

  async getBusinessRegistration(id: string): Promise<BusinessRegistration | undefined> {
    const [registration] = await db.select().from(businessRegistrations).where(eq(businessRegistrations.id, id));
    return registration;
  }

  async getBusinessByShortId(shortId: number): Promise<BusinessRegistration | undefined> {
    const [registration] = await db.select().from(businessRegistrations)
      .where(eq(businessRegistrations.shortId, shortId));
    return registration;
  }

  // short_id 자동 부여 (한국: 1001~, 베트남: 2001~, 기타: 3001~)
  private async assignShortId(businessOrigin: string): Promise<number> {
    const prefix = businessOrigin === 'korean' ? 1000 : businessOrigin === 'vietnamese' ? 2000 : 3000;
    const maxRow = await db.select({ maxId: sql<number>`COALESCE(MAX(short_id), ${prefix})` })
      .from(businessRegistrations)
      .where(sql`short_id >= ${prefix} AND short_id < ${prefix + 1000}`);
    return (maxRow[0]?.maxId ?? prefix) + 1;
  }

  async getBusinessRegistrationsByUserId(userId: string): Promise<BusinessRegistration[]> {
    return await db.select().from(businessRegistrations)
      .where(eq(businessRegistrations.userId, userId))
      .orderBy(desc(businessRegistrations.createdAt));
  }

  async getApprovedBusinesses(options: {
    categoryId?: string;
    subcategoryId?: string;
    isFeatured?: boolean;
    businessOrigin?: string;
    page?: number;
    limit?: number;
    skipCount?: boolean;
  }): Promise<{ businesses: BusinessRegistration[]; total: number }> {
    const { categoryId, subcategoryId, isFeatured, businessOrigin, page = 1, limit = 20, skipCount = false } = options;
    
    const conditions = [
      eq(businessRegistrations.status, "approved"),
      eq(businessRegistrations.isActive, true)
    ];
    
    if (categoryId) {
      conditions.push(eq(businessRegistrations.categoryId, categoryId));
    }
    if (subcategoryId) {
      conditions.push(eq(businessRegistrations.subcategoryId, subcategoryId));
    }
    if (isFeatured !== undefined) {
      conditions.push(eq(businessRegistrations.isFeatured, isFeatured));
    }
    if (businessOrigin) {
      conditions.push(eq(businessRegistrations.businessOrigin, businessOrigin));
    }
    
    const offset = (page - 1) * limit;
    const whereClause = and(...conditions);
    
    // Skip COUNT query when not needed (saves one DB round-trip)
    const total = skipCount ? -1 : (() => {
      return db.select({ count: count() }).from(businessRegistrations).where(whereClause)
        .then(([r]) => r?.count || 0);
    })();
    
    const businesses = await db.select().from(businessRegistrations)
      .where(whereClause)
      .orderBy(asc(businessRegistrations.order), desc(businessRegistrations.createdAt))
      .limit(limit)
      .offset(offset);
    
    return { businesses, total: skipCount ? businesses.length : await total };
  }

  async createBusinessRegistration(data: InsertBusinessRegistration): Promise<BusinessRegistration> {
    // short_id 없으면 자동 부여
    const shortId = (data as any).shortId ?? await this.assignShortId(data.businessOrigin || 'vietnamese');
    const [created] = await db.insert(businessRegistrations).values({ ...data, shortId } as any).returning();
    return created;
  }

  async updateBusinessRegistration(id: string, data: Partial<InsertBusinessRegistration>): Promise<BusinessRegistration | undefined> {
    const [updated] = await db.update(businessRegistrations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(businessRegistrations.id, id))
      .returning();
    return updated;
  }

  async approveBusinessRegistration(id: string, adminId: string): Promise<BusinessRegistration | undefined> {
    // State transition enforcement: only pending registrations can be approved
    const [existing] = await db.select().from(businessRegistrations).where(eq(businessRegistrations.id, id));
    if (!existing) return undefined;
    if (existing.status !== "pending") {
      throw new Error(`Cannot approve: current status is '${existing.status}', only 'pending' can be approved`);
    }
    
    // short_id 없으면 자동 부여
    const shortId = existing.shortId ?? await this.assignShortId(existing.businessOrigin || 'vietnamese');
    
    const [updated] = await db.update(businessRegistrations)
      .set({ 
        status: "approved", 
        approvedAt: new Date(), 
        approvedBy: adminId,
        updatedAt: new Date(),
        shortId,
      })
      .where(eq(businessRegistrations.id, id))
      .returning();
    return updated;
  }

  async rejectBusinessRegistration(id: string, adminId: string, reason: string): Promise<BusinessRegistration | undefined> {
    // State transition enforcement: only pending registrations can be rejected
    const [existing] = await db.select().from(businessRegistrations).where(eq(businessRegistrations.id, id));
    if (!existing) return undefined;
    if (existing.status !== "pending") {
      throw new Error(`Cannot reject: current status is '${existing.status}', only 'pending' can be rejected`);
    }
    
    const [updated] = await db.update(businessRegistrations)
      .set({ 
        status: "rejected", 
        rejectionReason: reason,
        approvedBy: adminId,
        updatedAt: new Date() 
      })
      .where(eq(businessRegistrations.id, id))
      .returning();
    return updated;
  }

  async deleteBusinessRegistration(id: string): Promise<boolean> {
    const result = await db.delete(businessRegistrations).where(eq(businessRegistrations.id, id)).returning();
    return result.length > 0;
  }

  async incrementBusinessViewCount(id: string): Promise<void> {
    await db.update(businessRegistrations)
      .set({ viewCount: sql`${businessRegistrations.viewCount} + 1` })
      .where(eq(businessRegistrations.id, id));
  }

  async trackBusinessInteraction(businessId: string, eventType: string, date: string): Promise<void> {
    // Check if record exists for this business and date
    const [existing] = await db.select().from(placeStats)
      .where(and(eq(placeStats.placeId, businessId), eq(placeStats.date, date)));
    
    if (existing) {
      // Update the appropriate counter
      const updateField = this.getPlaceStatsField(eventType);
      if (updateField) {
        await db.update(placeStats)
          .set({ [updateField]: sql`${placeStats[updateField as keyof typeof placeStats]} + 1` })
          .where(eq(placeStats.id, existing.id));
      }
    } else {
      // Create new record
      const initialData: any = {
        placeId: businessId,
        date: date,
        cardClicks: 0,
        detailViews: 0,
        kakaoClicks: 0,
        mapClicks: 0,
        grabClicks: 0,
        couponUses: 0,
        reservationClicks: 0,
      };
      
      const field = this.getPlaceStatsField(eventType);
      if (field) {
        initialData[field] = 1;
      }
      
      await db.insert(placeStats).values(initialData);
    }
  }

  private getPlaceStatsField(eventType: string): string | null {
    const fieldMap: Record<string, string> = {
      "card_click": "cardClicks",
      "detail_view": "detailViews",
      "kakao_click": "kakaoClicks",
      "map_click": "mapClicks",
      "grab_click": "grabClicks",
      "coupon_click": "couponUses",
      "discount_click": "couponUses",
      "reservation_click": "reservationClicks",
    };
    return fieldMap[eventType] || null;
  }

  async getBusinessAnalytics(businessId: string, startDate?: string, endDate?: string): Promise<{
    totalViews: number;
    totalDetailViews: number;
    totalKakaoClicks: number;
    totalMapClicks: number;
    totalGrabClicks: number;
    totalCouponClicks: number;
    totalReservationClicks: number;
    dailyStats: any[];
  }> {
    const conditions = [eq(placeStats.placeId, businessId)];
    
    if (startDate) {
      conditions.push(gte(placeStats.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(placeStats.date, endDate));
    }
    
    const stats = await db.select().from(placeStats)
      .where(and(...conditions))
      .orderBy(desc(placeStats.date));
    
    const totals = stats.reduce((acc, stat) => ({
      totalViews: acc.totalViews + (stat.cardClicks || 0),
      totalDetailViews: acc.totalDetailViews + (stat.detailViews || 0),
      totalKakaoClicks: acc.totalKakaoClicks + (stat.kakaoClicks || 0),
      totalMapClicks: acc.totalMapClicks + (stat.mapClicks || 0),
      totalGrabClicks: acc.totalGrabClicks + (stat.grabClicks || 0),
      totalCouponClicks: acc.totalCouponClicks + (stat.couponUses || 0),
      totalReservationClicks: acc.totalReservationClicks + (stat.reservationClicks || 0),
    }), {
      totalViews: 0,
      totalDetailViews: 0,
      totalKakaoClicks: 0,
      totalMapClicks: 0,
      totalGrabClicks: 0,
      totalCouponClicks: 0,
      totalReservationClicks: 0,
    });
    
    return {
      ...totals,
      dailyStats: stats,
    };
  }

  // Password Reset Token methods
  async createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [token] = await db.insert(passwordResetTokens).values(data).returning();
    return token;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db.select().from(passwordResetTokens)
      .where(and(
        eq(passwordResetTokens.token, token),
        eq(passwordResetTokens.used, false),
        gte(passwordResetTokens.expiresAt, new Date())
      ));
    return resetToken;
  }

  async markPasswordResetTokenUsed(token: string): Promise<void> {
    await db.update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.token, token));
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set({ 
        password: hashedPassword,
        passwordLastChangedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updatePasswordChangeReminder(userId: string): Promise<void> {
    await db.update(users)
      .set({ passwordChangeRemindedAt: new Date() })
      .where(eq(users.id, userId));
  }

  // ── Partner Profile methods ──────────────────────────────────────
  async getPartnerProfiles(): Promise<any[]> {
    return db.select().from(partnerProfiles).orderBy(asc(partnerProfiles.createdAt));
  }

  async getPartnerProfile(id: string): Promise<any | undefined> {
    const [row] = await db.select().from(partnerProfiles).where(eq(partnerProfiles.id, id));
    return row;
  }

  async upsertPartnerProfile(data: any): Promise<any> {
    const [row] = await db
      .insert(partnerProfiles)
      .values({ ...data, updatedAt: new Date() })
      .onConflictDoUpdate({ target: partnerProfiles.id, set: { ...data, updatedAt: new Date() } })
      .returning();
    return row;
  }

  async deletePartnerProfile(id: string): Promise<void> {
    await db.delete(partnerAffiliateBusinesses).where(eq(partnerAffiliateBusinesses.partnerId, id));
    await db.delete(partnerProfiles).where(eq(partnerProfiles.id, id));
  }

  // ── Partner Affiliate Business methods ───────────────────────────
  async getPartnerAffiliates(partnerId: string): Promise<any[]> {
    return db.select().from(partnerAffiliateBusinesses)
      .where(eq(partnerAffiliateBusinesses.partnerId, partnerId))
      .orderBy(asc(partnerAffiliateBusinesses.id));
  }

  async addPartnerAffiliate(data: { partnerId: string; businessId: string; discountRate?: string; note?: string; raw?: boolean; badges?: any }): Promise<any> {
    const [row] = await db.insert(partnerAffiliateBusinesses).values(data).returning();
    return row;
  }

  async updatePartnerAffiliate(id: number, data: Partial<{ discountRate: string; note: string; raw: boolean; badges: any }>): Promise<any> {
    const [row] = await db.update(partnerAffiliateBusinesses).set(data).where(eq(partnerAffiliateBusinesses.id, id)).returning();
    return row;
  }

  async deletePartnerAffiliate(id: number): Promise<void> {
    await db.delete(partnerAffiliateBusinesses).where(eq(partnerAffiliateBusinesses.id, id));
  }

  async isValidPartnerAffiliate(businessId: string, partnerId: string): Promise<boolean> {
    const [row] = await db.select({ id: partnerAffiliateBusinesses.id })
      .from(partnerAffiliateBusinesses)
      .where(and(
        eq(partnerAffiliateBusinesses.partnerId, partnerId),
        eq(partnerAffiliateBusinesses.businessId, businessId)
      ));
    return !!row;
  }

  async getPartnersWithAffiliates(): Promise<any[]> {
    const hiddenPartnerIds = new Set(["youtuber-dalatcutie", "youtuber-seodori"]);
    const profiles = (await db.select().from(partnerProfiles).where(eq(partnerProfiles.isActive, true)).orderBy(asc(partnerProfiles.createdAt)))
      .filter((profile) => !hiddenPartnerIds.has(profile.id));
    const allAffiliates = await db.select().from(partnerAffiliateBusinesses).orderBy(asc(partnerAffiliateBusinesses.id));
    return profiles.map(p => ({
      ...p,
      affiliateBusinessIds: allAffiliates
        .filter(a => a.partnerId === p.id)
        .map(a => ({
          id: a.businessId,
          discountRate: a.discountRate,
          note: a.note,
          raw: a.raw,
          badges: a.badges,
          _rowId: a.id,
        })),
    }));
  }
}
