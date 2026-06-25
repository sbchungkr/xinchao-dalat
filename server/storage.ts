import { 
  type User, type InsertUser, 
  type Destination, type InsertDestination, 
  type Restaurant, type InsertRestaurant, 
  type Accommodation, type InsertAccommodation, 
  type ExchangeRate, type InsertExchangeRate, 
  type BusinessInquiry, type InsertBusinessInquiry,
  type Session, type InsertSession,
  type BusinessProfile, type InsertBusinessProfile,
  type ExchangeProfile, type InsertExchangeProfile,
  type AnalyticsEvent, type InsertAnalyticsEvent,
  type DailyTrafficStats, type InsertDailyTrafficStats,
  type PlaceStats, type InsertPlaceStats,
  type Payment, type InsertPayment,
  type Subscription, type InsertSubscription,
  type CouponUsage, type InsertCouponUsage,
  type PremiumGuide, type InsertPremiumGuide,
  type BusinessRegistration, type InsertBusinessRegistration,
  type PasswordResetToken, type InsertPasswordResetToken
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByDisplayName(displayName: string): Promise<User | undefined>;
  getUsersBySecurityQuestion(securityQuestion: string): Promise<User[]>;
  getUserByProviderId(providerType: string, providerId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  listUsers(options: { search?: string; role?: string; tier?: string; plan?: string; page?: number; limit?: number }): Promise<{ users: User[]; total: number }>;
  countUsers(): Promise<{ total: number; byRole: Record<string, number>; byTier: Record<string, number> }>;
  
  // Session methods
  createSession(session: InsertSession): Promise<Session>;
  getSessionByToken(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
  updateSessionActivity(token: string): Promise<void>;

  // Password reset token methods
  createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenUsed(token: string): Promise<void>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined>;
  updatePasswordChangeReminder(userId: string): Promise<void>;
  
  // Business Profile methods
  getBusinessProfile(userId: string): Promise<BusinessProfile | undefined>;
  createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile>;
  updateBusinessProfile(userId: string, data: Partial<InsertBusinessProfile>): Promise<BusinessProfile | undefined>;
  
  // Exchange Profile methods
  getExchangeProfile(userId: string): Promise<ExchangeProfile | undefined>;
  createExchangeProfile(profile: InsertExchangeProfile): Promise<ExchangeProfile>;
  updateExchangeProfile(userId: string, data: Partial<InsertExchangeProfile>): Promise<ExchangeProfile | undefined>;
  
  // Analytics methods
  createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getDailyTrafficStats(startDate: string, endDate: string): Promise<DailyTrafficStats[]>;
  getPlaceStats(placeId: string, startDate: string, endDate: string): Promise<PlaceStats[]>;
  getAllPlaceStats(startDate: string, endDate: string): Promise<PlaceStats[]>;
  
  // Dashboard stats methods
  getDashboardStats(): Promise<{
    totalUsers: number;
    todayVisitors: number;
    premiumUsers: number;
    totalRevenue: number;
    userGrowth: number;
    visitorGrowth: number;
    premiumGrowth: number;
    revenueGrowth: number;
  }>;
  getTrafficTrends(days: number): Promise<Array<{ date: string; visitors: number; pageViews: number }>>;
  getWeeklyVisitors(): Promise<Array<{ day: string; visitors: number }>>;
  getCountryDistribution(): Promise<Array<{ country: string; count: number; color: string }>>;
  getRecentActivity(limit: number): Promise<Array<{ action: string; user: string; time: string; type: string }>>;
  
  // Payment methods
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(id: string): Promise<Payment | undefined>;
  updatePaymentStatus(id: string, status: string, paidAt?: Date): Promise<Payment | undefined>;
  getUserPayments(userId: string): Promise<Payment[]>;
  
  // Subscription methods
  getSubscription(userId: string): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(userId: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  
  // Coupon usage methods
  createCouponUsage(usage: InsertCouponUsage): Promise<CouponUsage>;
  getCouponUsages(placeId: string): Promise<CouponUsage[]>;
  getUserCouponUsages(userId: string): Promise<CouponUsage[]>;
  
  // Existing methods
  getDestinations(): Promise<Destination[]>;
  getDestination(id: string): Promise<Destination | undefined>;
  createDestination(destination: InsertDestination): Promise<Destination>;
  
  getRestaurants(): Promise<Restaurant[]>;
  getRestaurant(id: string): Promise<Restaurant | undefined>;
  createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant>;
  
  getAccommodations(): Promise<Accommodation[]>;
  getAccommodation(id: string): Promise<Accommodation | undefined>;
  createAccommodation(accommodation: InsertAccommodation): Promise<Accommodation>;
  
  getExchangeRates(): Promise<ExchangeRate[]>;
  upsertExchangeRate(rate: InsertExchangeRate): Promise<ExchangeRate>;
  
  getBusinessInquiries(): Promise<BusinessInquiry[]>;
  getBusinessInquiry(id: string): Promise<BusinessInquiry | undefined>;
  createBusinessInquiry(inquiry: InsertBusinessInquiry): Promise<BusinessInquiry>;
  updateBusinessInquiryFeedback(id: string, feedback: string): Promise<BusinessInquiry | undefined>;
  
  // Premium Guides methods
  getPremiumGuides(options: { guideType?: string; categoryId?: string; isActive?: boolean; page?: number; limit?: number }): Promise<{ guides: PremiumGuide[]; total: number }>;
  getPremiumGuide(id: string): Promise<PremiumGuide | undefined>;
  createPremiumGuide(guide: InsertPremiumGuide): Promise<PremiumGuide>;
  updatePremiumGuide(id: string, data: Partial<InsertPremiumGuide>): Promise<PremiumGuide | undefined>;
  deletePremiumGuide(id: string): Promise<boolean>;
  incrementGuideViewCount(id: string): Promise<void>;
  
  // Business Registration methods
  getBusinessRegistrations(options: { status?: string; categoryId?: string; page?: number; limit?: number }): Promise<{ registrations: BusinessRegistration[]; total: number }>;
  getBusinessRegistration(id: string): Promise<BusinessRegistration | undefined>;
  getBusinessByShortId(shortId: number): Promise<BusinessRegistration | undefined>;
  getBusinessRegistrationsByUserId(userId: string): Promise<BusinessRegistration[]>;
  getApprovedBusinesses(options: { categoryId?: string; subcategoryId?: string; isFeatured?: boolean; page?: number; limit?: number }): Promise<{ businesses: BusinessRegistration[]; total: number }>;
  createBusinessRegistration(data: InsertBusinessRegistration): Promise<BusinessRegistration>;
  updateBusinessRegistration(id: string, data: Partial<InsertBusinessRegistration>): Promise<BusinessRegistration | undefined>;
  approveBusinessRegistration(id: string, adminId: string): Promise<BusinessRegistration | undefined>;
  rejectBusinessRegistration(id: string, adminId: string, reason: string): Promise<BusinessRegistration | undefined>;
  deleteBusinessRegistration(id: string): Promise<boolean>;
  incrementBusinessViewCount(id: string): Promise<void>;
  
  // Business Analytics methods
  trackBusinessInteraction(businessId: string, eventType: string, date: string): Promise<void>;
  getBusinessAnalytics(businessId: string, startDate?: string, endDate?: string): Promise<{
    totalViews: number;
    totalDetailViews: number;
    totalKakaoClicks: number;
    totalMapClicks: number;
    totalGrabClicks: number;
    totalCouponClicks: number;
    totalReservationClicks: number;
    dailyStats: any[];
  }>;

  // Partner Profile methods
  getPartnerProfiles(): Promise<any[]>;
  getPartnerProfile(id: string): Promise<any | undefined>;
  upsertPartnerProfile(data: any): Promise<any>;
  deletePartnerProfile(id: string): Promise<void>;

  // Partner Affiliate Business methods
  getPartnerAffiliates(partnerId: string): Promise<any[]>;
  addPartnerAffiliate(data: { partnerId: string; businessId: string; discountRate?: string; note?: string; raw?: boolean; badges?: any }): Promise<any>;
  updatePartnerAffiliate(id: number, data: Partial<{ discountRate: string; note: string; raw: boolean; badges: any }>): Promise<any>;
  deletePartnerAffiliate(id: number): Promise<void>;
  isValidPartnerAffiliate(businessId: string, partnerId: string): Promise<boolean>;
  getPartnersWithAffiliates(): Promise<any[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private sessions: Map<string, Session>;
  private businessProfilesMap: Map<string, BusinessProfile>;
  private exchangeProfilesMap: Map<string, ExchangeProfile>;
  private analyticsEvents: Map<string, AnalyticsEvent>;
  private dailyTrafficStatsMap: Map<string, DailyTrafficStats>;
  private placeStatsMap: Map<string, PlaceStats>;
  private paymentsMap: Map<string, Payment>;
  private subscriptionsMap: Map<string, Subscription>;
  private couponUsagesMap: Map<string, CouponUsage>;
  private destinations: Map<string, Destination>;
  private restaurants: Map<string, Restaurant>;
  private accommodations: Map<string, Accommodation>;
  private exchangeRates: Map<string, ExchangeRate>;
  private businessInquiries: Map<string, BusinessInquiry>;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.businessProfilesMap = new Map();
    this.exchangeProfilesMap = new Map();
    this.analyticsEvents = new Map();
    this.dailyTrafficStatsMap = new Map();
    this.placeStatsMap = new Map();
    this.paymentsMap = new Map();
    this.subscriptionsMap = new Map();
    this.couponUsagesMap = new Map();
    this.destinations = new Map();
    this.restaurants = new Map();
    this.accommodations = new Map();
    this.exchangeRates = new Map();
    this.businessInquiries = new Map();
    
    this.seedData();
  }

  private seedData() {
    const destinationsData: InsertDestination[] = [
      {
        name: "My Khe Beach",
        nameKo: "미케 비치",
        description: "달랏에서 가장 유명한 해변으로, 포브스가 선정한 세계 6대 해변 중 하나입니다. 부드러운 백사장과 맑은 물이 특징입니다.",
        category: "beach",
        imageUrl: "https://images.unsplash.com/photo-1559628233-100c798642d4?w=800&q=80",
        rating: 4.8,
        reviewCount: 2341,
        price: 0,
        address: "My An, Ngu Hanh Son, Dalat",
        featured: true,
      },
      {
        name: "Marble Mountains",
        nameKo: "오행산 (마블 마운틴)",
        description: "다섯 개의 대리석 산으로 이루어진 명소로, 불교 사원과 동굴이 있습니다. 정상에서 달랏 시내와 해변을 한눈에 볼 수 있습니다.",
        category: "history",
        imageUrl: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
        rating: 4.6,
        reviewCount: 1872,
        price: 40000,
        address: "Hoa Hai, Ngu Hanh Son, Dalat",
        featured: true,
      },
      {
        name: "Ba Na Hills",
        nameKo: "바나힐",
        description: "프랑스풍 테마파크와 유명한 골든 브릿지가 있는 산악 리조트. 케이블카로 올라가며 아름다운 경치를 감상할 수 있습니다.",
        category: "activity",
        imageUrl: "https://images.unsplash.com/photo-1534251369789-5067c8971c89?w=800&q=80",
        rating: 4.7,
        reviewCount: 3456,
        price: 850000,
        address: "An Son, Hoa Ninh, Hoa Vang, Dalat",
        featured: true,
      },
      {
        name: "Dragon Bridge",
        nameKo: "용다리 (드래곤 브릿지)",
        description: "달랏의 상징인 용 모양 다리. 주말 밤에는 용이 불과 물을 뿜는 쇼가 펼쳐집니다.",
        category: "nightlife",
        imageUrl: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
        rating: 4.5,
        reviewCount: 2156,
        price: 0,
        address: "An Hai Trung, Son Tra, Dalat",
        featured: false,
      },
      {
        name: "Han Market",
        nameKo: "한 시장",
        description: "달랏 최대의 재래시장으로 현지 음식, 기념품, 의류 등을 구매할 수 있습니다.",
        category: "shopping",
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        rating: 4.3,
        reviewCount: 1543,
        price: 0,
        address: "119 Tran Phu, Hai Chau, Dalat",
        featured: false,
      },
      {
        name: "Son Tra Peninsula",
        nameKo: "선짜 반도",
        description: "원숭이 산으로도 불리는 자연 보호 구역. 링응사와 거대한 해수관음상이 있습니다.",
        category: "activity",
        imageUrl: "https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80",
        rating: 4.6,
        reviewCount: 1234,
        price: 0,
        address: "Son Tra, Dalat",
        featured: false,
      },
    ];

    const restaurantsData: InsertRestaurant[] = [
      {
        name: "Madame Lan",
        nameKo: "마담란",
        description: "고급스러운 분위기에서 정통 베트남 요리를 즐길 수 있는 레스토랑. 퍼, 분짜, 반미 등 다양한 메뉴가 있습니다.",
        cuisine: "베트남 정통",
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
        rating: 4.7,
        reviewCount: 856,
        priceRange: "₩₩",
        address: "4 Bach Dang, Hai Chau, Dalat",
        featured: true,
      },
      {
        name: "Be Man Seafood",
        nameKo: "베만 씨푸드",
        description: "신선한 해산물을 합리적인 가격에 즐길 수 있는 로컬 맛집. 랍스터, 새우, 게 요리가 인기입니다.",
        cuisine: "해산물",
        imageUrl: "https://images.unsplash.com/photo-1559847844-5315695dadae?w=800&q=80",
        rating: 4.5,
        reviewCount: 1243,
        priceRange: "₩₩₩",
        address: "K24/8 Hoang Sa, Son Tra, Dalat",
        featured: true,
      },
      {
        name: "Bun Cha Ca 109",
        nameKo: "분짜까 109",
        description: "달랏 스타일의 분짜까(생선 어묵 쌀국수)로 유명한 현지 맛집. 아침 식사로 인기가 많습니다.",
        cuisine: "베트남 로컬",
        imageUrl: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80",
        rating: 4.4,
        reviewCount: 678,
        priceRange: "₩",
        address: "109 Nguyen Chi Thanh, Hai Chau, Dalat",
        featured: true,
      },
      {
        name: "Waterfront Restaurant",
        nameKo: "워터프론트",
        description: "한강 전망을 즐기며 서양식 요리와 베트남 퓨전 요리를 맛볼 수 있는 고급 레스토랑.",
        cuisine: "퓨전",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80",
        rating: 4.6,
        reviewCount: 432,
        priceRange: "₩₩₩₩",
        address: "150 Bach Dang, Hai Chau, Dalat",
        featured: false,
      },
      {
        name: "Banh Mi Ba Lan",
        nameKo: "반미 바란",
        description: "달랏에서 가장 유명한 반미 가게. 바삭한 바게트와 다양한 속재료가 특징입니다.",
        cuisine: "스트리트 푸드",
        imageUrl: "https://images.unsplash.com/photo-1600688640154-9619e002df30?w=800&q=80",
        rating: 4.8,
        reviewCount: 987,
        priceRange: "₩",
        address: "26 Le Duan, Hai Chau, Dalat",
        featured: false,
      },
    ];

    const accommodationsData: InsertAccommodation[] = [
      {
        name: "InterContinental Dalat",
        nameKo: "인터컨티넨탈 달랏",
        description: "선짜 반도에 위치한 최고급 리조트. 프라이빗 비치와 세계적 수준의 스파를 갖추고 있습니다.",
        type: "리조트",
        imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
        rating: 4.9,
        reviewCount: 1567,
        pricePerNight: 450000,
        address: "Son Tra Peninsula, Dalat",
        amenities: ["wifi", "parking", "breakfast", "pool", "spa"],
        featured: true,
      },
      {
        name: "Furama Resort",
        nameKo: "푸라마 리조트",
        description: "미케 비치 바로 앞에 위치한 5성급 리조트. 넓은 수영장과 다양한 다이닝 옵션을 제공합니다.",
        type: "리조트",
        imageUrl: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80",
        rating: 4.7,
        reviewCount: 2341,
        pricePerNight: 280000,
        address: "105 Vo Nguyen Giap, Khue My, Ngu Hanh Son",
        amenities: ["wifi", "parking", "breakfast", "pool"],
        featured: true,
      },
      {
        name: "Novotel Dalat Premier",
        nameKo: "노보텔 달랏 프리미어",
        description: "한강변에 위치한 모던한 호텔. 드래곤 브릿지 뷰가 인상적이며 시내 접근성이 좋습니다.",
        type: "호텔",
        imageUrl: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80",
        rating: 4.5,
        reviewCount: 876,
        pricePerNight: 150000,
        address: "36 Bach Dang, Hai Chau, Dalat",
        amenities: ["wifi", "parking", "breakfast"],
        featured: true,
      },
      {
        name: "Fivitel Dalat",
        nameKo: "파이비텔 달랏",
        description: "합리적인 가격에 깨끗하고 현대적인 시설을 제공하는 부티크 호텔.",
        type: "호텔",
        imageUrl: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80",
        rating: 4.3,
        reviewCount: 543,
        pricePerNight: 80000,
        address: "162 Nguyen Van Linh, Hai Chau, Dalat",
        amenities: ["wifi", "breakfast"],
        featured: false,
      },
      {
        name: "Memory Hostel",
        nameKo: "메모리 호스텔",
        description: "배낭여행객에게 인기 있는 호스텔. 공용 공간에서 다른 여행자들과 교류할 수 있습니다.",
        type: "호스텔",
        imageUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80",
        rating: 4.4,
        reviewCount: 432,
        pricePerNight: 25000,
        address: "7 An Thuong 26, Ngu Hanh Son, Dalat",
        amenities: ["wifi"],
        featured: false,
      },
    ];

    destinationsData.forEach((d) => {
      const id = randomUUID();
      this.destinations.set(id, { ...d, id });
    });

    restaurantsData.forEach((r) => {
      const id = randomUUID();
      this.restaurants.set(id, { ...r, id });
    });

    accommodationsData.forEach((a) => {
      const id = randomUUID();
      this.accommodations.set(id, { ...a, id });
    });

    const exchangeRatesData: InsertExchangeRate[] = [
      {
        shopName: "KimGia 환전소(한시장)",
        usdAmount: 100,
        usdToVnd: "2,665,000",
        krwAmount: 50000,
        krwToVnd: "892,000",
        lastUpdated: "2026-01-11",
      },
      {
        shopName: "Prime 환전소(안트엉)",
        usdAmount: 100,
        usdToVnd: "2,665,000",
        krwAmount: 50000,
        krwToVnd: "892,000",
        lastUpdated: "2026-01-11",
      },
    ];

    exchangeRatesData.forEach((r) => {
      const id = randomUUID();
      this.exchangeRates.set(id, { 
        id, 
        shopName: r.shopName,
        usdAmount: r.usdAmount ?? 100,
        usdToVnd: r.usdToVnd,
        krwAmount: r.krwAmount ?? 50000,
        krwToVnd: r.krwToVnd,
        lastUpdated: r.lastUpdated
      });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const user: User = { 
      id,
      email: insertUser.email || null,
      displayName: insertUser.displayName || null,
      profileImage: insertUser.profileImage || null,
      providerType: insertUser.providerType || "email",
      providerId: insertUser.providerId || null,
      role: insertUser.role || "general",
      tier: insertUser.tier || "premium",
      subscriptionStatus: insertUser.subscriptionStatus || "none",
      subscriptionExpiresAt: insertUser.subscriptionExpiresAt || null,
      username: insertUser.username || null,
      password: insertUser.password || null,
      lastLoginAt: insertUser.lastLoginAt || null,
      lastLoginIp: insertUser.lastLoginIp || null,
      lastLoginCountry: insertUser.lastLoginCountry || null,
      createdAt: now,
      updatedAt: now,
      status: insertUser.status || "active",
    };
    this.users.set(id, user);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async getUserByDisplayName(displayName: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.displayName === displayName);
  }

  async getUserByProviderId(providerType: string, providerId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      u => u.providerType === providerType && u.providerId === providerId
    );
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated: User = { ...user, ...data, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  async listUsers(options: { search?: string; role?: string; tier?: string; plan?: string; page?: number; limit?: number }): Promise<{ users: User[]; total: number }> {
    const { search, role, tier, plan, page = 1, limit = 10 } = options;
    let users = Array.from(this.users.values());
    
    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(u => 
        u.email?.toLowerCase().includes(searchLower) ||
        u.displayName?.toLowerCase().includes(searchLower)
      );
    }
    
    if (role && role !== "all") {
      users = users.filter(u => u.role === role);
    }
    
    if (tier && tier !== "all") {
      users = users.filter(u => u.tier === tier);
    }
    
    if (plan && plan !== "all") {
      users = users.filter(u => u.subscriptionPlan === plan);
    }
    
    users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    const total = users.length;
    const start = (page - 1) * limit;
    const paginatedUsers = users.slice(start, start + limit);
    
    return { users: paginatedUsers, total };
  }

  async countUsers(): Promise<{ total: number; byRole: Record<string, number>; byTier: Record<string, number> }> {
    const users = Array.from(this.users.values());
    const byRole: Record<string, number> = {};
    const byTier: Record<string, number> = {};
    
    for (const user of users) {
      byRole[user.role] = (byRole[user.role] || 0) + 1;
      byTier[user.tier] = (byTier[user.tier] || 0) + 1;
    }
    
    return { total: users.length, byRole, byTier };
  }

  // Session methods
  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const now = new Date();
    const session: Session = {
      id,
      userId: insertSession.userId,
      token: insertSession.token,
      refreshToken: insertSession.refreshToken || null,
      userAgent: insertSession.userAgent || null,
      ipAddress: insertSession.ipAddress || null,
      country: insertSession.country || null,
      expiresAt: insertSession.expiresAt,
      createdAt: now,
      lastActiveAt: now,
    };
    this.sessions.set(session.token, session);
    return session;
  }

  async getSessionByToken(token: string): Promise<Session | undefined> {
    return this.sessions.get(token);
  }

  async deleteSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    for (const [token, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(token);
      }
    }
  }

  async updateSessionActivity(token: string): Promise<void> {
    const session = this.sessions.get(token);
    if (session) {
      session.lastActiveAt = new Date();
      this.sessions.set(token, session);
    }
  }

  // Business Profile methods
  async getBusinessProfile(userId: string): Promise<BusinessProfile | undefined> {
    return Array.from(this.businessProfilesMap.values()).find(p => p.userId === userId);
  }

  async createBusinessProfile(profile: InsertBusinessProfile): Promise<BusinessProfile> {
    const id = randomUUID();
    const now = new Date();
    const businessProfile: BusinessProfile = {
      id,
      userId: profile.userId,
      businessName: profile.businessName,
      placeIds: profile.placeIds || null,
      contactPhone: profile.contactPhone || null,
      contactEmail: profile.contactEmail || null,
      verified: profile.verified || false,
      createdAt: now,
      updatedAt: now,
    };
    this.businessProfilesMap.set(id, businessProfile);
    return businessProfile;
  }

  async updateBusinessProfile(userId: string, data: Partial<InsertBusinessProfile>): Promise<BusinessProfile | undefined> {
    const profile = await this.getBusinessProfile(userId);
    if (!profile) return undefined;
    const updated: BusinessProfile = { ...profile, ...data, updatedAt: new Date() };
    this.businessProfilesMap.set(profile.id, updated);
    return updated;
  }

  // Exchange Profile methods
  async getExchangeProfile(userId: string): Promise<ExchangeProfile | undefined> {
    return Array.from(this.exchangeProfilesMap.values()).find(p => p.userId === userId);
  }

  async createExchangeProfile(profile: InsertExchangeProfile): Promise<ExchangeProfile> {
    const id = randomUUID();
    const now = new Date();
    const exchangeProfile: ExchangeProfile = {
      id,
      userId: profile.userId,
      shopName: profile.shopName,
      exchangeRateId: profile.exchangeRateId || null,
      verified: profile.verified || false,
      createdAt: now,
      updatedAt: now,
    };
    this.exchangeProfilesMap.set(id, exchangeProfile);
    return exchangeProfile;
  }

  async updateExchangeProfile(userId: string, data: Partial<InsertExchangeProfile>): Promise<ExchangeProfile | undefined> {
    const profile = await this.getExchangeProfile(userId);
    if (!profile) return undefined;
    const updated: ExchangeProfile = { ...profile, ...data, updatedAt: new Date() };
    this.exchangeProfilesMap.set(profile.id, updated);
    return updated;
  }

  // Analytics methods
  async createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const id = randomUUID();
    const analyticsEvent: AnalyticsEvent = {
      id,
      eventType: event.eventType,
      userId: event.userId || null,
      sessionId: event.sessionId || null,
      placeId: event.placeId || null,
      metadata: event.metadata || null,
      ipAddress: event.ipAddress || null,
      country: event.country || null,
      userAgent: event.userAgent || null,
      createdAt: new Date(),
    };
    this.analyticsEvents.set(id, analyticsEvent);
    return analyticsEvent;
  }

  async getDailyTrafficStats(startDate: string, endDate: string): Promise<DailyTrafficStats[]> {
    return Array.from(this.dailyTrafficStatsMap.values()).filter(
      s => s.date >= startDate && s.date <= endDate
    );
  }

  async getPlaceStats(placeId: string, startDate: string, endDate: string): Promise<PlaceStats[]> {
    return Array.from(this.placeStatsMap.values()).filter(
      s => s.placeId === placeId && s.date >= startDate && s.date <= endDate
    );
  }

  async getAllPlaceStats(startDate: string, endDate: string): Promise<PlaceStats[]> {
    return Array.from(this.placeStatsMap.values()).filter(
      s => s.date >= startDate && s.date <= endDate
    );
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
    const users = Array.from(this.users.values());
    const sessions = Array.from(this.sessions.values());
    const payments = Array.from(this.paymentsMap.values());
    
    const totalUsers = users.length;
    const premiumUsers = users.filter(u => u.tier === "premium").length;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayVisitors = sessions.filter(s => new Date(s.createdAt) >= today).length;
    
    const totalRevenue = payments
      .filter(p => p.status === "paid" || p.status === "completed")
      .reduce((sum, p) => sum + p.amount, 0);
    
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    
    const thisWeekUsers = users.filter(u => new Date(u.createdAt) >= lastWeek).length;
    const lastWeekUsers = users.filter(u => new Date(u.createdAt) >= twoWeeksAgo && new Date(u.createdAt) < lastWeek).length;
    const userGrowth = lastWeekUsers > 0 ? Math.round(((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100 * 10) / 10 : (thisWeekUsers > 0 ? 100 : 0);
    
    const thisWeekSessions = sessions.filter(s => new Date(s.createdAt) >= lastWeek).length;
    const lastWeekSessions = sessions.filter(s => new Date(s.createdAt) >= twoWeeksAgo && new Date(s.createdAt) < lastWeek).length;
    const visitorGrowth = lastWeekSessions > 0 ? Math.round(((thisWeekSessions - lastWeekSessions) / lastWeekSessions) * 100 * 10) / 10 : (thisWeekSessions > 0 ? 100 : 0);
    
    const thisWeekPremium = users.filter(u => u.tier === "premium" && new Date(u.updatedAt || u.createdAt) >= lastWeek).length;
    const premiumGrowth = premiumUsers > 0 ? Math.round((thisWeekPremium / premiumUsers) * 100 * 10) / 10 : 0;
    
    const thisWeekRevenue = payments.filter(p => (p.status === "paid" || p.status === "completed") && new Date(p.createdAt) >= lastWeek).reduce((sum, p) => sum + p.amount, 0);
    const lastWeekRevenue = payments.filter(p => (p.status === "paid" || p.status === "completed") && new Date(p.createdAt) >= twoWeeksAgo && new Date(p.createdAt) < lastWeek).reduce((sum, p) => sum + p.amount, 0);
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
    const sessions = Array.from(this.sessions.values());
    const events = Array.from(this.analyticsEvents.values());
    const result: Array<{ date: string; visitors: number; pageViews: number }> = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const visitors = sessions.filter(s => {
        const created = new Date(s.createdAt);
        return created >= date && created < nextDate;
      }).length;
      
      const pageViews = events.filter(e => {
        const created = new Date(e.createdAt);
        return created >= date && created < nextDate && e.eventType === "page_view";
      }).length;
      
      result.push({
        date: `${date.getMonth() + 1}월 ${date.getDate()}일`,
        visitors,
        pageViews: pageViews || visitors * 3
      });
    }
    
    return result;
  }

  async getWeeklyVisitors(): Promise<Array<{ day: string; visitors: number }>> {
    const sessions = Array.from(this.sessions.values());
    const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
    const result: Array<{ day: string; visitors: number }> = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const visitors = sessions.filter(s => {
        const created = new Date(s.createdAt);
        return created >= date && created < nextDate;
      }).length;
      
      result.push({
        day: dayNames[date.getDay()],
        visitors
      });
    }
    
    return result;
  }

  async getCountryDistribution(): Promise<Array<{ country: string; count: number; color: string }>> {
    const sessions = Array.from(this.sessions.values());
    const countryMap: Record<string, number> = {};
    
    for (const session of sessions) {
      const country = session.country || "Unknown";
      countryMap[country] = (countryMap[country] || 0) + 1;
    }
    
    const colors: Record<string, string> = {
      "Korea": "#3B82F6",
      "KR": "#3B82F6", 
      "Vietnam": "#10B981",
      "VN": "#10B981",
      "Unknown": "#94A3B8"
    };
    
    const result = Object.entries(countryMap)
      .map(([country, count]) => ({
        country: country === "KR" ? "Korea" : country === "VN" ? "Vietnam" : country === "Unknown" ? "Unknown" : country,
        count,
        color: colors[country] || "#F59E0B"
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    if (result.length === 0) {
      return [{ country: "No Data", count: 0, color: "#94A3B8" }];
    }
    
    return result;
  }

  async getRecentActivity(limit: number): Promise<Array<{ action: string; user: string; time: string; type: string }>> {
    const users = Array.from(this.users.values());
    const payments = Array.from(this.paymentsMap.values());
    const coupons = Array.from(this.couponUsagesMap.values());
    
    const activities: Array<{ action: string; user: string; time: Date; type: string }> = [];
    
    for (const user of users) {
      const email = user.email || "Anonymous";
      const maskedEmail = email.includes("@") 
        ? email.substring(0, 3) + "***@" + email.split("@")[1] 
        : email;
      activities.push({
        action: "New User Signup",
        user: maskedEmail,
        time: new Date(user.createdAt),
        type: "user"
      });
    }
    
    for (const payment of payments) {
      if (payment.status === "paid" || payment.status === "completed") {
        const user = users.find(u => u.id === payment.userId);
        const email = user?.email || "Anonymous";
        const maskedEmail = email.includes("@")
          ? email.substring(0, 3) + "***@" + email.split("@")[1]
          : email;
        activities.push({
          action: "Premium Subscription",
          user: maskedEmail,
          time: new Date(payment.paidAt || payment.createdAt),
          type: "premium"
        });
      }
    }
    
    for (const coupon of coupons) {
      const user = users.find(u => u.id === coupon.userId);
      const email = user?.email || "Anonymous";
      const maskedEmail = email.includes("@")
        ? email.substring(0, 3) + "***@" + email.split("@")[1]
        : email;
      activities.push({
        action: "Coupon Download",
        user: maskedEmail,
        time: new Date(coupon.usedAt),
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
    const id = randomUUID();
    const paymentRecord: Payment = {
      id,
      userId: payment.userId,
      paymentType: payment.paymentType,
      amount: payment.amount,
      currency: payment.currency || "KRW",
      status: payment.status || "pending",
      provider: payment.provider || "tosspayments",
      providerPaymentId: payment.providerPaymentId || null,
      providerOrderId: payment.providerOrderId || null,
      metadata: payment.metadata || null,
      paidAt: payment.paidAt || null,
      createdAt: new Date(),
    };
    this.paymentsMap.set(id, paymentRecord);
    return paymentRecord;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.paymentsMap.get(id);
  }

  async updatePaymentStatus(id: string, status: string, paidAt?: Date): Promise<Payment | undefined> {
    const payment = this.paymentsMap.get(id);
    if (!payment) return undefined;
    const updated: Payment = { ...payment, status, paidAt: paidAt || payment.paidAt };
    this.paymentsMap.set(id, updated);
    return updated;
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    return Array.from(this.paymentsMap.values()).filter(p => p.userId === userId);
  }

  // Subscription methods
  async getSubscription(userId: string): Promise<Subscription | undefined> {
    return Array.from(this.subscriptionsMap.values()).find(s => s.userId === userId);
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const id = randomUUID();
    const now = new Date();
    const sub: Subscription = {
      id,
      userId: subscription.userId,
      planType: subscription.planType || "monthly",
      status: subscription.status || "active",
      currentPeriodStart: subscription.currentPeriodStart || null,
      currentPeriodEnd: subscription.currentPeriodEnd || null,
      cancelledAt: subscription.cancelledAt || null,
      provider: subscription.provider || "tosspayments",
      providerSubscriptionId: subscription.providerSubscriptionId || null,
      billingKey: subscription.billingKey || null,
      createdAt: now,
      updatedAt: now,
    };
    this.subscriptionsMap.set(id, sub);
    return sub;
  }

  async updateSubscription(userId: string, data: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const subscription = await this.getSubscription(userId);
    if (!subscription) return undefined;
    const updated: Subscription = { ...subscription, ...data, updatedAt: new Date() };
    this.subscriptionsMap.set(subscription.id, updated);
    return updated;
  }

  // Coupon usage methods
  async createCouponUsage(usage: InsertCouponUsage): Promise<CouponUsage> {
    const id = randomUUID();
    const couponUsage: CouponUsage = {
      id,
      userId: usage.userId,
      placeId: usage.placeId,
      alertId: usage.alertId,
      usedAt: new Date(),
    };
    this.couponUsagesMap.set(id, couponUsage);
    return couponUsage;
  }

  async getCouponUsages(placeId: string): Promise<CouponUsage[]> {
    return Array.from(this.couponUsagesMap.values()).filter(c => c.placeId === placeId);
  }

  async getUserCouponUsages(userId: string): Promise<CouponUsage[]> {
    return Array.from(this.couponUsagesMap.values()).filter(c => c.userId === userId);
  }

  async getDestinations(): Promise<Destination[]> {
    return Array.from(this.destinations.values());
  }

  async getDestination(id: string): Promise<Destination | undefined> {
    return this.destinations.get(id);
  }

  async createDestination(insertDestination: InsertDestination): Promise<Destination> {
    const id = randomUUID();
    const destination: Destination = { ...insertDestination, id };
    this.destinations.set(id, destination);
    return destination;
  }

  async getRestaurants(): Promise<Restaurant[]> {
    return Array.from(this.restaurants.values());
  }

  async getRestaurant(id: string): Promise<Restaurant | undefined> {
    return this.restaurants.get(id);
  }

  async createRestaurant(insertRestaurant: InsertRestaurant): Promise<Restaurant> {
    const id = randomUUID();
    const restaurant: Restaurant = { ...insertRestaurant, id };
    this.restaurants.set(id, restaurant);
    return restaurant;
  }

  async getAccommodations(): Promise<Accommodation[]> {
    return Array.from(this.accommodations.values());
  }

  async getAccommodation(id: string): Promise<Accommodation | undefined> {
    return this.accommodations.get(id);
  }

  async createAccommodation(insertAccommodation: InsertAccommodation): Promise<Accommodation> {
    const id = randomUUID();
    const accommodation: Accommodation = { ...insertAccommodation, id };
    this.accommodations.set(id, accommodation);
    return accommodation;
  }

  async getExchangeRates(): Promise<ExchangeRate[]> {
    return Array.from(this.exchangeRates.values());
  }

  async upsertExchangeRate(insertRate: InsertExchangeRate): Promise<ExchangeRate> {
    const existing = Array.from(this.exchangeRates.entries()).find(
      ([, rate]) => rate.shopName === insertRate.shopName
    );
    
    const rateData = {
      shopName: insertRate.shopName,
      usdAmount: insertRate.usdAmount ?? 100,
      usdToVnd: insertRate.usdToVnd,
      krwAmount: insertRate.krwAmount ?? 50000,
      krwToVnd: insertRate.krwToVnd,
      transferRate: insertRate.transferRate ?? null,
      lastUpdated: insertRate.lastUpdated
    };
    
    if (existing) {
      const [id] = existing;
      const updated: ExchangeRate = { ...rateData, id };
      this.exchangeRates.set(id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const rate: ExchangeRate = { ...rateData, id };
      this.exchangeRates.set(id, rate);
      return rate;
    }
  }

  async getBusinessInquiries(): Promise<BusinessInquiry[]> {
    return Array.from(this.businessInquiries.values()).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  async getBusinessInquiry(id: string): Promise<BusinessInquiry | undefined> {
    return this.businessInquiries.get(id);
  }

  async createBusinessInquiry(insertInquiry: InsertBusinessInquiry): Promise<BusinessInquiry> {
    const id = randomUUID();
    const now = new Date();
    const inquiry: BusinessInquiry = {
      ...insertInquiry,
      id,
      status: "pending",
      adminFeedback: null,
      createdAt: now,
      updatedAt: now,
    };
    this.businessInquiries.set(id, inquiry);
    return inquiry;
  }

  async updateBusinessInquiryFeedback(id: string, feedback: string): Promise<BusinessInquiry | undefined> {
    const inquiry = this.businessInquiries.get(id);
    if (!inquiry) return undefined;
    
    const updated: BusinessInquiry = {
      ...inquiry,
      adminFeedback: feedback,
      status: "answered",
      updatedAt: new Date(),
    };
    this.businessInquiries.set(id, updated);
    return updated;
  }

  async createPasswordResetToken(data: InsertPasswordResetToken): Promise<PasswordResetToken> {
    return {
      id: randomUUID(),
      ...data,
      used: data.used ?? false,
      createdAt: new Date(),
    };
  }

  async getPasswordResetToken(_token: string): Promise<PasswordResetToken | undefined> {
    return undefined;
  }

  async markPasswordResetTokenUsed(_token: string): Promise<void> {}

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined> {
    return this.updateUser(userId, {
      password: hashedPassword,
      passwordLastChangedAt: new Date(),
    });
  }

  async updatePasswordChangeReminder(userId: string): Promise<void> {
    await this.updateUser(userId, { passwordChangeRemindedAt: new Date() });
  }

  // Partner stubs (MemStorage not used in production)
  async getPartnerProfiles(): Promise<any[]> { return []; }
  async getPartnerProfile(_id: string): Promise<any> { return undefined; }
  async upsertPartnerProfile(data: any): Promise<any> { return data; }
  async deletePartnerProfile(_id: string): Promise<void> {}
  async getPartnerAffiliates(_partnerId: string): Promise<any[]> { return []; }
  async addPartnerAffiliate(data: any): Promise<any> { return data; }
  async updatePartnerAffiliate(_id: number, data: any): Promise<any> { return data; }
  async deletePartnerAffiliate(_id: number): Promise<void> {}
  async isValidPartnerAffiliate(_businessId: string, _partnerId: string): Promise<boolean> { return false; }
  async getPartnersWithAffiliates(): Promise<any[]> { return []; }
}

import { DatabaseStorage } from "./db-storage";

// Use DatabaseStorage for persistent data
export const storage: IStorage = new DatabaseStorage();
