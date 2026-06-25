import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import geoipLib from "geoip-lite";
import { seedCommunityPosts } from "./seed-community-posts";
import { storage } from "./storage";
import { db } from "./db";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { premiumSections, premiumSectionFilters, premiumCategories, premiumItems, premiumBarbershops, premiumKoreanRestaurants, communicationCards, exchangeRateHistory, shopExchangeRateHistory, premiumGuides, type InsertPremiumGuide, categories, type Category, type InsertCategory, reservations, notifications, type InsertReservation, type InsertNotification, businessRegistrations, businessInquiries, announcements, type InsertAnnouncement, users, embassyNotices, type InsertEmbassyNotice, communityPosts, type InsertCommunityPost, communityCategories, communityComments, type InsertCommunityComment, partnerBoardPosts, type InsertPartnerBoardPost, userSavedItems, type InsertUserSavedItem, userCategoryMemos, type InsertUserCategoryMemo, userChecklist, type InsertUserChecklist, updateUserChecklistSchema, userItineraries, type InsertUserItinerary, salesLeads, type InsertSalesLead, exchangeRates } from "@shared/schema";
import { eq, asc, desc, ne, and, or, isNull, sql, like, ilike, inArray, gte, lte } from "drizzle-orm";
import { 
  authMiddleware, 
  requireAuth, 
  getCurrentUser, 
  logout, 
  googleAuthUrl, 
  handleGoogleCallback,
  hashPassword,
  verifyPassword,
  createSessionForUser,
  type AuthenticatedRequest 
} from "./auth";
import cookieParser from "cookie-parser";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { sendPasswordResetEmail, sendPasswordSetNotification } from "./email";
import multer from "multer";
import sharp from "sharp";
import { textToSpeech, openai } from "./replit_integrations/audio/client";
import { ObjectStorageService, objectStorageClient } from "./replit_integrations/object_storage/objectStorage";
import { apiCache, CACHE_TTL } from "./api-cache";
import { bufferAnalyticsEvent } from "./analytics-buffer";
import { confirmPayment, getClientKey, generateOrderId, isTestMode, TossPaymentStatus } from "./toss-payments";
import { adPurchases, payments, businessEntryPlans, adPricePlans, pendingOrders, type InsertPayment, type InsertAdPurchase, type InsertPendingOrder } from "@shared/schema";
// Helper: 주어진 (businessId, partnerId) 쌍이 실제 제휴 관계인지 DB에서 검증
async function isValidPartnerAffiliate(businessId: string, partnerId: string): Promise<boolean> {
  return storage.isValidPartnerAffiliate(businessId, partnerId);
}

// Cache for exchange rate history
let exchangeHistoryCache: { data: any; timestamp: number; range: string } | null = null;
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// Parse subscriber count string to number for sorting
// e.g. "구독자 2.06만명" → 20600, "구독자 1.36천명" → 1360, "구독자 985명" → 985
function parseSubscriberCount(phone: string | null): number {
  if (!phone) return 0;
  const match = phone.match(/구독자\s*([\d.]+)(만|천)?명/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  const unit = match[2];
  if (unit === '만') return Math.round(num * 10000);
  if (unit === '천') return Math.round(num * 1000);
  return Math.round(num);
}

// Extract subscriber count text from YouTube HTML (handles old and new formats)
function extractSubscriberCount(html: string): string | null {
  // Strategy 1 (MOST RELIABLE): use "joinedDateText" as anchor
  // The channel's own about section always has: subscriberCountText → viewCountText → joinedDateText
  // This avoids picking up related/recommended channel counts in the sidebar
  const joinedIdx = html.indexOf('"joinedDateText"');
  if (joinedIdx !== -1) {
    const segment = html.slice(Math.max(0, joinedIdx - 600), joinedIdx + 50);
    const subIdx = segment.lastIndexOf('subscriberCountText');
    if (subIdx !== -1) {
      const chunk = segment.slice(subIdx, subIdx + 200);
      // old format: subscriberCountText":"구독자 X만명"
      const m1 = chunk.match(/subscriberCountText":"(구독자[^"]+)"/);
      if (m1) return m1[1];
      // new format: simpleText / content / label
      const m2 = chunk.match(/"(?:simpleText|content|label)":"(구독자[^"]+)"/);
      if (m2) return m2[1];
    }
  }

  // Strategy 2 (fallback): old format "subscriberCountText":"구독자 X" (first occurrence)
  const m1 = html.match(/"subscriberCountText":"(구독자[^"]+)"/);
  if (m1) return m1[1];

  // Strategy 3 (fallback): new accessibility format — chunk from first subscriberCountText
  const idx = html.indexOf('"subscriberCountText"');
  if (idx !== -1) {
    const chunk = html.slice(idx, idx + 400);
    const m3 = chunk.match(/"simpleText":"(구독자[^"]+)"/);
    if (m3) return m3[1];
    const m4 = chunk.match(/"label":"(구독자[^"]+)"/);
    if (m4) return m4[1];
  }

  return null;
}

// Fetch subscriber counts from YouTube for all youtubers and update DB
async function refreshYoutuberSubscribers() {
  try {
    const youtubers = await db
      .select({ id: businessRegistrations.id, website: businessRegistrations.website, name: businessRegistrations.name })
      .from(businessRegistrations)
      .where(and(eq(businessRegistrations.categoryId, 'youtuber'), eq(businessRegistrations.isActive, true)));

    let updated = 0;
    let skipped = 0;
    for (const yt of youtubers) {
      if (!yt.website) { skipped++; continue; }
      try {
        const url = yt.website;
        const headers = {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
          'Cache-Control': 'no-cache',
        };

        // Primary: /about URL — joinedDateText anchor guarantees channel-own data (not related channels)
        const aboutRes = await fetch(`${url}/about`, {
          headers,
          signal: AbortSignal.timeout(15000),
          redirect: 'follow',
        });

        let html = '';
        let subscriberText: string | null = null;

        if (aboutRes.ok) {
          html = await aboutRes.text();
          subscriberText = extractSubscriberCount(html);
        } else {
          console.log(`[YouTuber] ${yt.name}: /about HTTP ${aboutRes.status}`);
        }

        // Fallback: base URL if /about didn't work
        if (!subscriberText) {
          await new Promise(r => setTimeout(r, 1500));
          const baseRes = await fetch(url, {
            headers,
            signal: AbortSignal.timeout(15000),
            redirect: 'follow',
          });
          if (baseRes.ok) {
            const html2 = await baseRes.text();
            subscriberText = extractSubscriberCount(html2);
            if (!subscriberText) {
              console.log(`[YouTuber] ${yt.name}: 구독자 패턴 미매칭 (len=${html2.length}, hasKey=${html2.includes('subscriberCountText')})`);
            }
          } else {
            console.log(`[YouTuber] ${yt.name}: base HTTP ${baseRes.status} — skip`);
          }
        }

        if (subscriberText) {
          await db.update(businessRegistrations)
            .set({ phone: subscriberText, updatedAt: new Date() })
            .where(eq(businessRegistrations.id, yt.id));
          updated++;
          console.log(`[YouTuber] ${yt.name}: ${subscriberText}`);
        }

        await new Promise(r => setTimeout(r, 2000)); // Rate limit delay
      } catch (err: any) {
        console.log(`[YouTuber] ${yt.name}: 오류 — ${err?.message ?? err}`);
      }
    }
    console.log(`[YouTuber] Subscriber refresh complete: ${updated}/${youtubers.length} updated (${skipped} skipped)`);
    return updated;
  } catch (e) {
    console.error('[YouTuber] Subscriber refresh error:', e);
    return 0;
  }
}

function getCountryFromIp(ip: string): string {
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.")) {
    return "LOCAL";
  }
  try {
    const geo = geoipLib.lookup(ip);
    if (geo?.country) return geo.country;
  } catch (_) {}
  return "Unknown";
}

function parseTrafficSource(referrer?: string, utmSource?: string): string {
  if (utmSource) {
    const s = utmSource.toLowerCase();
    if (s.includes('naver')) return '네이버';
    if (s.includes('google')) return '구글';
    if (s.includes('kakao')) return '카카오';
    if (s.includes('instagram')) return '인스타그램';
    if (s.includes('facebook') || s.includes('fb')) return '페이스북';
    if (s.includes('youtube')) return '유튜브';
    if (s.includes('daum')) return '다음';
    return utmSource;
  }
  if (!referrer) return '직접 입력';
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (host.includes('naver.com')) return '네이버';
    if (host.includes('google.')) return '구글';
    if (host.includes('daum.net')) return '다음';
    if (host.includes('bing.com')) return '빙';
    if (host.includes('instagram.com')) return '인스타그램';
    if (host.includes('facebook.com') || host === 'fb.com') return '페이스북';
    if (host.includes('youtube.com') || host === 'youtu.be') return '유튜브';
    if (host.includes('t.co') || host.includes('twitter.com') || host.includes('x.com')) return 'X(트위터)';
    if (host.includes('kakao.com')) return '카카오';
    if (host.includes('xinchao.co.kr')) return '내부링크';
    return host;
  } catch {
    return '기타';
  }
}

// Extract coordinates from Google Maps URL (short or full URL)
async function extractCoordinatesFromMapUrl(mapUrl: string): Promise<{ latitude: number; longitude: number } | null> {
  if (!mapUrl) return null;
  
  try {
    let fullUrl = mapUrl;
    
    // If it's a short URL, expand it by following redirects
    if (mapUrl.includes("maps.app.goo.gl") || mapUrl.includes("goo.gl")) {
      const response = await fetch(mapUrl, {
        method: "GET",
        redirect: "follow",
      });
      fullUrl = response.url;
    }
    
    // Pattern to match coordinates (supports both integer and decimal)
    const coordPattern = /(-?\d+(?:\.\d+)?)/g;
    
    // Extract coordinates using regex pattern @lat,lng (with optional decimals)
    const match = fullUrl.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { latitude: lat, longitude: lng };
      }
    }
    
    // Try alternative pattern for place URLs: !3d{lat}!4d{lng}
    const altMatch = fullUrl.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (altMatch) {
      const lat = parseFloat(altMatch[1]);
      const lng = parseFloat(altMatch[2]);
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { latitude: lat, longitude: lng };
      }
    }
    
    // Try query parameter pattern: ?q=lat,lng (with optional spaces)
    const qMatch = fullUrl.match(/[?&]q=\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    if (qMatch) {
      const lat = parseFloat(qMatch[1]);
      const lng = parseFloat(qMatch[2]);
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { latitude: lat, longitude: lng };
      }
    }
    
    return null;
  } catch (error) {
    console.error("Failed to extract coordinates from URL:", mapUrl, error);
    return null;
  }
}

async function seedSalesLeadsIfEmpty() {
  try {
    const result = await db.select({ count: sql<number>`count(*)` }).from(salesLeads);
    const count = Number(result[0]?.count || 0);
    if (count === 0) {
      console.log("[seed] sales_leads table is empty, seeding data...");
      const seedPath = path.join(process.cwd(), "server", "sales-leads-seed.json");
      if (!fs.existsSync(seedPath)) {
        console.log("[seed] seed file not found, skipping");
        return;
      }
      const data = JSON.parse(fs.readFileSync(seedPath, "utf8"));
      const batchSize = 50;
      for (let i = 0; i < data.length; i += batchSize) {
        const batch = data.slice(i, i + batchSize).map((d: any) => ({
          category: d.category || "",
          businessName: d.business_name || "",
          description: d.description || "",
          address: d.address || "",
          area: d.area || "",
          contactPhone: d.contact_phone || "",
          contactKakao: d.contact_kakao || "",
          contactZalo: d.contact_zalo || "",
          contactPerson: d.contact_person || "",
          contactPosition: d.contact_position || "",
          isKoreanOwned: d.is_korean_owned || false,
          status: d.status || "미방문",
          memo: d.memo || "",
          priority: d.priority || "",
        }));
        await db.insert(salesLeads).values(batch);
      }
      console.log(`[seed] Inserted ${data.length} sales leads`);
    }
  } catch (e) {
    console.error("[seed] Failed to seed sales leads:", e);
  }
}

async function seedVietnameseBusinessesIfEmpty() {
  try {
    // Seed categories from all-categories.json if missing from DB
    const allCatsPath = path.join(process.cwd(), 'server', 'data', 'all-categories.json');
    if (fs.existsSync(allCatsPath)) {
      const allCats = JSON.parse(fs.readFileSync(allCatsPath, 'utf-8'));
      for (const cat of allCats) {
        try {
          const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, cat.id)).limit(1);
          if (existing.length === 0) {
            await db.insert(categories).values({
              id: cat.id,
              name: cat.name,
              icon: cat.icon || null,
              sortOrder: cat.sortOrder || 0,
              parentId: cat.parentId || null,
              level: cat.level || 1,
              businessOrigin: cat.businessOrigin || 'korean',
              isActive: cat.isActive !== false,
            });
          }
        } catch (_) {}
      }
    }


    // Seed vn-sports businesses from all-businesses.json if count is less than JSON
    const vnSportsResult = await db.select({ count: sql<number>`count(*)` }).from(businessRegistrations)
      .where(eq(businessRegistrations.categoryId, 'vn-sports'));
    const vnSportsCount = Number(vnSportsResult[0]?.count || 0);
    
    const allBizPath = path.join(process.cwd(), 'server', 'data', 'all-businesses.json');
    if (fs.existsSync(allBizPath)) {
      const allBiz = JSON.parse(fs.readFileSync(allBizPath, 'utf-8'));
      const sportsBiz = allBiz.filter((b: any) => b.categoryId === 'vn-sports');
      
      if (vnSportsCount === 0) {
        console.log(`[seed] vn-sports: empty, seeding initial data...`);
        const existing = await db.select({ id: businessRegistrations.id }).from(businessRegistrations)
          .where(eq(businessRegistrations.categoryId, 'vn-sports'));
        const existingIds = new Set(existing.map((r: any) => r.id));
        
        const adminUsers = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
        const seedUserId = adminUsers[0]?.id || '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3';
        
        for (const biz of sportsBiz) {
          if (existingIds.has(biz.id)) continue;
          try {
            await db.insert(businessRegistrations).values({
              id: String(biz.id),
              userId: seedUserId,
              name: biz.name,
              categoryId: biz.categoryId,
              subcategoryId: biz.subcategoryId || null,
              description: biz.description || '',
              businessOrigin: biz.businessOrigin || 'vietnamese',
              mainImage: biz.main_image || biz.imageUrl || null,
              galleryImages: [],
              services: [],
              menuItems: [],
              menuTitle: '메뉴',
              phone: biz.phone || null,
              address: biz.address || null,
              googleMapUrl: biz.map_url || biz.googleMapUrl || null,
              latitude: biz.latitude ? String(biz.latitude) : null,
              longitude: biz.longitude ? String(biz.longitude) : null,
              businessHours: biz.business_hours || biz.businessHours || null,
              status: 'approved' as const,
              isActive: true,
            }).onConflictDoNothing();
          } catch (insertErr: any) {
            console.error(`[seed] Failed to insert ${biz.name}:`, insertErr.message);
          }
        }
        console.log(`[seed] vn-sports seeding done`);
      }

      // Seed Korean sports businesses (categoryId: 'sports')
      const korSportsResult = await db.select({ count: sql<number>`count(*)` }).from(businessRegistrations)
        .where(eq(businessRegistrations.categoryId, 'sports'));
      const korSportsCount = Number(korSportsResult[0]?.count || 0);
      const korSportsBiz = allBiz.filter((b: any) => b.categoryId === 'sports');
      
      if (korSportsCount === 0) {
        console.log(`[seed] korean sports: empty, seeding initial data...`);
        const existingKor = await db.select({ id: businessRegistrations.id }).from(businessRegistrations)
          .where(eq(businessRegistrations.categoryId, 'sports'));
        const existingKorIds = new Set(existingKor.map((r: any) => r.id));
        
        const adminUsersKor = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
        const seedUserIdKor = adminUsersKor[0]?.id || '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3';
        
        for (const biz of korSportsBiz) {
          if (existingKorIds.has(biz.id)) continue;
          try {
            await db.insert(businessRegistrations).values({
              id: String(biz.id),
              userId: seedUserIdKor,
              name: biz.name,
              categoryId: biz.categoryId,
              subcategoryId: biz.subcategoryId || null,
              description: biz.description || '',
              businessOrigin: 'korean',
              mainImage: biz.main_image || null,
              galleryImages: [],
              services: [],
              menuItems: [],
              menuTitle: '메뉴',
              phone: biz.phone || null,
              address: biz.address || null,
              googleMapUrl: biz.map_url || null,
              latitude: biz.latitude ? String(biz.latitude) : null,
              longitude: biz.longitude ? String(biz.longitude) : null,
              businessHours: biz.business_hours || null,
              status: 'approved' as const,
              isActive: true,
            }).onConflictDoNothing();
            console.log(`[seed] Inserted korean sports: ${biz.name}`);
          } catch (insertErr: any) {
            console.error(`[seed] Failed to insert ${biz.name}:`, insertErr.message);
          }
        }
        console.log(`[seed] korean sports seeding done`);
      }

      // Seed Korean bank businesses (categoryId: 'bank')
      const korBankResult = await db.select({ count: sql<number>`count(*)` }).from(businessRegistrations)
        .where(eq(businessRegistrations.categoryId, 'bank'));
      const korBankCount = Number(korBankResult[0]?.count || 0);
      const korBankBiz = allBiz.filter((b: any) => b.categoryId === 'bank');
      
      if (korBankCount === 0) {
        console.log(`[seed] korean bank: empty, seeding initial data...`);
        const existingBank = await db.select({ id: businessRegistrations.id }).from(businessRegistrations)
          .where(eq(businessRegistrations.categoryId, 'bank'));
        const existingBankIds = new Set(existingBank.map((r: any) => r.id));
        
        const adminUsersBank = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
        const seedUserIdBank = adminUsersBank[0]?.id || '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3';
        
        for (const biz of korBankBiz) {
          if (existingBankIds.has(biz.id)) continue;
          try {
            await db.insert(businessRegistrations).values({
              id: String(biz.id),
              userId: seedUserIdBank,
              name: biz.name,
              categoryId: biz.categoryId,
              subcategoryId: biz.subcategoryId || null,
              description: biz.description || '',
              businessOrigin: 'korean',
              mainImage: biz.main_image || null,
              galleryImages: [],
              services: [],
              menuItems: [],
              menuTitle: '메뉴',
              phone: biz.phone || null,
              address: biz.address || null,
              googleMapUrl: biz.map_url || null,
              latitude: biz.latitude ? String(biz.latitude) : null,
              longitude: biz.longitude ? String(biz.longitude) : null,
              businessHours: biz.business_hours || null,
              status: 'approved' as const,
              isActive: true,
            }).onConflictDoNothing();
            console.log(`[seed] Inserted korean bank: ${biz.name}`);
          } catch (insertErr: any) {
            console.error(`[seed] Failed to insert ${biz.name}:`, insertErr.message);
          }
        }
        console.log(`[seed] korean bank seeding done`);
      }

      // Seed Korean cafe-theme businesses (categoryId: 'cafe', subcategoryId: 'cafe-theme')
      const korCafeThemeResult = await db.select({ count: sql<number>`count(*)` }).from(businessRegistrations)
        .where(and(eq(businessRegistrations.categoryId, 'cafe'), eq(businessRegistrations.subcategoryId, 'cafe-theme')));
      const korCafeThemeCount = Number(korCafeThemeResult[0]?.count || 0);
      const korCafeThemeBiz = allBiz.filter((b: any) => b.categoryId === 'cafe' && b.subcategoryId === 'cafe-theme');

      if (korCafeThemeCount < korCafeThemeBiz.length) {
        const existingTheme = await db.select({ id: businessRegistrations.id }).from(businessRegistrations)
          .where(and(eq(businessRegistrations.categoryId, 'cafe'), eq(businessRegistrations.subcategoryId, 'cafe-theme')));
        const existingThemeIds = new Set(existingTheme.map((r: any) => r.id));
        const adminUsersTheme = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
        const seedUserIdTheme = adminUsersTheme[0]?.id || '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3';
        for (const biz of korCafeThemeBiz) {
          if (existingThemeIds.has(biz.id)) continue;
          try {
            await db.insert(businessRegistrations).values({
              id: String(biz.id),
              userId: seedUserIdTheme,
              name: biz.name,
              categoryId: biz.categoryId,
              subcategoryId: biz.subcategoryId || null,
              description: biz.description || '',
              businessOrigin: 'korean',
              mainImage: biz.main_image || null,
              galleryImages: [],
              services: [],
              menuItems: [],
              menuTitle: '메뉴',
              phone: biz.phone || null,
              address: biz.address || null,
              googleMapUrl: biz.map_url || null,
              latitude: biz.latitude ? String(biz.latitude) : null,
              longitude: biz.longitude ? String(biz.longitude) : null,
              businessHours: biz.business_hours || null,
              shortId: biz.short_id || null,
              status: 'approved' as const,
              isActive: true,
            }).onConflictDoNothing();
            console.log(`[seed] Inserted korean cafe-theme: ${biz.name}`);
          } catch (insertErr: any) {
            console.error(`[seed] Failed to insert ${biz.name}:`, insertErr.message);
          }
        }
        console.log(`[seed] korean cafe-theme seeding done`);
      }
    }
  } catch (e) {
    console.error("[seed] Failed to seed Vietnamese businesses:", e);
  }
}

// 구버전 Date.now() 기반 시드 ID 정리 + 중복 환전소 정리 (프로덕션 원복 방지)
async function cleanupOldTimestampSeedIds() {
  try {
    const { sql: sqlDrizzle } = await import('drizzle-orm');
    // 1. vn-ms-*, vn-cf-* timestamp 기반 구버전 시드 ID 삭제
    const deleted = await db.execute(
      sqlDrizzle`DELETE FROM business_registrations WHERE id ~ '^vn-ms-[0-9]{10,}-[0-9]+$' OR id ~ '^vn-cf-[0-9]{10,}-[0-9]+$' RETURNING id`
    );
    const rows = (deleted as any).rows ?? [];
    if (rows.length > 0) {
      console.log(`[migrate] 구버전 timestamp seed ID ${rows.length}개 삭제:`, rows.map((r: any) => r.id));
    }
    // 1b. 샘플 카페 vn-cf-001~007 삭제 (프로덕션 DB 잔존 데이터 제거)
    const deletedSampleCafes = await db.execute(
      sqlDrizzle`DELETE FROM business_registrations WHERE id IN ('vn-cf-001','vn-cf-002','vn-cf-003','vn-cf-004','vn-cf-005','vn-cf-006','vn-cf-007') RETURNING id, name`
    );
    const sampleCafeRows = (deletedSampleCafes as any).rows ?? [];
    if (sampleCafeRows.length > 0) {
      console.log(`[migrate] 샘플 카페 ${sampleCafeRows.length}개 삭제:`, sampleCafeRows.map((r: any) => `${r.id}(${r.name})`));
      apiCache.invalidate('businesses:');
    }
    // 2. 중복/구버전 환전소 ID 정리 (메인화면 미연결 또는 ID 변경된 레코드)
    // 2a. kim-my-kim-exchange → vn-prime-exchange 이름 변경 (프로덕션 대응)
    const existingPrime = await db.select({ id: businessRegistrations.id })
      .from(businessRegistrations).where(eq(businessRegistrations.id, 'vn-prime-exchange')).limit(1);
    if (existingPrime.length === 0) {
      const oldPrime = await db.select().from(businessRegistrations)
        .where(eq(businessRegistrations.id, 'kim-my-kim-exchange')).limit(1);
      if (oldPrime.length > 0) {
        const rec = oldPrime[0];
        await db.insert(businessRegistrations).values({
          ...rec, id: 'vn-prime-exchange', bizNumber: null, updatedAt: new Date(),
        }).onConflictDoNothing();
        console.log('[migrate] kim-my-kim-exchange → vn-prime-exchange 이름 변경 완료');
      }
    }
    // 2b. 구버전 환전소 ID 삭제
    const deletedExchange = await db.execute(
      sqlDrizzle`DELETE FROM business_registrations WHERE id IN ('kim-gia-exchange', 'kim-yen-exchange', 'kim-my-kim-exchange') RETURNING id, name`
    );
    const exchangeRows = (deletedExchange as any).rows ?? [];
    if (exchangeRows.length > 0) {
      console.log(`[migrate] 구버전 환전소 ${exchangeRows.length}개 삭제:`, exchangeRows.map((r: any) => `${r.id}(${r.name})`));
    }
    
    // 3. short_id 일괄 부여 — NULL인 업소에만 현재 최대값+1부터 순차 할당 (충돌 방지)
    try {
      await db.execute(sqlDrizzle`ALTER TABLE business_registrations ADD COLUMN IF NOT EXISTS short_id INTEGER UNIQUE`);
      // 한국 업소: 현재 1001~1999 범위 최대값+1부터
      await db.execute(sqlDrizzle`
        UPDATE business_registrations br SET short_id = t.new_id
        FROM (
          SELECT id,
            (SELECT COALESCE(MAX(short_id), 1000) FROM business_registrations WHERE short_id >= 1001 AND short_id < 2000)
            + ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS new_id
          FROM business_registrations WHERE business_origin = 'korean' AND short_id IS NULL
        ) t
        WHERE br.id = t.id`);
      // 베트남 업소: 현재 2001~2999 범위 최대값+1부터
      await db.execute(sqlDrizzle`
        UPDATE business_registrations br SET short_id = t.new_id
        FROM (
          SELECT id,
            (SELECT COALESCE(MAX(short_id), 2000) FROM business_registrations WHERE short_id >= 2001 AND short_id < 3000)
            + ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS new_id
          FROM business_registrations WHERE business_origin = 'vietnamese' AND short_id IS NULL
        ) t
        WHERE br.id = t.id`);
      // 기타 업소: 현재 3001~3999 범위 최대값+1부터
      await db.execute(sqlDrizzle`
        UPDATE business_registrations br SET short_id = t.new_id
        FROM (
          SELECT id,
            (SELECT COALESCE(MAX(short_id), 3000) FROM business_registrations WHERE short_id >= 3001 AND short_id < 4000)
            + ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS new_id
          FROM business_registrations WHERE business_origin NOT IN ('korean', 'vietnamese') AND short_id IS NULL
        ) t
        WHERE br.id = t.id`);
      console.log('[migrate] short_id 자동 부여 완료');
    } catch (shortIdErr) {
      console.warn('[migrate] short_id 부여 중 일부 오류 (이미 존재할 수 있음):', shortIdErr);
    }

    // 4. tour-agency 카테고리 sortOrder 24로 업데이트 (은행/증권 다음)
    try {
      await db.update(categories)
        .set({ sortOrder: 24 })
        .where(and(eq(categories.id, 'tour-agency'), sql`sort_order != 24`));
    } catch (_) {}

    // 5. 낙원이발관/제일이발관 subcategory 'korean' → null (이발관 카테고리로 표시)
    try {
      await db.execute(sqlDrizzle`
        UPDATE business_registrations SET subcategory_id = NULL
        WHERE id IN ('13cd6397-6659-434e-967f-7dbf7014fca0', '0978eb8f-fc25-4125-ab3a-d9e6b5242ecc')
        AND subcategory_id = 'korean'
      `);
    } catch (_) {}

    // 6. 무쇠고기살롱 category 'restaurant-bbq' → 'restaurant' (식당 카테고리)
    try {
      await db.execute(sqlDrizzle`
        UPDATE business_registrations SET category_id = 'restaurant'
        WHERE id = 'kr-musoe-salon' AND category_id = 'restaurant-bbq'
      `);
    } catch (_) {}

    // 7. 고깃집/BBQ 업소 전체: category_id 'restaurant-bbq' → 'restaurant' (서브카테고리가 최상위로 잘못 저장된 케이스)
    try {
      await db.execute(sqlDrizzle`
        UPDATE business_registrations SET category_id = 'restaurant'
        WHERE category_id = 'restaurant-bbq'
      `);
    } catch (_) {}

    // 8. 달랏이쁜이 제휴 예약 업소 3개: affiliate_business_ids 설정 + partner_affiliate_businesses 등록
    try {
      // affiliate_business_ids 배열이 비어있으면 3개 업소로 설정
      await db.execute(sqlDrizzle`
        UPDATE business_registrations
        SET affiliate_business_ids = ARRAY['kor-massage-sun-anthong', 'kor-massage-sunspa-hanmarket', 'kor-souvenir-damoa-market']
        WHERE id = 'youtuber-dalatcutie'
        AND (affiliate_business_ids IS NULL OR array_length(affiliate_business_ids, 1) IS NULL OR array_length(affiliate_business_ids, 1) = 0)
      `);
      // partner_affiliate_businesses 테이블에도 등록 (없으면 삽입)
      for (const bizId of ['kor-massage-sun-anthong', 'kor-massage-sunspa-hanmarket', 'kor-souvenir-damoa-market']) {
        const exists = await db.execute(sqlDrizzle`
          SELECT 1 FROM partner_affiliate_businesses WHERE partner_id = 'youtuber-dalatcutie' AND business_id = ${bizId}
        `);
        if (!exists.rows || exists.rows.length === 0) {
          await db.execute(sqlDrizzle`
            INSERT INTO partner_affiliate_businesses (partner_id, business_id) VALUES ('youtuber-dalatcutie', ${bizId})
          `);
        }
      }
    } catch (_) {}
  } catch (e) {
    console.error('[migrate] 구버전 ID 정리 실패:', e);
  }
}

// 한국식 미용실 위치/GPS/영업시간 마이그레이션 (프로덕션 DB 누락 데이터 보완)
async function migrateHairSalonData() {
  try {
    // latitude가 null인 미용실만 업데이트 (이미 데이터 있으면 건너뜀)
    const hairSalonUpdates = [
      {
        name: '마샬 헤어',
        mapUrl: 'https://maps.app.goo.gl/QARhxa4J3kS2JSwL6',
        address: '3 Phan Bôi, An Hải, Đà Lạt 550000 베트남',
        latitude: 16.068898366648057,
        longitude: 108.23515383840387,
        businessHours: { weekday: '월~토 오전 10:00~오후 8:00', holiday: '매주 일요일 휴무' },
      },
      {
        name: '몽키헤어',
        mapUrl: 'https://maps.app.goo.gl/J7U19qX8UhzQZKRB6',
        address: '32 D. Đình Nghệ, An Hải, Đà Lạt 550000 베트남',
        latitude: 16.06899479705714,
        longitude: 108.23889286664522,
        businessHours: { weekday: '화~일 오전 10:00~오후 8:00', holiday: '매주 월요일 휴무' },
      },
      {
        name: '살롱진',
        mapUrl: 'https://maps.app.goo.gl/bEVDWzgmeG5hCi7v8',
        address: '65 Tạ Mỹ Duật, An Hải, Đà Lạt 550000 베트남',
        latitude: 16.069534747371097,
        longitude: 108.23558967115721,
        businessHours: { weekday: '월~토 오전 10:30~오후 7:00', holiday: '일요일 휴무' },
      },
      {
        name: '살롱 디',
        mapUrl: 'https://maps.app.goo.gl/qJoHqJLiXVxBpn2w9',
        address: '187 Chính Hữu, An Hải, Đà Lạt 550000 베트남',
        latitude: 16.067912888573705,
        longitude: 108.24010528013717,
        businessHours: { weekday: '금~수 오전 10:00~오후 7:30', holiday: '매주 목요일 휴무' },
      },
      {
        name: '리즈헤어',
        mapUrl: 'https://maps.app.goo.gl/JstwzjENb2AAwR1r5',
        address: '148 D. Đình Nghệ, An Hải, Đà Lạt 50409 베트남',
        latitude: 16.070001186298988,
        longitude: 108.23573956664531,
        businessHours: { weekday: '매일 오전 10:00~오후 7:00' },
      },
      {
        name: '봉헤어',
        mapUrl: 'https://maps.app.goo.gl/SmP4jieAZAVmfyYz6',
        address: 'Trần Quang Diệu, An Hải, Đà Lạt 550000 베트남',
        latitude: 16.054822723618862,
        longitude: 108.23309372431702,
        businessHours: { weekday: '월~토 오전 9:00~오후 8:00', holiday: '매주 일요일 휴무' },
      },
    ];

    for (const biz of hairSalonUpdates) {
      // latitude가 null인 경우에만 업데이트 (이미 정확한 데이터가 있으면 건너뜀)
      const existing = await db.select({ id: businessRegistrations.id, latitude: businessRegistrations.latitude })
        .from(businessRegistrations)
        .where(and(
          eq(businessRegistrations.name, biz.name),
          eq(businessRegistrations.categoryId, 'barbershop')
        ))
        .limit(1);

      if (existing.length > 0 && existing[0].latitude === null) {
        await db.update(businessRegistrations)
          .set({
            mapUrl: biz.mapUrl,
            address: biz.address,
            latitude: biz.latitude,
            longitude: biz.longitude,
            businessHours: biz.businessHours as any,
            updatedAt: new Date(),
          })
          .where(eq(businessRegistrations.id, existing[0].id));
        console.log(`[migrate] 미용실 데이터 업데이트: ${biz.name}`);
      }
    }
  } catch (e) {
    console.error("[migrate] 미용실 마이그레이션 실패:", e);
  }
}

async function seedYesExchangeIfMissing() {
  type BizInsert = typeof businessRegistrations.$inferInsert;
  const row: BizInsert = {
    id: 'vn-yes-exchange',
    name: 'Yes 환전소',
    description: '미케비치 인근 무엉탄 호텔 뒤쪽에 위치한 Yes 환전소입니다. 한국인 사장님이 운영하는 정식 등록 환전 업소로, 2026년 초 오픈하였습니다. 매일 오전 8시부터 밤 10시까지 늦은 시간까지 운영하여 급한 환전이 필요할 때 매우 유용합니다. 정식 환전 등록 업소이며 전자 계수기를 구비하고 있어 투명하고 신뢰할 수 있는 환전 서비스를 제공합니다. 한국어 소통 가능하며 연중무휴로 운영됩니다.',
    categoryId: 'vn-exchange',
    subcategoryId: null,
    businessOrigin: 'vietnamese',
    status: 'approved',
    isActive: true,
    shortId: 2299,
    address: '2 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Lạt 550000 베트남',
    latitude: 16.053170596383236,
    longitude: 108.24715855801341,
    mapUrl: 'https://maps.app.goo.gl/vLsn9S2LhdDRCUsz5',
    businessHours: { weekday: '매일 08:00 ~ 22:00', holiday: '연중무휴' } as any,
    mainImage: '/currency-images/yes-exchange.jpg',
    userId: '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  };
  try {
    await db.insert(businessRegistrations).values(row).onConflictDoNothing();
    apiCache.invalidate('businesses:');
    console.log('[seed] Yes 환전소 등록 완료 (또는 이미 존재)');
  } catch (e) {
    console.error('[seed] Yes 환전소 등록 실패:', e);
  }
}

async function seedYesExchangeRateIfMissing() {
  try {
    const existing = await db.select().from(exchangeRates).where(eq(exchangeRates.shopName, 'Yes 환전소(미케비치)'));
    if (existing.length === 0) {
      await db.insert(exchangeRates).values({
        shopName: 'Yes 환전소(미케비치)',
        usdAmount: 100,
        usdToVnd: '미입력',
        krwAmount: 50000,
        krwToVnd: '미입력',
        transferRate: null,
        lastUpdated: '미입력',
      });
      console.log('[seed] Yes 환전소 환율 초기 데이터 등록 완료');
    }
  } catch (e) {
    console.error('[seed] Yes 환전소 환율 초기 데이터 등록 실패:', e);
  }
}

async function seedKostarClinicIfMissing() {
  type BizInsert = typeof businessRegistrations.$inferInsert;
  const row: BizInsert = {
    id: 'kor-clinic-kostar',
    name: '코스타 (Ko-Star)',
    description: '코스타(Ko-Star)는 달랏 안트엉 미케비치 해변에 위치한 프리미엄 피부클리닉입니다. 한국식 피부 관리 노하우와 최신 레이저·미용 의료 장비를 결합하여, 달랏에서 한국 수준의 피부 시술을 경험할 수 있습니다. 한국어 상담이 가능하며 편안한 환경에서 시술을 받을 수 있어 여행 중 방문은 물론 장기 거주 한인들에게도 신뢰받는 클리닉입니다. 레이저 토닝, 피부 미백, 색소·잡티 제거, 리프팅, 탄력 케어, 여드름·트러블 치료, 제모 등 다양한 피부 시술을 제공합니다. 밝고 모던한 인테리어로 쾌적한 진료 환경을 갖추고 있습니다.',
    categoryId: 'clinic',
    subcategoryId: 'skin',
    businessOrigin: 'korean',
    status: 'approved',
    isActive: true,
    shortId: 1241,
    address: 'Đỗ Bá/03 Lã Xuân Oai, Ngã Tư Ngũ Hành Sơn, Đà Lạt 550000 베트남',
    latitude: 16.05185506645189,
    longitude: 108.24740040304133,
    mapUrl: 'https://maps.app.goo.gl/rYZXfNXbgdYXsUjP9',
    businessHours: { weekday: '월~토 오전 8:30~오후 6:00', holiday: '일요일 휴무' },
    mainImage: '/images/kostar.jpg',
    userId: '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  };
  try {
    await db.insert(businessRegistrations).values(row).onConflictDoNothing();
    apiCache.invalidate('businesses:');
    console.log('[seed] 코스타(Ko-Star) 피부클리닉 등록 완료 (또는 이미 존재)');
  } catch (e) {
    console.error('[seed] 코스타 등록 실패:', e);
  }
}

async function seedVnShoesBusinesses() {
  type BizInsert = typeof businessRegistrations.$inferInsert;
  const adminId = '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3';
  const businesses: BizInsert[] = [
    {
      id: 'vn-imitation-tabalo',
      name: '따발로 (TABALO)',
      description: '달랏 응우옌타이혹 거리에 위치한 이미테이션 전문 아웃도어·스포츠 용품점. 달랏 시내에 총 3개 지점이 있으며, 나이키·아디다스·노스페이스 등 유명 브랜드 스타일의 아웃도어 의류·신발·가방 등을 시장보다 한 단계 높은 품질의 이미테이션 상품으로 판매합니다. 오픈 마켓의 물건보다 마감 처리와 소재가 더 깔끔하여 선물용으로도 인기입니다. 한시장과 가까운 Nguyễn Thái Học 거리 지점이 가장 접근성이 좋습니다.',
      categoryId: 'vn-imitation',
      subcategoryId: 'outdoor',
      businessOrigin: 'vietnamese',
      status: 'approved',
      isActive: true,
      shortId: 2300,
      address: '44 Nguyễn Thái Học, Hải Châu, Đà Lạt',
      latitude: 16.069604229431658,
      longitude: 108.22329216931156,
      mapUrl: 'https://maps.app.goo.gl/JpKQT5s2dTBcVNmt6',
      businessHours: { weekday: '매일 AM 8:00~PM 9:30', holiday: '', breakTime: '' } as any,
      userId: adminId,
    },
    {
      id: 'vn-imitation-eric',
      name: '에릭슈즈 (Eric Shoes)',
      description: '달랏 응우옌타이혹 거리에 위치한 이미테이션 스포츠 신발 전문점. 나이키·아디다스·뉴발란스·호카 등 유명 스포츠 브랜드 스타일의 이미테이션 운동화와 스포츠 용품을 판매합니다. 달랏 시내 여러 곳에 지점을 운영하고 있어 접근이 편리하며, 다양한 사이즈와 컬러를 보유하고 있어 원하는 제품을 찾기 쉽습니다. 선물용으로도 인기가 높은 매장입니다.',
      categoryId: 'vn-imitation',
      subcategoryId: 'shoes',
      businessOrigin: 'vietnamese',
      status: 'approved',
      isActive: true,
      shortId: 2301,
      address: '69 Nguyễn Thái Học, Hải Châu, Đà Lạt',
      latitude: 16.06985106013382,
      longitude: 108.22263033860983,
      mapUrl: 'https://maps.app.goo.gl/31LYnQEhs8s2mqip9',
      businessHours: { weekday: '매일 AM 8:00~PM 10:00', holiday: '', breakTime: '' } as any,
      userId: adminId,
    },
    {
      id: 'vn-imitation-hype',
      name: '하이프 스니커즈 (Hype Sneakers)',
      description: '달랏 쯔엉누브엉 거리 379번지에 위치한 스니커즈·액세서리 전문 매장. 나이키·아디다스·조던 등 인기 스니커즈 브랜드 스타일의 운동화와 패션 액세서리를 판매하는 하입(Hype) 컬처 감성의 스니커즈 숍입니다. 세련된 블랙 인테리어로 꾸며진 넓은 매장에 다양한 신발 컬렉션을 갖추고 있으며, 스니커즈 컬렉터들 사이에서도 알려진 쇼핑 명소입니다. 전화: 0777.590108.',
      categoryId: 'vn-imitation',
      subcategoryId: 'shoes',
      businessOrigin: 'vietnamese',
      status: 'approved',
      isActive: true,
      shortId: 2302,
      address: '379 Trưng Nữ Vương, Hải Châu 2, Hải Châu, Đà Lạt',
      latitude: 16.050738082493016,
      longitude: 108.21558711534416,
      mapUrl: 'https://maps.app.goo.gl/ShqUeynKav1DMgrb9',
      businessHours: { weekday: '매일 AM 8:00~PM 10:00', holiday: '', breakTime: '' } as any,
      mainImage: '/images/hype-sneakers.jpg',
      phone: '0777590108',
      userId: adminId,
    },
    {
      id: 'vn-imitation-dinas',
      name: '디나스 크록스 (Dinas Shoes)',
      description: '달랏 박당 강변도로에 위치한 크록스 전문 매장. 한시장의 크록스보다 가격은 조금 높은 편이지만, 귀여운 디자인과 좋은 퀄리티로 현지인과 여행객 모두에게 인기 있는 크록스 쇼핑 명소입니다. 클래식 크록스부터 슬라이드형, 다양한 컬러의 지비츠(장식 액세서리)까지 폭넓은 크록스 관련 제품을 구매할 수 있습니다. 박당 강변도로 인근에 위치해 한강 용다리 산책 동선에서 들르기 편리합니다.',
      categoryId: 'vn-imitation',
      subcategoryId: 'crocs',
      businessOrigin: 'vietnamese',
      status: 'approved',
      isActive: true,
      shortId: 2303,
      address: '216 Bạch Đằng, Phước Ninh, Hải Châu, Đà Lạt',
      latitude: 16.067011421881972,
      longitude: 108.22406525635871,
      mapUrl: 'https://maps.app.goo.gl/qqrWxC1pjqP99haY6',
      businessHours: { weekday: '매일 AM 8:00~PM 10:00', holiday: '', breakTime: '' } as any,
      userId: adminId,
    },
    // vn-souvenir 카테고리 (크록스/신발 섹션)에 하이프 스니커즈 추가
    {
      id: 'vn-shoes-hype',
      name: '하이프 스니커즈 (Hype Sneakers)',
      description: '달랏 쯔엉누브엉 거리 379번지에 위치한 스니커즈·액세서리 전문 매장. 나이키·아디다스·조던 등 인기 스니커즈 브랜드 스타일의 운동화와 패션 액세서리를 판매하는 하입(Hype) 컬처 감성의 스니커즈 숍입니다. 세련된 블랙 인테리어로 꾸며진 넓은 매장에 다양한 신발 컬렉션을 갖추고 있으며, 스니커즈 컬렉터들 사이에서도 알려진 쇼핑 명소입니다. 전화: 0777.590108.',
      categoryId: 'vn-souvenir',
      subcategoryId: 'shoes',
      businessOrigin: 'vietnamese',
      status: 'approved',
      isActive: true,
      shortId: 2304,
      address: '379 Trưng Nữ Vương, Hải Châu 2, Hải Châu, Đà Lạt',
      latitude: 16.050738082493016,
      longitude: 108.21558711534416,
      mapUrl: 'https://maps.app.goo.gl/ShqUeynKav1DMgrb9',
      businessHours: { weekday: '매일 AM 8:00~PM 10:00', holiday: '', breakTime: '' } as any,
      mainImage: '/shoes-images/hype-sneakers.jpg',
      phone: '0777590108',
      userId: adminId,
    },
  ];
  for (const row of businesses) {
    try {
      await db.insert(businessRegistrations).values(row).onConflictDoNothing();
    } catch (e: any) {
      console.error(`[seed] ${row.name} 등록 실패:`, e.message);
    }
  }

  // vn-shoes-* 업소들의 잘못된 mapUrl 수정 (onConflictDoNothing으로는 기존 데이터 수정 불가)
  const mapUrlFixes = [
    { id: 'vn-shoes-eric', mapUrl: 'https://maps.app.goo.gl/31LYnQEhs8s2mqip9', phone: '0777590108' },
    { id: 'vn-shoes-tabalo', mapUrl: 'https://maps.app.goo.gl/JpKQT5s2dTBcVNmt6' },
    { id: 'vn-shoes-dinas', mapUrl: 'https://maps.app.goo.gl/qqrWxC1pjqP99haY6' },
  ];
  for (const fix of mapUrlFixes) {
    try {
      const updateData: any = { mapUrl: fix.mapUrl };
      if (fix.phone) updateData.phone = fix.phone;
      await db.update(businessRegistrations)
        .set(updateData)
        .where(eq(businessRegistrations.id, fix.id));
    } catch (e: any) {
      console.error(`[seed] ${fix.id} mapUrl 수정 실패:`, e.message);
    }
  }

  apiCache.invalidate('businesses:');
  console.log('[seed] 크록스/신발 업소 등록 및 mapUrl 수정 완료');
}

async function seedSunSpaHanmarketIfMissing() {
  type BizInsert = typeof businessRegistrations.$inferInsert;
  const row: BizInsert = {
    id: 'kor-massage-sunspa-hanmarket',
    name: '썬스파 한시장점',
    description: '달랏 대형 유튜버 달랏이쁜이가 직접 운영하는 마사지&네일 전문샵입니다. 달랏 한시장 바로 앞 박당 강변도로에 위치해 있어 관광 동선에서 가장 편리하게 방문할 수 있는 곳입니다.\n\n가성비 마사지와 네일 케어를 한 곳에서 경험할 수 있는 복합 뷰티샵으로, 전문 테크니션이 시술하는 젤네일·아트네일부터 전신 마사지·발마사지까지 다양한 메뉴를 합리적인 가격에 즐길 수 있습니다. 수만 명의 구독자가 검증한 달랏이쁜이 유튜버의 직영샵인 만큼 청결한 시설과 위생 관리, 친절한 서비스가 특징입니다.\n\n달랏 한시장 쇼핑 전후로 들러 잠시 쉬어가거나, 여행의 피로를 풀기에 안성맞춤입니다. 한국어 소통 가능.',
    categoryId: 'massage',
    subcategoryId: 'massage-value',
    businessOrigin: 'korean',
    status: 'approved',
    isActive: true,
    shortId: 1295,
    address: '126 Bạch Đằng, Hải Châu, Đà Lạt 550000 베트남',
    latitude: 16.068621691874213,
    longitude: 108.22474664245046,
    mapUrl: 'https://maps.app.goo.gl/pykiU8gvshos9b9x5',
    businessHours: { weekday: '매일 AM 9:00~PM 10:00', holiday: '연중무휴' } as any,
    mainImage: '/massage-images/sunspa-hanmarket.png',
    userId: '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  };
  try {
    await db.insert(businessRegistrations).values(row)
      .onConflictDoUpdate({
        target: businessRegistrations.id,
        set: {
          name: row.name,
          description: row.description,
          categoryId: row.categoryId,
          subcategoryId: row.subcategoryId,
          businessOrigin: row.businessOrigin,
          status: row.status,
          isActive: row.isActive,
          shortId: row.shortId,
          address: row.address,
          latitude: row.latitude,
          longitude: row.longitude,
          mapUrl: row.mapUrl,
          businessHours: row.businessHours,
          mainImage: row.mainImage,
          userId: row.userId,
        },
      });
    apiCache.invalidate('businesses:');
    console.log('[seed] 썬스파 한시장점 등록/업데이트 완료 (shortId:1295)');
  } catch (e) {
    console.error('[seed] 썬스파 한시장점 등록 실패:', e);
  }
}

async function migrateDalatcutieChannels() {
  try {
    await db.execute(sql`
      UPDATE business_registrations
      SET
        kakao_url         = 'https://open.kakao.com/o/ga0e5Soh',
        kakao_channel_url = 'http://pf.kakao.com/_dxmJxhX/chat',
        kakao_group_url   = 'https://pf.kakao.com/@SUNSPA/chat',
        naver_cafe_url    = 'https://cafe.naver.com/dalatcutie',
        website           = 'https://www.youtube.com/@dalatcutie',
        zalo_url          = 'mailto:eric7@gmail.com'
      WHERE id = 'youtuber-dalatcutie'
        AND (kakao_channel_url IS NULL OR naver_cafe_url IS NULL
             OR kakao_group_url IS NULL OR zalo_url IS NULL
             OR kakao_url IS NULL
             OR kakao_group_url LIKE 'kakaoplus://%')
    `);
    apiCache.invalidate('businesses:');
    console.log('[migrate] 달랏이쁜이 소통채널 업데이트 완료');
  } catch (e) {
    console.error('[migrate] 달랏이쁜이 소통채널 업데이트 실패:', e);
  }
}

async function migratePartnerProfileUrls() {
  try {
    await db.execute(sql`
      UPDATE partner_profiles
      SET youtube_url = 'https://www.youtube.com/@dalatcutie'
      WHERE id = 'youtuber-dalatcutie' AND youtube_url IS NULL
    `);
    await db.execute(sql`
      UPDATE partner_profiles
      SET youtube_url = 'https://cafe.naver.com/happyibook'
      WHERE id = 'navercafe-dalatdokkaebi' AND youtube_url IS NULL
    `);
    // Fix 서도리 website (was empty in DB, should be @seo.do_ri)
    await db.execute(sql`
      UPDATE business_registrations
      SET website = 'https://www.youtube.com/@seo.do_ri'
      WHERE id = 'youtuber-seodori' AND (website IS NULL OR website = '')
    `);
    // Fix 꾸기 website (old @ggoogi → 404, correct handle is @playggoogi19)
    await db.execute(sql`
      UPDATE business_registrations
      SET website = 'https://www.youtube.com/@playggoogi19'
      WHERE id = 'youtuber-ggoogi' AND website = 'https://www.youtube.com/@ggoogi'
    `);
    console.log('[migrate] 파트너 프로필 URL 업데이트 완료');
  } catch (e) {
    console.error('[migrate] 파트너 프로필 URL 업데이트 실패:', e);
  }
}

// 유튜버 카카오 오픈채팅방 링크 마이그레이션
async function migrateYoutuberKakaoUrls() {
  const updates = [
    // 서도리: kakao_url 신규, kakao_group_url(구링크) null로 정리
    { id: 'youtuber-seodori',   kakaoUrl: 'https://open.kakao.com/o/gujrUeSh', clearGroupUrl: true },
    { id: 'youtuber-dolchong',  kakaoUrl: 'https://open.kakao.com/o/ghHz24ah', clearGroupUrl: false },
    { id: 'youtuber-hometiger', kakaoUrl: 'https://open.kakao.com/o/gaZp0NHf', clearGroupUrl: false },
    { id: 'youtuber-haneul',    kakaoUrl: 'https://open.kakao.com/o/gYTzq6ii', clearGroupUrl: false },
    { id: 'youtuber-vmongtv',   kakaoUrl: 'https://open.kakao.com/o/g9j7ZFog', clearGroupUrl: false },
  ];
  try {
    for (const u of updates) {
      if (u.clearGroupUrl) {
        await db.execute(sql`
          UPDATE business_registrations
          SET kakao_url = ${u.kakaoUrl}, kakao_group_url = NULL
          WHERE id = ${u.id}
        `);
      } else {
        await db.execute(sql`
          UPDATE business_registrations
          SET kakao_url = ${u.kakaoUrl}
          WHERE id = ${u.id} AND (kakao_url IS NULL OR kakao_url != ${u.kakaoUrl})
        `);
      }
    }
    console.log('[migrate] 유튜버 카카오 오픈채팅방 링크 업데이트 완료');
  } catch (e) {
    console.error('[migrate] 유튜버 카카오 링크 업데이트 실패:', e);
  }
}

// 유튜버 운영업소 short_id를 운영 DB 기준값으로 고정 (개발/운영 DB 동기화)
async function migrateYoutuberOpsShortIds() {
  // YOUTUBER_OPS_MAP에 하드코딩된 shortId와 운영 DB 실제 shortId가 달라서
  // 운영 환경에서 링크가 엉뚱한 업소로 연결되는 문제 수정
  const fixList = [
    { id: 'kor-massage-sun-anthong',                     shortId: 1045 },
    { id: '8204106b-a66c-4740-a769-57cc62bfd3ab',        shortId: 1156 },
    { id: 'ce5f5498-f7fa-4ed4-b94b-8e6d238f17b2',        shortId: 1158 },
    { id: 'ccb51a7c-1625-47d6-bb37-efc5dede051f',        shortId: 1162 },
    { id: 'cafe-theme-illusion',                          shortId: 1297 },
    { id: 'b82df248-b062-40be-bd53-053ff35234b7',        shortId: 1118 },
    { id: 'b1a2c3d4-0016-4000-a001-000000000016',        shortId: 2080 },
    { id: 'vn-talkingbar-quality-lounge',                shortId: 2152 },
    { id: 'vn-guide-giahyy',                             shortId: 2169 },
  ];
  try {
    for (const { id, shortId } of fixList) {
      // 1) 해당 shortId를 다른 업소가 이미 사용 중이면 null로 해제 (UNIQUE 충돌 방지)
      await db.execute(sql`
        UPDATE business_registrations
        SET short_id = NULL
        WHERE short_id = ${shortId} AND id != ${id}
      `);
      // 2) 대상 업소에 shortId 설정 (이미 올바른 값이면 no-op)
      await db.execute(sql`
        UPDATE business_registrations
        SET short_id = ${shortId}
        WHERE id = ${id} AND (short_id IS NULL OR short_id != ${shortId})
      `);
    }
    console.log('[migrate] 유튜버 운영업소 short_id 동기화 완료');
  } catch (e) {
    console.error('[migrate] 유튜버 운영업소 short_id 동기화 실패:', e);
  }
}

async function seedDalatcutieAffiliates() {
  const PARTNER_ID = 'youtuber-dalatcutie';
  const affiliates = [
    { businessId: 'kr-blackpearl',                              discountRate: '10%',             note: '식당 10%할인',                                                        raw: false },
    { businessId: '82cd8da3-419a-41f1-97d4-9b73c066482f',       discountRate: '생수증정',         note: '1인1병 생수증정',                                                     raw: true  },
    { businessId: 'kr-thit-tot',                                discountRate: '5%',              note: '식당 5%할인',                                                         raw: false },
    { businessId: 'kr-dalat-tower',                            discountRate: '음료 1잔 증정',    note: '식사메뉴 주문시 생맥주·하우스와인·망고스무디 1인1잔 증정',              raw: true  },
    { businessId: '1f3a8584-1c1d-46f8-8401-20f26b45146e',       discountRate: '10%',             note: '식당 10%할인',                                                        raw: false },
    { businessId: 'vn-restaurant-phothin',                      discountRate: '10%',             note: '식당 10%할인',                                                        raw: false },
    { businessId: 'kr-canadian-lobster',                        discountRate: '13%',             note: '13%할인',                                                             raw: false },
    { businessId: 'b1a2c3d4-0009-4000-a001-000000000009',       discountRate: '10%',             note: '카페 10%할인',                                                        raw: false },
    { businessId: 'kor-massage-sun-anthong',                    discountRate: '손/발케어 무료',   note: '90분이상 마사지시 손케어 or 발케어 무료',                              raw: true  },
    { businessId: 'b82df248-b062-40be-bd53-053ff35234b7',       discountRate: '10%+사우나무료',  note: '10%할인, 사우나무료',                                                  raw: true  },
    { businessId: 'abe488a5-39dc-4494-ab71-d14ea3665348',       discountRate: '5만동 할인',       note: '40만동이상 5만동 할인, 4인이상 이용시 픽/드랍 무료',                   raw: true  },
    { businessId: '0978eb8f-fc25-4125-ab3a-d9e6b5242ecc',       discountRate: '5만동 할인',       note: '40만동이상 5만동 할인, 4인이상 편도 교통비지원(최대 10만동)',           raw: true  },
    { businessId: 'ce5f5498-f7fa-4ed4-b94b-8e6d238f17b2',       discountRate: '사은품증정',       note: '금액대별 사은품증정',                                                  raw: true  },
    { businessId: '43db9bf9-a94a-47ea-bb17-9ba43d7f5555',       discountRate: '10%',             note: '식당 10%할인',                                                        raw: false },
    { businessId: 'vn-ms-local-heart',                          discountRate: '구독자 선물증정',  note: '구독자 선물증정',                                                      raw: true  },
    { businessId: 'kor-massage-sunspa-hanmarket',               discountRate: null,              note: null,                                                                   raw: false },
    { businessId: 'kor-souvenir-damoa-market',                  discountRate: null,              note: null,                                                                   raw: false },
  ];
  try {
    const existing = await db.execute(sql`
      SELECT business_id FROM partner_affiliate_businesses WHERE partner_id = ${PARTNER_ID}
    `);
    const existingIds = new Set((existing.rows as any[]).map((r: any) => r.business_id));
    let inserted = 0;
    let updated = 0;
    for (const aff of affiliates) {
      if (existingIds.has(aff.businessId)) {
        await db.execute(sql`
          UPDATE partner_affiliate_businesses
          SET discount_rate = ${aff.discountRate}, note = ${aff.note}, raw = ${aff.raw}
          WHERE partner_id = ${PARTNER_ID} AND business_id = ${aff.businessId}
        `);
        updated++;
      } else {
        await db.execute(sql`
          INSERT INTO partner_affiliate_businesses (partner_id, business_id, discount_rate, note, raw)
          VALUES (${PARTNER_ID}, ${aff.businessId}, ${aff.discountRate}, ${aff.note}, ${aff.raw})
        `);
        inserted++;
      }
    }
    console.log(`[seed] 달랏이쁜이 제휴업소 동기화 완료: ${inserted}개 추가, ${updated}개 업데이트`);
  } catch (e) {
    console.error('[seed] 달랏이쁜이 제휴업소 동기화 실패:', e);
  }
}

async function seedDamoaMarketIfMissing() {
  type BizInsert = typeof businessRegistrations.$inferInsert;
  const row: BizInsert = {
    id: 'kor-souvenir-damoa-market',
    name: '다모아마켓',
    description: '달랏 대형 유튜버 달랏이쁜이가 직접 운영하는 베트남 특산품&기념품 전문 마켓입니다. 팜반동 해변도로에 위치한 넓고 쾌적한 매장으로, 미케비치와 가까워 관광 중 편리하게 들를 수 있습니다.\n\n베트남 커피, 견과류, 과자, 말린 과일, 쌀국수 재료, 코코넛 제품 등 베트남을 대표하는 각종 특산품을 한데 모아 판매합니다. 가격 대비 품질이 검증된 상품들을 엄선하여 구성하였으며, 한국으로 가져가기 좋은 선물 세트와 포장 서비스도 제공합니다. 달랏이쁜이 채널에서 직접 소개하고 추천한 상품들로 구성되어 있어 신뢰도가 높습니다.\n\n여행 마지막 날 기념품을 한 번에 해결하기 좋으며, 한국어 소통 가능한 직원이 상주합니다. 오전 10시부터 밤 11시까지 운영하여 늦은 저녁에도 방문 가능합니다.',
    categoryId: 'souvenir',
    subcategoryId: 'souvenir-shop',
    businessOrigin: 'korean',
    status: 'approved',
    isActive: true,
    shortId: 1296,
    address: '172 Phạm Văn Đồng, An Hải, Đà Lạt 550000 베트남',
    latitude: 16.070436791619375,
    longitude: 108.23664059834822,
    mapUrl: 'https://maps.app.goo.gl/4svieSsjpCTviakF9',
    businessHours: { weekday: '매일 AM 10:00~PM 11:00', holiday: '연중무휴' } as any,
    mainImage: '/souvenir-images/damoa-market.jpg',
    userId: '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
    kakaoGroupUrl: 'https://pf.kakao.com/@damoamarket1/chat',
  };
  try {
    await db.insert(businessRegistrations).values(row)
      .onConflictDoUpdate({
        target: businessRegistrations.id,
        set: {
          name: row.name,
          description: row.description,
          categoryId: row.categoryId,
          subcategoryId: row.subcategoryId,
          businessOrigin: row.businessOrigin,
          status: row.status,
          isActive: row.isActive,
          shortId: row.shortId,
          address: row.address,
          latitude: row.latitude,
          longitude: row.longitude,
          mapUrl: row.mapUrl,
          businessHours: row.businessHours,
          mainImage: row.mainImage,
          userId: row.userId,
          kakaoGroupUrl: row.kakaoGroupUrl,
        },
      });
    apiCache.invalidate('businesses:');
    console.log('[seed] 다모아마켓 등록/업데이트 완료 (shortId:1296)');
  } catch (e) {
    console.error('[seed] 다모아마켓 등록 실패:', e);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Setup cookie parser and auth middleware
  app.use(cookieParser());
  app.use(authMiddleware);

  const requireAdminAccess = (req: AuthenticatedRequest, res: Response, next: Function) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!["admin", "subadmin"].includes(req.user.role)) {
      return res.status(403).json({ error: "Admin access required" });
    }

    next();
  };

  app.use("/api/admin", requireAdminAccess);

  await seedSalesLeadsIfEmpty();

  if (process.env.ENABLE_SAMPLE_BUSINESS_SEEDS === "true") {
    await seedVietnameseBusinessesIfEmpty();
    await cleanupOldTimestampSeedIds();
    await migrateHairSalonData();
    await seedKostarClinicIfMissing();
    await seedYesExchangeIfMissing();
    await seedYesExchangeRateIfMissing();
    await seedVnShoesBusinesses();
    await seedSunSpaHanmarketIfMissing();
    await seedDamoaMarketIfMissing();
    await migrateDalatcutieChannels();
    await migratePartnerProfileUrls();
    await migrateYoutuberKakaoUrls();
    await migrateYoutuberOpsShortIds();
    await seedDalatcutieAffiliates();
  }
  
  // Register object storage routes for file uploads
  registerObjectStorageRoutes(app);

  // Text-to-Speech API for Vietnamese phrases
  app.post("/api/tts", async (req: Request, res: Response) => {
    try {
      const { text, voice = "nova" } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }
      
      if (text.length > 500) {
        return res.status(400).json({ error: "Text too long (max 500 characters)" });
      }
      
      const audioBuffer = await textToSpeech(text, voice, "mp3");
      
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Length", audioBuffer.length);
      res.send(audioBuffer);
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ error: "Failed to generate speech" });
    }
  });

  // Context-aware Vietnamese translation API
  app.post("/api/translate-context", async (req: Request, res: Response) => {
    try {
      const { text, myGender, targetGender, targetRelation } = req.body;
      
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }
      
      if (text.length > 500) {
        return res.status(400).json({ error: "Text too long (max 500 characters)" });
      }
      
      const mySelf = myGender === "male" ? "anh" : "chị";
      const genderContext = myGender === "male"
        ? "화자는 남성입니다. 자신을 가리킬 때 'anh'를 사용하세요."
        : "화자는 여성입니다. 자신을 가리킬 때 'chị'를 사용하세요.";

      const targetPronoun = targetGender === "male" ? "anh" : "chị";

      const relationContextMap: Record<string, string> = {
        elder: `상대방은 ${targetGender === "male" ? "남성" : "여성"} 연장자입니다. 존경을 표하는 말투를 사용하세요. 자신은 'em', 상대방은 '${targetPronoun}'으로 호칭하고, 문장 끝에 'ạ'를 붙여 공손함을 표현하세요.`,
        friend: `상대방은 동급/친구입니다. 편하고 친근한 말투를 사용하세요. 자신은 'tôi' 또는 'mình', 상대방은 'bạn'으로 호칭하세요.`,
        younger: `상대방은 ${targetGender === "male" ? "남성" : "여성"} 연하입니다. 친근하고 부드러운 말투를 사용하세요. 자신은 '${mySelf}', 상대방은 'em'으로 호칭하세요.`,
        formal: `공식적인 상황입니다. 격식 있고 정중한 말투를 사용하세요. 자신은 'tôi', 상대방은 'quý khách' 또는 'quý vị'로 호칭하고, 높임말을 사용하세요.`
      };
      
      const relationContext = relationContextMap[targetRelation] || relationContextMap.friend;
      
      const systemPrompt = `당신은 한국어를 베트남어로 번역하는 전문 번역가입니다. 
베트남어는 상대방과의 관계에 따라 인칭대명사와 말투가 달라집니다.

${genderContext}
${relationContext}

다음 규칙을 따르세요:
1. 자연스럽고 현지인이 실제로 사용하는 표현으로 번역하세요.
2. 적절한 인칭대명사를 사용하세요.
3. 번역 결과만 출력하세요. 설명이나 다른 텍스트 없이 베트남어 번역만 제공하세요.`;

      if (!openai) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text }
        ],
        max_completion_tokens: 500,
      });
      
      const translatedText = response.choices[0]?.message?.content?.trim() || "";
      
      res.json({ translatedText });
    } catch (error) {
      console.error("Translation error:", error);
      res.status(500).json({ error: "Failed to translate" });
    }
  });

  // ─── AI 여행 도우미 채팅 ──────────────────────────────────────────────────
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'messages 배열이 필요합니다.' });
      }

      // 카테고리 컨텍스트 구성 (한인 + 베트남)
      const allCats = await db.select({
        id: categories.id,
        name: categories.name,
        businessOrigin: categories.businessOrigin,
        parentId: categories.parentId,
      }).from(categories).where(sql`parent_id IS NULL`).limit(40);

      const korCats = allCats.filter(c => c.businessOrigin === 'korean');
      const vnCats  = allCats.filter(c => c.businessOrigin === 'vietnamese');

      const categoryContext = `
한인업소 카테고리: ${korCats.map(c => `${c.id}(${c.name})`).join(', ')}
베트남업소 카테고리: ${vnCats.map(c => `${c.id}(${c.name})`).join(', ')}`.trim();

      const systemPrompt = `You are AI travel assistant for 씬짜오 달랏(xinchao.co.kr). Help Korean tourists visiting Dalat, Vietnam in a friendly way. Always respond in Korean.

Available categories:
${categoryContext}

STRICT RULES — You MUST respond with valid JSON only (no markdown, no code blocks):
{
  "type": "chat" | "recommend" | "itinerary" | "navigate",
  "message": "한국어 메시지 (이모지 활용, 2-4문장)",
  "categoryId": "카테고리ID",
  "origin": "korean 또는 vietnamese",
  "nights": 숫자,
  "days": 숫자,
  "itinerarySuggestions": ["1일차: ...", "2일차: ..."],
  "navigateUrl": "/places?..."
}

TYPE SELECTION — 반드시 이 규칙을 따르세요:
1. 업소/가게/맛집/마사지/카페/네일/식당/음식/메뉴/추천 요청 → type: "recommend" (NEVER use navigate for this)
2. 여행 일정/코스/루트/스케줄 → type: "itinerary"
3. 지금 열린 곳/영업중/특정 조건 필터 → type: "navigate"
4. 환율/날씨/비자/일반 정보 질문 → type: "chat"

CATEGORY-ORIGIN PAIRS (항상 이 쌍을 함께 사용):
- 한인 마사지샵: categoryId="massage", origin="korean"
- 베트남 마사지샵(안트엉 등): categoryId="vn-massage", origin="vietnamese"
- 한식당: categoryId="restaurant", origin="korean"
- 베트남 식당/현지음식: categoryId="vn-restaurant", origin="vietnamese"
- 한인 카페: categoryId="cafe", origin="korean"
- 베트남 카페: categoryId="vn-cafe", origin="vietnamese"

MEAL RULES:
- 점심메뉴/저녁메뉴/한식 → categoryId="restaurant", origin="korean"
- 베트남음식/현지음식/쌀국수 → categoryId="vn-restaurant", origin="vietnamese"
- 안트엉 마사지 → categoryId="vn-massage", origin="vietnamese"
- 한인 마사지 → categoryId="massage", origin="korean"

JSON examples:
- 한인 마사지: {"type":"recommend","message":"...","categoryId":"massage","origin":"korean"}
- 안트엉/베트남 마사지: {"type":"recommend","message":"...","categoryId":"vn-massage","origin":"vietnamese"}
- 점심/저녁 추천: {"type":"recommend","message":"...","categoryId":"restaurant","origin":"korean"}
- 일정: {"type":"itinerary","message":"...","nights":2,"days":3,"itinerarySuggestions":["1일차: ...","2일차: ...","3일차: ..."]}
- 일반 정보: {"type":"chat","message":"..."}`;


      if (!openai) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.slice(-8).map((m: any) => ({ role: m.role, content: m.content })),
        ],
        max_tokens: 800,
        response_format: { type: "json_object" },
      });

      const raw = response.choices[0]?.message?.content || '{}';
      let parsed: any = {};
      try { parsed = JSON.parse(raw); } catch { parsed = { type: 'chat', message: raw }; }

      // recommend 타입: DB에서 업소 목록 조회
      let businesses: any[] = [];
      if (parsed.type === 'recommend' && parsed.categoryId) {
        const conditions = [
          eq(businessRegistrations.status, 'approved'),
          eq(businessRegistrations.isActive, true),
          eq(businessRegistrations.categoryId, parsed.categoryId),
        ];
        if (parsed.origin) {
          conditions.push(eq(businessRegistrations.businessOrigin, parsed.origin));
        }
        const rows = await db.select({
          id: businessRegistrations.id,
          name: businessRegistrations.name,
          categoryId: businessRegistrations.categoryId,
          mainImage: businessRegistrations.mainImage,
          address: businessRegistrations.address,
          shortId: businessRegistrations.shortId,
          businessOrigin: businessRegistrations.businessOrigin,
        }).from(businessRegistrations)
          .where(and(...conditions))
          .orderBy(sql`RANDOM()`)
          .limit(6);
        businesses = rows;
      }

      res.json({
        type: parsed.type || 'chat',
        message: parsed.message || '죄송해요, 다시 한번 말씀해주세요.',
        businesses,
        categoryId: parsed.categoryId,
        origin: parsed.origin,
        nights: parsed.nights,
        days: parsed.days,
        itinerarySuggestions: parsed.itinerarySuggestions || [],
        navigateUrl: parsed.navigateUrl,
      });
    } catch (error: any) {
      console.error('AI chat error:', error);
      res.status(500).json({ error: 'AI 응답에 실패했습니다. 잠시 후 다시 시도해주세요.' });
    }
  });

  // File upload endpoint using multer
  const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith("image/")) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed"));
      }
    }
  });

  app.post("/api/upload", requireAuth, upload.single("file"), async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const objectStorageService = new ObjectStorageService();
      const privateDir = objectStorageService.getPrivateObjectDir();
      const objectId = crypto.randomUUID();
      
      // Check if the file is an image that can be optimized
      const isImage = req.file.mimetype.startsWith("image/") && 
        ["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(req.file.mimetype);
      
      let optimizedBuffer = req.file.buffer;
      let thumbnailBuffer: Buffer | null = null;
      let finalMimetype = req.file.mimetype;
      let ext = path.extname(req.file.originalname) || ".jpg";
      
      // Optimize images automatically and create thumbnail
      if (isImage) {
        try {
          // Create optimized main image (800px)
          optimizedBuffer = await sharp(req.file.buffer)
            .resize(800, 800, { 
              fit: "inside", 
              withoutEnlargement: true 
            })
            .jpeg({ quality: 80 })
            .toBuffer();
          
          // Create thumbnail (200px) for gallery preview
          thumbnailBuffer = await sharp(req.file.buffer)
            .resize(200, 200, { 
              fit: "cover"
            })
            .jpeg({ quality: 75 })
            .toBuffer();
          
          finalMimetype = "image/jpeg";
          ext = ".jpg";
          console.log(`[Image Optimizer] Optimized image: ${req.file.originalname} (${req.file.size} bytes -> ${optimizedBuffer.length} bytes, thumb: ${thumbnailBuffer.length} bytes)`);
        } catch (sharpError) {
          console.error("[Image Optimizer] Failed to optimize, using original:", sharpError);
          // Fall back to original if optimization fails
        }
      }
      
      const objectName = `uploads/${objectId}${ext}`;
      const thumbObjectName = `uploads/${objectId}_thumb${ext}`;
      
      // Parse the private dir to get bucket name
      const privateDirParts = privateDir.split("/").filter(Boolean);
      const bucketName = privateDirParts[0];
      const prefix = privateDirParts.slice(1).join("/");
      const fullObjectName = prefix ? `${prefix}/${objectName}` : objectName;
      const fullThumbObjectName = prefix ? `${prefix}/${thumbObjectName}` : thumbObjectName;

      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(fullObjectName);

      await file.save(optimizedBuffer, {
        contentType: finalMimetype,
        metadata: {
          originalName: req.file.originalname,
          uploadedBy: req.user?.id,
          optimized: isImage ? "true" : "false",
        },
      });

      // Save thumbnail if created
      if (thumbnailBuffer) {
        const thumbFile = bucket.file(fullThumbObjectName);
        await thumbFile.save(thumbnailBuffer, {
          contentType: finalMimetype,
          metadata: {
            originalName: req.file.originalname,
            uploadedBy: req.user?.id,
            isThumbnail: "true",
          },
        });
      }

      // Return the URL to access the file
      const url = `/objects/${objectName}`;
      const thumbUrl = thumbnailBuffer ? `/objects/${thumbObjectName}` : null;
      res.json({ url, objectPath: url, thumbUrl });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // ============ ADMIN: Generate thumbnails for existing gallery images ============
  app.post("/api/admin/seed-community-posts", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: "Admin access required" });
      }
      await seedCommunityPosts();
      res.json({ success: true, message: "여행정보 게시글 시딩 완료 (중복 제외)" });
    } catch (error) {
      console.error("Seed community posts failed:", error);
      res.status(500).json({ error: "시딩 실패" });
    }
  });

  app.post("/api/admin/generate-thumbnails", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      // Check if user is admin
      if (req.user?.role !== 'admin') {
        return res.status(403).json({ error: "Admin access required" });
      }

      const objectStorageService = new ObjectStorageService();
      const privateDir = objectStorageService.getPrivateObjectDir();
      const privateDirParts = privateDir.split("/").filter(Boolean);
      const bucketName = privateDirParts[0];
      const prefix = privateDirParts.slice(1).join("/");
      
      const bucket = objectStorageClient.bucket(bucketName);
      
      // Get all business registrations with gallery images or main image
      const businesses = await db.select().from(businessRegistrations);
      
      let processed = 0;
      let skipped = 0;
      let errors = 0;
      const details: string[] = [];
      
      // Helper function to generate thumbnail for a single image
      const processImage = async (imageUrl: string) => {
        // Only process images from object storage
        if (!imageUrl.includes('/objects/uploads/')) {
          return { status: 'skipped', reason: 'not object storage' };
        }
        
        // Extract the object name from URL
        const match = imageUrl.match(/\/objects\/(.+)$/);
        if (!match) {
          return { status: 'skipped', reason: 'invalid url format' };
        }
        
        const objectName = match[1];
        
        // Handle both cases: with extension and without extension (UUID only)
        let thumbObjectName: string;
        const hasExtension = /\.[^.]+$/.test(objectName);
        
        if (hasExtension) {
          // Has extension: image.jpg -> image_thumb.jpg
          thumbObjectName = objectName.replace(/(\.[^.]+)$/, '_thumb$1');
        } else {
          // No extension (UUID only): abc123 -> abc123_thumb
          thumbObjectName = `${objectName}_thumb`;
        }
        
        const fullObjectName = prefix ? `${prefix}/${objectName}` : objectName;
        const fullThumbObjectName = prefix ? `${prefix}/${thumbObjectName}` : thumbObjectName;
        
        // Check if thumbnail already exists
        const [thumbExists] = await bucket.file(fullThumbObjectName).exists();
        if (thumbExists) {
          return { status: 'skipped', reason: 'thumbnail exists' };
        }
        
        try {
          // Download original image
          const [originalBuffer] = await bucket.file(fullObjectName).download();
          
          // Create thumbnail
          const thumbnailBuffer = await sharp(originalBuffer)
            .resize(200, 200, { fit: "cover" })
            .jpeg({ quality: 75 })
            .toBuffer();
          
          // Save thumbnail
          const thumbFile = bucket.file(fullThumbObjectName);
          await thumbFile.save(thumbnailBuffer, {
            contentType: "image/jpeg",
            metadata: { isThumbnail: "true" },
          });
          
          return { status: 'success', thumbName: thumbObjectName };
        } catch (err) {
          return { status: 'error', error: err };
        }
      };
      
      for (const biz of businesses) {
        // Process main image
        if (biz.mainImage && typeof biz.mainImage === 'string') {
          const result = await processImage(biz.mainImage);
          if (result.status === 'success') {
            processed++;
            details.push(`Created: ${result.thumbName}`);
          } else if (result.status === 'error') {
            errors++;
            details.push(`Error: ${biz.mainImage} - ${result.error}`);
          } else {
            skipped++;
          }
        }
        
        // Process gallery images
        const galleryImages = biz.galleryImages as string[] | null;
        if (galleryImages && galleryImages.length > 0) {
          for (const imageUrl of galleryImages) {
            const result = await processImage(imageUrl);
            if (result.status === 'success') {
              processed++;
              details.push(`Created: ${result.thumbName}`);
            } else if (result.status === 'error') {
              errors++;
              details.push(`Error: ${imageUrl} - ${result.error}`);
            } else {
              skipped++;
            }
          }
        }
      }
      
      console.log(`[Thumbnail Generator] Processed: ${processed}, Skipped: ${skipped}, Errors: ${errors}`);
      res.json({ 
        success: true, 
        processed, 
        skipped, 
        errors,
        details: details.slice(0, 50) // Limit details to first 50
      });
    } catch (error) {
      console.error("Error generating thumbnails:", error);
      res.status(500).json({ error: "Failed to generate thumbnails" });
    }
  });

  // ============ CUSTOM AUTH ROUTES ============
  
  // Get current user
  app.get("/api/auth/user", getCurrentUser);
  
  // Get current user (alias for compatibility)
  app.get("/api/auth/me", (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      return res.json({ user: null, isAuthenticated: false });
    }
    const { password, securityAnswer, ...safeUser } = req.user as any;
    res.json({ user: safeUser, isAuthenticated: true });
  });
  
  // Logout
  app.get("/api/auth/logout", logout);
  app.post("/api/auth/logout", logout);
  
  // Get OAuth URLs (for frontend to redirect)
  app.get("/api/auth/urls", (req, res) => {
    res.json({
      google: googleAuthUrl(),
      googleConfigured: !!process.env.GOOGLE_CLIENT_ID,
      emailConfigured: true,
    });
  });
  
  // Password validation helper
  const validatePasswordStrength = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 10) {
      return { isValid: false, message: "비밀번호는 10자 이상이어야 합니다." };
    }
    if (!/[a-zA-Z]/.test(password)) {
      return { isValid: false, message: "비밀번호에 영문자가 포함되어야 합니다." };
    }
    if (!/[0-9]/.test(password)) {
      return { isValid: false, message: "비밀번호에 숫자가 포함되어야 합니다." };
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return { isValid: false, message: "비밀번호에 특수문자가 포함되어야 합니다." };
    }
    return { isValid: true, message: "" };
  };

  const validateAuthPassword = (password: string): { isValid: boolean; message: string } => {
    if (password.length < 10) {
      return { isValid: false, message: "비밀번호는 10자 이상이어야 합니다." };
    }
    if (!/[a-zA-Z]/.test(password)) {
      return { isValid: false, message: "비밀번호에는 영문자가 포함되어야 합니다." };
    }
    if (!/[0-9]/.test(password)) {
      return { isValid: false, message: "비밀번호에는 숫자가 포함되어야 합니다." };
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return { isValid: false, message: "비밀번호에는 특수문자가 포함되어야 합니다." };
    }
    return { isValid: true, message: "" };
  };

  // Security questions list
  const SECURITY_QUESTIONS = [
    "어머니의 성함은?",
    "태어난 도시는?",
    "초등학교 이름은?",
    "첫 번째 반려동물 이름은?",
    "가장 좋아하는 음식은?",
    "어린 시절 별명은?",
    "가장 기억에 남는 여행지는?",
    "졸업한 고등학교 이름은?",
    "가장 친한 친구의 이름은?",
    "첫 직장 이름은?",
  ];

  // Get security questions list
  app.get("/api/auth/security-questions", (_req, res) => {
    res.json({ questions: SECURITY_QUESTIONS });
  });

  // Email registration - normalized handler
  app.post("/api/auth/register", async (req, res) => {
    try {
      const email = String(req.body.email || "").toLowerCase().trim();
      const password = String(req.body.password || "");
      const displayName = String(req.body.displayName || "").trim();

      if (!email || !password) {
        return res.status(400).json({ error: "이메일과 비밀번호를 입력해주세요." });
      }
      if (!displayName) {
        return res.status(400).json({ error: "이름 또는 별명을 입력해주세요." });
      }

      const passwordValidation = validateAuthPassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "올바른 이메일 형식이 아닙니다." });
      }

      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "이미 가입된 이메일입니다." });
      }

      const existingDisplayName = await storage.getUserByDisplayName(displayName);
      if (existingDisplayName) {
        return res.status(409).json({ error: "이미 사용 중인 이름 또는 별명입니다." });
      }

      const user = await storage.createUser({
        email,
        password: hashPassword(password),
        displayName,
        providerType: "email",
        providerId: null,
        role: "general",
        tier: "premium",
      });

      await createSessionForUser(user, req, res);
      const { password: _password, securityAnswer, ...safeUser } = user as any;
      res.json({ success: true, user: safeUser });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "회원가입 중 오류가 발생했습니다." });
    }
  });

  // Email login - normalized handler
  app.post("/api/auth/login", async (req, res) => {
    try {
      const email = String(req.body.email || "").toLowerCase().trim();
      const password = String(req.body.password || "");

      if (!email || !password) {
        return res.status(400).json({ error: "이메일과 비밀번호를 입력해주세요." });
      }

      const user = await storage.getUserByEmail(email);
      if (!user || !user.password || !verifyPassword(password, user.password)) {
        return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
      }

      if (user.status !== "active") {
        return res.status(403).json({ error: "비활성화된 계정입니다. 관리자에게 문의해주세요." });
      }

      await createSessionForUser(user, req, res);
      const { password: _password, securityAnswer, ...safeUser } = user as any;
      res.json({ success: true, user: safeUser });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "로그인 중 오류가 발생했습니다." });
    }
  });

  // Legacy email handlers below are shadowed by the normalized routes above.
  // Email registration
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email: rawEmail, password, displayName } = req.body;
      
      if (!rawEmail || !password) {
        return res.status(400).json({ error: "이메일과 비밀번호를 입력해주세요." });
      }

      if (!displayName || !displayName.trim()) {
        return res.status(400).json({ error: "이름 또는 별명을 입력해주세요." });
      }
      
      // Normalize email to lowercase
      const email = rawEmail.toLowerCase().trim();
      
      // Strong password validation
      const passwordValidation = validateAuthPassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "올바른 이메일 형식이 아닙니다." });
      }
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ error: "이미 등록된 이메일입니다." });
      }
      
      const existingDisplayName = await storage.getUserByDisplayName(displayName.trim());
      if (existingDisplayName) {
        return res.status(409).json({ error: "이미 사용 중인 이름/별명입니다. 다른 이름을 입력해주세요." });
      }
      
      const hashedPassword = hashPassword(password);
      
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        displayName: displayName.trim(),
        providerType: "email",
        providerId: null,
        role: "general",
        tier: "premium",
      });
      
      if (!user) {
        return res.status(500).json({ error: "회원가입 중 오류가 발생했습니다." });
      }
      
      await createSessionForUser(user, req, res);
      res.json({ success: true, user: { id: user.id, email: user.email, displayName: user.displayName } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "회원가입 중 오류가 발생했습니다." });
    }
  });
  
  // Email login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email: rawEmail, password } = req.body;
      
      if (!rawEmail || !password) {
        return res.status(400).json({ error: "이메일과 비밀번호를 입력해주세요." });
      }
      
      // Normalize email to lowercase
      const email = rawEmail.toLowerCase().trim();
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
      }
      
      if (!user.password) {
        return res.status(401).json({ error: "이 계정은 소셜 로그인으로 가입되었습니다. 소셜 로그인을 이용해주세요." });
      }
      
      const isValid = verifyPassword(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." });
      }
      
      if (user.status !== "active") {
        return res.status(403).json({ error: "계정이 비활성화되었습니다." });
      }
      
      await createSessionForUser(user, req, res);
      res.json({ success: true, user: { id: user.id, email: user.email, displayName: user.displayName } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "로그인 중 오류가 발생했습니다." });
    }
  });
  
  // Find ID - Step 1: Get security question by display name
  app.post("/api/auth/find-id/question", async (req, res) => {
    try {
      const { displayName } = req.body;
      
      if (!displayName) {
        return res.status(400).json({ error: "닉네임을 입력해주세요." });
      }
      
      const user = await storage.getUserByDisplayName(displayName);
      if (!user || !user.email) {
        return res.status(404).json({ error: "해당 닉네임으로 등록된 계정을 찾을 수 없습니다." });
      }

      if (!user.securityQuestion) {
        return res.status(404).json({ error: "보안 질문이 설정되지 않은 계정입니다. 관리자에게 문의해주세요." });
      }
      
      res.json({ 
        securityQuestion: user.securityQuestion,
        userId: user.id 
      });
    } catch (error) {
      console.error("Find ID question error:", error);
      res.status(500).json({ error: "아이디 찾기 중 오류가 발생했습니다." });
    }
  });

  // Find ID - Step 2: Verify answer and return masked email
  app.post("/api/auth/find-id/verify", async (req, res) => {
    try {
      const { userId, securityAnswer } = req.body;
      
      if (!userId || !securityAnswer) {
        return res.status(400).json({ error: "필수 정보가 누락되었습니다." });
      }
      
      const user = await storage.getUser(userId);
      if (!user || !user.email || !user.securityAnswer) {
        return res.status(404).json({ error: "계정을 찾을 수 없습니다." });
      }
      
      // Verify security answer using the same verify function as passwords
      const isAnswerCorrect = verifyPassword(securityAnswer.toLowerCase().trim(), user.securityAnswer);
      if (!isAnswerCorrect) {
        return res.status(401).json({ error: "보안 질문 답변이 일치하지 않습니다." });
      }
      
      // Mask email: show first 2 chars and domain
      const email = user.email;
      const [localPart, domain] = email.split("@");
      const maskedLocal = localPart.length > 2 
        ? localPart.substring(0, 2) + "***" 
        : localPart + "***";
      const maskedEmail = `${maskedLocal}@${domain}`;
      
      res.json({ email: maskedEmail });
    } catch (error) {
      console.error("Find ID verify error:", error);
      res.status(500).json({ error: "아이디 찾기 중 오류가 발생했습니다." });
    }
  });

  // Find ID by security question and answer (new flow - no nickname required)
  app.post("/api/auth/find-id/by-question", async (req, res) => {
    try {
      const { securityQuestion, securityAnswer } = req.body;
      
      if (!securityQuestion || !securityAnswer) {
        return res.status(400).json({ error: "보안 질문과 답변을 입력해주세요." });
      }
      
      // Find all users with this security question
      const users = await storage.getUsersBySecurityQuestion(securityQuestion);
      
      if (!users || users.length === 0) {
        return res.status(404).json({ error: "일치하는 계정을 찾을 수 없습니다." });
      }
      
      // Check each user's answer
      let matchedUser = null;
      for (const user of users) {
        if (user.securityAnswer) {
          const isAnswerCorrect = verifyPassword(securityAnswer.toLowerCase().trim(), user.securityAnswer);
          if (isAnswerCorrect) {
            if (matchedUser) {
              // Multiple matches - ask for more info
              return res.status(409).json({ 
                error: "동일한 보안 질문과 답변을 가진 계정이 여러 개 있습니다. 관리자에게 문의해주세요." 
              });
            }
            matchedUser = user;
          }
        }
      }
      
      if (!matchedUser || !matchedUser.email) {
        return res.status(401).json({ error: "보안 질문 답변이 일치하지 않습니다." });
      }
      
      // Mask email: show first 2 chars and domain
      const email = matchedUser.email;
      const [localPart, domain] = email.split("@");
      const maskedLocal = localPart.length > 2 
        ? localPart.substring(0, 2) + "***" 
        : localPart + "***";
      const maskedEmail = `${maskedLocal}@${domain}`;
      
      res.json({ email: maskedEmail });
    } catch (error) {
      console.error("Find ID by question error:", error);
      res.status(500).json({ error: "아이디 찾기 중 오류가 발생했습니다." });
    }
  });

  // Delete user (admin only)
  app.delete("/api/admin/users/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      
      // Prevent deleting admin users
      const userToDelete = await storage.getUser(id);
      if (!userToDelete) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (userToDelete.role === "admin") {
        return res.status(403).json({ error: "관리자 계정은 삭제할 수 없습니다" });
      }
      
      // Delete user sessions first
      await storage.deleteUserSessions(id);
      
      // Delete user
      const { users } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      await db.delete(users).where(eq(users.id, id));
      
      res.json({ success: true, message: "User deleted" });
    } catch (error) {
      console.error("Admin delete user error:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Legacy find-id endpoint (for backward compatibility)
  app.post("/api/auth/find-id", async (req, res) => {
    try {
      const { displayName } = req.body;
      
      if (!displayName) {
        return res.status(400).json({ error: "이름 또는 별명을 입력해주세요." });
      }
      
      const user = await storage.getUserByDisplayName(displayName);
      if (!user || !user.email) {
        return res.status(404).json({ error: "해당 이름/별명으로 등록된 계정을 찾을 수 없습니다." });
      }
      
      // Return masked email directly
      const email = user.email;
      const [localPart, domain] = email.split("@");
      const maskedLocal = localPart.length > 2 
        ? localPart.substring(0, 2) + "***" 
        : localPart + "***";
      res.json({ email: `${maskedLocal}@${domain}` });
    } catch (error) {
      console.error("Find ID error:", error);
      res.status(500).json({ error: "아이디 찾기 중 오류가 발생했습니다." });
    }
  });
  
  // Forgot password - DB-backed request reset
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const email = String(req.body.email || "").toLowerCase().trim();

      if (!email) {
        return res.status(400).json({ error: "이메일을 입력해주세요." });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.json({ success: true, message: "가입된 이메일이면 비밀번호 재설정 링크가 발송됩니다." });
      }

      const resetToken = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await storage.createPasswordResetToken({
        userId: user.id,
        token: resetToken,
        expiresAt,
        used: false,
      });

      const baseUrl = process.env.APP_URL || (process.env.REPLIT_DEV_DOMAIN ? `https://${process.env.REPLIT_DEV_DOMAIN}` : "http://localhost:5000");
      const emailResult = await sendPasswordResetEmail(email, resetToken, baseUrl);
      if (!emailResult.success) {
        console.error(`Failed to send password reset email to ${email}:`, emailResult.error);
      }

      res.json({ success: true, message: "가입된 이메일이면 비밀번호 재설정 링크가 발송됩니다." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ error: "비밀번호 재설정 요청 중 오류가 발생했습니다." });
    }
  });

  // Reset password with DB-backed token
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        return res.status(400).json({ error: "토큰과 새 비밀번호를 입력해주세요." });
      }

      const tokenData = await storage.getPasswordResetToken(token);
      if (!tokenData) {
        return res.status(400).json({ error: "유효하지 않거나 만료된 재설정 링크입니다." });
      }

      const passwordValidation = validateAuthPassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }

      const user = await storage.getUser(tokenData.userId);
      if (!user) {
        return res.status(400).json({ error: "사용자를 찾을 수 없습니다." });
      }

      const hashedPassword = hashPassword(password);
      await storage.updateUserPassword(user.id, hashedPassword);
      await storage.markPasswordResetTokenUsed(token);

      res.json({ success: true, message: "비밀번호가 성공적으로 변경되었습니다." });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "비밀번호 변경 중 오류가 발생했습니다." });
    }
  });

  const passwordResetTokens = new Map<string, { email: string; expiresAt: Date }>();

  // Legacy password reset handlers below are shadowed by the DB-backed routes above.
  // Forgot password - request reset
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "이메일을 입력해주세요." });
      }
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal if email exists
        return res.json({ success: true, message: "비밀번호 재설정 링크가 이메일로 발송되었습니다." });
      }
      
      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      
      passwordResetTokens.set(resetToken, { email, expiresAt });
      
      // Send password reset email
      const baseUrl = process.env.APP_URL || `https://${process.env.REPLIT_DEV_DOMAIN}` || 'http://localhost:5000';
      
      const emailResult = await sendPasswordResetEmail(email, resetToken, baseUrl);
      if (!emailResult.success) {
        console.error(`Failed to send password reset email to ${email}:`, emailResult.error);
        // Still return success to prevent email enumeration
      } else {
        console.log(`Password reset email sent to ${email}`);
      }
      
      res.json({ success: true, message: "비밀번호 재설정 링크가 이메일로 발송되었습니다." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ error: "비밀번호 재설정 요청 중 오류가 발생했습니다." });
    }
  });
  
  // Reset password with token
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, password } = req.body;
      
      if (!token || !password) {
        return res.status(400).json({ error: "토큰과 새 비밀번호를 입력해주세요." });
      }
      
      const tokenData = passwordResetTokens.get(token);
      if (!tokenData) {
        return res.status(400).json({ error: "유효하지 않은 재설정 링크입니다." });
      }
      
      if (new Date() > tokenData.expiresAt) {
        passwordResetTokens.delete(token);
        return res.status(400).json({ error: "재설정 링크가 만료되었습니다. 다시 요청해주세요." });
      }
      
      // Validate new password
      const passwordValidation = validateAuthPassword(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }
      
      const user = await storage.getUserByEmail(tokenData.email);
      if (!user) {
        return res.status(400).json({ error: "사용자를 찾을 수 없습니다." });
      }
      
      const hashedPassword = hashPassword(password);
      await storage.updateUser(user.id, { password: hashedPassword });
      
      passwordResetTokens.delete(token);
      
      res.json({ success: true, message: "비밀번호가 성공적으로 변경되었습니다." });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "비밀번호 변경 중 오류가 발생했습니다." });
    }
  });

  // Google OAuth redirect
  app.get("/api/auth/google", (req, res) => {
    const url = googleAuthUrl();
    if (url === "#") {
      return res.status(500).json({ error: "Google OAuth not configured" });
    }
    res.redirect(url);
  });
  
  // Google OAuth callback
  app.get("/api/auth/google/callback", async (req, res) => {
    const code = req.query.code as string;
    const state = req.query.state as string | undefined;
    if (!code) {
      return res.redirect("/login?error=no_code");
    }
    await handleGoogleCallback(code, state, req, res);
  });
  
  // ============ ADMIN ROUTES ============
  
  // Admin: Get dashboard data
  app.get("/api/admin/dashboard", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      // Try to get dashboard data, with fallbacks for empty/missing tables
      let stats, trafficTrends, weeklyVisitors, countryDistribution, recentActivity;
      
      try {
        stats = await storage.getDashboardStats();
      } catch (e) {
        stats = { totalUsers: 0, todayVisitors: 0, premiumUsers: 0, totalRevenue: 0, userGrowth: 0, visitorGrowth: 0, premiumGrowth: 0, revenueGrowth: 0 };
      }
      
      try {
        trafficTrends = await storage.getTrafficTrends(7);
      } catch (e) {
        trafficTrends = [];
      }
      
      try {
        weeklyVisitors = await storage.getWeeklyVisitors();
      } catch (e) {
        weeklyVisitors = [];
      }
      
      try {
        countryDistribution = await storage.getCountryDistribution();
      } catch (e) {
        countryDistribution = [];
      }
      
      try {
        recentActivity = await storage.getRecentActivity(5);
      } catch (e) {
        recentActivity = [];
      }
      
      res.json({
        stats,
        trafficTrends,
        weeklyVisitors,
        countryDistribution,
        recentActivity
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });

  // Admin: Analytics report with real data
  app.get("/api/admin/analytics", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { analyticsEvents } = await import("@shared/schema");
      const range = (req.query.range as string) || "7d";
      let days = 7;
      if (range === "1d") days = 1;
      else if (range === "30d") days = 30;
      else if (range === "90d") days = 90;

      // 자정(00:00) 기준으로 날짜 구분
      const now = new Date();
      const startDate = new Date(now);
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);

      const prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - days);

      // analyticsEvents를 유일한 방문자 소스로 사용 (비회원·관리자·회원 모두 포함)
      // 성능을 위해 prev 기간부터의 이벤트만 조회
      const { gte } = await import("drizzle-orm");
      const allEvents = await db.select().from(analyticsEvents).where(gte(analyticsEvents.createdAt, prevStartDate));
      const allUsers = await db.select().from(users);

      const periodEvents = allEvents.filter(e => e.createdAt && new Date(e.createdAt) >= startDate);
      const prevPeriodEvents = allEvents.filter(e => e.createdAt && new Date(e.createdAt) >= prevStartDate && new Date(e.createdAt) < startDate);

      // page_view 이벤트의 고유 sessionId를 방문자 수로 카운트
      const periodPageViews = periodEvents.filter(e => e.eventType === "page_view");
      const prevPageViewEvents = prevPeriodEvents.filter(e => e.eventType === "page_view");

      // 같은 사람이 하루에 여러 번 방문하면 모두 카운트 (page_view 이벤트 총 횟수)
      const totalVisitors = periodPageViews.length;
      const pageViews = periodPageViews.length;

      const prevVisitors = prevPageViewEvents.length;
      const prevPageViews = prevPageViewEvents.length;

      const calcGrowth = (curr: number, prev: number) => {
        if (prev === 0) return curr > 0 ? 100 : 0;
        return Math.round(((curr - prev) / prev) * 1000) / 10;
      };

      const visitorGrowth = calcGrowth(totalVisitors, prevVisitors);
      const pageViewGrowth = calcGrowth(pageViews, prevPageViews);

      // 신규·재방문 구분 (회원 기준)
      const newUserIds = new Set(allUsers.filter(u => u.createdAt && new Date(u.createdAt) >= startDate).map(u => u.id));
      const newUsers = newUserIds.size;
      const uniqueUserIds = new Set(periodPageViews.filter(e => e.userId).map(e => e.userId!));
      const returningUsers = [...uniqueUserIds].filter(uid => !newUserIds.has(uid)).length;

      // 세션당 페이지뷰로 바운스율 계산
      const sidPageCount: Record<string, number> = {};
      for (const e of periodPageViews) {
        const sid = e.sessionId || e.ipAddress || "unknown";
        sidPageCount[sid] = (sidPageCount[sid] || 0) + 1;
      }
      const singlePageCount = Object.values(sidPageCount).filter(c => c <= 1).length;
      const bounceRate = totalVisitors > 0 ? Math.round((singlePageCount / totalVisitors) * 1000) / 10 : 0;

      // 평균 세션 시간: 동일 sessionId의 첫·마지막 이벤트 시간 차이
      const sessionTimes: Record<string, number[]> = {};
      for (const e of periodPageViews) {
        if (!e.createdAt) continue;
        const sid = e.sessionId || e.ipAddress || "unknown";
        (sessionTimes[sid] = sessionTimes[sid] || []).push(new Date(e.createdAt).getTime());
      }
      let totalSessionMs = 0;
      let sessionCount = 0;
      for (const times of Object.values(sessionTimes)) {
        if (times.length >= 2) {
          times.sort((a, b) => a - b);
          totalSessionMs += times[times.length - 1] - times[0];
          sessionCount++;
        }
      }
      const avgSessionMs = sessionCount > 0 ? totalSessionMs / sessionCount : 0;
      const avgMins = Math.floor(avgSessionMs / 60000);
      const avgSecs = Math.floor((avgSessionMs % 60000) / 1000);
      const avgSessionDuration = `${avgMins}분 ${avgSecs}초`;

      // 일별 트래픽 (자정 00:00 기준 하루 단위)
      const trafficData: Array<{ date: string; visitors: number; pageViews: number }> = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);

        const dayEvents = allEvents.filter(e => {
          if (!e.createdAt || e.eventType !== "page_view") return false;
          const c = new Date(e.createdAt);
          return c >= date && c < nextDate;
        });
        // 방문자: 고유 session_id 수 (동일인이 여러 페이지 봐도 1명)
        const dayVisitorSet = new Set(dayEvents.map(e => e.sessionId || e.ipAddress || "unknown"));
        const dayVisitors = dayVisitorSet.size;
        const dayPageViews = dayEvents.length;

        trafficData.push({
          date: `${date.getMonth() + 1}/${date.getDate()}`,
          visitors: dayVisitors,
          pageViews: dayPageViews,
        });
      }

      // 인기 페이지 (상세 경로는 부모 경로로 그룹핑)
      const normalizePath = (raw: string): string => {
        const p = raw.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
        if (p === "/") return "/";
        // /places/123 → /places/:id, /guides/abc → /guides/:id 등
        const m = p.match(/^(\/[^/]+)\/[^/]+$/);
        if (m) return `${m[1]}/:id`;
        return p;
      };
      const pageCountMap: Record<string, number> = {};
      for (const e of periodPageViews) {
        if (e.metadata) {
          const meta = typeof e.metadata === "string" ? JSON.parse(e.metadata) : e.metadata;
          const raw = (meta as any)?.path || (meta as any)?.page || (meta as any)?.url || "기타";
          const page = normalizePath(String(raw));
          pageCountMap[page] = (pageCountMap[page] || 0) + 1;
        }
      }
      const pageNameMap: Record<string, string> = {
        "/": "홈페이지",
        "/places": "달랏핫플레이스 (목록)",
        "/places/:id": "달랏핫플레이스 (상세)",
        "/premium": "공지/뉴스/게시판",
        "/premium/:id": "공지/뉴스/게시판 (상세)",
        "/guides": "프리미엄 가이드",
        "/guides/:id": "프리미엄 가이드 (상세)",
        "/travel-tips": "달랏여행 도우미",
        "/communication-cards": "베트남어 소통카드",
        "/community": "커뮤니티",
        "/community/:id": "커뮤니티 (게시글)",
        "/itinerary": "일정 플래너",
        "/currency": "환율 정보",
        "/checklist": "체크리스트",
        "/settings": "설정",
        "/login": "로그인",
        "/spots": "관광코스",
        "/airport": "공항입국가이드",
        "/emergency": "긴급상황",
        "/my-list": "내 즐겨찾기",
        "/admin": "관리자 대시보드",
        "/business-inquiry": "업소 문의",
        "/business-reservations": "예약 관리",
      };
      const totalPageHits = Math.max(Object.values(pageCountMap).reduce((s, v) => s + v, 0), 1);
      const popularPages = Object.entries(pageCountMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([page, views]) => ({
          page: pageNameMap[page] || page,
          views,
          percentage: Math.round((views / totalPageHits) * 1000) / 10,
        }));

      // 시간대별 방문자 (analyticsEvents 기준)
      const hourlyData: Array<{ hour: string; visitors: number }> = [];
      for (let h = 0; h < 24; h += 2) {
        const count = periodPageViews.filter(e => {
          if (!e.createdAt) return false;
          const hour = new Date(e.createdAt).getHours();
          return hour >= h && hour < h + 2;
        }).length;
        hourlyData.push({ hour: String(h).padStart(2, "0"), visitors: count });
      }

      // 디바이스 분류 (analyticsEvents userAgent 기준)
      const deviceMap: Record<string, number> = { "모바일": 0, "데스크톱": 0, "태블릿": 0 };
      for (const e of periodPageViews) {
        const ua = (e.userAgent || "").toLowerCase();
        if (/ipad|tablet|tab/i.test(ua)) deviceMap["태블릿"]++;
        else if (/mobile|android|iphone/i.test(ua)) deviceMap["모바일"]++;
        else deviceMap["데스크톱"]++;
      }
      const totalDevices = Math.max(Object.values(deviceMap).reduce((s, v) => s + v, 0), 1);
      const deviceData = [
        { name: "모바일", value: Math.round((deviceMap["모바일"] / totalDevices) * 100), color: "#1E3A5F" },
        { name: "데스크톱", value: Math.round((deviceMap["데스크톱"] / totalDevices) * 100), color: "#3B6D8F" },
        { name: "태블릿", value: Math.round((deviceMap["태블릿"] / totalDevices) * 100), color: "#5A8CB0" },
      ];

      // 국가별 분류 (analyticsEvents country 기준)
      const countryCountMap: Record<string, number> = {};
      for (const e of periodPageViews) {
        const raw = e.country || "Unknown";
        const mapped =
          raw === "KR" ? "한국" :
          raw === "VN" ? "베트남" :
          raw === "JP" ? "일본" :
          raw === "US" ? "미국" :
          raw === "CN" ? "중국" :
          raw === "TH" ? "태국" :
          raw === "LOCAL" ? "로컬" :
          (raw.toLowerCase() === "unknown") ? "기타" : raw;
        countryCountMap[mapped] = (countryCountMap[mapped] || 0) + 1;
      }
      const totalCountry = Math.max(Object.values(countryCountMap).reduce((s, v) => s + v, 0), 1);
      const countryData = Object.entries(countryCountMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([country, visitors]) => ({
          country,
          visitors,
          percentage: Math.round((visitors / totalCountry) * 1000) / 10,
        }));

      const uniqueVisitors = totalVisitors;
      const userTypeData = [
        { name: "신규 사용자", value: newUsers, color: "#1E3A5F" },
        { name: "재방문 사용자", value: returningUsers, color: "#3B6D8F" },
      ];

      res.json({
        stats: {
          totalVisitors,
          uniqueVisitors,
          pageViews,
          avgSessionDuration,
          bounceRate,
          newUsers,
          returningUsers,
          visitorGrowth,
          pageViewGrowth,
        },
        trafficData,
        popularPages,
        hourlyData,
        deviceData,
        countryData,
        userTypeData,
      });
    } catch (error) {
      console.error("Admin analytics error:", error);
      res.status(500).json({ error: "Failed to fetch analytics data" });
    }
  });
  
  // Admin: Traffic source (referrer) breakdown
  app.get("/api/admin/analytics/referrers", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      const { analyticsEvents } = await import("@shared/schema");
      const { gte } = await import("drizzle-orm");
      const range = (req.query.range as string) || "7d";
      let days = 7;
      if (range === "1d") days = 1;
      else if (range === "30d") days = 30;
      else if (range === "90d") days = 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      startDate.setHours(0, 0, 0, 0);

      const events = await db.select().from(analyticsEvents)
        .where(gte(analyticsEvents.createdAt, startDate));

      const pageViews = events.filter(e => e.eventType === "page_view");
      const sourceMap: Record<string, Set<string>> = {};
      for (const e of pageViews) {
        const meta = (e.metadata as Record<string, string>) || {};
        const src = meta.source || parseTrafficSource(meta.referrer, meta.utmSource);
        const sid = e.sessionId || e.ipAddress || e.id;
        if (!sourceMap[src]) sourceMap[src] = new Set();
        sourceMap[src].add(sid);
      }
      const total = Math.max(pageViews.length, 1);
      const sources = Object.entries(sourceMap)
        .map(([source, sids]) => ({
          source,
          visitors: sids.size,
          pageViews: pageViews.filter(e => {
            const meta = (e.metadata as Record<string, string>) || {};
            return (meta.source || parseTrafficSource(meta.referrer, meta.utmSource)) === source;
          }).length,
          percentage: Math.round((sids.size / total) * 1000) / 10,
        }))
        .sort((a, b) => b.visitors - a.visitors)
        .slice(0, 10);

      res.json({ sources, total: pageViews.length });
    } catch (error) {
      console.error("Referrer analytics error:", error);
      res.status(500).json({ error: "Failed to fetch referrer data" });
    }
  });

  // Admin: Get all users
  app.get("/api/admin/users", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const search = req.query.search as string | undefined;
      const role = req.query.role as string | undefined;
      const tier = req.query.tier as string | undefined;
      const plan = req.query.plan as string | undefined;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      
      console.log("[Admin Users] Query params:", JSON.stringify({ search, role, tier, plan, page, limit, fullUrl: req.originalUrl }));
      
      const result = await storage.listUsers({ search, role, tier, plan, page, limit });
      
      res.set("Cache-Control", "no-store, no-cache, must-revalidate");
      res.json({
        users: result.users.map(u => ({
          id: u.id,
          email: u.email,
          displayName: u.displayName,
          profileImage: u.profileImage,
          providerType: u.providerType,
          role: u.role,
          tier: u.tier,
          subscriptionPlan: u.subscriptionPlan,
          status: u.status,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
        })),
        total: result.total,
        page,
        limit,
      });
    } catch (error) {
      console.error("Admin get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });
  
  // Admin: Update user
  app.patch("/api/admin/users/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      const { role, tier, status } = req.body;
      
      const updateData: any = {};
      if (role) updateData.role = role;
      if (tier) updateData.tier = tier;
      if (status) updateData.status = status;
      
      const updated = await storage.updateUser(id, updateData);
      
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({
        id: updated.id,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        tier: updated.tier,
        status: updated.status,
      });
    } catch (error) {
      console.error("Admin update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });
  
  // Admin: Get user stats
  app.get("/api/admin/users/stats", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const stats = await storage.countUsers();
      res.json(stats);
    } catch (error) {
      console.error("Admin user stats error:", error);
      res.status(500).json({ error: "Failed to get user stats" });
    }
  });

  // ============ ANALYTICS ROUTES ============

  // Track page view (no auth required — works for all visitors including guests and admins)
  app.post("/api/analytics/pageview", async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { path: reqPath, sid, referrer, utmSource, utmMedium, utmCampaign } = req.body;
      const forwarded = req.headers["x-forwarded-for"];
      const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.ip) || req.socket.remoteAddress || "";
      const userId = req.user?.id || null;
      const userAgent = req.headers["user-agent"] || null;
      const now = new Date();

      res.json({ success: true });

      const country = getCountryFromIp(ip);

      const source = parseTrafficSource(referrer, utmSource);
      const metadata: Record<string, string> = { path: reqPath || "/" };
      if (referrer) metadata.referrer = referrer;
      if (source) metadata.source = source;
      if (utmSource) metadata.utmSource = utmSource;
      if (utmMedium) metadata.utmMedium = utmMedium;
      if (utmCampaign) metadata.utmCampaign = utmCampaign;

      bufferAnalyticsEvent({
        eventType: "page_view",
        userId,
        sessionId: sid || null,
        placeId: null,
        metadata,
        ipAddress: ip,
        country,
        userAgent,
        createdAt: now,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to track page view" });
    }
  });

  // Track event
  app.post("/api/analytics/event", async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { eventType, placeId, metadata } = req.body;
      
      if (!eventType) {
        return res.status(400).json({ error: "eventType is required" });
      }

      const forwarded = req.headers["x-forwarded-for"];
      const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.ip) || req.socket.remoteAddress || "";
      const country = getCountryFromIp(ip);
      const userId = req.user?.id || null;

      await storage.createAnalyticsEvent({
        eventType,
        userId,
        sessionId: null,
        placeId: placeId || null,
        metadata: metadata || null,
        ipAddress: ip,
        country,
        userAgent: req.headers["user-agent"] || null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Analytics event error:", error);
      res.status(500).json({ error: "Failed to track event" });
    }
  });

  // Track coupon usage
  app.post("/api/analytics/coupon", async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { placeId, alertId } = req.body;
      
      if (!placeId || !alertId) {
        return res.status(400).json({ error: "placeId and alertId are required" });
      }

      await storage.createCouponUsage({
        userId,
        placeId,
        alertId,
      });

      const fwd = req.headers["x-forwarded-for"];
      const ip = (typeof fwd === "string" ? fwd.split(",")[0].trim() : req.ip) || req.socket.remoteAddress || "";
      const country = getCountryFromIp(ip);
      
      await storage.createAnalyticsEvent({
        eventType: "coupon_use",
        userId,
        placeId,
        metadata: { alertId },
        ipAddress: ip,
        country,
        userAgent: req.headers["user-agent"] || null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Coupon usage error:", error);
      res.status(500).json({ error: "Failed to track coupon usage" });
    }
  });

  // Get traffic stats (admin only)
  app.get("/api/admin/stats/traffic", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { startDate, endDate } = req.query;
      const stats = await storage.getDailyTrafficStats(
        startDate as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate as string || new Date().toISOString().split('T')[0]
      );
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch traffic stats" });
    }
  });

  // Get place stats (admin or business owner)
  app.get("/api/admin/stats/places", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { startDate, endDate, placeId } = req.query;
      const start = startDate as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const end = endDate as string || new Date().toISOString().split('T')[0];

      // Admin can see all, business owners can only see their places
      if (req.user?.role === "admin" || req.user?.role === "subadmin") {
        if (placeId) {
          const stats = await storage.getPlaceStats(placeId as string, start, end);
          res.json(stats);
        } else {
          const stats = await storage.getAllPlaceStats(start, end);
          res.json(stats);
        }
      } else if (req.user?.role === "business") {
        const profile = await storage.getBusinessProfile(req.user.id);
        if (!profile || !profile.placeIds?.includes(placeId as string)) {
          return res.status(403).json({ error: "Access denied" });
        }
        const stats = await storage.getPlaceStats(placeId as string, start, end);
        res.json(stats);
      } else {
        res.status(403).json({ error: "Access denied" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch place stats" });
    }
  });

  // ============ EXISTING ROUTES ============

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

  // Exchange rate history API (USD-KRW)
  app.get("/api/exchange-history", async (req, res) => {
    try {
      const range = (req.query.range as string) || "week";
      
      // Check cache
      if (exchangeHistoryCache && 
          exchangeHistoryCache.range === range && 
          Date.now() - exchangeHistoryCache.timestamp < CACHE_DURATION) {
        return res.json(exchangeHistoryCache.data);
      }

      // Calculate date range
      const endDate = new Date();
      let startDate = new Date();
      
      switch (range) {
        case "day":
          startDate.setDate(endDate.getDate() - 7);
          break;
        case "week":
          startDate.setDate(endDate.getDate() - 30);
          break;
        case "month":
          startDate.setMonth(endDate.getMonth() - 6);
          break;
        default:
          startDate.setDate(endDate.getDate() - 30);
      }

      const formatDate = (d: Date) => d.toISOString().split('T')[0];
      const todayStr = formatDate(endDate);
      
      // Fetch from Frankfurter API (ECB-based, may lag on EU holidays)
      const apiUrl = `https://api.frankfurter.app/${formatDate(startDate)}..${todayStr}?from=USD&to=KRW`;
      
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch exchange rates from Frankfurter");
      }
      
      const data = await response.json();
      
      // Build rate map from Frankfurter data
      const rateMap: Record<string, number> = {};
      for (const [date, rates] of Object.entries(data.rates) as [string, any][]) {
        rateMap[date] = rates.KRW;
      }

      // Find the latest date Frankfurter returned
      const frankfurterDates = Object.keys(rateMap).sort();
      const latestFrankfurterDate = frankfurterDates[frankfurterDates.length - 1] || formatDate(startDate);

      // Supplement missing recent dates using fawazahmed0 API
      // (handles EU/ECB holidays like Easter where Frankfurter has no data)
      const gapStart = new Date(latestFrankfurterDate);
      gapStart.setDate(gapStart.getDate() + 1);
      const gapEnd = new Date(endDate);
      
      const supplementTasks: Promise<void>[] = [];
      const cursor = new Date(gapStart);
      while (cursor <= gapEnd) {
        const dateStr = formatDate(cursor);
        supplementTasks.push(
          fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${dateStr}/v1/currencies/usd.min.json`)
            .then(r => r.ok ? r.json() : null)
            .then(d => {
              if (d?.usd?.krw) rateMap[dateStr] = Math.round(d.usd.krw * 100) / 100;
            })
            .catch(() => {}) // silently skip if date unavailable
        );
        cursor.setDate(cursor.getDate() + 1);
      }
      await Promise.all(supplementTasks);

      // Build sorted chart data
      const chartData = Object.entries(rateMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, rate]) => ({
          date,
          rate,
          displayDate: new Date(date + 'T12:00:00Z').toLocaleDateString('ko-KR', { 
            month: 'short', 
            day: 'numeric' 
          })
        }));

      // Cache the result
      exchangeHistoryCache = {
        data: { chartData, range },
        timestamp: Date.now(),
        range
      };

      res.json({ chartData, range });
    } catch (error) {
      console.error("Exchange history error:", error);
      res.status(500).json({ error: "Failed to fetch exchange history" });
    }
  });

  // Update exchange rate with password protection
  app.put("/api/exchange-rates/update", async (req, res) => {
    try {
      const { password, shopId, usdToVnd, krwToVnd, transferRate } = req.body;
      
      // Shop-specific password check
      const shopPasswords: Record<string, string> = {
        "kim-gia": "1111",
        "kim-yen": "4444",
        "prime": "2222",
        "yes": "3333",
      };

      // Shop display names for new entries
      const shopNames: Record<string, string> = {
        "kim-gia": "KimGia 환전소(한시장)",
        "kim-yen": "Kim Yen 환전소(한시장)",
        "prime": "Prime 환전소(안트엉)",
        "yes": "Yes 환전소(미케비치)",
      };
      
      // Validate password matches the shop
      const expectedPassword = shopPasswords[shopId];
      if (!expectedPassword || password !== expectedPassword) {
        return res.status(401).json({ error: "Invalid password" });
      }
      
      const rates = await storage.getExchangeRates();
      const existingRate = rates.find(r => r.id === shopId || r.shopName === shopNames[shopId]);
      
      const now = new Date();
      // UTC+7 (Vietnam/ICT) 기준 날짜+시간
      const ictOffset = 7 * 60;
      const ictNow = new Date(now.getTime() + ictOffset * 60000);
      const y = ictNow.getUTCFullYear();
      const m = ictNow.getUTCMonth() + 1;
      const d = ictNow.getUTCDate();
      const hh = String(ictNow.getUTCHours()).padStart(2, '0');
      const mm = String(ictNow.getUTCMinutes()).padStart(2, '0');
      const dateStr = `${y}.${m}.${d} ${hh}:${mm}`;
      
      const updatedRate = await storage.upsertExchangeRate({
        shopName: existingRate?.shopName ?? shopNames[shopId] ?? shopId,
        usdAmount: existingRate?.usdAmount ?? 100,
        usdToVnd,
        krwAmount: existingRate?.krwAmount ?? 50000,
        krwToVnd,
        transferRate: transferRate || null,
        lastUpdated: dateStr,
      });
      
      // Save to shop-specific history
      const usdVndNum = parseInt(usdToVnd.replace(/[,.]/g, '')) || 0;
      const krwVndNum = parseInt(krwToVnd.replace(/[,.]/g, '')) || 0;
      
      if (usdVndNum > 0 && krwVndNum > 0) {
        await db.insert(shopExchangeRateHistory).values({
          shopName: existingRate.shopName,
          usdToVnd: usdVndNum,
          krwToVnd: krwVndNum,
        });
      }
      
      res.json(updatedRate);
    } catch (error) {
      console.error("Exchange rate update error:", error);
      res.status(500).json({ error: "Failed to update exchange rate" });
    }
  });

  // Get Kim Gia exchange rate history
  app.get("/api/exchange-rate-history/kim-gia", async (req, res) => {
    try {
      const range = (req.query.range as string) || "week";
      
      // Calculate date range - same as USD-KRW chart
      const endDate = new Date();
      let startDate = new Date();
      
      switch (range) {
        case "day":
          startDate.setMonth(endDate.getMonth() - 1); // 1개월치 (일별)
          break;
        case "week":
          startDate.setMonth(endDate.getMonth() - 3); // 3개월치 (주별)
          break;
        case "month":
          startDate.setFullYear(endDate.getFullYear() - 1); // 1년치 (월별)
          break;
        default:
          startDate.setMonth(endDate.getMonth() - 1);
      }
      
      const history = await db
        .select()
        .from(shopExchangeRateHistory)
        .where(eq(shopExchangeRateHistory.shopName, "KimGia 환전소(한시장)"))
        .orderBy(asc(shopExchangeRateHistory.recordedAt));
      
      // Filter by date range
      const filteredHistory = history.filter((h) => {
        if (!h.recordedAt) return false;
        const recordDate = new Date(h.recordedAt);
        return recordDate >= startDate && recordDate <= endDate;
      });
      
      // Group data based on range type
      if (range === "week") {
        // For weekly view: group by week (every 7 days)
        const weeklyMap = new Map<string, typeof filteredHistory[0]>();
        filteredHistory.forEach((h) => {
          if (!h.recordedAt) return;
          const recordDate = new Date(h.recordedAt);
          // Get week number as key
          const weekStart = new Date(recordDate);
          weekStart.setDate(recordDate.getDate() - recordDate.getDay());
          const weekKey = weekStart.toISOString().split('T')[0];
          weeklyMap.set(weekKey, h);
        });
        
        const chartData = Array.from(weeklyMap.values()).map((h) => ({
          date: h.recordedAt?.toISOString().split('T')[0] || '',
          usdToVnd: h.usdToVnd,
          krwToVnd: h.krwToVnd,
          displayDate: h.recordedAt 
            ? `${h.recordedAt.getMonth() + 1}/${h.recordedAt.getDate()}`
            : ''
        }));
        
        return res.json({ chartData, range });
      } else if (range === "month") {
        // For monthly view: group by month
        const monthlyMap = new Map<string, typeof filteredHistory[0]>();
        filteredHistory.forEach((h) => {
          if (!h.recordedAt) return;
          const recordDate = new Date(h.recordedAt);
          const monthKey = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}`;
          monthlyMap.set(monthKey, h);
        });
        
        const chartData = Array.from(monthlyMap.values()).map((h) => ({
          date: h.recordedAt?.toISOString().split('T')[0] || '',
          usdToVnd: h.usdToVnd,
          krwToVnd: h.krwToVnd,
          displayDate: h.recordedAt 
            ? `${h.recordedAt.getMonth() + 1}월`
            : ''
        }));
        
        return res.json({ chartData, range });
      } else {
        // For daily view: one entry per day
        const dailyMap = new Map<string, typeof filteredHistory[0]>();
        filteredHistory.forEach((h) => {
          const dateKey = h.recordedAt?.toISOString().split('T')[0] || '';
          dailyMap.set(dateKey, h);
        });
        
        const chartData = Array.from(dailyMap.values()).map((h) => ({
          date: h.recordedAt?.toISOString().split('T')[0] || '',
          usdToVnd: h.usdToVnd,
          krwToVnd: h.krwToVnd,
          displayDate: h.recordedAt 
            ? `${h.recordedAt.getMonth() + 1}/${h.recordedAt.getDate()}`
            : ''
        }));
        
        return res.json({ chartData, range });
      }
    } catch (error) {
      console.error("Kim Gia history error:", error);
      res.status(500).json({ error: "Failed to fetch Kim Gia history" });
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
      const userId = req.user?.email || req.user?.displayName || null;
      const inquiry = await storage.createBusinessInquiry({
        userId,
        category,
        title,
        content,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
      });

      // Send admin notifications for all inquiry types
      try {
        const adminUsers = await db.select({ id: users.id }).from(users)
          .where(or(eq(users.role, "admin"), eq(users.role, "subadmin")));
        if (adminUsers.length > 0) {
          const contentPreview = content.replace(/\[첨부사진\][\s\S]*/g, "").trim().substring(0, 100);
          const categoryMeta: Record<string, { emoji: string; label: string; type: string }> = {
            business:         { emoji: "📋", label: "비즈니스 문의", type: "business_inquiry" },
            suggestion:       { emoji: "💡", label: "제안",          type: "suggestion" },
            report:           { emoji: "📣", label: "제보",          type: "report" },
            emergency_notice: { emoji: "🚨", label: "긴급공지 요청", type: "emergency_notice" },
          };
          const meta = categoryMeta[category] || { emoji: "📬", label: "문의", type: "inquiry" };
          await db.insert(notifications).values(
            adminUsers.map(admin => ({
              userId: admin.id,
              type: meta.type,
              title: `${meta.emoji} ${meta.label} 접수 — ${title}`,
              message: contentPreview || title,
              relatedId: inquiry.id,
              relatedType: "inquiry",
            }))
          );
        }
      } catch (notifError) {
        console.error("Failed to send inquiry notifications:", notifError);
      }

      res.status(201).json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create inquiry" });
    }
  });

  app.get("/api/admin/emergency-notices/pending", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const items = await db.select()
        .from(businessInquiries)
        .where(and(eq(businessInquiries.category, "emergency_notice"), eq(businessInquiries.status, "pending")))
        .orderBy(desc(businessInquiries.createdAt));
      res.json({ count: items.length, items });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending emergency notices" });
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

  // Get SNS categories (YouTube, Naver Cafe, Kakao Chat) for community board
  app.get("/api/premium/sns-categories", async (req, res) => {
    try {
      const snsIds = ['dalat-youtubers', 'naver-cafe', 'kakao-chat'];
      const categories = await db.select().from(premiumCategories)
        .where(inArray(premiumCategories.id, snsIds))
        .orderBy(asc(premiumCategories.order));
      
      // Get items for each category
      const result = await Promise.all(categories.map(async (cat) => {
        const items = await db.select().from(premiumItems)
          .where(eq(premiumItems.categoryId, cat.id))
          .orderBy(asc(premiumItems.order));
        return {
          id: cat.id,
          title: cat.title,
          linkType: cat.linkType,
          items: items.map(item => ({
            title: item.title,
            description: item.description || ''
          }))
        };
      }));
      
      res.json(result);
    } catch (error) {
      console.error("Failed to fetch SNS categories:", error);
      res.status(500).json({ error: "Failed to fetch SNS categories" });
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

  // Get full premium data structure (reads from database)
  app.get("/api/premium/data", async (req, res) => {
    try {
      // Fetch all data from database
      const [filters, categories, items, barbershops, koreanRestaurants, cards] = await Promise.all([
        db.select().from(premiumSectionFilters).orderBy(asc(premiumSectionFilters.order)),
        db.select().from(premiumCategories).orderBy(asc(premiumCategories.order)),
        db.select().from(premiumItems).orderBy(asc(premiumItems.order)),
        db.select().from(premiumBarbershops).orderBy(asc(premiumBarbershops.order)),
        db.select().from(premiumKoreanRestaurants).orderBy(asc(premiumKoreanRestaurants.order)),
        db.select().from(communicationCards).orderBy(asc(communicationCards.order)),
      ]);
      
      // Transform section filters to match frontend expectations
      const sectionFilters = filters.map(s => ({
        id: s.id,
        name: s.name,
        icon: s.icon
      }));
      
      // Transform barbershops
      const barbershopList = barbershops.map(b => ({
        name: b.name,
        menu: b.menu || null,
        category: b.category,
        mapUrl: b.mapUrl || null,
        badge: b.badge || null
      }));
      
      // Transform korean restaurants
      const restaurantList = koreanRestaurants.map(r => ({
        name: r.name,
        category: r.category,
        menu: r.menu || null,
        mapUrl: r.mapUrl || null,
        badge: r.badge || null
      }));
      
      // Group communication cards by category
      const cardsByCategory: Record<string, any[]> = {};
      for (const card of cards) {
        if (!cardsByCategory[card.category]) {
          cardsByCategory[card.category] = [];
        }
        cardsByCategory[card.category].push({
          korean: card.korean,
          vietnamese: card.vietnamese,
          image: card.image || null
        });
      }
      
      // Group items by category
      const itemsByCategoryId: Record<string, any[]> = {};
      for (const item of items) {
        if (!itemsByCategoryId[item.categoryId]) {
          itemsByCategoryId[item.categoryId] = [];
        }
        itemsByCategoryId[item.categoryId].push({
          title: item.title,
          content: item.description || ''
        });
      }
      
      // Transform categories with items
      const categoriesWithItems = categories.map(cat => ({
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
        expanded: false,
        items: itemsByCategoryId[cat.id] || []
      }));
      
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

  // ============ ADMIN ROUTES ============

  // Middleware to check admin role
  const requireAdmin = (req: AuthenticatedRequest, res: Response, next: Function) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!["admin", "subadmin"].includes(req.user.role)) {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  };

  // Get admin dashboard stats
  app.get("/api/admin/stats", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { users, analyticsEvents, subscriptions, payments } = await import("@shared/schema");
      const { sql } = await import("drizzle-orm");
      
      // Get total users
      const usersResult = await db.select({ count: sql<number>`count(*)` }).from(users);
      const totalUsers = Number(usersResult[0]?.count || 0);
      
      // Get premium users
      const premiumResult = await db.select({ count: sql<number>`count(*)` })
        .from(users)
        .where(sql`tier = 'premium'`);
      const premiumUsers = Number(premiumResult[0]?.count || 0);
      
      // Get today's unique visitors from analytics
      const today = new Date().toISOString().split('T')[0];
      const visitorsResult = await db.select({ count: sql<number>`count(distinct session_id)` })
        .from(analyticsEvents)
        .where(sql`DATE(created_at) = ${today}`);
      const todayVisitors = Number(visitorsResult[0]?.count || 0);
      
      // Get total revenue from payments
      const revenueResult = await db.select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(payments)
        .where(sql`status = 'completed'`);
      const totalRevenue = Number(revenueResult[0]?.total || 0);
      
      // Calculate growth (mock for now - would need historical data)
      const userGrowth = 12.5;
      const visitorGrowth = 8.3;
      const premiumGrowth = 15.2;
      const revenueGrowth = 23.1;
      
      res.json({
        totalUsers,
        todayVisitors,
        premiumUsers,
        totalRevenue,
        userGrowth,
        visitorGrowth,
        premiumGrowth,
        revenueGrowth
      });
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
      res.status(500).json({ error: "Failed to fetch admin stats" });
    }
  });

  // Get today's visitors detail (admin only)
  app.get("/api/admin/today-visitors", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { sql } = await import("drizzle-orm");
      // PostgreSQL AT TIME ZONE으로 KST 기준 오늘 00:00 계산 (JS 날짜 계산 오류 방지)
      interface VisitorRow {
        visitor_key: string | null;
        session_id: string | null;
        user_id: string | null;
        email: string | null;
        display_name: string | null;
        country: string | null;
        ip_address: string | null;
        user_agent: string | null;
        page_views: string | number;
        first_seen: Date | string | null;
        last_seen: Date | string | null;
      }
      const result = await db.execute(sql`
        SELECT
          COALESCE(ae.session_id, ae.ip_address, 'unknown') AS visitor_key,
          ae.session_id AS session_id,
          MAX(ae.user_id) AS user_id,
          MAX(u.email) AS email,
          MAX(u.display_name) AS display_name,
          MAX(ae.country) AS country,
          MAX(ae.ip_address) AS ip_address,
          MAX(ae.user_agent) AS user_agent,
          COUNT(*) AS page_views,
          MIN(ae.created_at) AS first_seen,
          MAX(ae.created_at) AS last_seen
        FROM analytics_events ae
        LEFT JOIN users u ON u.id = ae.user_id
        WHERE ae.event_type = 'page_view'
          AND ae.created_at >= date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul'
          AND ae.created_at < date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') AT TIME ZONE 'Asia/Seoul' + interval '1 day'
        GROUP BY visitor_key, ae.session_id
        ORDER BY MAX(ae.created_at) DESC
        LIMIT 500
      `);
      const rows = (Array.isArray(result) ? result : (result.rows ?? [])) as VisitorRow[];
      const visitors = rows.map((r) => ({
        sessionId: r.session_id,
        userId: r.user_id,
        email: r.email,
        displayName: r.display_name,
        country: r.country,
        ipAddress: r.ip_address,
        userAgent: r.user_agent,
        pageViews: Number(r.page_views || 0),
        firstSeen: r.first_seen,
        lastSeen: r.last_seen,
      }));
      res.json({ visitors });
    } catch (error) {
      console.error("Failed to fetch today visitors:", error);
      res.status(500).json({ error: "Failed to fetch today visitors" });
    }
  });

  // Get traffic data for charts
  app.get("/api/admin/traffic", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { analyticsEvents } = await import("@shared/schema");
      const { sql } = await import("drizzle-orm");
      
      // Get last 7 days of traffic
      const trafficResult = await db.select({
        date: sql<string>`DATE(created_at)::text`,
        visitors: sql<number>`count(distinct session_id)`,
        pageViews: sql<number>`count(*)`
      })
        .from(analyticsEvents)
        .where(sql`created_at >= NOW() - INTERVAL '7 days'`)
        .groupBy(sql`DATE(created_at)`)
        .orderBy(sql`DATE(created_at)`);
      
      res.json(trafficResult);
    } catch (error) {
      console.error("Failed to fetch traffic data:", error);
      res.status(500).json({ error: "Failed to fetch traffic data" });
    }
  });

  // Get guide banner click/dismiss event counts
  app.get("/api/admin/analytics/banner-events", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { analyticsEvents } = await import("@shared/schema");
      const { sql, gte } = await import("drizzle-orm");
      const range = (req.query.range as string) || "7d";
      const days = range === "1d" ? 1 : range === "30d" ? 30 : range === "90d" ? 90 : 7;
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const rows = await db
        .select({
          eventType: analyticsEvents.eventType,
          count: sql<number>`count(*)`,
        })
        .from(analyticsEvents)
        .where(
          sql`event_type IN ('guide_banner_click', 'guide_banner_dismiss') AND created_at >= ${startDate}`
        )
        .groupBy(analyticsEvents.eventType);

      const clicks = rows.find(r => r.eventType === "guide_banner_click")?.count || 0;
      const dismisses = rows.find(r => r.eventType === "guide_banner_dismiss")?.count || 0;

      res.json({ clicks: Number(clicks), dismisses: Number(dismisses) });
    } catch (error) {
      console.error("Failed to fetch banner events:", error);
      res.status(500).json({ error: "Failed to fetch banner events" });
    }
  });

  // Get user distribution by country
  app.get("/api/admin/distribution", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { analyticsEvents } = await import("@shared/schema");
      const { sql } = await import("drizzle-orm");
      
      const distributionResult = await db.select({
        country: sql<string>`COALESCE(country, 'unknown')`,
        count: sql<number>`count(distinct session_id)`
      })
        .from(analyticsEvents)
        .groupBy(sql`country`)
        .orderBy(sql`count(distinct session_id) desc`)
        .limit(10);
      
      res.json(distributionResult);
    } catch (error) {
      console.error("Failed to fetch distribution:", error);
      res.status(500).json({ error: "Failed to fetch distribution" });
    }
  });

  // Migration API: Import data from JSON files (for production deployment)
  app.post("/api/admin/migrate-from-json", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const migrationDir = path.join(process.cwd(), "migration-data");
      const results: any = { success: [], errors: [], skipped: [] };
      
      // Helper to read JSON file
      const readJsonFile = (filename: string) => {
        const filePath = path.join(migrationDir, filename);
        if (!fs.existsSync(filePath)) {
          return null;
        }
        return JSON.parse(fs.readFileSync(filePath, "utf-8"));
      };
      
      // Direct DB import using drizzle
      const { db } = await import("./db");
      const { categories, businessRegistrations, users, premiumGuides } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      // Migrate categories (JSON uses snake_case field names)
      const categoriesData = readJsonFile("categories.json");
      if (categoriesData && Array.isArray(categoriesData)) {
        for (const cat of categoriesData) {
          try {
            const existing = await db.select().from(categories).where(eq(categories.id, cat.id)).limit(1);
            const businessOrigin = cat.business_origin || "korean";
            
            if (existing.length === 0) {
              await db.insert(categories).values({
                id: cat.id,
                name: cat.name,
                nameKo: cat.name_ko || cat.name,
                icon: cat.icon,
                sortOrder: cat.sort_order || 0,
                parentId: cat.parent_id || null,
                level: cat.level || 1,
                businessOrigin: businessOrigin,
              });
              results.success.push(`Category: ${cat.id}`);
            } else {
              // Update businessOrigin, parentId, and level for existing category
              await db.update(categories)
                .set({ 
                  businessOrigin: businessOrigin,
                  parentId: cat.parent_id || null,
                  level: cat.level || 1,
                  sortOrder: cat.sort_order || 0,
                })
                .where(eq(categories.id, cat.id));
              results.skipped.push(`Category updated: ${cat.id}`);
            }
          } catch (e: any) {
            results.errors.push(`Category ${cat.id}: ${e.message}`);
          }
        }
      }
      
      // Migrate users FIRST (before businesses)
      const usersData = readJsonFile("users.json");
      let defaultAdminId: string | null = null;
      if (usersData && Array.isArray(usersData)) {
        for (const user of usersData) {
          try {
            const existing = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
            if (existing.length === 0) {
              await db.insert(users).values({
                id: user.id,
                email: user.email,
                name: user.name,
                profileImageUrl: user.profileImageUrl,
                role: user.role || "general",
                tier: user.tier || "free",
                provider: user.provider || "google",
              });
              results.success.push(`User: ${user.email}`);
            } else {
              results.skipped.push(`User exists: ${user.email}`);
            }
            // Find an admin user to use as default
            if (user.role === "admin" && !defaultAdminId) {
              defaultAdminId = user.id;
            }
          } catch (e: any) {
            results.errors.push(`User ${user.email}: ${e.message}`);
          }
        }
      }
      
      // If no admin found, get the first admin from DB
      if (!defaultAdminId) {
        const admins = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
        if (admins.length > 0) {
          defaultAdminId = admins[0].id;
        }
      }
      
      // Helper function to parse PostgreSQL array string format like "{a,b,c}" to array
      const parsePgArray = (val: any): any[] => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        if (typeof val === 'string') {
          // Handle PostgreSQL array format: "{item1,item2,item3}"
          if (val.startsWith('{') && val.endsWith('}')) {
            const inner = val.slice(1, -1);
            if (!inner) return [];
            // Split by comma but respect quoted strings
            return inner.split(',').map(s => s.trim().replace(/^"|"$/g, ''));
          }
          // Try JSON parse
          try {
            const parsed = JSON.parse(val);
            return Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            return [];
          }
        }
        return [];
      };
      
      // Helper to parse JSON object from string
      const parseJsonObj = (val: any): any => {
        if (!val) return null;
        if (typeof val === 'object') return val;
        if (typeof val === 'string') {
          // Handle empty PostgreSQL object "{}"
          if (val === '{}') return null;
          try {
            return JSON.parse(val);
          } catch (e) {
            return null;
          }
        }
        return null;
      };
      
      // Migrate business registrations (JSON uses snake_case field names)
      const businessData = readJsonFile("business_registrations.json");
      if (businessData && Array.isArray(businessData)) {
        for (const biz of businessData) {
          try {
            const existing = await db.select().from(businessRegistrations).where(eq(businessRegistrations.id, biz.id)).limit(1);
            // Use snake_case field names from JSON
            const userId = biz.user_id || defaultAdminId;
            const categoryId = biz.category_id || "massage";
            const businessOrigin = biz.business_origin || "korean";
            
            // Get array/object fields (new JSON format is already proper JS arrays/objects)
            // Mapping: JSON field → schema field
            // services → services, menu_items → menuItems, business_hours → businessHours
            const galleryImages = Array.isArray(biz.gallery_images) ? biz.gallery_images : [];
            const services = Array.isArray(biz.services) ? biz.services : [];
            const menuItems = Array.isArray(biz.menu_items) ? biz.menu_items : [];
            const businessHours = (biz.business_hours && typeof biz.business_hours === 'object') ? biz.business_hours : null;
            const alerts = Array.isArray(biz.alerts) ? biz.alerts : [];
            
            if (existing.length === 0) {
              // Insert new business
              if (!userId) {
                results.errors.push(`Business ${biz.name}: No valid userId and no admin user found`);
                continue;
              }
              if (!biz.name) {
                results.errors.push(`Business: name is null, skipping`);
                continue;
              }
              // Parse latitude/longitude safely
              let lat = null, lng = null;
              try {
                if (biz.latitude) lat = parseFloat(String(biz.latitude));
                if (biz.longitude) lng = parseFloat(String(biz.longitude));
                if (isNaN(lat as number)) lat = null;
                if (isNaN(lng as number)) lng = null;
              } catch (e) {}
              
              await db.insert(businessRegistrations).values({
                id: biz.id,
                userId: userId,
                name: biz.name,
                categoryId: categoryId,
                subcategoryId: biz.subcategory_id || null,
                businessOrigin: businessOrigin,
                description: biz.description,
                phone: biz.phone,
                kakaoUrl: biz.kakao_url,
                website: biz.website,
                address: biz.address,
                mapUrl: biz.map_url,
                gpsLocation: biz.gps_location,
                latitude: lat,
                longitude: lng,
                mainImage: biz.main_image,
                galleryImages: galleryImages.length > 0 ? galleryImages : null,
                services: services.length > 0 ? services : null,
                menuTitle: biz.menu_title,
                menuItems: menuItems.length > 0 ? menuItems : null,
                businessHours: businessHours,
                alerts: alerts.length > 0 ? alerts : null,
                status: biz.status || "approved",
                rejectionReason: biz.rejection_reason,
                isActive: biz.is_active ?? true,
                isFeatured: biz.is_featured ?? false,
                isPremium: biz.is_premium ?? false,
                isPaid: biz.is_paid ?? false,
                order: biz.order || 0,
                viewCount: biz.view_count || 0,
                approvedAt: biz.approved_at ? new Date(biz.approved_at) : null,
                approvedBy: biz.approved_by,
                createdAt: biz.created_at ? new Date(biz.created_at) : new Date(),
                updatedAt: biz.updated_at ? new Date(biz.updated_at) : new Date(),
              });
              results.success.push(`Business: ${biz.name} (sub: ${biz.subcategory_id})`);
            } else {
              // Parse lat/lng for update too
              let lat = null, lng = null;
              try {
                if (biz.latitude) lat = parseFloat(String(biz.latitude));
                if (biz.longitude) lng = parseFloat(String(biz.longitude));
                if (isNaN(lat as number)) lat = null;
                if (isNaN(lng as number)) lng = null;
              } catch (e) {}
              
              // Update ALL fields for existing business using correct schema field names
              await db.update(businessRegistrations)
                .set({ 
                  businessOrigin: businessOrigin,
                  categoryId: categoryId,
                  subcategoryId: biz.subcategory_id || null,
                  name: biz.name || existing[0].name,
                  description: biz.description,
                  phone: biz.phone,
                  kakaoUrl: biz.kakao_url,
                  website: biz.website,
                  address: biz.address,
                  mapUrl: biz.map_url,
                  gpsLocation: biz.gps_location,
                  latitude: lat,
                  longitude: lng,
                  mainImage: biz.main_image,
                  galleryImages: galleryImages.length > 0 ? galleryImages : null,
                  services: services.length > 0 ? services : null,
                  menuTitle: biz.menu_title,
                  menuItems: menuItems.length > 0 ? menuItems : null,
                  businessHours: businessHours,
                  alerts: alerts.length > 0 ? alerts : null,
                  status: biz.status || "approved",
                  rejectionReason: biz.rejection_reason,
                  isActive: biz.is_active ?? true,
                  isFeatured: biz.is_featured ?? false,
                  isPremium: biz.is_premium ?? false,
                  isPaid: biz.is_paid ?? false,
                  order: biz.order || 0,
                  viewCount: biz.view_count || 0,
                  updatedAt: new Date(),
                })
                .where(eq(businessRegistrations.id, biz.id));
              results.skipped.push(`Business updated: ${biz.name} -> services: ${services.length}, menu: ${menuItems.length}`);
            }
          } catch (e: any) {
            results.errors.push(`Business ${biz.name}: ${e.message}`);
          }
        }
      }
      
      // Migrate premium guides
      const guidesData = readJsonFile("premium_guides.json");
      if (guidesData && Array.isArray(guidesData)) {
        for (const guide of guidesData) {
          try {
            const existing = await db.select().from(premiumGuides).where(eq(premiumGuides.id, guide.id)).limit(1);
            if (existing.length === 0) {
              await db.insert(premiumGuides).values({
                id: guide.id,
                title: guide.title,
                subtitle: guide.subtitle,
                description: guide.description,
                category: guide.category,
                icon: guide.icon,
                coverImage: guide.coverImage,
                sortOrder: guide.sortOrder || 0,
                isPublished: guide.isPublished ?? true,
              });
              results.success.push(`Premium Guide: ${guide.title}`);
            } else {
              results.skipped.push(`Premium Guide exists: ${guide.title}`);
            }
          } catch (e: any) {
            results.errors.push(`Premium Guide ${guide.title}: ${e.message}`);
          }
        }
      }
      
      res.json({
        message: "Migration completed",
        summary: {
          successful: results.success.length,
          skipped: results.skipped.length,
          errors: results.errors.length,
        },
        details: results,
      });
    } catch (error: any) {
      console.error("Migration failed:", error);
      res.status(500).json({ error: "Migration failed", details: error.message });
    }
  });

  // Disabled: admin accounts must be created explicitly, never by a logged-in user self-promotion.
  app.post("/api/dev/promote-to-admin", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    res.status(404).json({ error: "Not found" });
  });


  // Admin: Set user password (for users without passwords after data migration)
  app.post("/api/admin/users/:userId/set-password", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { userId } = req.params;
      const { password } = req.body;
      
      if (!password) {
        return res.status(400).json({ error: "비밀번호를 입력해주세요." });
      }
      
      // Validate password strength - same rules as registration
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }
      
      const hashedPassword = hashPassword(password);
      const updated = await storage.updateUserPassword(userId, hashedPassword);
      
      if (!updated) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      }
      
      // Send notification email
      const user = await storage.getUser(userId);
      if (user?.email) {
        const emailResult = await sendPasswordSetNotification(user.email, user.name || user.email);
        if (!emailResult.success) {
          console.error(`Failed to send password set notification to ${user.email}:`, emailResult.error);
        }
      }
      
      res.json({ success: true, message: "비밀번호가 성공적으로 설정되었습니다." });
    } catch (error) {
      console.error("Admin set password error:", error);
      res.status(500).json({ error: "비밀번호 설정 중 오류가 발생했습니다." });
    }
  });

  // User: Check if password change is recommended (90 days policy)
  app.get("/api/auth/password-status", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "인증이 필요합니다." });
      }
      
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      }
      
      // If user has no password (OAuth only), no reminder needed
      if (!user.password) {
        return res.json({ 
          needsPasswordChange: false, 
          hasPassword: false,
          reason: "oauth_user" 
        });
      }
      
      res.json({
        needsPasswordChange: false,
        hasPassword: !!user.password,
        reason: "disabled"
      });
    } catch (error) {
      console.error("Password status check error:", error);
      res.status(500).json({ error: "비밀번호 상태 확인 중 오류가 발생했습니다." });
    }
  });

  // User: Dismiss password change reminder (keep current password)
  app.post("/api/auth/password-reminder-dismiss", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "인증이 필요합니다." });
      }
      
      await storage.updatePasswordChangeReminder(req.user.id);
      res.json({ success: true, message: "알림이 해제되었습니다. 6개월 후 다시 알려드립니다." });
    } catch (error) {
      console.error("Password reminder dismiss error:", error);
      res.status(500).json({ error: "알림 해제 중 오류가 발생했습니다." });
    }
  });

  // User: Change own password
  app.post("/api/auth/change-password", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "인증이 필요합니다." });
      }
      
      const { currentPassword, newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 8) {
        return res.status(400).json({ error: "새 비밀번호는 최소 8자 이상이어야 합니다." });
      }
      
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "사용자를 찾을 수 없습니다." });
      }
      
      // If user has an existing password, verify current password
      if (user.password) {
        if (!currentPassword) {
          return res.status(400).json({ error: "현재 비밀번호를 입력해주세요." });
        }
        
        const hashedCurrentPassword = hashPassword(currentPassword);
        if (hashedCurrentPassword !== user.password) {
          return res.status(401).json({ error: "현재 비밀번호가 올바르지 않습니다." });
        }
      }
      
      // Validate new password strength
      const passwordValidation = validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({ error: passwordValidation.message });
      }
      
      const hashedNewPassword = hashPassword(newPassword);
      await storage.updateUserPassword(req.user.id, hashedNewPassword);
      
      res.json({ success: true, message: "비밀번호가 성공적으로 변경되었습니다." });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ error: "비밀번호 변경 중 오류가 발생했습니다." });
    }
  });

  // Admin: Get all business profiles with pagination and filtering
  app.get("/api/admin/businesses", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { businessProfiles, users } = await import("@shared/schema");
      const { sql, ilike, eq, and } = await import("drizzle-orm");
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || "";
      const verifiedFilter = req.query.verified as string;
      
      const offset = (page - 1) * limit;
      const conditions = [];
      
      if (search) {
        conditions.push(ilike(businessProfiles.businessName, `%${search}%`));
      }
      
      if (verifiedFilter === "true") {
        conditions.push(eq(businessProfiles.verified, true));
      } else if (verifiedFilter === "false") {
        conditions.push(eq(businessProfiles.verified, false));
      }
      
      let countQuery = db.select({ count: sql<number>`count(*)` }).from(businessProfiles);
      if (conditions.length > 0) {
        countQuery = countQuery.where(and(...conditions)) as typeof countQuery;
      }
      const countResult = await countQuery;
      const total = Number(countResult[0]?.count || 0);
      
      let baseQuery = db.select({
        id: businessProfiles.id,
        userId: businessProfiles.userId,
        businessName: businessProfiles.businessName,
        placeIds: businessProfiles.placeIds,
        contactPhone: businessProfiles.contactPhone,
        contactEmail: businessProfiles.contactEmail,
        verified: businessProfiles.verified,
        createdAt: businessProfiles.createdAt,
        userDisplayName: users.displayName,
        userEmail: users.email,
      })
        .from(businessProfiles)
        .leftJoin(users, eq(businessProfiles.userId, users.id));
      
      if (conditions.length > 0) {
        baseQuery = baseQuery.where(and(...conditions)) as typeof baseQuery;
      }
      
      const businessList = await baseQuery
        .orderBy(sql`${businessProfiles.createdAt} desc`)
        .limit(limit)
        .offset(offset);
      
      const businesses = businessList.map(b => ({
        id: b.id,
        userId: b.userId,
        businessName: b.businessName,
        placeIds: b.placeIds,
        contactPhone: b.contactPhone,
        contactEmail: b.contactEmail,
        verified: b.verified,
        createdAt: b.createdAt,
        user: {
          displayName: b.userDisplayName,
          email: b.userEmail,
        },
      }));
      
      res.json({ businesses, total, page, limit });
    } catch (error) {
      console.error("Failed to fetch businesses:", error);
      res.status(500).json({ error: "Failed to fetch businesses" });
    }
  });

  // Admin: Verify/unverify business profile
  app.patch("/api/admin/businesses/:id/verify", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { businessProfiles } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      const { id } = req.params;
      const { verified } = req.body;
      
      const result = await db.update(businessProfiles)
        .set({ verified, updatedAt: new Date() })
        .where(eq(businessProfiles.id, id))
        .returning();
      
      if (result.length === 0) {
        return res.status(404).json({ error: "Business not found" });
      }
      
      res.json({ success: true, business: result[0] });
    } catch (error) {
      console.error("Failed to update business:", error);
      res.status(500).json({ error: "Failed to update business" });
    }
  });

  // Admin: Get all exchange profiles with pagination and filtering
  app.get("/api/admin/exchanges", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { exchangeProfiles, users } = await import("@shared/schema");
      const { sql, ilike, eq, and } = await import("drizzle-orm");
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || "";
      const verifiedFilter = req.query.verified as string;
      
      const offset = (page - 1) * limit;
      const conditions = [];
      
      if (search) {
        conditions.push(ilike(exchangeProfiles.shopName, `%${search}%`));
      }
      
      if (verifiedFilter === "true") {
        conditions.push(eq(exchangeProfiles.verified, true));
      } else if (verifiedFilter === "false") {
        conditions.push(eq(exchangeProfiles.verified, false));
      }
      
      let countQuery = db.select({ count: sql<number>`count(*)` }).from(exchangeProfiles);
      if (conditions.length > 0) {
        countQuery = countQuery.where(and(...conditions)) as typeof countQuery;
      }
      const countResult = await countQuery;
      const total = Number(countResult[0]?.count || 0);
      
      let baseQuery = db.select({
        id: exchangeProfiles.id,
        userId: exchangeProfiles.userId,
        shopName: exchangeProfiles.shopName,
        exchangeRateId: exchangeProfiles.exchangeRateId,
        verified: exchangeProfiles.verified,
        createdAt: exchangeProfiles.createdAt,
        userDisplayName: users.displayName,
        userEmail: users.email,
      })
        .from(exchangeProfiles)
        .leftJoin(users, eq(exchangeProfiles.userId, users.id));
      
      if (conditions.length > 0) {
        baseQuery = baseQuery.where(and(...conditions)) as typeof baseQuery;
      }
      
      const exchangeList = await baseQuery
        .orderBy(sql`${exchangeProfiles.createdAt} desc`)
        .limit(limit)
        .offset(offset);
      
      const exchanges = exchangeList.map(e => ({
        id: e.id,
        userId: e.userId,
        shopName: e.shopName,
        exchangeRateId: e.exchangeRateId,
        verified: e.verified,
        createdAt: e.createdAt,
        user: {
          displayName: e.userDisplayName,
          email: e.userEmail,
        },
      }));
      
      res.json({ exchanges, total, page, limit });
    } catch (error) {
      console.error("Failed to fetch exchanges:", error);
      res.status(500).json({ error: "Failed to fetch exchanges" });
    }
  });

  // Admin: Verify/unverify exchange profile
  app.patch("/api/admin/exchanges/:id/verify", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { exchangeProfiles } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      const { id } = req.params;
      const { verified } = req.body;
      
      const result = await db.update(exchangeProfiles)
        .set({ verified, updatedAt: new Date() })
        .where(eq(exchangeProfiles.id, id))
        .returning();
      
      if (result.length === 0) {
        return res.status(404).json({ error: "Exchange not found" });
      }
      
      res.json({ success: true, exchange: result[0] });
    } catch (error) {
      console.error("Failed to update exchange:", error);
      res.status(500).json({ error: "Failed to update exchange" });
    }
  });

  // ============================================
  // Admin: Category Management
  // ============================================

  // Admin: Get all categories (flat list for management)
  app.get("/api/admin/categories", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const origin = req.query.origin as string;
      
      // Filter by origin if specified, otherwise return all
      let allCategories;
      if (origin) {
        allCategories = await db.select().from(categories)
          .where(eq(categories.businessOrigin, origin))
          .orderBy(asc(categories.level), asc(categories.sortOrder));
      } else {
        allCategories = await db.select().from(categories)
          .orderBy(asc(categories.level), asc(categories.sortOrder));
      }
      res.json({ categories: allCategories, total: allCategories.length });
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Admin: Create category
  app.post("/api/admin/categories", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id, name, icon, parentId, level, sortOrder, isActive, businessOrigin } = req.body;
      
      if (!id || !name) {
        return res.status(400).json({ error: "ID and name are required" });
      }
      
      // Check if category already exists
      const [existing] = await db.select().from(categories).where(eq(categories.id, id));
      if (existing) {
        return res.status(400).json({ error: "Category with this ID already exists" });
      }
      
      const [newCategory] = await db.insert(categories).values({
        id,
        name,
        icon: icon || null,
        parentId: parentId || null,
        level: level || (parentId ? 2 : 1),
        sortOrder: sortOrder || 0,
        isActive: isActive !== false,
        businessOrigin: businessOrigin || "korean",
      }).returning();
      
      res.json({ success: true, category: newCategory });
    } catch (error) {
      console.error("Failed to create category:", error);
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  // Admin: Update category
  app.patch("/api/admin/categories/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { name, icon, parentId, level, sortOrder, isActive } = req.body;
      
      const [existing] = await db.select().from(categories).where(eq(categories.id, id));
      if (!existing) {
        return res.status(404).json({ error: "Category not found" });
      }
      
      const updateData: any = { updatedAt: new Date() };
      if (name !== undefined) updateData.name = name;
      if (icon !== undefined) updateData.icon = icon;
      if (parentId !== undefined) updateData.parentId = parentId;
      if (level !== undefined) updateData.level = level;
      if (sortOrder !== undefined) updateData.sortOrder = sortOrder;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(categories)
        .set(updateData)
        .where(eq(categories.id, id))
        .returning();
      
      apiCache.invalidate('categories:');
      res.json({ success: true, category: updated });
    } catch (error) {
      console.error("Failed to update category:", error);
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  // Admin: Delete category
  app.delete("/api/admin/categories/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      
      // Check if category has ACTIVE children only (inactive children are already soft-deleted)
      const activeChildren = await db.select({ id: categories.id }).from(categories)
        .where(and(eq(categories.parentId, id), eq(categories.isActive, true)));
      if (activeChildren.length > 0) {
        return res.status(400).json({ error: "Cannot delete category with subcategories. Delete subcategories first." });
      }
      
      // Check if any businesses are using this category
      const linkedBusinesses = await db.select({ id: businessRegistrations.id }).from(businessRegistrations).where(
        or(
          eq(businessRegistrations.categoryId, id),
          eq(businessRegistrations.subcategoryId, id)
        )
      );
      if (linkedBusinesses.length > 0) {
        return res.status(400).json({ 
          error: `이 카테고리에 ${linkedBusinesses.length}개의 업소가 등록되어 있습니다. 먼저 해당 업소들의 카테고리를 변경해주세요.` 
        });
      }
      
      // Soft delete: set isActive = false instead of actually deleting
      // This prevents the seed/migration from re-creating the category on next deployment
      const [updated] = await db.update(categories)
        .set({ isActive: false })
        .where(eq(categories.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Category not found" });
      }
      
      apiCache.invalidate('categories:');
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete category:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // Admin: Get content (destinations, restaurants, accommodations)
  app.get("/api/admin/content", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { destinations, restaurants, accommodations } = await import("@shared/schema");
      const { sql, ilike } = await import("drizzle-orm");
      
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || "";
      const type = (req.query.type as string) || "destinations";
      
      const offset = (page - 1) * limit;
      
      let table: typeof destinations | typeof restaurants | typeof accommodations;
      switch (type) {
        case "restaurants":
          table = restaurants;
          break;
        case "accommodations":
          table = accommodations;
          break;
        default:
          table = destinations;
      }
      
      let countQuery = db.select({ count: sql<number>`count(*)` }).from(table);
      if (search) {
        countQuery = countQuery.where(ilike(table.name, `%${search}%`)) as typeof countQuery;
      }
      const countResult = await countQuery;
      const total = Number(countResult[0]?.count || 0);
      
      let itemQuery = db.select().from(table);
      if (search) {
        itemQuery = itemQuery.where(ilike(table.name, `%${search}%`)) as typeof itemQuery;
      }
      
      const items = await itemQuery
        .orderBy(sql`id desc`)
        .limit(limit)
        .offset(offset);
      
      res.json({ items, total, page, limit });
    } catch (error) {
      console.error("Failed to fetch content:", error);
      res.status(500).json({ error: "Failed to fetch content" });
    }
  });

  // Admin: Create content
  app.post("/api/admin/content/:type", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { destinations, restaurants, accommodations } = await import("@shared/schema");
      
      const { type } = req.params;
      const { name, nameKo, description, descriptionKo, imageUrl, address, rating, category, priceRange } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }
      
      let table: typeof destinations | typeof restaurants | typeof accommodations;
      switch (type) {
        case "restaurants":
          table = restaurants;
          break;
        case "accommodations":
          table = accommodations;
          break;
        default:
          table = destinations;
      }
      
      const insertData: any = {
        name,
        nameKo: nameKo || null,
        description: description || "",
        descriptionKo: descriptionKo || null,
        imageUrl: imageUrl || "",
        address: address || null,
        rating: rating ? parseFloat(rating) : null,
        category: category || null,
      };
      
      if (type === "restaurants" || type === "accommodations") {
        insertData.priceRange = priceRange || null;
      }
      
      const result = await db.insert(table).values(insertData).returning();
      res.json({ success: true, item: result[0] });
    } catch (error) {
      console.error("Failed to create content:", error);
      res.status(500).json({ error: "Failed to create content" });
    }
  });

  // Admin: Update content
  app.patch("/api/admin/content/:type/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { destinations, restaurants, accommodations } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      const { type, id } = req.params;
      const { name, nameKo, description, descriptionKo, imageUrl, address, rating, category, priceRange } = req.body;
      
      let table: typeof destinations | typeof restaurants | typeof accommodations;
      switch (type) {
        case "restaurants":
          table = restaurants;
          break;
        case "accommodations":
          table = accommodations;
          break;
        default:
          table = destinations;
      }
      
      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (nameKo !== undefined) updateData.nameKo = nameKo || null;
      if (description !== undefined) updateData.description = description;
      if (descriptionKo !== undefined) updateData.descriptionKo = descriptionKo || null;
      if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
      if (address !== undefined) updateData.address = address || null;
      if (rating !== undefined) updateData.rating = rating ? parseFloat(rating) : null;
      if (category !== undefined) updateData.category = category || null;
      if ((type === "restaurants" || type === "accommodations") && priceRange !== undefined) {
        updateData.priceRange = priceRange || null;
      }
      
      const result = await db.update(table)
        .set(updateData)
        .where(eq(table.id, parseInt(id)))
        .returning();
      
      if (result.length === 0) {
        return res.status(404).json({ error: "Content not found" });
      }
      
      res.json({ success: true, item: result[0] });
    } catch (error) {
      console.error("Failed to update content:", error);
      res.status(500).json({ error: "Failed to update content" });
    }
  });

  // Admin: Delete content
  app.delete("/api/admin/content/:type/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { destinations, restaurants, accommodations } = await import("@shared/schema");
      const { eq } = await import("drizzle-orm");
      
      const { type, id } = req.params;
      
      let table: typeof destinations | typeof restaurants | typeof accommodations;
      switch (type) {
        case "restaurants":
          table = restaurants;
          break;
        case "accommodations":
          table = accommodations;
          break;
        default:
          table = destinations;
      }
      
      const result = await db.delete(table)
        .where(eq(table.id, parseInt(id)))
        .returning();
      
      if (result.length === 0) {
        return res.status(404).json({ error: "Content not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete content:", error);
      res.status(500).json({ error: "Failed to delete content" });
    }
  });

  // ============ PREMIUM GUIDES API (Text-based content with media) ============
  
  // Get all premium guides
  app.get("/api/admin/premium-guides", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { guideType, categoryId, isActive, page = "1", limit = "20" } = req.query;
      const result = await storage.getPremiumGuides({
        guideType: guideType as string,
        categoryId: categoryId as string,
        isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
      
      // Fetch author info for each guide
      const guidesWithAuthor = await Promise.all(
        result.guides.map(async (guide: any) => {
          if (guide.authorId) {
            const author = await storage.getUser(guide.authorId);
            return {
              ...guide,
              authorName: author?.displayName || "관리자",
            };
          }
          return { ...guide, authorName: "관리자" };
        })
      );
      
      res.json({ ...result, guides: guidesWithAuthor });
    } catch (error) {
      console.error("Failed to fetch premium guides:", error);
      res.status(500).json({ error: "Failed to fetch premium guides" });
    }
  });

  // Get single premium guide
  app.get("/api/admin/premium-guides/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const guide = await storage.getPremiumGuide(req.params.id);
      if (!guide) {
        return res.status(404).json({ error: "Guide not found" });
      }
      
      // Add author info
      let authorName = "관리자";
      if ((guide as any).authorId) {
        const author = await storage.getUser((guide as any).authorId);
        authorName = author?.displayName || "관리자";
      }
      
      res.json({ ...guide, authorName });
    } catch (error) {
      console.error("Failed to fetch premium guide:", error);
      res.status(500).json({ error: "Failed to fetch premium guide" });
    }
  });

  // Create premium guide
  app.post("/api/admin/premium-guides", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const guideData: InsertPremiumGuide = {
        authorId: req.user?.id, // Save the author's ID
        guideType: req.body.guideType,
        title: req.body.title,
        subtitle: req.body.subtitle,
        content: req.body.content,
        summary: req.body.summary,
        coverImage: req.body.coverImage,
        images: req.body.images || [],
        videos: req.body.videos || [],
        duration: req.body.duration,
        difficulty: req.body.difficulty,
        highlights: req.body.highlights || [],
        locations: req.body.locations,
        tags: req.body.tags || [],
        order: req.body.order || 0,
        isActive: req.body.isActive ?? true,
        isPremiumOnly: req.body.isPremiumOnly ?? true,
        categoryId: req.body.categoryId,
      };
      
      const guide = await storage.createPremiumGuide(guideData);
      res.json({ success: true, guide });
    } catch (error) {
      console.error("Failed to create premium guide:", error);
      res.status(500).json({ error: "Failed to create premium guide" });
    }
  });

  // Update premium guide
  app.patch("/api/admin/premium-guides/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updateData: Partial<InsertPremiumGuide> = {};
      
      if (req.body.guideType !== undefined) updateData.guideType = req.body.guideType;
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.subtitle !== undefined) updateData.subtitle = req.body.subtitle;
      if (req.body.content !== undefined) updateData.content = req.body.content;
      if (req.body.summary !== undefined) updateData.summary = req.body.summary;
      if (req.body.coverImage !== undefined) updateData.coverImage = req.body.coverImage;
      if (req.body.images !== undefined) updateData.images = req.body.images;
      if (req.body.videos !== undefined) updateData.videos = req.body.videos;
      if (req.body.duration !== undefined) updateData.duration = req.body.duration;
      if (req.body.difficulty !== undefined) updateData.difficulty = req.body.difficulty;
      if (req.body.highlights !== undefined) updateData.highlights = req.body.highlights;
      if (req.body.locations !== undefined) updateData.locations = req.body.locations;
      if (req.body.tags !== undefined) updateData.tags = req.body.tags;
      if (req.body.order !== undefined) updateData.order = req.body.order;
      if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;
      if (req.body.isPremiumOnly !== undefined) updateData.isPremiumOnly = req.body.isPremiumOnly;
      if (req.body.categoryId !== undefined) updateData.categoryId = req.body.categoryId;
      
      const guide = await storage.updatePremiumGuide(req.params.id, updateData);
      if (!guide) {
        return res.status(404).json({ error: "Guide not found" });
      }
      res.json({ success: true, guide });
    } catch (error) {
      console.error("Failed to update premium guide:", error);
      res.status(500).json({ error: "Failed to update premium guide" });
    }
  });

  // Delete premium guide
  app.delete("/api/admin/premium-guides/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const deleted = await storage.deletePremiumGuide(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Guide not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete premium guide:", error);
      res.status(500).json({ error: "Failed to delete premium guide" });
    }
  });

  // Public endpoint for viewing guides (with access control)
  app.get("/api/premium-guides", async (req: Request, res: Response) => {
    try {
      const { guideType, page = "1", limit = "20" } = req.query;
      const result = await storage.getPremiumGuides({
        guideType: guideType as string,
        isActive: true,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      });
      
      // Fetch author info for each guide
      const guidesWithAuthor = await Promise.all(
        result.guides.map(async (guide: any) => {
          if (guide.authorId) {
            const author = await storage.getUser(guide.authorId);
            return {
              ...guide,
              authorName: author?.displayName || "관리자",
            };
          }
          return { ...guide, authorName: "관리자" };
        })
      );
      
      res.json({ ...result, guides: guidesWithAuthor });
    } catch (error) {
      console.error("Failed to fetch premium guides:", error);
      res.status(500).json({ error: "Failed to fetch premium guides" });
    }
  });

  // Public endpoint for viewing single guide
  app.get("/api/premium-guides/:id", async (req: Request, res: Response) => {
    try {
      const guide = await storage.getPremiumGuide(req.params.id);
      if (!guide) {
        return res.status(404).json({ error: "Guide not found" });
      }
      
      // Check if user can view inactive guides (admin/premium users)
      const sessionId = req.cookies?.session_id;
      let canViewInactive = false;
      
      if (sessionId) {
        const session = await storage.getSession(sessionId);
        if (session && session.userId) {
          const user = await storage.getUser(session.userId);
          if (user && (user.role === 'admin' || user.role === 'subadmin' || user.tier === 'premium' || user.tier === 'admin')) {
            canViewInactive = true;
          }
        }
      }
      
      if (!guide.isActive && !canViewInactive) {
        return res.status(404).json({ error: "Guide not found" });
      }
      
      // Increment view count
      await storage.incrementGuideViewCount(req.params.id);
      
      // Add author info
      let authorName = "관리자";
      if ((guide as any).authorId) {
        const author = await storage.getUser((guide as any).authorId);
        authorName = author?.displayName || "관리자";
      }
      
      res.json({ ...guide, authorName });
    } catch (error) {
      console.error("Failed to fetch premium guide:", error);
      res.status(500).json({ error: "Failed to fetch premium guide" });
    }
  });

  // ============ ADMIN PREMIUM CONTENT CRUD ============

  // Get all premium categories (admin)
  app.get("/api/admin/premium-categories", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const categories = await db.select().from(premiumCategories).orderBy(asc(premiumCategories.order));
      res.json(categories);
    } catch (error) {
      console.error("Failed to fetch premium categories:", error);
      res.status(500).json({ error: "Failed to fetch premium categories" });
    }
  });

  // Get single premium category (admin)
  app.get("/api/admin/premium-categories/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const [category] = await db.select().from(premiumCategories).where(eq(premiumCategories.id, req.params.id));
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      // Also get items for this category
      const items = await db.select().from(premiumItems).where(eq(premiumItems.categoryId, req.params.id)).orderBy(asc(premiumItems.order));
      res.json({ ...category, items });
    } catch (error) {
      console.error("Failed to fetch premium category:", error);
      res.status(500).json({ error: "Failed to fetch premium category" });
    }
  });

  // Update premium category (admin)
  app.patch("/api/admin/premium-categories/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, icon, section, isSpecialLink, linkTo, linkType, isRestaurantList, restaurantCategories, isCommunicationCard, cardCategories, order, isActive } = req.body;
      
      const updateData: Record<string, any> = {};
      if (title !== undefined) updateData.title = title;
      if (icon !== undefined) updateData.icon = icon;
      if (section !== undefined) updateData.section = section;
      if (isSpecialLink !== undefined) updateData.isSpecialLink = isSpecialLink;
      if (linkTo !== undefined) updateData.linkTo = linkTo;
      if (linkType !== undefined) updateData.linkType = linkType;
      if (isRestaurantList !== undefined) updateData.isRestaurantList = isRestaurantList;
      if (restaurantCategories !== undefined) updateData.restaurantCategories = restaurantCategories;
      if (isCommunicationCard !== undefined) updateData.isCommunicationCard = isCommunicationCard;
      if (cardCategories !== undefined) updateData.cardCategories = cardCategories;
      if (order !== undefined) updateData.order = order;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(premiumCategories)
        .set(updateData)
        .where(eq(premiumCategories.id, req.params.id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ success: true, category: updated });
    } catch (error) {
      console.error("Failed to update premium category:", error);
      res.status(500).json({ error: "Failed to update premium category" });
    }
  });

  // Get all premium items (admin)
  app.get("/api/admin/premium-items", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      if (categoryId) {
        const items = await db.select().from(premiumItems).where(eq(premiumItems.categoryId, categoryId)).orderBy(asc(premiumItems.order));
        res.json(items);
      } else {
        const items = await db.select().from(premiumItems).orderBy(asc(premiumItems.order));
        res.json(items);
      }
    } catch (error) {
      console.error("Failed to fetch premium items:", error);
      res.status(500).json({ error: "Failed to fetch premium items" });
    }
  });

  // Create premium item (admin)
  app.post("/api/admin/premium-items", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { categoryId, title, description, order } = req.body;
      if (!categoryId || !title) {
        return res.status(400).json({ error: "categoryId and title are required" });
      }
      
      const [item] = await db.insert(premiumItems).values({
        categoryId,
        title,
        description: description || "",
        order: order || 0,
        isActive: true
      }).returning();
      
      res.json({ success: true, item });
    } catch (error) {
      console.error("Failed to create premium item:", error);
      res.status(500).json({ error: "Failed to create premium item" });
    }
  });

  // Update premium item (admin)
  app.patch("/api/admin/premium-items/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, description, order, isActive } = req.body;
      
      const updateData: Record<string, any> = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (order !== undefined) updateData.order = order;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(premiumItems)
        .set(updateData)
        .where(eq(premiumItems.id, req.params.id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json({ success: true, item: updated });
    } catch (error) {
      console.error("Failed to update premium item:", error);
      res.status(500).json({ error: "Failed to update premium item" });
    }
  });

  // Delete premium item (admin)
  app.delete("/api/admin/premium-items/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const [deleted] = await db.delete(premiumItems).where(eq(premiumItems.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete premium item:", error);
      res.status(500).json({ error: "Failed to delete premium item" });
    }
  });

  // Get section filters (admin)
  app.get("/api/admin/premium-section-filters", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const filters = await db.select().from(premiumSectionFilters).orderBy(asc(premiumSectionFilters.order));
      res.json(filters);
    } catch (error) {
      console.error("Failed to fetch section filters:", error);
      res.status(500).json({ error: "Failed to fetch section filters" });
    }
  });

  // Update section filter (admin)
  app.patch("/api/admin/premium-section-filters/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, icon, order, isActive } = req.body;
      
      const updateData: Record<string, any> = {};
      if (name !== undefined) updateData.name = name;
      if (icon !== undefined) updateData.icon = icon;
      if (order !== undefined) updateData.order = order;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(premiumSectionFilters)
        .set(updateData)
        .where(eq(premiumSectionFilters.id, req.params.id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Filter not found" });
      }
      res.json({ success: true, filter: updated });
    } catch (error) {
      console.error("Failed to update section filter:", error);
      res.status(500).json({ error: "Failed to update section filter" });
    }
  });

  // Get korean restaurants (admin)
  app.get("/api/admin/premium-korean-restaurants", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const restaurants = await db.select().from(premiumKoreanRestaurants).orderBy(asc(premiumKoreanRestaurants.order));
      res.json(restaurants);
    } catch (error) {
      console.error("Failed to fetch korean restaurants:", error);
      res.status(500).json({ error: "Failed to fetch korean restaurants" });
    }
  });

  // Create korean restaurant (admin)
  app.post("/api/admin/premium-korean-restaurants", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, menu, category, mapUrl, badge, order } = req.body;
      if (!name) {
        return res.status(400).json({ error: "name is required" });
      }
      
      const [restaurant] = await db.insert(premiumKoreanRestaurants).values({
        name,
        menu: menu || null,
        category: category || null,
        mapUrl: mapUrl || null,
        badge: badge || null,
        order: order || 0,
        isActive: true
      }).returning();
      
      res.json({ success: true, restaurant });
    } catch (error) {
      console.error("Failed to create korean restaurant:", error);
      res.status(500).json({ error: "Failed to create korean restaurant" });
    }
  });

  // Update korean restaurant (admin)
  app.patch("/api/admin/premium-korean-restaurants/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, menu, category, mapUrl, badge, order, isActive } = req.body;
      
      const updateData: Record<string, any> = {};
      if (name !== undefined) updateData.name = name;
      if (menu !== undefined) updateData.menu = menu;
      if (category !== undefined) updateData.category = category;
      if (mapUrl !== undefined) updateData.mapUrl = mapUrl;
      if (badge !== undefined) updateData.badge = badge;
      if (order !== undefined) updateData.order = order;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(premiumKoreanRestaurants)
        .set(updateData)
        .where(eq(premiumKoreanRestaurants.id, req.params.id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Restaurant not found" });
      }
      res.json({ success: true, restaurant: updated });
    } catch (error) {
      console.error("Failed to update korean restaurant:", error);
      res.status(500).json({ error: "Failed to update korean restaurant" });
    }
  });

  // Delete korean restaurant (admin)
  app.delete("/api/admin/premium-korean-restaurants/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const [deleted] = await db.delete(premiumKoreanRestaurants).where(eq(premiumKoreanRestaurants.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ error: "Restaurant not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete korean restaurant:", error);
      res.status(500).json({ error: "Failed to delete korean restaurant" });
    }
  });

  // Get communication cards (admin)
  app.get("/api/admin/communication-cards", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const category = req.query.category as string | undefined;
      if (category) {
        const cards = await db.select().from(communicationCards).where(eq(communicationCards.category, category)).orderBy(asc(communicationCards.order));
        res.json(cards);
      } else {
        const cards = await db.select().from(communicationCards).orderBy(asc(communicationCards.order));
        res.json(cards);
      }
    } catch (error) {
      console.error("Failed to fetch communication cards:", error);
      res.status(500).json({ error: "Failed to fetch communication cards" });
    }
  });

  // Create communication card (admin)
  app.post("/api/admin/communication-cards", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { category, korean, vietnamese, image, order } = req.body;
      if (!category || !korean || !vietnamese) {
        return res.status(400).json({ error: "category, korean, and vietnamese are required" });
      }
      
      const [card] = await db.insert(communicationCards).values({
        category,
        korean,
        vietnamese,
        image: image || null,
        order: order || 0,
        isActive: true
      }).returning();
      
      res.json({ success: true, card });
    } catch (error) {
      console.error("Failed to create communication card:", error);
      res.status(500).json({ error: "Failed to create communication card" });
    }
  });

  // Update communication card (admin)
  app.patch("/api/admin/communication-cards/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { category, korean, vietnamese, image, order, isActive } = req.body;
      
      const updateData: Record<string, any> = {};
      if (category !== undefined) updateData.category = category;
      if (korean !== undefined) updateData.korean = korean;
      if (vietnamese !== undefined) updateData.vietnamese = vietnamese;
      if (image !== undefined) updateData.image = image;
      if (order !== undefined) updateData.order = order;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(communicationCards)
        .set(updateData)
        .where(eq(communicationCards.id, req.params.id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json({ success: true, card: updated });
    } catch (error) {
      console.error("Failed to update communication card:", error);
      res.status(500).json({ error: "Failed to update communication card" });
    }
  });

  // Delete communication card (admin)
  app.delete("/api/admin/communication-cards/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const [deleted] = await db.delete(communicationCards).where(eq(communicationCards.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ error: "Card not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete communication card:", error);
      res.status(500).json({ error: "Failed to delete communication card" });
    }
  });

  // ============================================
  // Business Registration API (업소 소유자용)
  // ============================================

  // Get my business registrations (업소 소유자가 자신의 업소 목록 조회)
  app.get("/api/my-businesses", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const registrations = await storage.getBusinessRegistrationsByUserId(userId);
      res.json(registrations);
    } catch (error) {
      console.error("Failed to fetch my businesses:", error);
      res.status(500).json({ error: "Failed to fetch businesses" });
    }
  });

  // Get single business registration detail
  app.get("/api/my-businesses/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      if (registration.userId !== req.user!.id && req.user!.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }
      res.json(registration);
    } catch (error) {
      console.error("Failed to fetch business:", error);
      res.status(500).json({ error: "Failed to fetch business" });
    }
  });

  // Create business registration (업소 등록 요청)
  app.post("/api/my-businesses", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const {
        name, categoryId, subcategoryId, description,
        mainImage, galleryImages, services,
        menuTitle, menuItems,
        phone, kakaoUrl, kakaoChannelUrl, kakaoGroupUrl, zaloUrl, naverCafeUrl, youtubeUrl, website, deliverykUrl,
        address, mapUrl, latitude, longitude,
        businessHours, alerts
      } = req.body;

      if (!name || !categoryId) {
        return res.status(400).json({ error: "업소 이름과 카테고리는 필수입니다" });
      }

      // Validate description length (500자)
      if (description && description.length > 500) {
        return res.status(400).json({ error: "업소 설명은 500자를 초과할 수 없습니다" });
      }

      // Validate services (최대 8개, 각 10자)
      if (services && services.length > 8) {
        return res.status(400).json({ error: "서비스 배지는 최대 8개까지 등록 가능합니다" });
      }
      if (services && services.some((s: string) => s.length > 10)) {
        return res.status(400).json({ error: "서비스 배지는 각 10자 이내로 작성해주세요" });
      }

      // Validate menu items (최대 5개)
      if (menuItems && menuItems.length > 10) {
        return res.status(400).json({ error: "메뉴 항목은 최대 10개까지 등록 가능합니다" });
      }

      // Validate gallery images (최대 8장)
      if (galleryImages && galleryImages.length > 8) {
        return res.status(400).json({ error: "업소 사진은 최대 8장까지 업로드 가능합니다" });
      }

      const registration = await storage.createBusinessRegistration({
        userId,
        name,
        categoryId,
        subcategoryId: subcategoryId || null,
        description: description || null,
        mainImage: mainImage || null,
        galleryImages: galleryImages || null,
        services: services || null,
        menuTitle: menuTitle || null,
        menuItems: menuItems || null,
        phone: phone || null,
        kakaoUrl: kakaoUrl || null,
        kakaoChannelUrl: kakaoChannelUrl || null,
        kakaoGroupUrl: kakaoGroupUrl || null,
        zaloUrl: zaloUrl || null,
        naverCafeUrl: naverCafeUrl || null,
        youtubeUrl: youtubeUrl || null,
        website: website || null,
        deliverykUrl: deliverykUrl || null,
        address: address || null,
        mapUrl: mapUrl || null,
        latitude: latitude || null,
        longitude: longitude || null,
        businessHours: businessHours || null,
        alerts: alerts || null,
        status: "pending",
        isActive: true,
        isFeatured: false,
        order: 0,
      });

      apiCache.invalidate('businesses:');
      res.status(201).json(registration);
    } catch (error) {
      console.error("Failed to create business registration:", error);
      res.status(500).json({ error: "Failed to create business registration" });
    }
  });

  // Update business registration (업소 정보 수정)
  app.patch("/api/my-businesses/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      if (registration.userId !== req.user!.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const {
        name, categoryId, subcategoryId, description,
        mainImage, galleryImages, services,
        menuTitle, menuItems,
        phone, kakaoUrl, kakaoChannelUrl, kakaoGroupUrl, zaloUrl, naverCafeUrl, youtubeUrl, website, deliverykUrl,
        address, mapUrl, latitude, longitude,
        businessHours, alerts
      } = req.body;

      // Validate description length (500자)
      if (description && description.length > 500) {
        return res.status(400).json({ error: "업소 설명은 500자를 초과할 수 없습니다" });
      }

      // Validate services
      if (services && services.length > 8) {
        return res.status(400).json({ error: "서비스 배지는 최대 8개까지 등록 가능합니다" });
      }

      // Validate menu items
      if (menuItems && menuItems.length > 10) {
        return res.status(400).json({ error: "메뉴 항목은 최대 10개까지 등록 가능합니다" });
      }

      // Validate gallery images (최대 8장)
      if (galleryImages && galleryImages.length > 8) {
        return res.status(400).json({ error: "업소 사진은 최대 8장까지 업로드 가능합니다" });
      }

      // Helper to check if value is meaningfully set (not empty)
      const isSet = (val: any) => {
        if (val === undefined || val === null) return false;
        if (typeof val === 'string') return val.trim() !== '';
        if (Array.isArray(val)) return val.length > 0;
        if (typeof val === 'object') {
          // For businessHours, check if any field has value
          const values = Object.values(val);
          return values.some(v => v !== undefined && v !== null && v !== '');
        }
        return true;
      };
      
      const updateData: Record<string, any> = {};
      if (name !== undefined) updateData.name = name;
      if (categoryId !== undefined) updateData.categoryId = categoryId;
      if (subcategoryId !== undefined) updateData.subcategoryId = subcategoryId;
      if (description !== undefined) updateData.description = description;
      if (mainImage !== undefined) updateData.mainImage = mainImage;
      // For arrays and complex objects, only update if they have actual content
      // This prevents empty arrays/objects from overwriting existing data
      if (galleryImages !== undefined && isSet(galleryImages)) updateData.galleryImages = galleryImages;
      if (services !== undefined && isSet(services)) updateData.services = services;
      if (menuTitle !== undefined) updateData.menuTitle = menuTitle;
      if (menuItems !== undefined && isSet(menuItems)) updateData.menuItems = menuItems;
      if (phone !== undefined) updateData.phone = phone;
      if (kakaoUrl !== undefined) updateData.kakaoUrl = kakaoUrl;
      if (kakaoChannelUrl !== undefined) updateData.kakaoChannelUrl = kakaoChannelUrl;
      if (kakaoGroupUrl !== undefined) updateData.kakaoGroupUrl = kakaoGroupUrl;
      if (zaloUrl !== undefined) updateData.zaloUrl = zaloUrl;
      if (naverCafeUrl !== undefined) updateData.naverCafeUrl = naverCafeUrl;
      if (youtubeUrl !== undefined) updateData.youtubeUrl = youtubeUrl;
      if (website !== undefined) updateData.website = website;
      if (deliverykUrl !== undefined) updateData.deliverykUrl = deliverykUrl;
      if (address !== undefined) updateData.address = address;
      if (mapUrl !== undefined) updateData.mapUrl = mapUrl;
      if (latitude !== undefined) updateData.latitude = latitude;
      if (longitude !== undefined) updateData.longitude = longitude;
      if (businessHours !== undefined && isSet(businessHours)) updateData.businessHours = businessHours;
      if (alerts !== undefined && isSet(alerts)) updateData.alerts = alerts;

      const updated = await storage.updateBusinessRegistration(req.params.id, updateData);
      apiCache.invalidate('businesses:');
      res.json(updated);
    } catch (error) {
      console.error("Failed to update business:", error);
      res.status(500).json({ error: "Failed to update business" });
    }
  });

  // Delete business registration (업소 삭제 - 본인만)
  app.delete("/api/my-businesses/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      if (registration.userId !== req.user!.id && req.user!.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      await storage.deleteBusinessRegistration(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete business:", error);
      res.status(500).json({ error: "Failed to delete business" });
    }
  });

  // ============================================
  // Business Registration Admin API (관리자용)
  // ============================================

  // Get all business registrations (admin)
  app.get("/api/admin/business-registrations", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { status, categoryId, page, limit } = req.query;
      const result = await storage.getBusinessRegistrations({
        status: status as string,
        categoryId: categoryId as string,
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 1000, // Increased limit for admin view
      });
      res.json(result);
    } catch (error) {
      console.error("Failed to fetch business registrations:", error);
      res.status(500).json({ error: "Failed to fetch business registrations" });
    }
  });

  // Get pending business registrations count (admin)
  app.get("/api/admin/business-registrations/pending-count", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const result = await storage.getBusinessRegistrations({ status: "pending" });
      res.json({ count: result.total });
    } catch (error) {
      console.error("Failed to fetch pending count:", error);
      res.status(500).json({ error: "Failed to fetch pending count" });
    }
  });

  // Approve business registration (admin)
  app.post("/api/admin/business-registrations/:id/approve", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const adminId = req.user!.id;
      const registration = await storage.approveBusinessRegistration(req.params.id, adminId);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      
      // Update user role to 'business' and tier to 'premium' 
      const user = await storage.getUser(registration.userId);
      if (user) {
        const updates: any = {};
        if (user.role === "general") {
          updates.role = "business";
        }
        // 사업자회원은 자동으로 프리미엄 등급 부여
        if (user.tier !== "premium") {
          updates.tier = "premium";
        }
        if (Object.keys(updates).length > 0) {
          await storage.updateUser(registration.userId, updates);
        }
      }
      
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration });
    } catch (error: any) {
      console.error("Failed to approve business:", error);
      if (error.message?.includes("Cannot approve")) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to approve business" });
    }
  });

  // Reject business registration (admin)
  app.post("/api/admin/business-registrations/:id/reject", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const adminId = req.user!.id;
      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ error: "거절 사유를 입력해주세요" });
      }
      
      const registration = await storage.rejectBusinessRegistration(req.params.id, adminId, reason);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration });
    } catch (error: any) {
      console.error("Failed to reject business:", error);
      if (error.message?.includes("Cannot reject")) {
        return res.status(400).json({ error: error.message });
      }
      res.status(500).json({ error: "Failed to reject business" });
    }
  });

  // Toggle business featured status (admin)
  app.patch("/api/admin/business-registrations/:id/featured", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { isFeatured } = req.body;
      const updated = await storage.updateBusinessRegistration(req.params.id, { isFeatured });
      if (!updated) {
        return res.status(404).json({ error: "Business not found" });
      }
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration: updated });
    } catch (error) {
      console.error("Failed to toggle featured:", error);
      res.status(500).json({ error: "Failed to toggle featured status" });
    }
  });

  // Update business order (admin)
  app.patch("/api/admin/business-registrations/:id/order", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { order } = req.body;
      const updated = await storage.updateBusinessRegistration(req.params.id, { order });
      if (!updated) {
        return res.status(404).json({ error: "Business not found" });
      }
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration: updated });
    } catch (error) {
      console.error("Failed to update order:", error);
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  // Toggle business active status (admin)
  app.patch("/api/admin/business-registrations/:id/active", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { isActive } = req.body;
      const updated = await storage.updateBusinessRegistration(req.params.id, { isActive });
      if (!updated) {
        return res.status(404).json({ error: "Business not found" });
      }
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration: updated });
    } catch (error) {
      console.error("Failed to toggle active status:", error);
      res.status(500).json({ error: "Failed to toggle active status" });
    }
  });

  // Create new business registration (admin)
  app.post("/api/admin/business-registrations", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const adminId = req.user!.id;
      const data = req.body;
      
      // Auto-extract coordinates from mapUrl if provided
      if (data.mapUrl) {
        const coords = await extractCoordinatesFromMapUrl(data.mapUrl);
        if (coords) {
          data.latitude = coords.latitude;
          data.longitude = coords.longitude;
        }
      }
      
      // Create business with admin as owner, auto-approved
      const registration = await storage.createBusinessRegistration({
        ...data,
        userId: adminId,
        status: "approved",
        isActive: true,
        approvedAt: new Date(),
        approvedBy: adminId,
      });
      
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration });
    } catch (error) {
      console.error("Failed to create business:", error);
      res.status(500).json({ error: "Failed to create business" });
    }
  });

  // Full update business registration (admin)
  app.patch("/api/admin/business-registrations/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const data = req.body;
      
      // Auto-extract coordinates from mapUrl if provided and changed
      if (data.mapUrl) {
        const coords = await extractCoordinatesFromMapUrl(data.mapUrl);
        if (coords) {
          data.latitude = coords.latitude;
          data.longitude = coords.longitude;
        }
      }
      
      // Helper to check if value is meaningfully set (not empty)
      const isSet = (val: any) => {
        if (val === undefined || val === null) return false;
        if (typeof val === 'string') return val.trim() !== '';
        if (Array.isArray(val)) return val.length > 0;
        if (typeof val === 'object') {
          const values = Object.values(val);
          return values.some(v => v !== undefined && v !== null && v !== '');
        }
        return true;
      };
      
      // Filter out empty arrays/objects to prevent overwriting existing data
      const filteredData: Record<string, any> = {};
      const protectedFields = ['galleryImages', 'services', 'menuItems', 'businessHours', 'alerts'];
      
      for (const [key, value] of Object.entries(data)) {
        if (protectedFields.includes(key)) {
          // Only include if it has actual content
          if (isSet(value)) {
            filteredData[key] = value;
          }
        } else if (value !== undefined) {
          filteredData[key] = value;
        }
      }
      
      const updated = await storage.updateBusinessRegistration(req.params.id, filteredData);
      if (!updated) {
        return res.status(404).json({ error: "Business not found" });
      }
      apiCache.invalidate('businesses:');
      res.json({ success: true, registration: updated });
    } catch (error) {
      console.error("Failed to update business:", error);
      res.status(500).json({ error: "Failed to update business" });
    }
  });

  // Assign owner to business registration (admin)
  app.post("/api/admin/business-registrations/:id/assign-owner", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: "이메일을 입력해주세요" });

      // Find user by email
      const foundUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (foundUsers.length === 0) return res.status(404).json({ error: "해당 이메일의 유저를 찾을 수 없습니다" });

      const targetUser = foundUsers[0];

      // Update business registration's userId
      const updated = await storage.updateBusinessRegistration(req.params.id, { userId: targetUser.id });
      if (!updated) return res.status(404).json({ error: "업소를 찾을 수 없습니다" });

      // Upgrade user role to business if not already admin/subadmin
      if (!["admin", "subadmin", "business"].includes(targetUser.role)) {
        await storage.updateUser(targetUser.id, { role: "business" });
      }

      res.json({
        success: true,
        user: { id: targetUser.id, email: targetUser.email, displayName: targetUser.displayName, role: targetUser.role },
      });
    } catch (error) {
      console.error("Failed to assign business owner:", error);
      res.status(500).json({ error: "소유자 연결에 실패했습니다" });
    }
  });

  // Search user by email (admin)
  app.get("/api/admin/users/by-email", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { email } = req.query;
      if (!email) return res.status(400).json({ error: "이메일을 입력해주세요" });

      const foundUsers = await db.select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        tier: users.tier,
        createdAt: users.createdAt,
      }).from(users).where(eq(users.email, email as string)).limit(1);

      if (foundUsers.length === 0) return res.status(404).json({ error: "해당 이메일의 유저를 찾을 수 없습니다" });

      res.json({ user: foundUsers[0] });
    } catch (error) {
      console.error("Failed to find user by email:", error);
      res.status(500).json({ error: "유저 조회에 실패했습니다" });
    }
  });

  // Delete business registration (admin)
  app.delete("/api/admin/business-registrations/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const deleted = await storage.deleteBusinessRegistration(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Business not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete business:", error);
      res.status(500).json({ error: "Failed to delete business" });
    }
  });

  // Get single business registration (admin)
  app.get("/api/admin/business-registrations/:id", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      res.json(registration);
    } catch (error) {
      console.error("Failed to fetch business:", error);
      res.status(500).json({ error: "Failed to fetch business" });
    }
  });

  // ============================================
  // Unified Places Management API (JSON + DB)
  // ============================================

  // Get all places (JSON places + DB businesses) for admin management
  app.get("/api/admin/all-places", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { categoryId, source } = req.query;
      
      // Read places.json
      const placesJsonPath = path.join(process.cwd(), "client/src/data/places.json");
      let jsonPlaces: any[] = [];
      
      try {
        const placesData = JSON.parse(fs.readFileSync(placesJsonPath, "utf-8"));
        jsonPlaces = placesData.places || [];
      } catch (e) {
        console.error("Failed to read places.json:", e);
      }
      
      // Get DB businesses (all statuses for admin)
      const dbResult = await storage.getBusinessRegistrations({
        categoryId: categoryId as string,
        page: 1,
        limit: 1000,
      });
      
      // Transform JSON places to match BusinessRegistration format
      const transformedJsonPlaces = jsonPlaces.map((place: any) => ({
        id: `json-${place.id}`,
        source: "json",
        userId: null,
        name: place.name,
        categoryId: place.category,
        subcategoryId: place.subcategory || null,
        description: place.description || "",
        mainImage: place.mainImage || place.galleryImages?.[0] || null,
        galleryImages: place.galleryImages || [],
        services: place.services || [],
        menuTitle: place.menuTitle || "메뉴",
        menuItems: place.menu?.map((m: any) => ({ name: m.name, price: m.price })) || [],
        phone: place.phone || null,
        kakaoUrl: place.kakaoUrl || null,
        website: place.website || null,
        address: place.address || null,
        mapUrl: place.mapUrl || null,
        latitude: place.latitude || null,
        longitude: place.longitude || null,
        businessHours: place.hours ? { 
          weekday: place.hours, 
          weekend: "", 
          breakTime: "", 
          holiday: "" 
        } : null,
        alerts: place.alerts || [],
        status: "approved",
        isActive: true,
        isFeatured: true,
        order: parseInt(place.id) || 0,
        viewCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      
      // Transform DB businesses
      const transformedDbPlaces = dbResult.registrations.map((reg: any) => ({
        ...reg,
        source: "database",
      }));
      
      // Filter by source if specified
      let allPlaces: any[] = [];
      if (source === "json") {
        allPlaces = transformedJsonPlaces;
      } else if (source === "database") {
        allPlaces = transformedDbPlaces;
      } else {
        allPlaces = [...transformedJsonPlaces, ...transformedDbPlaces];
      }
      
      // Filter by category if specified
      if (categoryId && categoryId !== "all") {
        allPlaces = allPlaces.filter(p => p.categoryId === categoryId);
      }
      
      res.json({
        places: allPlaces,
        total: allPlaces.length,
        jsonCount: transformedJsonPlaces.length,
        dbCount: transformedDbPlaces.length,
      });
    } catch (error) {
      console.error("Failed to fetch all places:", error);
      res.status(500).json({ error: "Failed to fetch all places" });
    }
  });

  // ============================================
  // Categories API (Public)
  // ============================================

  // Get all categories in hierarchical structure
  app.get("/api/categories", async (req, res) => {
    try {
      const origin = (req.query.origin as string) || "korean";
      
      const cacheKey = `categories:${origin}`;
      const cached = apiCache.get<any>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
      
      // Filter by businessOrigin, exclude exchange category and inactive
      const allCategories = await db.select().from(categories)
        .where(and(
          eq(categories.isActive, true),
          eq(categories.businessOrigin, origin),
          ne(categories.id, "exchange"),
          ne(categories.id, "vn-exchange")
        ))
        .orderBy(asc(categories.level), asc(categories.sortOrder));
      
      // Build hierarchical structure
      const categoryMap = new Map<string, Category & { children?: Category[] }>();
      const rootCategories: (Category & { children?: Category[] })[] = [];
      
      // First pass: create map of all categories
      for (const cat of allCategories) {
        categoryMap.set(cat.id, { ...cat, children: [] });
      }
      
      // Second pass: build hierarchy
      for (const cat of allCategories) {
        const categoryWithChildren = categoryMap.get(cat.id)!;
        if (cat.parentId && categoryMap.has(cat.parentId)) {
          const parent = categoryMap.get(cat.parentId)!;
          parent.children = parent.children || [];
          parent.children.push(categoryWithChildren);
        } else if (!cat.parentId) {
          rootCategories.push(categoryWithChildren);
        }
      }
      
      const result = {
        categories: rootCategories,
        flat: allCategories,
        total: allCategories.length,
      };
      apiCache.set(cacheKey, result, CACHE_TTL.CATEGORIES);
      res.json(result);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Get single category with its children
  app.get("/api/categories/:id", async (req, res) => {
    try {
      const [category] = await db.select().from(categories).where(eq(categories.id, req.params.id));
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      
      // Get children
      const children = await db.select().from(categories).where(eq(categories.parentId, req.params.id)).orderBy(asc(categories.sortOrder));
      
      res.json({ ...category, children });
    } catch (error) {
      console.error("Failed to fetch category:", error);
      res.status(500).json({ error: "Failed to fetch category" });
    }
  });

  // ============================================
  // Public API for approved businesses
  // ============================================

  // Get approved businesses (public - for places page)
  app.get("/api/businesses", async (req, res) => {
    try {
      const { categoryId, subcategoryId, featured, origin, page, limit, skipCount } = req.query;
      
      const cacheKey = `businesses:${categoryId||''}:${subcategoryId||''}:${featured||''}:${origin||''}:${page||1}:${limit||500}:${skipCount||''}`;
      const cached = apiCache.get<any>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
      
      const result = await storage.getApprovedBusinesses({
        categoryId: categoryId as string,
        subcategoryId: subcategoryId as string,
        isFeatured: featured === "true" ? true : undefined,
        businessOrigin: origin as string,
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 500,
        skipCount: skipCount === "1" || skipCount === "true",
      });
      
      // If database has businesses, return them
      if (result.businesses && result.businesses.length > 0) {
        // Sort youtubers by subscriber count (descending)
        if (categoryId === 'youtuber') {
          result.businesses.sort((a, b) => parseSubscriberCount(b.phone) - parseSubscriberCount(a.phone));
        }
        apiCache.set(cacheKey, result, CACHE_TTL.BUSINESSES);
        res.json(result);
        return;
      }
      
      if (process.env.ENABLE_BUSINESS_JSON_FALLBACK !== "true") {
        const emptyResult = { businesses: [], total: 0 };
        apiCache.set(cacheKey, emptyResult, CACHE_TTL.BUSINESSES);
        res.json(emptyResult);
        return;
      }

      // Optional fallback: Load from JSON file if explicitly enabled.
      const placesJsonPath = path.join(process.cwd(), "client/src/data/places.json");
      let jsonPlaces: any[] = [];
      
      try {
        const placesData = JSON.parse(fs.readFileSync(placesJsonPath, "utf-8"));
        jsonPlaces = placesData.places || [];
      } catch (e) {
        console.error("Failed to read places.json for fallback:", e);
        res.json({ businesses: [], total: 0 });
        return;
      }
      
      // Transform JSON places to match BusinessRegistration format
      let transformedPlaces = jsonPlaces.map((place: any) => ({
        id: place.id,
        userId: null,
        name: place.name,
        categoryId: place.category,
        subcategoryId: place.subcategory || null,
        description: place.description || "",
        businessOrigin: "korean",
        mainImage: place.mainImage || place.galleryImages?.[0] || null,
        galleryImages: place.galleryImages || [],
        services: place.services || [],
        menuTitle: place.menuTitle || "메뉴",
        menuItems: place.menu?.map((m: any) => ({ name: m.name, price: m.price })) || [],
        phone: place.phone || null,
        kakaoUrl: place.kakaoUrl || null,
        website: place.website || null,
        address: place.address || null,
        mapUrl: place.mapUrl || null,
        latitude: place.latitude || null,
        longitude: place.longitude || null,
        businessHours: place.hours ? { 
          weekday: place.hours, 
          weekend: "", 
          breakTime: "", 
          holiday: "" 
        } : null,
        alerts: place.alerts || [],
        status: "approved",
        isActive: true,
        isFeatured: true,
        isPremium: false,
        isPaid: false,
        order: parseInt(place.id) || 0,
        viewCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
      
      // Apply filters
      if (categoryId) {
        transformedPlaces = transformedPlaces.filter((p: any) => p.categoryId === categoryId);
      }
      if (subcategoryId) {
        transformedPlaces = transformedPlaces.filter((p: any) => p.subcategoryId === subcategoryId);
      }
      if (origin) {
        transformedPlaces = transformedPlaces.filter((p: any) => p.businessOrigin === origin);
      }
      
      // Exclude exchange category from public listings
      transformedPlaces = transformedPlaces.filter((p: any) => p.categoryId !== "exchange");
      
      res.json({ businesses: transformedPlaces, total: transformedPlaces.length });
    } catch (error) {
      console.error("Failed to fetch businesses:", error);
      res.status(500).json({ error: "Failed to fetch businesses" });
    }
  });

  // Get nearby businesses within specified radius (default 300m)
  // NOTE: This route must be before /api/businesses/:id to avoid "nearby" being treated as an ID
  app.get("/api/businesses/nearby", async (req: Request, res: Response) => {
    try {
      const { lat, lng, radius = "300" } = req.query;
      
      if (!lat || !lng) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }
      
      const userLat = parseFloat(lat as string);
      const userLng = parseFloat(lng as string);
      const radiusMeters = parseInt(radius as string, 10);
      
      if (isNaN(userLat) || isNaN(userLng) || isNaN(radiusMeters)) {
        return res.status(400).json({ error: "Invalid coordinates or radius" });
      }
      
      // Get all approved, active businesses with coordinates
      const result = await storage.getBusinessRegistrations({ 
        page: 1, 
        limit: 1000,
        status: "approved",
      });
      
      let businessesToFilter = result.registrations.filter(b => b.isActive);
      
      // Fallback: If no businesses in DB, use JSON file
      if (businessesToFilter.length === 0) {
        const placesJsonPath = path.join(process.cwd(), "client/src/data/places.json");
        try {
          const placesData = JSON.parse(fs.readFileSync(placesJsonPath, "utf-8"));
          const jsonPlaces = placesData.places || [];
          businessesToFilter = jsonPlaces.map((place: any) => ({
            id: place.id,
            name: place.name,
            categoryId: place.category,
            subcategoryId: place.subcategory || null,
            description: place.description || "",
            businessOrigin: "korean",
            mainImage: place.mainImage || place.galleryImages?.[0] || null,
            galleryImages: place.galleryImages || [],
            services: place.services || [],
            menuTitle: place.menuTitle || "메뉴",
            menuItems: place.menu?.map((m: any) => ({ name: m.name, price: m.price })) || [],
            phone: place.phone || null,
            kakaoUrl: place.kakaoUrl || null,
            website: place.website || null,
            address: place.address || null,
            mapUrl: place.mapUrl || null,
            latitude: place.latitude || null,
            longitude: place.longitude || null,
            businessHours: place.hours ? { weekday: place.hours, weekend: "", breakTime: "", holiday: "" } : null,
            alerts: place.alerts || [],
            status: "approved",
            isActive: true,
            isFeatured: true,
          }));
        } catch (e) {
          console.error("Failed to read places.json for nearby fallback:", e);
        }
      }
      
      // Filter businesses by distance using Haversine formula
      const nearbyBusinesses = businessesToFilter
        .filter((b: any) => b.latitude && b.longitude)
        .map((business: any) => {
          const distance = calculateDistance(
            userLat, userLng,
            business.latitude!, business.longitude!
          );
          return { ...business, distance: Math.round(distance) };
        })
        .filter((b: any) => b.distance <= radiusMeters)
        .sort((a: any, b: any) => a.distance - b.distance);
      
      res.json({
        businesses: nearbyBusinesses,
        total: nearbyBusinesses.length,
        userLocation: { lat: userLat, lng: userLng },
        radius: radiusMeters,
      });
    } catch (error) {
      console.error("Failed to fetch nearby businesses:", error);
      res.status(500).json({ error: "Failed to fetch nearby businesses" });
    }
  });

  // Natural language search for businesses
  app.get("/api/businesses/search", async (req: Request, res: Response) => {
    try {
      const { 
        categories,
        services,
        menuKeywords,
        freeTextSearch,
        openAt,
        closeAt,
        open24,
        openNow,
        breakfastAvailable
      } = req.query;
      
      console.log("Search params:", { categories, services, menuKeywords, freeTextSearch, openAt, closeAt, open24, openNow, breakfastAvailable });
      
      // Get all approved businesses
      const result = await storage.getBusinessRegistrations({ 
        page: 1, 
        limit: 1000,
        status: "approved",
      });
      
      let filtered: any[] = result.registrations.filter(b => b.isActive);
      
      // Fallback: If no businesses in DB, use JSON file
      if (filtered.length === 0) {
        const placesJsonPath = path.join(process.cwd(), "client/src/data/places.json");
        try {
          const placesData = JSON.parse(fs.readFileSync(placesJsonPath, "utf-8"));
          const jsonPlaces = placesData.places || [];
          filtered = jsonPlaces.map((place: any) => ({
            id: place.id,
            name: place.name,
            categoryId: place.category,
            subcategoryId: place.subcategory || null,
            description: place.description || "",
            businessOrigin: "korean",
            mainImage: place.mainImage || place.galleryImages?.[0] || null,
            galleryImages: place.galleryImages || [],
            services: place.services || [],
            menuTitle: place.menuTitle || "메뉴",
            menuItems: place.menu?.map((m: any) => ({ name: m.name, price: m.price })) || [],
            phone: place.phone || null,
            kakaoUrl: place.kakaoUrl || null,
            website: place.website || null,
            address: place.address || null,
            mapUrl: place.mapUrl || null,
            latitude: place.latitude || null,
            longitude: place.longitude || null,
            businessHours: place.hours ? { weekday: place.hours, weekend: "", breakTime: "", holiday: "" } : null,
            alerts: place.alerts || [],
            status: "approved",
            isActive: true,
            isFeatured: true,
          }));
        } catch (e) {
          console.error("Failed to read places.json for search fallback:", e);
        }
      }
      
      // Filter by categories
      // businessCat.includes(cat): "restaurant-bbq" matches "restaurant" search (subcategory included)
      // NOT cat.includes(businessCat): prevents "restaurant-bbq" search from matching "restaurant" businesses
      if (categories) {
        const catList = (categories as string).split(',');
        filtered = filtered.filter(b => {
          const businessCat = b.categoryId?.replace('vn-', '') || '';
          return catList.some(cat => businessCat === cat || businessCat.startsWith(cat + '-') || businessCat === cat.replace('vn-', ''));
        });
      }
      
      // Filter by services
      if (services) {
        const serviceList = (services as string).split(',');
        filtered = filtered.filter(b => {
          if (!b.services) return false;
          const businessServices = typeof b.services === 'string' 
            ? JSON.parse(b.services) 
            : b.services;
          if (!Array.isArray(businessServices)) return false;
          return serviceList.some(s => 
            businessServices.some((bs: string) => 
              bs.toLowerCase().includes(s.toLowerCase()) || 
              s.toLowerCase().includes(bs.toLowerCase())
            )
          );
        });
      }
      
      // Filter by menu keywords
      if (menuKeywords) {
        const keywords = (menuKeywords as string).split(',');
        filtered = filtered.filter(b => {
          if (!b.menus) return false;
          const menus = typeof b.menus === 'string' ? JSON.parse(b.menus) : b.menus;
          if (!Array.isArray(menus)) return false;
          return keywords.some(kw => 
            menus.some((menu: any) => 
              menu.name?.toLowerCase().includes(kw.toLowerCase())
            )
          );
        });
      }
      
      // Free text search - search across name, description, address, services, menu items
      if (freeTextSearch) {
        const searchTerm = (freeTextSearch as string).toLowerCase();
        const rawWords = searchTerm.split(/\s+/).filter((w: string) => w.length >= 2);

        // Korean location keyword → Vietnamese address aliases
        const LOCATION_ALIASES: Record<string, string[]> = {
          '안트엉': ['an thượng', 'an thuong'],
          '안하이': ['an hải', 'an hai'],
          '선짜': ['sơn trà', 'son tra'],
          '하이쩌우': ['hải châu', 'hai chau'],
          '미케': ['mỹ khê', 'my khe', 'mỹ an', 'my an'],
          '응우하인선': ['ngũ hành sơn', 'ngu hanh son'],
          '박미안': ['bắc mỹ an', 'bac my an'],
          '박미푸': ['bắc mỹ phú', 'bac my phu'],
        };

        // Cuisine-type aliases → searched in fullText (description included)
        // Use for restaurant TYPE descriptions that appear in description text, not name.
        const CUISINE_ALIASES: Record<string, string[]> = {
          '중국집': ['중화요리', '중화', '중식'],
          '중식당': ['중화요리', '중화', '중식'],
          '짬뽕집': ['짬뽕'],
          '짜장면집': ['짜장면', '자장면'],
          '일식집': ['일본', '일식', '스시', '초밥', '사시미'],
          '이자카야': ['이자카야', '일본식'],
          '라멘집': ['라멘'],
          '쌀국수집': ['쌀국수', '포', 'phở'],
          '베트남집': ['베트남', 'vietnamese'],
          '한식집': ['한식', '국밥', '찌개'],
          '분식집': ['분식', '떡볶이', '순대'],
          '치킨집': ['치킨', '닭'],
          '피자집': ['피자'],
          '버거집': ['버거', '햄버거'],
          '스테이크집': ['스테이크', '안심', '등심'],
        };

        // Name-identity aliases → searched in primaryText (name + services + menus ONLY)
        // Use when the search term should match in the business name specifically.
        const NAME_ALIASES: Record<string, string[]> = {
          '삼겹살집': ['삼겹살'],
          '갈비집': ['갈비'],
          '막창집': ['막창', '곱창'],
        };

        filtered = filtered.filter(b => {
          const services = (() => { try { return typeof b.services === 'string' ? JSON.parse(b.services) : (b.services || []); } catch { return []; } })();
          const menuItems = (() => { try { return typeof b.menuItems === 'string' ? JSON.parse(b.menuItems) : (b.menuItems || []); } catch { return []; } })();

          // PRIMARY text: business identity (name + services + menu names)
          // Used for cuisine/food-type keywords so that restaurants that only mention
          // a dish in their description aren't incorrectly classified as that type.
          const primaryText = [
            b.name || '',
            ...(Array.isArray(services) ? services : []),
            ...(Array.isArray(menuItems) ? menuItems.map((m: any) => m.name || '') : []),
          ].join(' ').toLowerCase();

          // FULL text: primaryText + description + address
          // Used for location keywords which legitimately appear in descriptions/addresses.
          const fullText = [primaryText, b.description || '', b.address || ''].join(' ').toLowerCase();

          const locationWordSet = new Set(Object.keys(LOCATION_ALIASES));
          const cuisineWordSet = new Set(Object.keys(CUISINE_ALIASES));
          const nameWordSet = new Set(Object.keys(NAME_ALIASES));

          // Expand each word with aliases, determine search scope:
          // - Location words (안트엉 etc.)        → fullText (address, description)
          // - Cuisine-type aliases (중국집 etc.)   → fullText (restaurant type in description)
          // - Name-identity aliases (고깃집 etc.)  → primaryText (name/services only)
          // - Other free words (해산물 etc.)        → primaryText (avoids false menu-mention matches)
          const expandedWords = rawWords.map((word: string) => {
            const locationAliases = LOCATION_ALIASES[word] || [];
            const cuisineAliases = CUISINE_ALIASES[word] || [];
            const nameAliases = NAME_ALIASES[word] || [];
            const allAliases = [...locationAliases, ...cuisineAliases, ...nameAliases];
            const useFullText = locationWordSet.has(word) || cuisineWordSet.has(word);
            return { variants: [word, ...allAliases], searchText: useFullText ? fullText : primaryText };
          });

          // Full phrase match in full text (fallback for exact phrases)
          if (fullText.includes(searchTerm)) return true;

          // Multi-word: ALL words must match (AND logic) in their respective text scope
          if (rawWords.length > 1) {
            return expandedWords.every(({ variants, searchText }) =>
              variants.some((v: string) => searchText.includes(v))
            );
          }

          // Single word: check in full text (more lenient for single-word searches)
          return expandedWords[0].variants.some((v: string) => fullText.includes(v));
        });
      }
      
      // Helper: parse Korean AM/PM or 24h time string → { openMinutes, closeMinutes } | null
      const parseHoursStr = (hoursStr: string): { openMin: number; closeMin: number } | null => {
        const toH = (p: string, h: number) => {
          const isPm = p.toUpperCase() === 'PM' || p === '오후';
          const isAm = p.toUpperCase() === 'AM' || p === '오전';
          if (isPm && h !== 12) return h + 12;
          if (isAm && h === 12) return 0;
          return h;
        };
        // Format A: Both sides have AM/PM — "AM H:MM~PM H:MM" or "PM H:MM~AM H:MM"
        // Must be checked BEFORE raw-digit format to prevent AM/PM being ignored
        const mBoth = hoursStr.match(/(AM|PM|오전|오후)\s*(\d{1,2}):(\d{2})\s*[-~]\s*(AM|PM|오전|오후)\s*(\d{1,2}):(\d{2})/i);
        if (mBoth) {
          return {
            openMin: toH(mBoth[1], parseInt(mBoth[2], 10)) * 60 + parseInt(mBoth[3], 10),
            closeMin: toH(mBoth[4], parseInt(mBoth[5], 10)) * 60 + parseInt(mBoth[6], 10),
          };
        }
        // Format B: Only open side has AM/PM — "PM H:MM~H:MM" (close time has no marker)
        // e.g. "PM 4:00~11:00" → open=16:00, close=23:00 (raw close digit treated as-is unless < open)
        const mOpenOnly = hoursStr.match(/(AM|PM|오전|오후)\s*(\d{1,2}):(\d{2})\s*[-~]\s*(\d{1,2}):(\d{2})/i);
        if (mOpenOnly) {
          const openH = toH(mOpenOnly[1], parseInt(mOpenOnly[2], 10));
          const openMin = openH * 60 + parseInt(mOpenOnly[3], 10);
          const rawCloseH = parseInt(mOpenOnly[4], 10);
          const rawCloseMin = rawCloseH * 60 + parseInt(mOpenOnly[5], 10);
          return { openMin, closeMin: rawCloseMin };
        }
        // Format C: Pure 24h digits only — "HH:MM-HH:MM" (no AM/PM anywhere in string)
        if (!/AM|PM|오전|오후/i.test(hoursStr)) {
          const m24 = hoursStr.match(/(\d{1,2}):(\d{2})\s*[-~]\s*(\d{1,2}):(\d{2})/);
          if (m24) {
            return {
              openMin: parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10),
              closeMin: parseInt(m24[3], 10) * 60 + parseInt(m24[4], 10),
            };
          }
        }
        return null;
      };

      // Helper: get first opening hour (minutes) from hours string (any format)
      const parseOpenMin = (hoursStr: string): number | null => {
        const parsed = parseHoursStr(hoursStr);
        if (parsed) return parsed.openMin;
        // Single time (no range)
        const mAmPm = hoursStr.match(/(AM|PM|오전|오후)\s*(\d{1,2}):(\d{2})/i);
        if (mAmPm) {
          const h = parseInt(mAmPm[2], 10);
          const isPm = mAmPm[1].toUpperCase() === 'PM' || mAmPm[1] === '오후';
          const isAm = mAmPm[1].toUpperCase() === 'AM' || mAmPm[1] === '오전';
          const h24 = isPm && h !== 12 ? h + 12 : isAm && h === 12 ? 0 : h;
          return h24 * 60 + parseInt(mAmPm[3], 10);
        }
        const m = hoursStr.match(/(\d{1,2}):(\d{2})/);
        if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        return null;
      };

      // Helper: check if string indicates 24h operation
      const is24h = (s: string) =>
        s.includes('24시간') || s.includes('00:00-24:00') || s.includes('00:00~24:00') ||
        s.includes('24H') || s.includes('24h');

      // Filter by business hours
      if (open24 === 'true' || openAt || closeAt || openNow === 'true' || breakfastAvailable === 'true') {
        filtered = filtered.filter(b => {
          if (!b.businessHours) return false;
          const hours = typeof b.businessHours === 'string' 
            ? JSON.parse(b.businessHours) 
            : b.businessHours;
          
          // 24-hour check
          if (open24 === 'true') {
            if (hours.hide24h === true) return false; // 관리자가 24h 검색에서 숨김 처리한 업소
            const weekday = hours.weekday || '';
            const weekend = hours.weekend || '';
            if (!is24h(weekday) && !is24h(weekend)) return false;
          }
          
          // Breakfast available check - 24시간 영업 or opens before 08:00
          if (breakfastAvailable === 'true') {
            const hoursStr = hours.weekday || hours.weekend || '';
            if (is24h(hoursStr)) return true;
            const openMinutes = parseOpenMin(hoursStr);
            if (openMinutes === null) return false;
            if (openMinutes >= 8 * 60) return false; // must open before 08:00
          }
          
          // Opening time check - find businesses open at or before the specified time
          if (openAt) {
            const [targetHourStr, targetMinStr] = (openAt as string).split(':');
            const targetMinutes = parseInt(targetHourStr, 10) * 60 + parseInt(targetMinStr || '0', 10);
            const hoursStr = hours.weekday || hours.weekend || '';
            if (is24h(hoursStr)) return true;
            const openMinutes = parseOpenMin(hoursStr);
            if (openMinutes === null) return false;
            if (openMinutes > targetMinutes) return false;
          }
          
          // Closing time check - find businesses open until at least the specified time
          if (closeAt) {
            const [targetHourStr, targetMinStr] = (closeAt as string).split(':');
            const targetHour = parseInt(targetHourStr, 10);
            const targetMinutes = targetHour * 60 + parseInt(targetMinStr || '0', 10);
            const hoursStr = hours.weekday || hours.weekend || '';
            if (is24h(hoursStr)) return true;
            const parsed = parseHoursStr(hoursStr);
            if (!parsed) return false;
            const { openMin, closeMin } = parsed;
            // Early morning target (0-6): looking for overnight businesses
            if (targetHour < 7) {
              // Overnight: closeMin < openMin (e.g. open 17:00, close 03:00 → 180 < 1020)
              if (closeMin < openMin && closeMin >= targetMinutes) return true;
              return false;
            } else {
              return closeMin >= targetMinutes;
            }
          }
          
          // Open now check
          if (openNow === 'true') {
            if (hours.emergencyClosure) return false;
            const dayOfWeek = new Date().getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const hoursStr = isWeekend ? (hours.weekend || hours.weekday || '') : (hours.weekday || '');
            if (is24h(hoursStr)) return true;
            const now = new Date();
            const vnTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
            const currentTotalMinutes = vnTime.getHours() * 60 + vnTime.getMinutes();
            const parsed = parseHoursStr(hoursStr);
            if (!parsed) return false;
            const { openMin, closeMin } = parsed;
            // Overnight hours (e.g., open 17:00 close 03:00 → closeMin < openMin)
            if (closeMin <= openMin) {
              if (currentTotalMinutes < openMin && currentTotalMinutes >= closeMin) return false;
            } else {
              if (currentTotalMinutes < openMin || currentTotalMinutes >= closeMin) return false;
            }
            // Check break time
            if (hours.breakTime) {
              const bp = parseHoursStr(hours.breakTime);
              if (bp && currentTotalMinutes >= bp.openMin && currentTotalMinutes < bp.closeMin) return false;
            }
          }
          
          return true;
        });
      }
      
      // Remove duplicate businesses with same name (keep first occurrence, prefer korean over vietnamese)
      const uniqueBusinesses = filtered.reduce((acc, business) => {
        const existingIndex = acc.findIndex(b => b.name === business.name);
        if (existingIndex === -1) {
          acc.push(business);
        } else {
          // If current is korean and existing is vietnamese, replace
          if (business.businessOrigin === 'korean' && acc[existingIndex].businessOrigin === 'vietnamese') {
            acc[existingIndex] = business;
          }
        }
        return acc;
      }, [] as typeof filtered);
      
      res.json({
        businesses: uniqueBusinesses,
        total: uniqueBusinesses.length,
      });
    } catch (error) {
      console.error("Failed to search businesses:", error);
      res.status(500).json({ error: "Failed to search businesses" });
    }
  });

  // Get single approved business (public)
  // short_id로 업소 조회 (must be before /api/businesses/:id)
  // GET /api/businesses/by-ids?ids=id1,id2,id3 — fetch specific businesses by ID list
  app.get("/api/businesses/by-ids", async (req, res) => {
    try {
      const idsParam = req.query.ids as string;
      if (!idsParam) return res.json({ businesses: [] });
      const ids = idsParam.split(",").map(s => s.trim()).filter(Boolean);
      if (ids.length === 0) return res.json({ businesses: [] });
      const results = await Promise.all(
        ids.map(id => storage.getBusinessRegistration(id).catch(() => null))
      );
      const businesses = results.filter(
        b => b && b.status === "approved" && b.isActive
      );
      res.json({ businesses });
    } catch (error) {
      console.error("Failed to fetch businesses by IDs:", error);
      res.status(500).json({ error: "Failed to fetch businesses" });
    }
  });

  app.get("/api/businesses/short/:shortId", async (req, res) => {
    try {
      const shortId = parseInt(req.params.shortId, 10);
      if (isNaN(shortId)) return res.status(400).json({ error: "Invalid short ID" });
      const registration = await storage.getBusinessByShortId(shortId);
      if (!registration || registration.status !== "approved" || !registration.isActive) {
        return res.status(404).json({ error: "Business not found" });
      }
      await storage.incrementBusinessViewCount(registration.id);
      res.json(registration);
    } catch (error) {
      console.error("Failed to fetch business by shortId:", error);
      res.status(500).json({ error: "Failed to fetch business" });
    }
  });

  app.get("/api/businesses/:id", async (req, res) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration || registration.status !== "approved" || !registration.isActive) {
        return res.status(404).json({ error: "Business not found" });
      }
      
      // Increment view count
      await storage.incrementBusinessViewCount(req.params.id);

      // 비즈니스 회원 여부 확인 (role = "business"인 소유자가 있으면 true)
      let hasBusinessOwner = false;
      if (registration.userId) {
        const ownerRows = await db.select({ role: users.role })
          .from(users)
          .where(eq(users.id, registration.userId))
          .limit(1);
        hasBusinessOwner = ownerRows.length > 0 && ownerRows[0].role === "business";
      }

      res.json({ ...registration, hasBusinessOwner });
    } catch (error) {
      console.error("Failed to fetch business:", error);
      res.status(500).json({ error: "Failed to fetch business" });
    }
  });

  // ============================================
  // Affiliate Businesses API (for YouTubers)
  // ============================================

  // Get affiliated businesses for a YouTuber
  app.get("/api/businesses/:id/affiliates", async (req, res) => {
    try {
      const youtuber = await storage.getBusinessRegistration(req.params.id);
      if (!youtuber) return res.status(404).json({ error: "Not found" });

      const ids: string[] = (youtuber as any).affiliateBusinessIds || [];
      if (ids.length === 0) return res.json([]);

      const affiliates = await Promise.all(
        ids.map((bizId: string) => storage.getBusinessRegistration(bizId))
      );
      res.json(affiliates.filter(Boolean).map((b: any) => ({
        id: b.id,
        name: b.name,
        categoryId: b.categoryId,
        subcategoryId: b.subcategoryId,
        mainImage: b.mainImage,
        description: b.description,
        address: b.address,
        phone: b.phone,
        userId: b.userId,
        kakaoGroupUrl: b.kakaoGroupUrl,
      })));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch affiliates" });
    }
  });

  // Update affiliated business IDs (owner or admin)
  app.patch("/api/businesses/:id/affiliates", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { affiliateBusinessIds } = req.body;
      if (!Array.isArray(affiliateBusinessIds)) {
        return res.status(400).json({ error: "affiliateBusinessIds must be an array" });
      }

      const youtuber = await storage.getBusinessRegistration(req.params.id);
      if (!youtuber) return res.status(404).json({ error: "Not found" });

      const isOwner = youtuber.userId === req.user!.id;
      const isAdmin = ["admin", "subadmin"].includes(req.user!.role);
      if (!isOwner && !isAdmin) return res.status(403).json({ error: "Forbidden" });

      await storage.updateBusinessRegistration(req.params.id, { affiliateBusinessIds } as any);
      res.json({ success: true, affiliateBusinessIds });
    } catch (error) {
      res.status(500).json({ error: "Failed to update affiliates" });
    }
  });

  // ============================================
  // Business Analytics Tracking API
  // ============================================

  // Track business interaction event (public)
  app.post("/api/businesses/:id/track", async (req, res) => {
    try {
      const { eventType } = req.body;
      const businessId = req.params.id;
      
      // Valid event types
      const validEventTypes = ["card_click", "detail_view", "kakao_click", "map_click", "grab_click", "coupon_click", "discount_click", "reservation_click"];
      if (!eventType || !validEventTypes.includes(eventType)) {
        return res.status(400).json({ error: "Invalid event type" });
      }
      
      // Get today's date
      const today = new Date().toISOString().split("T")[0];
      
      // Track the event in placeStats
      await storage.trackBusinessInteraction(businessId, eventType, today);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to track interaction:", error);
      res.status(500).json({ error: "Failed to track interaction" });
    }
  });

  // Get business analytics (business owner only)
  app.get("/api/my-businesses/:id/analytics", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const registration = await storage.getBusinessRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ error: "Business not found" });
      }
      if (registration.userId !== req.user!.id && req.user!.role !== "admin") {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      const { startDate, endDate } = req.query;
      const analytics = await storage.getBusinessAnalytics(
        req.params.id, 
        startDate as string, 
        endDate as string
      );
      
      // Get saved count for this business
      const savedCount = await db.select({ count: sql<number>`count(*)::int` })
        .from(userSavedItems)
        .where(eq(userSavedItems.itemId, req.params.id));
      
      res.json({
        ...analytics,
        totalSavedCount: savedCount[0]?.count || 0,
      });
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // ============================================
  // Location-based Nearby Businesses API
  // ============================================

  // Batch update coordinates from map URLs (admin only)
  app.post("/api/admin/business-registrations/update-coordinates", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Get all businesses with mapUrl but potentially outdated coordinates
      const result = await storage.getBusinessRegistrations({ page: 1, limit: 1000 });
      const businesses = result.registrations;
      
      let updated = 0;
      let failed = 0;
      const results: { id: string; name: string; success: boolean; coords?: { lat: number; lng: number } }[] = [];
      
      for (const business of businesses) {
        if (business.mapUrl) {
          const coords = await extractCoordinatesFromMapUrl(business.mapUrl);
          if (coords) {
            await storage.updateBusinessRegistration(business.id, {
              latitude: coords.latitude,
              longitude: coords.longitude,
            });
            updated++;
            results.push({ 
              id: business.id, 
              name: business.name, 
              success: true, 
              coords: { lat: coords.latitude, lng: coords.longitude }
            });
          } else {
            failed++;
            results.push({ id: business.id, name: business.name, success: false });
          }
        }
      }
      
      res.json({ 
        success: true, 
        updated, 
        failed, 
        total: businesses.length,
        results 
      });
    } catch (error) {
      console.error("Failed to batch update coordinates:", error);
      res.status(500).json({ error: "Failed to batch update coordinates" });
    }
  });

  // ==================== RESERVATION API ====================
  
  // Create a new reservation (customer)
  app.post("/api/reservations", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { businessId, businessOwnerId, customerName, customerPhone, reservationDate, reservationTime, partySize, requestNote, partnerId: rawPartnerId } = req.body;

      if (!businessId || !businessOwnerId || !customerName || !reservationDate || !reservationTime) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // 서버에서 partnerId 유효성 검증: 해당 업소가 실제로 파트너에 제휴되어 있는지 확인
      // 위변조 방지: 유효하지 않은 partnerId는 null로 처리 (업소주에게 알림이 정상 발송)
      const partnerId = rawPartnerId && await isValidPartnerAffiliate(businessId, rawPartnerId)
        ? rawPartnerId
        : null;

      const [reservation] = await db.insert(reservations).values({
        userId: user.id,
        businessId,
        businessOwnerId,
        customerName,
        customerPhone,
        reservationDate,
        reservationTime,
        partySize: partySize || 1,
        requestNote,
        partnerId,
        status: "pending",
      }).returning();

      const notifMessage = `${customerName}님이 ${reservationDate} ${reservationTime}에 ${partySize || 1}명 예약을 요청했습니다.`;
      await db.insert(notifications).values({
        userId: businessOwnerId,
        type: "reservation_new",
        title: "새 예약 요청",
        message: notifMessage,
        relatedId: reservation.id,
        relatedType: "reservation",
      });

      res.status(201).json(reservation);
    } catch (error) {
      console.error("Failed to create reservation:", error);
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  // Get user's reservations (customer)
  app.get("/api/reservations/my", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const userReservations = await db.select()
        .from(reservations)
        .where(eq(reservations.userId, user.id))
        .orderBy(desc(reservations.createdAt));

      // Get business names for each reservation
      const reservationsWithBusinessNames = await Promise.all(
        userReservations.map(async (reservation) => {
          const [business] = await db.select({ name: businessRegistrations.name })
            .from(businessRegistrations)
            .where(eq(businessRegistrations.id, reservation.businessId));
          return {
            ...reservation,
            businessName: business?.name || "알 수 없는 업소",
          };
        })
      );

      res.json(reservationsWithBusinessNames);
    } catch (error) {
      console.error("Failed to get user reservations:", error);
      res.status(500).json({ error: "Failed to get reservations" });
    }
  });

  // Get business reservations (business owner)
  app.get("/api/reservations/business", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // 내가 소유한 업소 ID 목록 조회 (businessOwnerId와 별개로 직접 소유한 업소도 포함)
      const ownedBusinesses = await db.select({ id: businessRegistrations.id })
        .from(businessRegistrations)
        .where(eq(businessRegistrations.userId, user.id));
      const ownedBusinessIds = ownedBusinesses.map(b => b.id);

      const businessReservations = await db.select()
        .from(reservations)
        .where(
          ownedBusinessIds.length > 0
            ? or(
                eq(reservations.businessOwnerId, user.id),
                inArray(reservations.businessId, ownedBusinessIds)
              )
            : eq(reservations.businessOwnerId, user.id)
        )
        .orderBy(desc(reservations.createdAt));

      res.json(businessReservations);
    } catch (error) {
      console.error("Failed to get business reservations:", error);
      res.status(500).json({ error: "Failed to get reservations" });
    }
  });

  // Update reservation status (business owner)
  app.patch("/api/reservations/:id/status", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { id } = req.params;
      const { status } = req.body;

      if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      // Get reservation first
      const [existingReservation] = await db.select()
        .from(reservations)
        .where(eq(reservations.id, id));

      if (!existingReservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }

      const isAdmin = user.role === "admin" || user.role === "subadmin";
      const isBusinessOwner = existingReservation.businessOwnerId === user.id;
      const isCustomer = existingReservation.userId === user.id;

      if (!isBusinessOwner && !isCustomer && !isAdmin) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const [updatedReservation] = await db.update(reservations)
        .set({ status, updatedAt: new Date() })
        .where(eq(reservations.id, id))
        .returning();

      // 고객에게 알림: 업소 사업자 또는 어드민이 상태 변경한 경우
      if (isBusinessOwner || isAdmin) {
        let message = "";
        let title = "";
        if (status === "confirmed") {
          title = "예약 확정";
          message = `${existingReservation.reservationDate} ${existingReservation.reservationTime} 예약이 확정되었습니다.`;
        } else if (status === "completed") {
          title = "예약 완료";
          message = `예약이 완료 처리되었습니다. 이용해 주셔서 감사합니다.`;
        } else if (status === "cancelled") {
          title = "예약 취소";
          message = `죄송합니다. 예약이 취소되었습니다.`;
        }

        if (title && message) {
          await db.insert(notifications).values({
            userId: existingReservation.userId,
            type: status === "confirmed" ? "reservation_confirmed" : status === "cancelled" ? "reservation_cancelled" : "system",
            title,
            message,
            relatedId: id,
            relatedType: "reservation",
          });
        }
      }

      // 고객이 취소한 경우: 업소 사업자에게 알림
      if (isCustomer && status === "cancelled") {
        const cancelMsg = `${existingReservation.customerName}님이 ${existingReservation.reservationDate} ${existingReservation.reservationTime} 예약을 취소했습니다.`;
        await db.insert(notifications).values({
          userId: existingReservation.businessOwnerId,
          type: "reservation_customer_action",
          title: "고객 예약 취소",
          message: cancelMsg,
          relatedId: id,
          relatedType: "reservation",
        });
      }

      res.json(updatedReservation);
    } catch (error) {
      console.error("Failed to update reservation status:", error);
      res.status(500).json({ error: "Failed to update reservation" });
    }
  });

  // Customer action on reservation (confirm/cancel before appointment)
  app.patch("/api/reservations/:id/customer-action", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { id } = req.params;
      const { action } = req.body; // "confirm" or "cancel"

      if (!["confirm", "cancel"].includes(action)) {
        return res.status(400).json({ error: "Invalid action" });
      }

      const [existingReservation] = await db.select()
        .from(reservations)
        .where(eq(reservations.id, id));

      if (!existingReservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }

      if (existingReservation.userId !== user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const newStatus = action === "cancel" ? "cancelled" : existingReservation.status;

      const [updatedReservation] = await db.update(reservations)
        .set({ 
          customerAction: action, 
          customerActionAt: new Date(),
          status: newStatus,
          updatedAt: new Date() 
        })
        .where(eq(reservations.id, id))
        .returning();

      // Notify business owner
      await db.insert(notifications).values({
        userId: existingReservation.businessOwnerId,
        type: "reservation_customer_action",
        title: action === "confirm" ? "고객 예약 실행 확인" : "고객 예약 취소",
        message: action === "confirm" 
          ? `${existingReservation.customerName}님이 ${existingReservation.reservationDate} ${existingReservation.reservationTime} 예약 실행을 확인했습니다.`
          : `${existingReservation.customerName}님이 ${existingReservation.reservationDate} ${existingReservation.reservationTime} 예약을 취소했습니다.`,
        relatedId: id,
        relatedType: "reservation",
      });

      res.json(updatedReservation);
    } catch (error) {
      console.error("Failed to update customer action:", error);
      res.status(500).json({ error: "Failed to update reservation" });
    }
  });

  // Update reservation (customer can modify their own reservation)
  app.patch("/api/reservations/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { id } = req.params;
      const { customerName, reservationDate, reservationTime, partySize, requestNote } = req.body;

      const [existingReservation] = await db.select()
        .from(reservations)
        .where(eq(reservations.id, id));

      if (!existingReservation) {
        return res.status(404).json({ error: "Reservation not found" });
      }

      if (existingReservation.userId !== user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      // Only allow modification of pending or confirmed reservations
      if (!["pending", "confirmed"].includes(existingReservation.status)) {
        return res.status(400).json({ error: "Cannot modify this reservation" });
      }

      const [updatedReservation] = await db.update(reservations)
        .set({
          customerName: customerName || existingReservation.customerName,
          reservationDate: reservationDate || existingReservation.reservationDate,
          reservationTime: reservationTime || existingReservation.reservationTime,
          partySize: partySize ?? existingReservation.partySize,
          requestNote: requestNote !== undefined ? requestNote : existingReservation.requestNote,
          status: "pending", // Reset to pending after modification
        })
        .where(eq(reservations.id, id))
        .returning();

      // Notify business owner about reservation modification
      await db.insert(notifications).values({
        userId: existingReservation.businessOwnerId,
        type: "reservation_modified",
        title: "예약 변경",
        message: `${customerName || existingReservation.customerName}님이 ${reservationDate || existingReservation.reservationDate} ${reservationTime || existingReservation.reservationTime} 예약을 변경했습니다.`,
        relatedId: id,
        relatedType: "reservation",
      });

      res.json(updatedReservation);
    } catch (error) {
      console.error("Failed to update reservation:", error);
      res.status(500).json({ error: "Failed to update reservation" });
    }
  });

  // ==================== PARTNER AFFILIATE API ====================

  // GET /api/partner-affiliates — 공개: 모든 파트너+제휴업소 목록 (DB 기반)
  app.get("/api/partner-affiliates", async (_req, res: Response) => {
    try {
      const partners = await storage.getPartnersWithAffiliates();
      res.json({ partners });
    } catch (error) {
      console.error("Failed to get partner affiliates:", error);
      res.status(500).json({ error: "Failed to get partner affiliates" });
    }
  });

  // GET /api/partner-affiliates/:partnerId — 어드민: 특정 파트너의 제휴업소
  app.get("/api/partner-affiliates/:partnerId", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      const { partnerId } = req.params;
      const isAdmin = user.role === "admin" || user.role === "subadmin";
      if (!isAdmin) return res.status(403).json({ error: "Admin only" });
      const profile = await storage.getPartnerProfile(partnerId);
      const affiliates = await storage.getPartnerAffiliates(partnerId);
      res.json({ profile, affiliates });
    } catch (error) {
      console.error("Failed to get partner affiliates:", error);
      res.status(500).json({ error: "Failed to get partner affiliates" });
    }
  });

  // POST /api/admin/partner-profiles — 어드민: 파트너 프로필 생성/수정
  app.post("/api/admin/partner-profiles", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) return res.status(403).json({ error: "Admin only" });
      const profile = await storage.upsertPartnerProfile(req.body);
      res.json(profile);
    } catch (error) {
      console.error("Failed to upsert partner profile:", error);
      res.status(500).json({ error: "Failed to upsert partner profile" });
    }
  });

  // DELETE /api/admin/partner-profiles/:id — 어드민: 파트너 삭제 (제휴 관계 포함)
  app.delete("/api/admin/partner-profiles/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) return res.status(403).json({ error: "Admin only" });
      await storage.deletePartnerProfile(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete partner profile:", error);
      res.status(500).json({ error: "Failed to delete partner profile" });
    }
  });

  // POST /api/partner-affiliates/:partnerId/businesses — 어드민: 제휴업소 추가
  app.post("/api/partner-affiliates/:partnerId/businesses", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      const { partnerId } = req.params;
      const isAdmin = user.role === "admin" || user.role === "subadmin";
      if (!isAdmin) return res.status(403).json({ error: "Admin only" });
      const { businessId, discountRate, note, raw, badges } = req.body;
      if (!businessId) return res.status(400).json({ error: "businessId required" });
      const row = await storage.addPartnerAffiliate({ partnerId, businessId, discountRate, note, raw, badges });
      res.json(row);
    } catch (error) {
      console.error("Failed to add partner affiliate:", error);
      res.status(500).json({ error: "Failed to add partner affiliate" });
    }
  });

  // PATCH /api/partner-affiliates/:partnerId/businesses/:id — 제휴업소 정보 수정
  app.patch("/api/partner-affiliates/:partnerId/businesses/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      const { partnerId } = req.params;
      const rowId = parseInt(req.params.id, 10);
      const isAdmin = user.role === "admin" || user.role === "subadmin";
      if (!isAdmin) return res.status(403).json({ error: "Admin only" });
      const { discountRate, note, raw, badges } = req.body;
      const row = await storage.updatePartnerAffiliate(rowId, { discountRate, note, raw, badges });
      res.json(row);
    } catch (error) {
      console.error("Failed to update partner affiliate:", error);
      res.status(500).json({ error: "Failed to update partner affiliate" });
    }
  });

  // DELETE /api/partner-affiliates/:partnerId/businesses/:id — 제휴업소 제거
  app.delete("/api/partner-affiliates/:partnerId/businesses/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      const { partnerId: _partnerId } = req.params;
      const rowId = parseInt(req.params.id, 10);
      const isAdmin = user.role === "admin" || user.role === "subadmin";
      if (!isAdmin) return res.status(403).json({ error: "Admin only" });
      await storage.deletePartnerAffiliate(rowId);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete partner affiliate:", error);
      res.status(500).json({ error: "Failed to delete partner affiliate" });
    }
  });

  // Partner memo/note to customer for a specific reservation
  app.post("/api/reservations/:id/partner-memo", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });

      const { id } = req.params;
      const { message } = req.body;
      if (!message || !message.trim()) {
        return res.status(400).json({ error: "Message is required" });
      }

      const [existingReservation] = await db.select().from(reservations).where(eq(reservations.id, id));
      if (!existingReservation) return res.status(404).json({ error: "Reservation not found" });

      const isAdmin = user.role === "admin" || user.role === "subadmin";
      const isBusinessOwner = existingReservation.businessOwnerId === user.id;

      if (!isAdmin && !isBusinessOwner) {
        return res.status(403).json({ error: "Not authorized" });
      }

      await db.insert(notifications).values({
        userId: existingReservation.userId,
        type: "system",
        title: `${existingReservation.businessName || "업소"} 예약 안내`,
        message: message.trim(),
        relatedId: id,
        relatedType: "reservation",
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to send partner memo:", error);
      res.status(500).json({ error: "Failed to send memo" });
    }
  });

  // ==================== NOTIFICATION API ====================

  // Admin: Get all notifications
  app.get("/api/admin/notifications", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) {
        return res.status(403).json({ error: "Admin access required" });
      }

      // Only get admin-created notifications with batch IDs (grouped by batch)
      const allNotifications = await db.select()
        .from(notifications)
        .where(
          and(
            eq(notifications.type, "admin"),
            like(notifications.relatedType, 'admin_batch:%')
          )
        )
        .orderBy(desc(notifications.createdAt))
        .limit(500);

      // Group notifications by batchId (relatedId)
      const batchMap = new Map<string, {
        batchId: string;
        title: string;
        message: string;
        target: string;
        totalCount: number;
        readCount: number;
        isRecalled: boolean;
        createdAt: Date | null;
      }>();

      for (const notification of allNotifications) {
        const batchId = notification.relatedId;
        if (!batchId) continue;

        if (!batchMap.has(batchId)) {
          const relatedType = notification.relatedType || '';
          const isRecalled = relatedType.includes(':recalled');
          const target = relatedType.replace('admin_batch:', '').replace(':recalled', '') || 'all';
          batchMap.set(batchId, {
            batchId,
            title: notification.title,
            message: notification.message,
            target,
            totalCount: 0,
            readCount: 0,
            isRecalled,
            createdAt: notification.createdAt,
          });
        }

        const batch = batchMap.get(batchId)!;
        batch.totalCount++;
        if (notification.isRead) {
          batch.readCount++;
        }
      }

      // Convert to array and sort by createdAt desc
      const groupedNotifications = Array.from(batchMap.values())
        .sort((a, b) => {
          if (!a.createdAt || !b.createdAt) return 0;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

      res.json(groupedNotifications);
    } catch (error) {
      console.error("Failed to get admin notifications:", error);
      res.status(500).json({ error: "Failed to get notifications" });
    }
  });

  // Admin: Send notification to users
  app.post("/api/admin/notifications", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { title, message, target, type = "admin" } = req.body;

      if (!title || !message) {
        return res.status(400).json({ error: "Title and message are required" });
      }

      // Generate unique batch ID for this notification send
      const batchId = crypto.randomUUID();

      // Get target users based on target type
      let targetUsers: { id: string }[] = [];
      
      if (target === "all") {
        targetUsers = await db.select({ id: users.id }).from(users);
      } else if (target === "general") {
        targetUsers = await db.select({ id: users.id }).from(users).where(eq(users.role, "general"));
      } else if (target === "premium") {
        targetUsers = await db.select({ id: users.id }).from(users).where(eq(users.tier, "premium"));
      } else if (target === "business") {
        targetUsers = await db.select({ id: users.id }).from(users).where(eq(users.role, "business"));
      } else {
        return res.status(400).json({ error: "Invalid target" });
      }

      // Create notifications for all target users with batch ID and target info
      const createdNotifications = [];
      for (const targetUser of targetUsers) {
        const [notification] = await db.insert(notifications).values({
          userId: targetUser.id,
          type,
          title,
          message,
          relatedId: batchId,
          relatedType: `admin_batch:${target}`,
        }).returning();
        createdNotifications.push(notification);
      }

      res.json({ 
        success: true, 
        count: createdNotifications.length,
        message: `${createdNotifications.length}명에게 알림을 전송했습니다.` 
      });
    } catch (error) {
      console.error("Failed to send notifications:", error);
      res.status(500).json({ error: "Failed to send notifications" });
    }
  });

  // Admin: Delete notification batch (by batchId)
  app.delete("/api/admin/notifications/:batchId", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { batchId } = req.params;
      
      // Delete all notifications with this batch ID
      await db.delete(notifications).where(eq(notifications.relatedId, batchId));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete notification:", error);
      res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  // Admin: Recall notification batch (mark as recalled)
  app.post("/api/admin/notifications/:batchId/recall", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { batchId } = req.params;
      
      // Get current notifications to check their relatedType
      const existingNotifications = await db.select()
        .from(notifications)
        .where(eq(notifications.relatedId, batchId))
        .limit(1);
      
      if (existingNotifications.length === 0) {
        return res.status(404).json({ error: "Notification batch not found" });
      }
      
      const currentRelatedType = existingNotifications[0].relatedType || '';
      
      // Mark as recalled by updating relatedType to include :recalled suffix
      if (!currentRelatedType.includes(':recalled')) {
        const newRelatedType = currentRelatedType + ':recalled';
        await db.update(notifications)
          .set({ relatedType: newRelatedType })
          .where(eq(notifications.relatedId, batchId));
      }
      
      res.json({ success: true, message: "알림이 회수되었습니다." });
    } catch (error) {
      console.error("Failed to recall notification:", error);
      res.status(500).json({ error: "Failed to recall notification" });
    }
  });

  // Get user's notifications
  app.get("/api/notifications", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const userNotifications = await db.select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, user.id),
            // Exclude recalled notifications
            sql`(${notifications.relatedType} IS NULL OR ${notifications.relatedType} NOT LIKE '%:recalled%')`
          )
        )
        .orderBy(desc(notifications.createdAt));

      res.json(userNotifications);
    } catch (error) {
      console.error("Failed to get notifications:", error);
      res.status(500).json({ error: "Failed to get notifications" });
    }
  });

  // Get unread notification count
  app.get("/api/notifications/unread-count", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const unreadNotifications = await db.select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, user.id),
            eq(notifications.isRead, false),
            // Exclude recalled notifications
            sql`(${notifications.relatedType} IS NULL OR ${notifications.relatedType} NOT LIKE '%:recalled%')`
          )
        );

      res.json({ count: unreadNotifications.length });
    } catch (error) {
      console.error("Failed to get unread count:", error);
      res.status(500).json({ error: "Failed to get unread count" });
    }
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { id } = req.params;

      const [notification] = await db.select()
        .from(notifications)
        .where(eq(notifications.id, id));

      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }

      if (notification.userId !== user.id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const [updatedNotification] = await db.update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(eq(notifications.id, id))
        .returning();

      res.json(updatedNotification);
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      res.status(500).json({ error: "Failed to update notification" });
    }
  });

  // Mark all notifications as read
  app.patch("/api/notifications/read-all", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Authentication required" });
      }

      await db.update(notifications)
        .set({ isRead: true, readAt: new Date() })
        .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)));

      res.json({ success: true });
    } catch (error) {
      console.error("Failed to mark all as read:", error);
      res.status(500).json({ error: "Failed to update notifications" });
    }
  });

  // Delete single notification (own only)
  app.delete("/api/notifications/all", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      await db.delete(notifications).where(eq(notifications.userId, user.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete all notifications:", error);
      res.status(500).json({ error: "Failed to delete notifications" });
    }
  });

  app.delete("/api/notifications/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user) return res.status(401).json({ error: "Authentication required" });
      await db.delete(notifications).where(
        and(eq(notifications.id, req.params.id), eq(notifications.userId, user.id))
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete notification:", error);
      res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  // ==================== News Articles API ====================
  
  // Get latest news articles (public) - auto-refresh if data is stale (>30 min)
  app.get("/api/news", async (req: Request, res: Response) => {
    try {
      const { getLatestNews } = await import("./news-scraper");
      const articles = await getLatestNews();
      res.json(articles);
    } catch (error) {
      console.error("Failed to fetch news:", error);
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  // Force refresh news (admin only)
  app.post("/api/admin/news/refresh", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = req.user;
      if (!user || (user.role !== "admin" && user.role !== "subadmin")) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const { updateNewsArticles } = await import("./news-scraper");
      const result = await updateNewsArticles();
      res.json(result);
    } catch (error) {
      console.error("Failed to refresh news:", error);
      res.status(500).json({ error: "Failed to refresh news" });
    }
  });

  // ============== ANNOUNCEMENTS API ==============
  
  // Get active announcements for current user
  app.get("/api/announcements", async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthenticatedRequest;
      const user = authReq.user;
      
      // Determine user type for target filtering
      let userType = "guest";
      if (user) {
        if (user.role === "business" || user.role === "exchange") {
          userType = "business";
        } else if (user.tier === "premium") {
          userType = "premium";
        } else {
          userType = "general";
        }
      }
      
      const now = new Date();
      const allAnnouncements = await db.select().from(announcements)
        .where(eq(announcements.isActive, true))
        .orderBy(desc(announcements.priority), desc(announcements.createdAt));
      
      // Filter by target and date
      const filtered = allAnnouncements.filter(a => {
        // Check date range
        if (a.startAt && new Date(a.startAt) > now) return false;
        if (a.endAt && new Date(a.endAt) < now) return false;
        
        // Check target
        if (a.target === "all") return true;
        if (a.target === userType) return true;
        
        return false;
      });
      
      res.json(filtered);
    } catch (error) {
      console.error("Failed to fetch announcements:", error);
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });
  
  // Admin: Get all announcements
  app.get("/api/admin/announcements", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const result = await db.select().from(announcements)
        .orderBy(desc(announcements.createdAt));
      
      res.json(result);
    } catch (error) {
      console.error("Failed to fetch announcements:", error);
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });
  
  // Admin: Create announcement
  app.post("/api/admin/announcements", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { title, content, imageUrl, linkUrl, linkText, type, target, startAt, endAt, priority, isActive } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }
      
      const [created] = await db.insert(announcements).values({
        title,
        content,
        imageUrl,
        linkUrl,
        linkText,
        type: type || "info",
        target: target || "all",
        startAt: startAt ? new Date(startAt) : new Date(),
        endAt: endAt ? new Date(endAt) : null,
        priority: priority || 0,
        isActive: isActive !== false,
        createdBy: req.user.id,
      }).returning();
      
      res.json(created);
    } catch (error) {
      console.error("Failed to create announcement:", error);
      res.status(500).json({ error: "Failed to create announcement" });
    }
  });
  
  // Admin: Update announcement
  app.patch("/api/admin/announcements/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      const updates = req.body;
      
      // Convert date strings to Date objects
      if (updates.startAt) updates.startAt = new Date(updates.startAt);
      if (updates.endAt) updates.endAt = updates.endAt ? new Date(updates.endAt) : null;
      updates.updatedAt = new Date();
      
      const [updated] = await db.update(announcements)
        .set(updates)
        .where(eq(announcements.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update announcement:", error);
      res.status(500).json({ error: "Failed to update announcement" });
    }
  });
  
  // Admin: Delete announcement
  app.delete("/api/admin/announcements/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      
      const [deleted] = await db.delete(announcements)
        .where(eq(announcements.id, id))
        .returning();
      
      if (!deleted) {
        return res.status(404).json({ error: "Announcement not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete announcement:", error);
      res.status(500).json({ error: "Failed to delete announcement" });
    }
  });

  // ==================== Embassy Notices API ====================
  
  // Public: Get active embassy notices
  app.get("/api/embassy-notices", async (req: Request, res: Response) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      
      const notices = await db.select()
        .from(embassyNotices)
        .where(eq(embassyNotices.isActive, true))
        .orderBy(desc(embassyNotices.isPinned), desc(embassyNotices.publishedAt))
        .limit(limit);
      
      res.json(notices);
    } catch (error) {
      console.error("Failed to fetch embassy notices:", error);
      res.status(500).json({ error: "Failed to fetch embassy notices" });
    }
  });
  
  // Admin: Get all embassy notices
  app.get("/api/admin/embassy-notices", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const notices = await db.select()
        .from(embassyNotices)
        .orderBy(desc(embassyNotices.isPinned), desc(embassyNotices.publishedAt));
      
      res.json(notices);
    } catch (error) {
      console.error("Failed to fetch embassy notices:", error);
      res.status(500).json({ error: "Failed to fetch embassy notices" });
    }
  });
  
  // Admin: Create embassy notice
  app.post("/api/admin/embassy-notices", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { title, source, originalUrl, publishedAt, isPinned } = req.body;
      
      if (!title || !source || !originalUrl || !publishedAt) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      const [notice] = await db.insert(embassyNotices)
        .values({
          title,
          source,
          originalUrl,
          publishedAt: new Date(publishedAt),
          isPinned: isPinned || false,
          isActive: true,
          createdBy: req.user?.id,
        })
        .returning();
      
      res.json(notice);
    } catch (error) {
      console.error("Failed to create embassy notice:", error);
      res.status(500).json({ error: "Failed to create embassy notice" });
    }
  });
  
  // Admin: Update embassy notice
  app.patch("/api/admin/embassy-notices/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      const { title, source, originalUrl, publishedAt, isPinned, isActive } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title;
      if (source !== undefined) updateData.source = source;
      if (originalUrl !== undefined) updateData.originalUrl = originalUrl;
      if (publishedAt !== undefined) updateData.publishedAt = new Date(publishedAt);
      if (isPinned !== undefined) updateData.isPinned = isPinned;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(embassyNotices)
        .set(updateData)
        .where(eq(embassyNotices.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Embassy notice not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update embassy notice:", error);
      res.status(500).json({ error: "Failed to update embassy notice" });
    }
  });
  
  // Admin: Delete embassy notice
  app.delete("/api/admin/embassy-notices/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      
      const [deleted] = await db.delete(embassyNotices)
        .where(eq(embassyNotices.id, id))
        .returning();
      
      if (!deleted) {
        return res.status(404).json({ error: "Embassy notice not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete embassy notice:", error);
      res.status(500).json({ error: "Failed to delete embassy notice" });
    }
  });

  // ============================================
  // Community Recommend Businesses API
  // ============================================

  // Get recommended businesses by subcategory (restaurant, cafe, massage)
  app.get("/api/community/recommend/businesses", async (req: Request, res: Response) => {
    try {
      const { subcategory } = req.query;
      
      // Map subcategory to category_id patterns
      const categoryMappings: Record<string, string[]> = {
        restaurant: ['restaurant', 'vn-restaurant'],
        cafe: ['cafe', 'vn-cafe'],
        massage: ['massage', 'vn-massage'],
      };
      
      const categoryIds = categoryMappings[subcategory as string] || [];
      
      if (categoryIds.length === 0) {
        return res.json([]);
      }
      
      // Fetch businesses from database
      const businesses = await db.select({
        id: businessRegistrations.id,
        name: businessRegistrations.name,
        categoryId: businessRegistrations.categoryId,
        subcategoryId: businessRegistrations.subcategoryId,
        description: businessRegistrations.description,
        mainImage: businessRegistrations.mainImage,
        address: businessRegistrations.address,
        phone: businessRegistrations.phone,
        businessOrigin: businessRegistrations.businessOrigin,
      })
      .from(businessRegistrations)
      .where(
        and(
          eq(businessRegistrations.status, 'approved'),
          eq(businessRegistrations.isActive, true),
          or(...categoryIds.map(catId => eq(businessRegistrations.categoryId, catId)))
        )
      )
      .orderBy(desc(businessRegistrations.isFeatured), desc(businessRegistrations.createdAt))
      .limit(50);
      
      res.json(businesses);
    } catch (error) {
      console.error("Failed to fetch recommend businesses:", error);
      res.status(500).json({ error: "Failed to fetch businesses" });
    }
  });

  // ============================================
  // Community Posts (자유게시판) API
  // ============================================

  // Get community posts with optional category filter
  app.get("/api/community/posts", async (req: Request, res: Response) => {
    try {
      const { category, subcategory, limit = "20", offset = "0" } = req.query;
      const limitNum = Math.min(parseInt(limit as string) || 20, 100);
      const offsetNum = parseInt(offset as string) || 0;
      
      // Build where conditions
      const conditions = [eq(communityPosts.isActive, true)];
      if (category && category !== "all") {
        conditions.push(eq(communityPosts.category, category as string));
      }
      if (subcategory && subcategory !== "all") {
        conditions.push(eq(communityPosts.subcategory, subcategory as string));
      }
      
      const posts = await db.select()
        .from(communityPosts)
        .where(and(...conditions))
        .orderBy(desc(communityPosts.isPinned), desc(communityPosts.createdAt))
        .limit(limitNum)
        .offset(offsetNum);
      
      // Get total count
      const countResult = await db.select({ count: sql<number>`count(*)` })
        .from(communityPosts)
        .where(and(...conditions));
      
      res.json({ 
        posts, 
        total: Number(countResult[0]?.count || 0),
        categories: communityCategories
      });
    } catch (error) {
      console.error("Failed to fetch community posts:", error);
      res.status(500).json({ error: "Failed to fetch community posts" });
    }
  });

  // Get posts summary by category (for main page display)
  app.get("/api/community/posts/summary", async (req: Request, res: Response) => {
    try {
      const summary: Record<string, { pinned: any[]; recent: any[]; total: number }> = {};
      
      // Get comment counts for all posts
      const commentCounts = await db.select({
        postId: communityComments.postId,
        count: sql<number>`count(*)`
      })
        .from(communityComments)
        .groupBy(communityComments.postId);
      
      const commentCountMap: Record<string, number> = {};
      for (const cc of commentCounts) {
        commentCountMap[cc.postId] = Number(cc.count);
      }
      
      for (const category of communityCategories) {
        // Get pinned posts (up to 2)
        const pinnedPosts = await db.select()
          .from(communityPosts)
          .where(and(
            eq(communityPosts.isActive, true),
            eq(communityPosts.category, category),
            eq(communityPosts.isPinned, true)
          ))
          .orderBy(desc(communityPosts.createdAt))
          .limit(2);
        
        // Get recent posts (up to 5, excluding pinned)
        const recentPosts = await db.select()
          .from(communityPosts)
          .where(and(
            eq(communityPosts.isActive, true),
            eq(communityPosts.category, category),
            eq(communityPosts.isPinned, false)
          ))
          .orderBy(desc(communityPosts.createdAt))
          .limit(5);
        
        // Get total count
        const countResult = await db.select({ count: sql<number>`count(*)` })
          .from(communityPosts)
          .where(and(
            eq(communityPosts.isActive, true),
            eq(communityPosts.category, category)
          ));
        
        // Add comment counts to posts
        const pinnedWithComments = pinnedPosts.map(p => ({
          ...p,
          commentCount: commentCountMap[p.id] || 0
        }));
        const recentWithComments = recentPosts.map(p => ({
          ...p,
          commentCount: commentCountMap[p.id] || 0
        }));
        
        summary[category] = {
          pinned: pinnedWithComments,
          recent: recentWithComments,
          total: Number(countResult[0]?.count || 0)
        };
      }
      
      res.json({ summary, categories: communityCategories });
    } catch (error) {
      console.error("Failed to fetch community posts summary:", error);
      res.status(500).json({ error: "Failed to fetch posts summary" });
    }
  });

  // Get single community post by category and postNumber
  app.get("/api/community/:category/:postNumber", async (req: Request, res: Response) => {
    try {
      const { category, postNumber } = req.params;
      const postNum = parseInt(postNumber, 10);
      
      if (isNaN(postNum)) {
        return res.status(400).json({ error: "Invalid post number" });
      }
      
      const [post] = await db.select()
        .from(communityPosts)
        .where(and(
          eq(communityPosts.category, category),
          eq(communityPosts.postNumber, postNum)
        ));
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Increment view count
      await db.update(communityPosts)
        .set({ viewCount: sql`${communityPosts.viewCount} + 1` })
        .where(eq(communityPosts.id, post.id));
      
      res.json({ ...post, viewCount: post.viewCount + 1 });
    } catch (error) {
      console.error("Failed to fetch community post:", error);
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  // Get single community post by ID (legacy support)
  app.get("/api/community/posts/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Try to find by postNumber first (for new URL format)
      const postNumber = parseInt(id, 10);
      let post;
      
      if (!isNaN(postNumber)) {
        [post] = await db.select()
          .from(communityPosts)
          .where(eq(communityPosts.postNumber, postNumber));
      }
      
      // If not found by postNumber, try by UUID
      if (!post) {
        [post] = await db.select()
          .from(communityPosts)
          .where(eq(communityPosts.id, id));
      }
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Increment view count
      await db.update(communityPosts)
        .set({ viewCount: sql`${communityPosts.viewCount} + 1` })
        .where(eq(communityPosts.id, post.id));
      
      res.json({ ...post, viewCount: post.viewCount + 1 });
    } catch (error) {
      console.error("Failed to fetch community post:", error);
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  // Create community post (authenticated users only)
  app.post("/api/community/posts", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { category, subcategory, fleamarketType, title, content, coverImage, images } = req.body;
      
      if (!title?.trim()) {
        return res.status(400).json({ error: "Title is required" });
      }
      
      if (!communityCategories.includes(category)) {
        return res.status(400).json({ error: "Invalid category" });
      }
      
      // Validate fleamarketType for fleamarket category
      const validFleamarketTypes = ["free_share", "sell", "buy"];
      if (category === "fleamarket" && fleamarketType && !validFleamarketTypes.includes(fleamarketType)) {
        return res.status(400).json({ error: "Invalid fleamarket type" });
      }
      
      // Get next postNumber
      const [maxResult] = await db.select({ maxNum: sql<number>`COALESCE(MAX(${communityPosts.postNumber}), 0)` })
        .from(communityPosts);
      const nextPostNumber = (maxResult?.maxNum || 0) + 1;
      
      const [post] = await db.insert(communityPosts)
        .values({
          postNumber: nextPostNumber,
          category,
          subcategory: subcategory || null,
          fleamarketType: category === "fleamarket" ? (fleamarketType || null) : null,
          title: title.trim(),
          content,
          coverImage,
          images: images || [],
          authorId: req.user!.id,
          authorName: req.user!.displayName || req.user!.email?.split('@')[0] || "익명",
          authorRole: req.user!.role || "general",
          isPinned: false,
          isActive: true,
          isCompleted: false,
        })
        .returning();
      
      res.status(201).json(post);
    } catch (error) {
      console.error("Failed to create community post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Update own community post
  app.patch("/api/community/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { title, content, coverImage, images, category, isPinned, isActive } = req.body;
      
      // Check ownership
      const [existing] = await db.select()
        .from(communityPosts)
        .where(eq(communityPosts.id, id));
      
      if (!existing) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      const isAdmin = req.user?.role === "admin" || req.user?.role === "subadmin";
      
      if (existing.authorId !== req.user!.id && !isAdmin) {
        return res.status(403).json({ error: "Not authorized to edit this post" });
      }
      
      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (coverImage !== undefined) updateData.coverImage = coverImage;
      if (images !== undefined) updateData.images = images;
      
      // Admin-only fields: category, isPinned, isActive
      if (isAdmin) {
        if (category !== undefined) updateData.category = category;
        if (isPinned !== undefined) updateData.isPinned = isPinned;
        if (isActive !== undefined) updateData.isActive = isActive;
      }
      
      const [updated] = await db.update(communityPosts)
        .set(updateData)
        .where(eq(communityPosts.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update community post:", error);
      res.status(500).json({ error: "Failed to update post" });
    }
  });

  // Delete own community post
  app.delete("/api/community/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      
      const [existing] = await db.select()
        .from(communityPosts)
        .where(eq(communityPosts.id, id));
      
      if (!existing) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      if (existing.authorId !== req.user!.id && req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Not authorized to delete this post" });
      }
      
      await db.delete(communityPosts)
        .where(eq(communityPosts.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete community post:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // Toggle completion status for fleamarket posts (author only)
  app.patch("/api/community/posts/:id/complete", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { isCompleted } = req.body;
      
      // Get post to verify ownership and category
      const [post] = await db.select()
        .from(communityPosts)
        .where(eq(communityPosts.id, id));
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Only author can toggle completion status
      if (post.authorId !== req.user!.id && req.user!.role !== "admin" && req.user!.role !== "subadmin") {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      // Only fleamarket posts can be marked as completed
      if (post.category !== "fleamarket") {
        return res.status(400).json({ error: "Only fleamarket posts can be marked as completed" });
      }
      
      const [updated] = await db.update(communityPosts)
        .set({ isCompleted, updatedAt: new Date() })
        .where(eq(communityPosts.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to toggle completion status:", error);
      res.status(500).json({ error: "Failed to toggle completion status" });
    }
  });

  // Admin: Toggle pin status
  app.patch("/api/admin/community/posts/:id/pin", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      const { isPinned } = req.body;
      
      const [updated] = await db.update(communityPosts)
        .set({ isPinned, updatedAt: new Date() })
        .where(eq(communityPosts.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update pin status:", error);
      res.status(500).json({ error: "Failed to update pin status" });
    }
  });

  // Admin: Get all community posts
  app.get("/api/admin/community/posts", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { category, limit = "50", offset = "0" } = req.query;
      const limitNum = Math.min(parseInt(limit as string) || 50, 200);
      const offsetNum = parseInt(offset as string) || 0;
      
      let posts;
      let countResult;
      
      if (category && category !== "all") {
        posts = await db.select()
          .from(communityPosts)
          .where(eq(communityPosts.category, category as string))
          .orderBy(desc(communityPosts.createdAt))
          .limit(limitNum)
          .offset(offsetNum);
        
        countResult = await db.select({ count: sql<number>`count(*)` })
          .from(communityPosts)
          .where(eq(communityPosts.category, category as string));
      } else {
        posts = await db.select()
          .from(communityPosts)
          .orderBy(desc(communityPosts.createdAt))
          .limit(limitNum)
          .offset(offsetNum);
        
        countResult = await db.select({ count: sql<number>`count(*)` })
          .from(communityPosts);
      }
      
      res.json({ 
        posts, 
        total: Number(countResult[0]?.count || 0),
        categories: communityCategories
      });
    } catch (error) {
      console.error("Failed to fetch admin community posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  // Admin: Delete community post
  app.delete("/api/admin/community/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      
      await db.delete(communityPosts)
        .where(eq(communityPosts.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete community post:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  });

  // ==================== COMMUNITY COMMENTS API ====================
  
  // Get comments for a post (with nested replies)
  app.get("/api/community/posts/:postId/comments", async (req: Request, res: Response) => {
    try {
      const { postId } = req.params;
      
      const comments = await db.select({
        id: communityComments.id,
        postId: communityComments.postId,
        parentId: communityComments.parentId,
        content: communityComments.content,
        authorId: communityComments.authorId,
        authorName: communityComments.authorName,
        authorRole: users.role,
        isDeleted: communityComments.isDeleted,
        createdAt: communityComments.createdAt,
        updatedAt: communityComments.updatedAt,
      })
        .from(communityComments)
        .leftJoin(users, eq(communityComments.authorId, users.id))
        .where(and(
          eq(communityComments.postId, postId),
          eq(communityComments.isDeleted, false)
        ))
        .orderBy(asc(communityComments.createdAt));
      
      res.json(comments);
    } catch (error) {
      console.error("Failed to get comments:", error);
      res.status(500).json({ error: "Failed to get comments" });
    }
  });

  // Get comment count for a post
  app.get("/api/community/posts/:postId/comments/count", async (req: Request, res: Response) => {
    try {
      const { postId } = req.params;
      
      const result = await db.select({ count: sql<number>`count(*)::int` })
        .from(communityComments)
        .where(and(
          eq(communityComments.postId, postId),
          eq(communityComments.isDeleted, false)
        ));
      
      res.json({ count: result[0]?.count || 0 });
    } catch (error) {
      console.error("Failed to get comment count:", error);
      res.status(500).json({ error: "Failed to get comment count" });
    }
  });

  // Get comment counts for multiple posts (for list view)
  app.post("/api/community/comments/counts", async (req: Request, res: Response) => {
    try {
      const { postIds } = req.body as { postIds: string[] };
      
      if (!postIds || !Array.isArray(postIds) || postIds.length === 0) {
        return res.json({});
      }
      
      const result = await db.select({
        postId: communityComments.postId,
        count: sql<number>`count(*)::int`
      })
        .from(communityComments)
        .where(and(
          inArray(communityComments.postId, postIds),
          eq(communityComments.isDeleted, false)
        ))
        .groupBy(communityComments.postId);
      
      const counts: Record<string, number> = {};
      result.forEach(r => {
        counts[r.postId] = r.count;
      });
      
      res.json(counts);
    } catch (error) {
      console.error("Failed to get comment counts:", error);
      res.status(500).json({ error: "Failed to get comment counts" });
    }
  });

  // Create a comment
  app.post("/api/community/posts/:postId/comments", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { postId } = req.params;
      const { content, parentId } = req.body;
      
      if (!content || !content.trim()) {
        return res.status(400).json({ error: "Content is required" });
      }
      
      const comment: InsertCommunityComment = {
        postId,
        parentId: parentId || null,
        content: content.trim(),
        authorId: req.user!.id,
        authorName: req.user!.displayName || req.user!.email || "익명",
      };
      
      const [newComment] = await db.insert(communityComments)
        .values(comment)
        .returning();
      
      res.json(newComment);
    } catch (error) {
      console.error("Failed to create comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // Update a comment
  app.patch("/api/community/comments/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { content } = req.body;
      
      const [existing] = await db.select()
        .from(communityComments)
        .where(eq(communityComments.id, id));
      
      if (!existing) {
        return res.status(404).json({ error: "Comment not found" });
      }
      
      const isAdmin = req.user?.role === "admin" || req.user?.role === "subadmin";
      if (existing.authorId !== req.user?.id && !isAdmin) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      const [updated] = await db.update(communityComments)
        .set({ 
          content: content.trim(),
          updatedAt: new Date()
        })
        .where(eq(communityComments.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update comment:", error);
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  // Delete a comment (soft delete)
  app.delete("/api/community/comments/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      
      const [existing] = await db.select()
        .from(communityComments)
        .where(eq(communityComments.id, id));
      
      if (!existing) {
        return res.status(404).json({ error: "Comment not found" });
      }
      
      const isAdmin = req.user?.role === "admin" || req.user?.role === "subadmin";
      if (existing.authorId !== req.user?.id && !isAdmin) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      await db.update(communityComments)
        .set({ 
          isDeleted: true,
          updatedAt: new Date()
        })
        .where(eq(communityComments.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // ==================== PARTNER BOARD API (사업자 전용 게시판) ====================
  
  // Get partner board posts (for business users only)
  app.get("/api/partner-board/posts", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Only business users, admins, and subadmins can access
      const userRole = req.user?.role;
      if (userRole !== "business" && userRole !== "admin" && userRole !== "subadmin") {
        return res.status(403).json({ error: "Access denied. Business users only." });
      }
      
      const { limit = "20", offset = "0" } = req.query;
      const limitNum = Math.min(parseInt(limit as string) || 20, 100);
      const offsetNum = parseInt(offset as string) || 0;
      
      const posts = await db.select()
        .from(partnerBoardPosts)
        .where(eq(partnerBoardPosts.isActive, true))
        .orderBy(desc(partnerBoardPosts.isPinned), desc(partnerBoardPosts.createdAt))
        .limit(limitNum)
        .offset(offsetNum);
      
      const countResult = await db.select({ count: sql<number>`count(*)` })
        .from(partnerBoardPosts)
        .where(eq(partnerBoardPosts.isActive, true));
      
      res.json({ 
        posts, 
        total: Number(countResult[0]?.count || 0) 
      });
    } catch (error) {
      console.error("Failed to fetch partner board posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  // Get single partner board post
  app.get("/api/partner-board/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userRole = req.user?.role;
      if (userRole !== "business" && userRole !== "admin" && userRole !== "subadmin") {
        return res.status(403).json({ error: "Access denied. Business users only." });
      }
      
      const { id } = req.params;
      
      const [post] = await db.select()
        .from(partnerBoardPosts)
        .where(eq(partnerBoardPosts.id, id));
      
      if (!post) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      // Increment view count
      await db.update(partnerBoardPosts)
        .set({ viewCount: sql`${partnerBoardPosts.viewCount} + 1` })
        .where(eq(partnerBoardPosts.id, id));
      
      res.json(post);
    } catch (error) {
      console.error("Failed to fetch partner board post:", error);
      res.status(500).json({ error: "Failed to fetch post" });
    }
  });

  // Admin: Create partner board post
  app.post("/api/admin/partner-board/posts", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { title, content, coverImage, isPinned } = req.body;
      
      if (!title?.trim()) {
        return res.status(400).json({ error: "Title is required" });
      }
      
      const [post] = await db.insert(partnerBoardPosts)
        .values({
          title: title.trim(),
          content: content || "",
          coverImage,
          authorId: req.user.id,
          authorName: req.user.displayName || req.user.email?.split("@")[0] || "관리자",
          authorRole: req.user.role,
          isPinned: isPinned || false,
          isActive: true,
        })
        .returning();
      
      res.json(post);
    } catch (error) {
      console.error("Failed to create partner board post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Admin: Get all partner board posts
  app.get("/api/admin/partner-board/posts", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { limit = "50", offset = "0" } = req.query;
      const limitNum = Math.min(parseInt(limit as string) || 50, 200);
      const offsetNum = parseInt(offset as string) || 0;
      
      const posts = await db.select()
        .from(partnerBoardPosts)
        .orderBy(desc(partnerBoardPosts.createdAt))
        .limit(limitNum)
        .offset(offsetNum);
      
      const countResult = await db.select({ count: sql<number>`count(*)` })
        .from(partnerBoardPosts);
      
      res.json({ 
        posts, 
        total: Number(countResult[0]?.count || 0) 
      });
    } catch (error) {
      console.error("Failed to fetch admin partner board posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  // Admin: Update partner board post
  app.patch("/api/admin/partner-board/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      const { title, content, coverImage, isPinned, isActive } = req.body;
      
      const updateData: any = { updatedAt: new Date() };
      if (title !== undefined) updateData.title = title.trim();
      if (content !== undefined) updateData.content = content;
      if (coverImage !== undefined) updateData.coverImage = coverImage;
      if (isPinned !== undefined) updateData.isPinned = isPinned;
      if (isActive !== undefined) updateData.isActive = isActive;
      
      const [updated] = await db.update(partnerBoardPosts)
        .set(updateData)
        .where(eq(partnerBoardPosts.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Post not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update partner board post:", error);
      res.status(500).json({ error: "Failed to update post" });
    }
  });

  // Admin: Delete partner board post
  app.delete("/api/admin/partner-board/posts/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (req.user?.role !== "admin" && req.user?.role !== "subadmin") {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const { id } = req.params;
      
      await db.delete(partnerBoardPosts)
        .where(eq(partnerBoardPosts.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete partner board post:", error);
      res.status(500).json({ error: "Failed to delete post" });
    }
  });


  // Admin: Update inquiry status
  app.patch("/api/admin/business-inquiries/:id/status", requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      
      const [updated] = await db.update(businessInquiries)
        .set({
          status,
          updatedAt: new Date(),
        })
        .where(eq(businessInquiries.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Inquiry not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update inquiry status:", error);
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // =====================================================
  // USER SAVED ITEMS API (My List - synced across devices)
  // =====================================================
  
  // GET: Fetch all saved items for the current user
  app.get("/api/saved-items", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const items = await db.select()
        .from(userSavedItems)
        .where(eq(userSavedItems.userId, userId))
        .orderBy(desc(userSavedItems.createdAt));
      
      res.json(items);
    } catch (error) {
      console.error("Failed to fetch saved items:", error);
      res.status(500).json({ error: "Failed to fetch saved items" });
    }
  });
  
  // POST: Add a new saved item
  app.post("/api/saved-items", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { itemId, name, type, category, image, mapUrl, address, memo, visitCount, latitude, longitude, isCustom, url } = req.body;
      
      if (!itemId || !name || !type) {
        return res.status(400).json({ error: "itemId, name, and type are required" });
      }
      
      // Check if item already exists for this user (must match both itemId AND type)
      const existing = await db.select()
        .from(userSavedItems)
        .where(and(
          eq(userSavedItems.userId, userId),
          eq(userSavedItems.itemId, itemId),
          eq(userSavedItems.type, type)
        ))
        .limit(1);
      
      if (existing.length > 0) {
        // Update existing item instead of creating duplicate
        const [updated] = await db.update(userSavedItems)
          .set({
            name,
            type,
            category,
            image,
            mapUrl,
            address,
            memo,
            visitCount,
            latitude,
            longitude,
            isCustom,
            url,
            updatedAt: new Date(),
          })
          .where(eq(userSavedItems.id, existing[0].id))
          .returning();
        return res.json(updated);
      }
      
      const [newItem] = await db.insert(userSavedItems)
        .values({
          userId,
          itemId,
          name,
          type,
          category,
          image,
          mapUrl,
          address,
          memo,
          visitCount: visitCount || 0,
          latitude,
          longitude,
          isCustom: isCustom || false,
          url,
        })
        .returning();
      
      res.status(201).json(newItem);
    } catch (error) {
      console.error("Failed to save item:", error);
      res.status(500).json({ error: "Failed to save item" });
    }
  });
  
  // PATCH: Update a saved item (for memo, visitCount, etc.)
  app.patch("/api/saved-items/:itemId", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { itemId } = req.params;
      const { type } = req.query;
      const updates = req.body;
      
      const conditions = [
        eq(userSavedItems.userId, userId),
        eq(userSavedItems.itemId, itemId)
      ];
      
      if (type && typeof type === 'string') {
        conditions.push(eq(userSavedItems.type, type));
      }
      
      const [updated] = await db.update(userSavedItems)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(and(...conditions))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ error: "Item not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update saved item:", error);
      res.status(500).json({ error: "Failed to update item" });
    }
  });
  
  // DELETE: Remove a saved item
  app.delete("/api/saved-items/:itemId", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { itemId } = req.params;
      const { type } = req.query;
      
      const conditions = [
        eq(userSavedItems.userId, userId),
        eq(userSavedItems.itemId, itemId)
      ];
      
      if (type && typeof type === 'string') {
        conditions.push(eq(userSavedItems.type, type));
      }
      
      const deleted = await db.delete(userSavedItems)
        .where(and(...conditions))
        .returning();
      
      if (deleted.length === 0) {
        return res.status(404).json({ error: "Item not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete saved item:", error);
      res.status(500).json({ error: "Failed to delete item" });
    }
  });
  
  // POST: Bulk sync saved items (for migration from localStorage)
  app.post("/api/saved-items/bulk-sync", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { items } = req.body;
      
      if (!Array.isArray(items)) {
        return res.status(400).json({ error: "Items must be an array" });
      }
      
      // Get existing items for this user
      const existingItems = await db.select()
        .from(userSavedItems)
        .where(eq(userSavedItems.userId, userId));
      
      // Create a Set with itemId+type combination for proper duplicate checking
      const existingItemKeys = new Set(existingItems.map(item => `${item.itemId}:${item.type}`));
      
      // Filter out items that already exist (matching both itemId AND type)
      const newItems = items.filter(item => {
        const itemId = item.id || item.itemId;
        const key = `${itemId}:${item.type}`;
        return !existingItemKeys.has(key);
      });
      
      if (newItems.length > 0) {
        await db.insert(userSavedItems)
          .values(newItems.map(item => ({
            userId,
            itemId: item.id || item.itemId,
            name: item.name,
            type: item.type,
            category: item.category,
            image: item.image,
            mapUrl: item.mapUrl,
            address: item.address,
            memo: item.memo,
            visitCount: item.visitCount || 0,
            latitude: item.latitude,
            longitude: item.longitude,
            isCustom: item.isCustom || false,
            url: item.url,
          })));
      }
      
      // Return all items for this user
      const allItems = await db.select()
        .from(userSavedItems)
        .where(eq(userSavedItems.userId, userId))
        .orderBy(desc(userSavedItems.createdAt));
      
      res.json({ synced: newItems.length, items: allItems });
    } catch (error) {
      console.error("Failed to bulk sync items:", error);
      res.status(500).json({ error: "Failed to sync items" });
    }
  });
  
  // =====================================================
  // USER CATEGORY MEMOS API
  // =====================================================
  
  // GET: Fetch all category memos for the current user
  app.get("/api/category-memos", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const memos = await db.select()
        .from(userCategoryMemos)
        .where(eq(userCategoryMemos.userId, userId));
      
      // Convert to object format { category: memo }
      const memosObj: Record<string, string> = {};
      memos.forEach(m => {
        if (m.memo) {
          memosObj[m.category] = m.memo;
        }
      });
      
      res.json(memosObj);
    } catch (error) {
      console.error("Failed to fetch category memos:", error);
      res.status(500).json({ error: "Failed to fetch memos" });
    }
  });
  
  // PUT: Update or create a category memo
  app.put("/api/category-memos/:category", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { category } = req.params;
      const { memo } = req.body;
      
      // Check if memo exists
      const existing = await db.select()
        .from(userCategoryMemos)
        .where(and(
          eq(userCategoryMemos.userId, userId),
          eq(userCategoryMemos.category, category)
        ))
        .limit(1);
      
      if (existing.length > 0) {
        // Update existing
        const [updated] = await db.update(userCategoryMemos)
          .set({ memo, updatedAt: new Date() })
          .where(eq(userCategoryMemos.id, existing[0].id))
          .returning();
        return res.json(updated);
      } else {
        // Create new
        const [newMemo] = await db.insert(userCategoryMemos)
          .values({ userId, category, memo })
          .returning();
        return res.status(201).json(newMemo);
      }
    } catch (error) {
      console.error("Failed to update category memo:", error);
      res.status(500).json({ error: "Failed to update memo" });
    }
  });
  
  // POST: Bulk sync category memos (for migration from localStorage)
  app.post("/api/category-memos/bulk-sync", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { memos } = req.body;
      
      if (typeof memos !== 'object' || memos === null) {
        return res.status(400).json({ error: "Memos must be an object" });
      }
      
      // Get existing memos
      const existingMemos = await db.select()
        .from(userCategoryMemos)
        .where(eq(userCategoryMemos.userId, userId));
      
      const existingCategories = new Set(existingMemos.map(m => m.category));
      
      // Insert new memos that don't exist
      const newMemos = Object.entries(memos)
        .filter(([category]) => !existingCategories.has(category))
        .map(([category, memo]) => ({
          userId,
          category,
          memo: memo as string,
        }));
      
      if (newMemos.length > 0) {
        await db.insert(userCategoryMemos).values(newMemos);
      }
      
      // Return all memos
      const allMemos = await db.select()
        .from(userCategoryMemos)
        .where(eq(userCategoryMemos.userId, userId));
      
      const memosObj: Record<string, string> = {};
      allMemos.forEach(m => {
        if (m.memo) {
          memosObj[m.category] = m.memo;
        }
      });
      
      res.json({ synced: newMemos.length, memos: memosObj });
    } catch (error) {
      console.error("Failed to bulk sync memos:", error);
      res.status(500).json({ error: "Failed to sync memos" });
    }
  });

  // =====================================================
  // USER CHECKLIST API (for cross-device sync)
  // =====================================================
  
  // GET: Fetch checklist for the current user
  app.get("/api/checklist", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const [checklist] = await db.select()
        .from(userChecklist)
        .where(eq(userChecklist.userId, userId))
        .limit(1);
      
      if (!checklist) {
        return res.json({ checkedItems: {}, memo: "" });
      }
      
      res.json({
        checkedItems: checklist.checkedItems || {},
        memo: checklist.memo || "",
      });
    } catch (error) {
      console.error("Failed to fetch checklist:", error);
      res.status(500).json({ error: "Failed to fetch checklist" });
    }
  });
  
  // PUT: Update checklist (checked items and memo)
  app.put("/api/checklist", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      // Validate request body with Zod schema
      const parseResult = updateUserChecklistSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ 
          error: "Invalid request body", 
          details: parseResult.error.errors 
        });
      }
      
      const { checkedItems, memo } = parseResult.data;
      
      // Check if checklist exists
      const [existing] = await db.select()
        .from(userChecklist)
        .where(eq(userChecklist.userId, userId))
        .limit(1);
      
      if (existing) {
        const [updated] = await db.update(userChecklist)
          .set({
            checkedItems: checkedItems !== undefined ? checkedItems : existing.checkedItems,
            memo: memo !== undefined ? memo : existing.memo,
            updatedAt: new Date(),
          })
          .where(eq(userChecklist.id, existing.id))
          .returning();
        return res.json(updated);
      } else {
        const [newChecklist] = await db.insert(userChecklist)
          .values({
            userId,
            checkedItems: checkedItems || {},
            memo: memo || "",
          })
          .returning();
        return res.status(201).json(newChecklist);
      }
    } catch (error) {
      console.error("Failed to update checklist:", error);
      res.status(500).json({ error: "Failed to update checklist" });
    }
  });

  // Link preview API - scrape Open Graph metadata from Google Maps URLs
  // ===== USER ITINERARIES API =====
  
  // GET: Fetch all user itineraries
  app.get("/api/itineraries", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const itineraries = await db.select()
        .from(userItineraries)
        .where(eq(userItineraries.userId, userId))
        .orderBy(desc(userItineraries.updatedAt));
      
      res.json(itineraries);
    } catch (error) {
      console.error("Failed to fetch itineraries:", error);
      res.status(500).json({ error: "Failed to fetch itineraries" });
    }
  });
  
  // GET: Fetch single itinerary
  app.get("/api/itineraries/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { id } = req.params;
      const [itinerary] = await db.select()
        .from(userItineraries)
        .where(and(
          eq(userItineraries.id, id),
          eq(userItineraries.userId, userId)
        ))
        .limit(1);
      
      if (!itinerary) {
        return res.status(404).json({ error: "Itinerary not found" });
      }
      
      res.json(itinerary);
    } catch (error) {
      console.error("Failed to fetch itinerary:", error);
      res.status(500).json({ error: "Failed to fetch itinerary" });
    }
  });
  
  // POST: Create new itinerary
  app.post("/api/itineraries", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { name, templateId, nights, days, startDate, endDate, daysData } = req.body;
      
      if (!name || !nights || !days) {
        return res.status(400).json({ error: "Name, nights, and days are required" });
      }
      
      const [newItinerary] = await db.insert(userItineraries)
        .values({
          userId,
          name,
          templateId: templateId || null,
          nights,
          days,
          startDate: startDate || null,
          endDate: endDate || null,
          daysData: daysData || [],
        })
        .returning();
      
      res.status(201).json(newItinerary);
    } catch (error) {
      console.error("Failed to create itinerary:", error);
      res.status(500).json({ error: "Failed to create itinerary" });
    }
  });
  
  // PUT: Update itinerary
  app.put("/api/itineraries/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { id } = req.params;
      const { name, templateId, nights, days, startDate, endDate, daysData } = req.body;
      
      // Check ownership
      const [existing] = await db.select()
        .from(userItineraries)
        .where(and(
          eq(userItineraries.id, id),
          eq(userItineraries.userId, userId)
        ))
        .limit(1);
      
      if (!existing) {
        return res.status(404).json({ error: "Itinerary not found" });
      }
      
      const [updated] = await db.update(userItineraries)
        .set({
          name: name !== undefined ? name : existing.name,
          templateId: templateId !== undefined ? templateId : existing.templateId,
          nights: nights !== undefined ? nights : existing.nights,
          days: days !== undefined ? days : existing.days,
          startDate: startDate !== undefined ? startDate : existing.startDate,
          endDate: endDate !== undefined ? endDate : existing.endDate,
          daysData: daysData !== undefined ? daysData : existing.daysData,
          updatedAt: new Date(),
        })
        .where(eq(userItineraries.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Failed to update itinerary:", error);
      res.status(500).json({ error: "Failed to update itinerary" });
    }
  });
  
  // DELETE: Delete itinerary
  app.delete("/api/itineraries/:id", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { id } = req.params;
      
      // Check ownership
      const [existing] = await db.select()
        .from(userItineraries)
        .where(and(
          eq(userItineraries.id, id),
          eq(userItineraries.userId, userId)
        ))
        .limit(1);
      
      if (!existing) {
        return res.status(404).json({ error: "Itinerary not found" });
      }
      
      await db.delete(userItineraries)
        .where(eq(userItineraries.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete itinerary:", error);
      res.status(500).json({ error: "Failed to delete itinerary" });
    }
  });
  
  // POST: Bulk sync itineraries from localStorage
  app.post("/api/itineraries/bulk-sync", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const { itineraries } = req.body;
      
      if (!Array.isArray(itineraries)) {
        return res.status(400).json({ error: "Itineraries must be an array" });
      }
      
      const results = [];
      for (const itinerary of itineraries) {
        const { name, templateId, nights, days, startDate, endDate, daysData } = itinerary;
        
        if (!name || !nights || !days) continue;
        
        const [newItinerary] = await db.insert(userItineraries)
          .values({
            userId,
            name,
            templateId: templateId || null,
            nights,
            days,
            startDate: startDate || null,
            endDate: endDate || null,
            daysData: daysData || [],
          })
          .returning();
        
        results.push(newItinerary);
      }
      
      res.json({ synced: results.length, itineraries: results });
    } catch (error) {
      console.error("Failed to bulk sync itineraries:", error);
      res.status(500).json({ error: "Failed to bulk sync itineraries" });
    }
  });

  app.post("/api/link-preview", async (req: Request, res: Response) => {
    try {
      const { url } = req.body;
      
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: "URL is required" });
      }
      
      // Validate Google Maps URL patterns
      const googleMapsPatterns = [
        /^https?:\/\/maps\.app\.goo\.gl\//,
        /^https?:\/\/goo\.gl\/maps\//,
        /^https?:\/\/(www\.)?google\.(com|co\.[a-z]+)\/maps\//,
      ];
      
      const isGoogleMapsUrl = googleMapsPatterns.some(pattern => pattern.test(url));
      if (!isGoogleMapsUrl) {
        return res.status(400).json({ error: "Only Google Maps URLs are supported" });
      }
      
      // Fetch the URL and extract OG metadata
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
        },
        redirect: 'follow',
      });
      
      if (!response.ok) {
        return res.status(502).json({ error: "Failed to fetch URL" });
      }
      
      const html = await response.text();
      const finalUrl = response.url;
      
      // Helper function to decode HTML entities
      const decodeHtmlEntities = (str: string) => {
        return str
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&#x27;/g, "'")
          .replace(/&#x2F;/g, '/');
      };
      
      // Extract OG metadata using regex
      let ogTitle = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
                    html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["']/i)?.[1] ||
                    html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '';
      
      const ogDescription = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
                            html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:description["']/i)?.[1] ||
                            html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)?.[1] || '';
      
      let ogImage = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
                    html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)?.[1] || '';
      
      // Decode HTML entities in image URL
      ogImage = decodeHtmlEntities(ogImage);
      
      // Clean up title - remove "- Google Maps" suffix
      let cleanTitle = ogTitle.replace(/\s*[-–]\s*Google\s*(Maps|지도).*$/i, '').trim();
      
      // If title is just "Google Maps", extract place name from finalUrl
      if (cleanTitle === 'Google Maps' || cleanTitle === '') {
        try {
          const placeMatch = finalUrl.match(/\/place\/([^\/\@]+)/);
          if (placeMatch) {
            cleanTitle = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
          }
        } catch (e) {
          // Keep the original title if extraction fails
        }
      }
      
      // Extract domain for display
      const domain = new URL(url).hostname;
      
      res.json({
        title: cleanTitle,
        description: ogDescription,
        image: ogImage,
        url: url,
        finalUrl: finalUrl,
        domain: domain,
      });
    } catch (error) {
      console.error("Link preview error:", error);
      res.status(500).json({ error: "Failed to fetch link preview" });
    }
  });

  // Unified server-side search API
  app.get("/api/search", async (req: Request, res: Response) => {
    try {
      const { q, limit = "30" } = req.query;
      const searchQuery = (q as string || "").toLowerCase().trim();
      const maxResults = Math.min(parseInt(limit as string) || 30, 50);
      
      if (!searchQuery || searchQuery.length < 2) {
        return res.json({ results: [], total: 0 });
      }

      const results: any[] = [];
      const searchPattern = `%${searchQuery}%`;

      // Search businesses (approved only, exclude exchange) - name only for simplicity
      try {
        const businesses = await db
          .select()
          .from(businessRegistrations)
          .where(
            and(
              eq(businessRegistrations.status, "approved"),
              ne(businessRegistrations.categoryId, "exchange"),
              ilike(businessRegistrations.name, searchPattern)
            )
          )
          .limit(10);

        businesses.forEach((b) => {
          results.push({
            id: `business-${b.id}`,
            name: b.name,
            description: (b.description || "").substring(0, 100),
            type: "place",
            category: b.categoryId || "",
            shortId: (b as any).shortId ?? null
          });
        });
      } catch (err) {
        console.error("Search businesses error:", err);
      }

      // Search premium guides - title only
      try {
        const guides = await db
          .select()
          .from(premiumGuides)
          .where(
            and(
              eq(premiumGuides.isActive, true),
              ilike(premiumGuides.title, searchPattern)
            )
          )
          .limit(10);

        guides.forEach((g) => {
          const plainContent = (g.content || "").replace(/<[^>]*>/g, "");
          results.push({
            id: `premium-guide-${g.id}`,
            name: g.title,
            description: plainContent.substring(0, 100),
            type: "premium",
            category: g.guideType === "community" ? "커뮤니티 가이드" : "프리미엄 가이드"
          });
        });
      } catch (err) {
        console.error("Search premium guides error:", err);
      }

      // Search community posts - title only
      try {
        const posts = await db
          .select()
          .from(communityPosts)
          .where(
            and(
              eq(communityPosts.isActive, true),
              ilike(communityPosts.title, searchPattern)
            )
          )
          .limit(10);

        const categoryLabels: Record<string, string> = {
          "free": "자유게시판", "travel": "여행정보", "shopping": "쇼핑정보",
          "living": "생활정보", "learning": "어학/학습", "festival": "축제/이벤트",
          "companion": "동행/모임", "fleamarket": "당근마트", "qna": "묻고답하기",
          "recommend": "추천업소", "sports": "스포츠/취미",
          "community": "커뮤니티", "nightlife": "유흥정보", "realestate": "부동산"
        };

        posts.forEach((p) => {
          const plainContent = (p.content || "").replace(/<[^>]*>/g, "");
          results.push({
            id: `community-${p.id}`,
            name: p.title,
            description: plainContent.substring(0, 100),
            type: "community",
            category: categoryLabels[p.category] || p.category,
            categoryKey: p.category,
            postNumber: p.postNumber
          });
        });
      } catch (err) {
        console.error("Search community posts error:", err);
      }

      // Search announcements - title only
      try {
        const announcementResults = await db
          .select()
          .from(announcements)
          .where(
            and(
              eq(announcements.isActive, true),
              ilike(announcements.title, searchPattern)
            )
          )
          .limit(5);

        announcementResults.forEach((a) => {
          const plainContent = (a.content || "").replace(/<[^>]*>/g, "");
          results.push({
            id: `announcement-${a.id}`,
            name: a.title,
            description: plainContent.substring(0, 100),
            type: "announcement",
            category: "공지사항"
          });
        });
      } catch (err) {
        console.error("Search announcements error:", err);
      }

      // Search embassy notices - title only
      try {
        const embassyResults = await db
          .select()
          .from(embassyNotices)
          .where(
            and(
              eq(embassyNotices.isActive, true),
              ilike(embassyNotices.title, searchPattern)
            )
          )
          .limit(5);

        embassyResults.forEach((e) => {
          const plainContent = (e.content || "").replace(/<[^>]*>/g, "");
          results.push({
            id: `embassy-${e.id}`,
            name: e.title,
            description: plainContent.substring(0, 100),
            type: "embassy",
            category: "대사관 공지"
          });
        });
      } catch (err) {
        console.error("Search embassy notices error:", err);
      }

      res.json({ 
        results: results.slice(0, maxResults), 
        total: results.length 
      });
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Search failed" });
    }
  });

  // ============ PAYMENT ROUTES ============

  // Get Toss Payments client key for frontend SDK
  app.get("/api/payments/client-key", (req: Request, res: Response) => {
    res.json({ 
      clientKey: getClientKey(),
      isTestMode: isTestMode()
    });
  });

  // Generate order ID for payment (stores order in DB for security verification)
  app.post("/api/payments/order", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const { paymentType, planId, businessId, adTitle, adDescription, adLinkUrl, adImageUrl, targetCategoryId } = req.body;

      if (!paymentType || !planId) {
        return res.status(400).json({ error: "필수 정보가 누락되었습니다." });
      }

      let amount = 0;
      let productName = "";

      if (paymentType === "advertisement") {
        const [plan] = await db.select().from(adPricePlans)
          .where(eq(adPricePlans.id, planId));
        if (!plan) {
          return res.status(400).json({ error: "유효하지 않은 광고 플랜입니다." });
        }
        amount = plan.amount;
        productName = plan.name;
      } else if (paymentType === "business_entry") {
        const [plan] = await db.select().from(businessEntryPlans)
          .where(eq(businessEntryPlans.planId, planId));
        if (!plan) {
          return res.status(400).json({ error: "유효하지 않은 입점 플랜입니다." });
        }
        amount = plan.price;
        productName = plan.name;
      } else if (paymentType === "subscription") {
        const subscriptionPlans: Record<string, { name: string; price: number; months: number }> = {
          "monthly": { name: "프리미엄 월간 구독", price: 3300, months: 1 },
          "biannual": { name: "프리미엄 6개월 구독", price: 5500, months: 6 },
          "yearly": { name: "프리미엄 연간 구독", price: 11000, months: 12 },
          "lifetime": { name: "프리미엄 평생 이용권", price: 25000, months: 9999 },
        };
        const plan = subscriptionPlans[planId];
        if (!plan) {
          return res.status(400).json({ error: "유효하지 않은 구독 플랜입니다." });
        }
        amount = plan.price;
        productName = plan.name;
      } else if (paymentType === "business_upgrade") {
        amount = 50000;
        productName = "사업자 회원 전환";
      } else {
        return res.status(400).json({ error: "유효하지 않은 결제 유형입니다." });
      }

      if (amount === 0) {
        return res.status(400).json({ error: "무료 플랜은 결제가 필요하지 않습니다." });
      }

      const orderId = generateOrderId();
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 30);

      await db.insert(pendingOrders).values({
        orderId,
        userId: req.user.id,
        paymentType,
        planId,
        amount,
        businessId: businessId || null,
        adTitle: adTitle || null,
        adDescription: adDescription || null,
        adLinkUrl: adLinkUrl || null,
        adImageUrl: adImageUrl || null,
        targetCategoryId: targetCategoryId || null,
        status: "pending",
        expiresAt,
      });

      res.json({
        orderId,
        orderName: productName,
        amount,
        customerEmail: req.user.email || undefined,
        customerName: req.user.displayName || "고객",
      });
    } catch (error) {
      console.error("Order generation error:", error);
      res.status(500).json({ error: "주문 생성에 실패했습니다." });
    }
  });

  // Confirm payment (called after successful payment on frontend)
  // SECURITY: Validates payment against stored pending_orders to prevent amount manipulation
  // Uses only server-side pendingOrder.amount, ignores client-provided amount
  app.post("/api/payments/confirm", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const { paymentKey, orderId } = req.body;

      if (!paymentKey || !orderId) {
        return res.status(400).json({ error: "결제 정보가 누락되었습니다." });
      }

      const [pendingOrder] = await db.select().from(pendingOrders)
        .where(and(
          eq(pendingOrders.orderId, orderId),
          eq(pendingOrders.userId, req.user.id),
          eq(pendingOrders.status, "pending")
        ));

      if (!pendingOrder) {
        return res.status(400).json({ error: "유효하지 않은 주문입니다. 이미 처리되었거나 존재하지 않습니다." });
      }

      if (new Date() > pendingOrder.expiresAt) {
        await db.update(pendingOrders).set({ status: "expired" }).where(eq(pendingOrders.id, pendingOrder.id));
        return res.status(400).json({ error: "주문이 만료되었습니다. 다시 시도해주세요." });
      }

      const existingPayment = await db.select().from(payments)
        .where(eq(payments.providerOrderId, orderId));
      if (existingPayment.length > 0) {
        return res.status(400).json({ error: "이미 처리된 결제입니다." });
      }

      await db.update(pendingOrders).set({ status: "processing" }).where(eq(pendingOrders.id, pendingOrder.id));

      const tossResponse = await confirmPayment({ paymentKey, orderId, amount: pendingOrder.amount });

      if (tossResponse.status !== TossPaymentStatus.DONE) {
        return res.status(400).json({ error: "결제 승인에 실패했습니다.", status: tossResponse.status });
      }

      await db.update(pendingOrders).set({ status: "completed" }).where(eq(pendingOrders.id, pendingOrder.id));

      const [payment] = await db.insert(payments).values({
        userId: req.user.id,
        paymentType: pendingOrder.paymentType,
        amount: tossResponse.totalAmount,
        currency: "KRW",
        status: "completed",
        provider: "toss",
        providerPaymentId: tossResponse.paymentKey,
        providerOrderId: tossResponse.orderId,
        metadata: JSON.stringify({
          method: tossResponse.method,
          card: tossResponse.card,
          easyPay: tossResponse.easyPay,
          receipt: tossResponse.receipt,
          planId: pendingOrder.planId,
        }),
        paidAt: new Date(),
      }).returning();

      if (pendingOrder.paymentType === "advertisement" && pendingOrder.planId) {
        const [adPlan] = await db.select().from(adPricePlans).where(eq(adPricePlans.id, pendingOrder.planId));
        if (!adPlan) {
          return res.status(400).json({ error: "광고 플랜을 찾을 수 없습니다." });
        }

        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + adPlan.duration);

        const [adPurchase] = await db.insert(adPurchases).values({
          userId: req.user.id,
          businessId: pendingOrder.businessId || null,
          paymentId: payment.id,
          adType: adPlan.adType,
          title: pendingOrder.adTitle || "광고",
          description: pendingOrder.adDescription || null,
          imageUrl: pendingOrder.adImageUrl || null,
          linkUrl: pendingOrder.adLinkUrl || null,
          targetCategoryId: pendingOrder.targetCategoryId || null,
          duration: adPlan.duration,
          startDate,
          endDate,
          amount: adPlan.amount,
          status: "active",
        }).returning();

        if (pendingOrder.businessId) {
          await db.update(businessRegistrations)
            .set({ 
              isFeatured: adPlan.adType === "featured_list" || adPlan.adType === "banner_top",
              isPremium: adPlan.adType === "category_highlight" || adPlan.adType === "banner_top",
              updatedAt: new Date()
            })
            .where(eq(businessRegistrations.id, pendingOrder.businessId));
        }

        return res.json({
          success: true,
          payment,
          adPurchase,
          receipt: tossResponse.receipt?.url
        });
      }

      if (pendingOrder.paymentType === "business_entry" && pendingOrder.businessId && pendingOrder.planId) {
        const [entryPlan] = await db.select().from(businessEntryPlans)
          .where(eq(businessEntryPlans.planId, pendingOrder.planId));
        
        if (entryPlan) {
          await db.update(businessRegistrations)
            .set({ 
              isPaid: true,
              isFeatured: entryPlan.includesMainScreenListing || false,
              isPremium: entryPlan.includesPremiumSection || false,
              updatedAt: new Date()
            })
            .where(eq(businessRegistrations.id, pendingOrder.businessId));
        }
      }

      if (pendingOrder.paymentType === "subscription" && pendingOrder.planId) {
        const subscriptionPlans: Record<string, { months: number }> = {
          "monthly": { months: 1 },
          "biannual": { months: 6 },
          "yearly": { months: 12 },
          "lifetime": { months: 9999 },
        };
        const subPlan = subscriptionPlans[pendingOrder.planId];
        
        if (subPlan) {
          const startDate = new Date();
          let endDate: Date | null = null;
          
          if (subPlan.months < 9999) {
            endDate = new Date();
            endDate.setMonth(endDate.getMonth() + subPlan.months);
          }

          await db.insert(subscriptions).values({
            userId: pendingOrder.userId,
            planType: pendingOrder.planId,
            status: "active",
            startDate,
            endDate,
            autoRenew: false,
          });

          await db.update(users)
            .set({ 
              isPremium: true,
              premiumExpiresAt: endDate,
            })
            .where(eq(users.id, pendingOrder.userId));
        }
      }

      // 사업자 전환 결제 완료 시 역할 변경
      if (pendingOrder.paymentType === "business_upgrade") {
        await db.update(users)
          .set({ 
            role: "business",
            updatedAt: new Date(),
          })
          .where(eq(users.id, pendingOrder.userId));
      }

      res.json({
        success: true,
        payment,
        receipt: tossResponse.receipt?.url
      });
    } catch (error: any) {
      console.error("Payment confirmation error:", error);
      res.status(500).json({ error: error.message || "결제 승인에 실패했습니다." });
    }
  });

  // Get business entry plans
  app.get("/api/payments/entry-plans", async (req: Request, res: Response) => {
    try {
      const plans = await db.select().from(businessEntryPlans)
        .where(eq(businessEntryPlans.isActive, true))
        .orderBy(asc(businessEntryPlans.sortOrder));
      res.json(plans);
    } catch (error) {
      console.error("Entry plans error:", error);
      res.status(500).json({ error: "플랜 조회에 실패했습니다." });
    }
  });

  // Get ad price plans
  app.get("/api/payments/ad-plans", async (req: Request, res: Response) => {
    try {
      const { adType } = req.query;
      let query = db.select().from(adPricePlans).where(eq(adPricePlans.isActive, true));
      
      if (adType) {
        query = db.select().from(adPricePlans)
          .where(and(eq(adPricePlans.isActive, true), eq(adPricePlans.adType, adType as string)));
      }
      
      const plans = await query.orderBy(asc(adPricePlans.sortOrder));
      res.json(plans);
    } catch (error) {
      console.error("Ad plans error:", error);
      res.status(500).json({ error: "광고 플랜 조회에 실패했습니다." });
    }
  });

  // Get user's payment history
  app.get("/api/payments/history", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const userPayments = await db.select().from(payments)
        .where(eq(payments.userId, req.user.id))
        .orderBy(desc(payments.createdAt))
        .limit(50);

      res.json(userPayments);
    } catch (error) {
      console.error("Payment history error:", error);
      res.status(500).json({ error: "결제 내역 조회에 실패했습니다." });
    }
  });

  // Get user's active ads
  app.get("/api/payments/my-ads", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "로그인이 필요합니다." });
      }

      const userAds = await db.select().from(adPurchases)
        .where(eq(adPurchases.userId, req.user.id))
        .orderBy(desc(adPurchases.createdAt))
        .limit(50);

      res.json(userAds);
    } catch (error) {
      console.error("My ads error:", error);
      res.status(500).json({ error: "광고 내역 조회에 실패했습니다." });
    }
  });

  // Admin: Get all payments
  app.get("/api/admin/payments", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }

      const { status, startDate, endDate, limit = "50" } = req.query;

      let allPayments = await db
        .select({
          payment: payments,
          user: {
            id: users.id,
            email: users.email,
            displayName: users.displayName
          }
        })
        .from(payments)
        .leftJoin(users, eq(payments.userId, users.id))
        .orderBy(desc(payments.createdAt))
        .limit(parseInt(limit as string));

      res.json(allPayments);
    } catch (error) {
      console.error("Admin payments error:", error);
      res.status(500).json({ error: "결제 내역 조회에 실패했습니다." });
    }
  });

  // Admin: Get all ad purchases
  app.get("/api/admin/ad-purchases", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }

      const allAds = await db
        .select({
          ad: adPurchases,
          user: {
            id: users.id,
            email: users.email,
            displayName: users.displayName
          }
        })
        .from(adPurchases)
        .leftJoin(users, eq(adPurchases.userId, users.id))
        .orderBy(desc(adPurchases.createdAt))
        .limit(100);

      res.json(allAds);
    } catch (error) {
      console.error("Admin ad purchases error:", error);
      res.status(500).json({ error: "광고 내역 조회에 실패했습니다." });
    }
  });

  // Admin: Get payment stats
  app.get("/api/admin/payment-stats", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || !["admin", "subadmin"].includes(req.user.role)) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }

      const totalRevenue = await db.select({ sum: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(payments)
        .where(eq(payments.status, "completed"));

      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);
      
      const monthlyRevenue = await db.select({ sum: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(payments)
        .where(and(
          eq(payments.status, "completed"),
          sql`${payments.createdAt} >= ${thisMonth}`
        ));

      const activeAds = await db.select({ count: sql<number>`COUNT(*)` })
        .from(adPurchases)
        .where(eq(adPurchases.status, "active"));

      const completedPayments = await db.select({ count: sql<number>`COUNT(*)` })
        .from(payments)
        .where(eq(payments.status, "completed"));

      res.json({
        totalRevenue: totalRevenue[0]?.sum || 0,
        monthlyRevenue: monthlyRevenue[0]?.sum || 0,
        activeAds: activeAds[0]?.count || 0,
        totalPayments: completedPayments[0]?.count || 0
      });
    } catch (error) {
      console.error("Payment stats error:", error);
      res.status(500).json({ error: "통계 조회에 실패했습니다." });
    }
  });

  // Places API - serve places.json data
  let placesCache: any = null;
  app.get("/api/places-data", (req: Request, res: Response) => {
    try {
      if (!placesCache) {
        const placesPath = path.join(process.cwd(), "server", "data", "places.json");
        const placesData = fs.readFileSync(placesPath, "utf-8");
        placesCache = JSON.parse(placesData);
      }
      res.json(placesCache);
    } catch (error) {
      console.error("Places data error:", error);
      res.status(500).json({ error: "Failed to load places data" });
    }
  });

  // ==========================================
  // Sales Leads (영업 관리) API Routes
  // ==========================================

  app.get("/api/admin/sales-leads", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const { category, status, search, visitDate } = req.query;
      const conditions: any[] = [];
      if (category && category !== "all") {
        conditions.push(eq(salesLeads.category, String(category)));
      }
      if (status && status !== "all") {
        conditions.push(eq(salesLeads.status, String(status)));
      }
      if (search) {
        conditions.push(ilike(salesLeads.businessName, `%${String(search)}%`));
      }
      if (visitDate) {
        conditions.push(eq(salesLeads.lastVisitDate, String(visitDate)));
      }
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      const leads = await db.select().from(salesLeads).where(where).orderBy(asc(salesLeads.category), asc(salesLeads.businessName));
      res.json(leads);
    } catch (error) {
      console.error("Sales leads fetch error:", error);
      res.status(500).json({ error: "영업 목록을 불러올 수 없습니다." });
    }
  });

  app.get("/api/admin/sales-leads/categories", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const result = await db.select({
        category: salesLeads.category,
        count: sql<number>`count(*)::int`,
      }).from(salesLeads).groupBy(salesLeads.category).orderBy(asc(salesLeads.category));
      res.json(result);
    } catch (error) {
      console.error("Sales leads categories error:", error);
      res.status(500).json({ error: "카테고리 목록을 불러올 수 없습니다." });
    }
  });

  app.get("/api/admin/sales-leads/stats", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const [total] = await db.select({ count: sql<number>`count(*)::int` }).from(salesLeads);
      const [visited] = await db.select({ count: sql<number>`count(*)::int` }).from(salesLeads).where(sql`${salesLeads.visitCount} > 0`);
      const statusCounts = await db.select({
        status: salesLeads.status,
        count: sql<number>`count(*)::int`,
      }).from(salesLeads).groupBy(salesLeads.status);
      res.json({
        total: total.count,
        visited: visited.count,
        byStatus: statusCounts,
      });
    } catch (error) {
      console.error("Sales leads stats error:", error);
      res.status(500).json({ error: "통계를 불러올 수 없습니다." });
    }
  });

  app.get("/api/admin/sales-leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const id = parseInt(req.params.id);
      const [lead] = await db.select().from(salesLeads).where(eq(salesLeads.id, id));
      if (!lead) return res.status(404).json({ error: "업소를 찾을 수 없습니다." });
      res.json(lead);
    } catch (error) {
      console.error("Sales lead fetch error:", error);
      res.status(500).json({ error: "업소 정보를 불러올 수 없습니다." });
    }
  });

  app.post("/api/admin/sales-leads", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const [lead] = await db.insert(salesLeads).values(req.body).returning();
      res.json(lead);
    } catch (error) {
      console.error("Sales lead create error:", error);
      res.status(500).json({ error: "업소 등록에 실패했습니다." });
    }
  });

  app.patch("/api/admin/sales-leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const id = parseInt(req.params.id);
      const { id: _id, createdAt: _ca, updatedAt: _ua, ...updateData } = req.body;
      const [lead] = await db.update(salesLeads)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(salesLeads.id, id))
        .returning();
      if (!lead) return res.status(404).json({ error: "업소를 찾을 수 없습니다." });
      res.json(lead);
    } catch (error) {
      console.error("Sales lead update error:", error);
      res.status(500).json({ error: "업소 수정에 실패했습니다." });
    }
  });

  app.delete("/api/admin/sales-leads/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "subadmin")) {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const id = parseInt(req.params.id);
      await db.delete(salesLeads).where(eq(salesLeads.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Sales lead delete error:", error);
      res.status(500).json({ error: "업소 삭제에 실패했습니다." });
    }
  });

  // Admin: manual trigger for YouTuber subscriber count refresh
  app.post("/api/admin/refresh-youtuber-subscribers", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ error: "관리자 권한이 필요합니다." });
      }
      const updated = await refreshYoutuberSubscribers();
      res.json({ success: true, updated });
    } catch (error) {
      console.error("Manual subscriber refresh error:", error);
      res.status(500).json({ error: "구독자 수 갱신에 실패했습니다." });
    }
  });

  // Schedule daily YouTuber subscriber refresh (runs every 24 hours, with initial 10min delay on startup)
  setTimeout(() => {
    refreshYoutuberSubscribers();
    setInterval(() => refreshYoutuberSubscribers(), 24 * 60 * 60 * 1000);
  }, 10 * 60 * 1000);

  // Immediately refresh subscriber count for any youtubers with missing phone (e.g. newly added)
  setTimeout(async () => {
    try {
      const missing = await db.select({ id: businessRegistrations.id })
        .from(businessRegistrations)
        .where(and(
          eq(businessRegistrations.categoryId, 'youtuber'),
          eq(businessRegistrations.isActive, true),
          sql`(phone IS NULL OR phone = '' OR phone = '구독자 0명')`
        ));
      if (missing.length > 0) {
        console.log(`[YouTuber] ${missing.length}개 채널 구독자 미등록 → 즉시 갱신 시작`);
        refreshYoutuberSubscribers();
      }
    } catch (e) { /* ignore */ }
  }, 30 * 1000);

  // 기존 analytics_events의 unknown 국가 데이터 geoip로 일회성 업데이트
  (async () => {
    try {
      if (!geoipLib) return;
      // unknown(대소문자 무관)인 레코드에서 고유 IP만 추출
      const rows = await db.execute(sql`
        SELECT DISTINCT ip_address FROM analytics_events
        WHERE lower(country) = 'unknown' AND ip_address IS NOT NULL AND ip_address != ''
      `);
      const ips: string[] = (rows.rows as any[]).map((r: any) => r.ip_address);
      let updated = 0;
      for (const ip of ips) {
        const country = getCountryFromIp(ip);
        if (country && country !== "Unknown") {
          await db.execute(sql`
            UPDATE analytics_events SET country = ${country}
            WHERE ip_address = ${ip} AND lower(country) = 'unknown'
          `);
          updated++;
        }
      }
      if (updated > 0) console.log(`[analytics] 기존 unknown 국가 ${updated}개 IP 업데이트 완료`);
      else console.log(`[analytics] unknown 국가 업데이트 없음 (이미 처리됐거나 해당 없음)`);
    } catch (e: any) {
      console.warn("[analytics] 국가 업데이트 실패:", e.message);
    }
  })();

  // Auto-delete notifications older than 30 days (runs daily at startup + every 24h)
  async function purgeOldNotifications() {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const result = await db.delete(notifications).where(lte(notifications.createdAt, thirtyDaysAgo));
      console.log(`[Notifications] Purged notifications older than 30 days`);
    } catch (e) {
      console.error('[Notifications] Purge error:', e);
    }
  }
  purgeOldNotifications();
  setInterval(() => purgeOldNotifications(), 24 * 60 * 60 * 1000);

  return httpServer;
}

// Haversine formula to calculate distance between two coordinates in meters
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}
