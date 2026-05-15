import express, { type Request, Response, NextFunction } from "express";
import compression from "compression";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { setupSeoMiddleware } from "./seo-middleware";
import { createServer } from "http";
import { runMigrations } from "./migrate";
import { startReservationScheduler } from "./reservation-scheduler";
import { startScheduler } from "./scheduler";
import { seedPartnerManagers } from "./seed-partner-managers";
import { db } from "./db";
import { businessRegistrations, communityPosts } from "@shared/schema";
import { eq, and, asc, desc } from "drizzle-orm";
import { seedPartnerProfiles } from "./seed-partner-profiles";
import { seedCommunityPosts } from "./seed-community-posts";

const app = express();
app.set("trust proxy", true);
app.use(compression());
const httpServer = createServer(app);

// ── 동적 sitemap.xml — Vite/정적 파일보다 먼저 등록 ──
app.get("/sitemap.xml", async (_req: Request, res: Response) => {
  try {
    const BASE = "https://xinchao.co.kr";
    const now = new Date().toISOString().split("T")[0];
    const staticPages = [
      { loc: "/",              changefreq: "daily",   priority: "1.0" },
      { loc: "/places",        changefreq: "daily",   priority: "0.9" },
      { loc: "/currency",      changefreq: "hourly",  priority: "0.8" },
      { loc: "/travel-tips",   changefreq: "weekly",  priority: "0.8" },
      { loc: "/community",     changefreq: "daily",   priority: "0.7" },
      { loc: "/itinerary",     changefreq: "weekly",  priority: "0.6" },
      { loc: "/communication", changefreq: "monthly", priority: "0.6" },
    ];
    const businesses = await db
      .select({ shortId: businessRegistrations.shortId, updatedAt: businessRegistrations.updatedAt })
      .from(businessRegistrations)
      .where(and(eq(businessRegistrations.status, "approved"), eq(businessRegistrations.isActive, true)))
      .orderBy(asc(businessRegistrations.shortId));

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (const page of staticPages) {
      xml += `  <url>\n    <loc>${BASE}${page.loc}</loc>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n    <lastmod>${now}</lastmod>\n  </url>\n`;
    }
    for (const biz of businesses) {
      if (!biz.shortId) continue;
      const lastmod = biz.updatedAt ? new Date(biz.updatedAt).toISOString().split("T")[0] : now;
      xml += `  <url>\n    <loc>${BASE}/places/${biz.shortId}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n`;
    }
    xml += `</urlset>`;
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (err) {
    console.error("[Sitemap] 생성 오류:", err);
    res.status(500).send("Failed to generate sitemap");
  }
});

// ── 동적 RSS 피드 — 네이버 서치어드바이저 RSS 등록용 ──
app.get("/rss.xml", async (_req: Request, res: Response) => {
  try {
    const BASE = "https://xinchao.co.kr";
    const TITLE = "씬짜오 다낭 | 다낭 여행 커뮤니티";
    const DESC  = "다낭 한인 커뮤니티 최신 게시글 - 여행팁, 정보공유, 장터, 동행 모집";
    const now   = new Date().toUTCString();

    // 최근 활성 커뮤니티 게시글 30개
    const posts = await db
      .select({
        id: communityPosts.id,
        postNumber: communityPosts.postNumber,
        title: communityPosts.title,
        content: communityPosts.content,
        authorName: communityPosts.authorName,
        category: communityPosts.category,
        createdAt: communityPosts.createdAt,
      })
      .from(communityPosts)
      .where(eq(communityPosts.isActive, true))
      .orderBy(desc(communityPosts.createdAt))
      .limit(30);

    const escape = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n`;
    xml += `  <channel>\n`;
    xml += `    <title>${escape(TITLE)}</title>\n`;
    xml += `    <link>${BASE}/community</link>\n`;
    xml += `    <description>${escape(DESC)}</description>\n`;
    xml += `    <language>ko</language>\n`;
    xml += `    <lastBuildDate>${now}</lastBuildDate>\n`;
    xml += `    <atom:link href="${BASE}/rss.xml" rel="self" type="application/rss+xml"/>\n`;

    for (const post of posts) {
      const pubDate = post.createdAt ? new Date(post.createdAt).toUTCString() : now;
      // 본문 HTML 태그 제거 후 200자 요약
      const rawContent = (post.content || "").replace(/<[^>]*>/g, "").trim();
      const summary = escape(rawContent.length > 200 ? rawContent.slice(0, 200) + "…" : rawContent);
      const link = `${BASE}/community?post=${post.id}`;
      xml += `    <item>\n`;
      xml += `      <title>${escape(post.title || "제목 없음")}</title>\n`;
      xml += `      <link>${link}</link>\n`;
      xml += `      <guid isPermaLink="true">${link}</guid>\n`;
      xml += `      <description>${summary}</description>\n`;
      xml += `      <author>${escape(post.authorName || "익명")}</author>\n`;
      xml += `      <pubDate>${pubDate}</pubDate>\n`;
      xml += `    </item>\n`;
    }

    xml += `  </channel>\n</rss>`;

    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=1800"); // 30분 캐시
    res.send(xml);
  } catch (err) {
    console.error("[RSS] 생성 오류:", err);
    res.status(500).send("Failed to generate RSS feed");
  }
});

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    limit: '50mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '50mb' }));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Run database migrations on startup (production only)
  if (process.env.NODE_ENV === "production") {
    try {
      await runMigrations();
    } catch (error) {
      console.error("Migration failed, but continuing with server startup:", error);
    }
  }

  try {
    await seedPartnerManagers();
  } catch (error) {
    console.error("Partner manager seeding failed, continuing:", error);
  }

  try {
    await seedPartnerProfiles();
  } catch (error) {
    console.error("Partner profile seeding failed, continuing:", error);
  }

  try {
    await seedCommunityPosts();
  } catch (error) {
    console.error("Community posts seeding failed, continuing:", error);
  }

  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // SEO 미들웨어: 업소/가이드 페이지 동적 메타태그 주입
  // API 라우트 이후, 정적 파일 서빙 이전에 등록해야 함
  setupSeoMiddleware(app);

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
      startReservationScheduler();
      startScheduler();
    },
  );
})();
