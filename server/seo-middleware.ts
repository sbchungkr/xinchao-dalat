import type { Express, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import { storage } from "./storage";

const BASE_URL = "https://xinchao.co.kr";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;
const DEFAULT_TITLE = "씬짜오 다낭 | 다낭 여행 가이드";
const DEFAULT_DESC = "다낭 여행의 모든 것을 한눈에. 인기 명소, 맛집, 숙박, 교통 정보를 확인하세요.";

const CATEGORY_LABELS: Record<string, string> = {
  "restaurant": "맛집",
  "vn-restaurant": "베트남 맛집",
  "vn-restaurant-korean": "한식당",
  "vn-restaurant-vn": "베트남 식당",
  "vn-restaurant-cafe": "카페",
  "vn-cafe": "카페",
  "massage": "마사지",
  "vn-massage": "마사지",
  "accommodation": "숙소",
  "vn-accommodation": "숙소",
  "exchange": "환전소",
  "vn-exchange": "환전소",
  "tour": "투어",
  "vn-tour": "투어/액티비티",
  "transport": "교통/픽업",
  "vn-transport": "픽업 서비스",
  "clinic": "병원/의원",
  "vn-clinic": "병원/의원",
  "pharmacy": "약국",
  "vn-pharmacy": "약국",
  "hair": "미용실",
  "vn-hair": "미용실",
  "golf": "골프",
  "vn-golf": "골프장",
  "mart": "마트/쇼핑",
  "vn-mart": "마트",
  "realestate": "부동산",
  "vn-realestate": "부동산",
  "karaoke": "노래방",
  "vn-karaoke": "노래방",
  "poolvilla": "풀빌라",
  "vn-poolvilla": "풀빌라",
  "bar": "바/클럽",
  "vn-bar": "바/클럽",
};

function getCategoryLabel(categoryId: string): string {
  if (CATEGORY_LABELS[categoryId]) return CATEGORY_LABELS[categoryId];
  for (const [key, val] of Object.entries(CATEGORY_LABELS)) {
    if (categoryId.startsWith(key)) return val;
  }
  return "업소";
}

function getHtmlTemplate(): string | null {
  const candidates = [
    // 프로덕션 빌드 출력 (vite.config.ts → dist/public)
    path.resolve(process.cwd(), "dist", "public", "index.html"),
    // 번들된 서버 기준 상대 경로 (dist/index.cjs → dist/public)
    ...(typeof __dirname !== "undefined" ? [path.resolve(__dirname, "public", "index.html")] : []),
    // 레거시 경로
    path.resolve(process.cwd(), "server", "public", "index.html"),
    // 개발 폴백 (사용 시 JS 로드 실패 가능)
    path.resolve(process.cwd(), "client", "index.html"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, "utf-8");
      // 개발 전용 src 참조가 있는 파일은 건너뜀 (프로덕션에서 JS 로드 실패)
      if (content.includes('src="/src/main.tsx"') || content.includes("src='/src/main.tsx'")) {
        continue;
      }
      return content;
    }
  }
  return null;
}

function injectMeta(html: string, meta: {
  title: string;
  description: string;
  image: string;
  url: string;
}): string {
  const { title, description, image, url } = meta;
  const escaped = (s: string) => s.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escaped(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escaped(description)}"`)
    .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${escaped(title)}"`)
    .replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${escaped(description)}"`)
    .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${escaped(image)}"`)
    .replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${escaped(url)}"`)
    .replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${escaped(title)}"`)
    .replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${escaped(description)}"`)
    .replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${escaped(image)}"`)
    .replace(/<link rel="canonical"[^>]*>/, '')
    + `\n<!-- seo-injected -->`;
}

async function getBusinessMeta(idParam: string): Promise<{ title: string; description: string; image: string; url: string } | null> {
  try {
    let biz: any = null;

    if (/^\d+$/.test(idParam)) {
      biz = await (storage as any).getBusinessByShortId(parseInt(idParam));
    }
    if (!biz) {
      biz = await (storage as any).getBusinessRegistration(idParam);
    }
    if (!biz || !biz.isActive || biz.status !== "approved") return null;

    const categoryLabel = getCategoryLabel(biz.categoryId || "");
    const title = `${biz.name} | 다낭 ${categoryLabel} | 씬짜오 다낭`;
    const descParts: string[] = [];
    if (biz.description) descParts.push(biz.description);
    if (biz.address) descParts.push(`📍 ${biz.address}`);
    const description = descParts.join(" · ") || `다낭 ${categoryLabel} ${biz.name} 정보 - 씬짜오 다낭`;
    const image = biz.mainImage || DEFAULT_IMAGE;
    const urlId = biz.shortId ?? idParam;
    const url = `${BASE_URL}/places/${urlId}`;

    return { title, description, image, url };
  } catch {
    return null;
  }
}

async function getGuideMeta(idParam: string): Promise<{ title: string; description: string; image: string; url: string } | null> {
  try {
    const guide = await (storage as any).getPremiumGuide(idParam);
    if (!guide || !guide.isActive) return null;

    const title = `${guide.title} | 다낭 가이드 | 씬짜오 다낭`;
    const description = guide.summary || guide.description || `다낭 여행 가이드 - ${guide.title}`;
    const image = guide.thumbnailUrl || guide.mainImage || DEFAULT_IMAGE;
    const url = `${BASE_URL}/guides/${idParam}`;

    return { title, description: description.slice(0, 160), image, url };
  } catch {
    return null;
  }
}

const PAGE_META: Record<string, { title: string; description: string }> = {
  "/places": {
    title: "다낭 한인 업소 찾기 | 맛집·마사지·숙소·환전 | 씬짜오 다낭",
    description: "다낭 한인 맛집, 마사지샵, 숙소, 환전소 등 모든 한인 업소 정보를 한눈에. 씬짜오 다낭.",
  },
  "/currency": {
    title: "다낭 환전 실시간 환율 · 환전소 · ATM | 씬짜오 다낭",
    description: "다낭 환전소 실시간 환율, 수수료 없는 ATM 위치, 환전 팁까지 한눈에 확인하세요.",
  },
  "/guides": {
    title: "다낭 여행 가이드 · 추천 코스 · 여행 팁 | 씬짜오 다낭",
    description: "다낭 필수 관광코스, 여행 준비물, 현지인 추천 맛집 가이드를 씬짜오 다낭에서 확인하세요.",
  },
  "/community": {
    title: "다낭 여행 커뮤니티 · 정보 공유 | 씬짜오 다낭",
    description: "다낭 여행자들의 생생한 후기, 꿀팁, 질문을 자유롭게 나눠보세요.",
  },
  "/communication": {
    title: "다낭 베트남어 회화카드 | 씬짜오 다낭",
    description: "다낭 여행에 꼭 필요한 베트남어 회화 표현을 카드 형식으로 쉽게 배워보세요.",
  },
  "/airport": {
    title: "다낭 공항 정보 · 패스트트랙 · 픽업 | 씬짜오 다낭",
    description: "다낭 공항 패스트트랙, 픽업 서비스, 공항 이용 꿀팁을 한눈에 확인하세요.",
  },
  "/itinerary": {
    title: "다낭 여행 일정 계획 | 씬짜오 다낭",
    description: "다낭 자유여행 일정을 직접 계획하고 저장해보세요. 맞춤 여행 코스를 만들어드립니다.",
  },
  "/checklist": {
    title: "다낭 여행 준비물 체크리스트 | 씬짜오 다낭",
    description: "다낭 여행 전 꼭 챙겨야 할 준비물 체크리스트. 하나도 빠짐없이 확인하세요.",
  },
};

export function setupSeoMiddleware(app: Express) {
  // dev 모드에서는 SEO 주입을 건너뜀 — dist/public/index.html은 빌드 시점의 해시된 번들을 참조해서
  // dev 서버에선 JS 로드 실패(MIME) 또는 stale 코드를 야기함. Vite dev 미들웨어가 처리하도록 통과.
  if (process.env.NODE_ENV !== "production") return;

  app.get(["/places/:id", "/places/:id/*"], async (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/") || req.path.match(/\.\w+$/)) return next();

    try {
      const meta = await getBusinessMeta(req.params.id);
      if (!meta) return next();

      const html = getHtmlTemplate();
      if (!html) return next();

      const injected = injectMeta(html, meta);
      return res.status(200).set("Content-Type", "text/html").end(injected);
    } catch {
      return next();
    }
  });

  app.get(["/guides/:id", "/guides/:id/*"], async (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/") || req.path.match(/\.\w+$/)) return next();

    try {
      const meta = await getGuideMeta(req.params.id);
      if (!meta) return next();

      const html = getHtmlTemplate();
      if (!html) return next();

      const injected = injectMeta(html, meta);
      return res.status(200).set("Content-Type", "text/html").end(injected);
    } catch {
      return next();
    }
  });

  const staticPages = Object.keys(PAGE_META);
  app.get(staticPages, (req: Request, res: Response, next: NextFunction) => {
    const pageMeta = PAGE_META[req.path];
    if (!pageMeta) return next();

    const html = getHtmlTemplate();
    if (!html) return next();

    const injected = injectMeta(html, {
      title: pageMeta.title,
      description: pageMeta.description,
      image: DEFAULT_IMAGE,
      url: `${BASE_URL}${req.path}`,
    });
    return res.status(200).set("Content-Type", "text/html").end(injected);
  });
}
