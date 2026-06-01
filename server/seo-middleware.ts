import type { Express, Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import { storage } from "./storage";

const BASE_URL = "https://xinchao.co.kr";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;
const DEFAULT_TITLE = "씬짜오 다낭 | 다낭 여행 가이드";
const DEFAULT_DESC = "다낭 여행의 모든 것을 한눈에. 인기 명소, 맛집, 숙박, 교통 정보를 확인하세요.";

// ── 카테고리 → 한국어 라벨 ──────────────────────────────────────────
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
  "bank": "은행/증권",
  "sports": "스포츠",
  "vn-sports": "스포츠",
};

// ── 카테고리 → Schema.org @type ─────────────────────────────────────
const CATEGORY_SCHEMA_TYPE: Record<string, string> = {
  "restaurant":          "Restaurant",
  "vn-restaurant":       "Restaurant",
  "vn-restaurant-korean":"Restaurant",
  "vn-restaurant-vn":    "Restaurant",
  "vn-restaurant-cafe":  "CafeOrCoffeeShop",
  "vn-cafe":             "CafeOrCoffeeShop",
  "massage":             "HealthAndBeautyBusiness",
  "vn-massage":          "HealthAndBeautyBusiness",
  "accommodation":       "LodgingBusiness",
  "vn-accommodation":    "LodgingBusiness",
  "poolvilla":           "LodgingBusiness",
  "vn-poolvilla":        "LodgingBusiness",
  "exchange":            "FinancialService",
  "vn-exchange":         "FinancialService",
  "bank":                "BankOrCreditUnion",
  "tour":                "TouristInformationCenter",
  "vn-tour":             "TouristInformationCenter",
  "transport":           "TaxiService",
  "vn-transport":        "TaxiService",
  "clinic":              "MedicalClinic",
  "vn-clinic":           "MedicalClinic",
  "pharmacy":            "Pharmacy",
  "vn-pharmacy":         "Pharmacy",
  "hair":                "HairSalon",
  "vn-hair":             "HairSalon",
  "golf":                "SportsActivityLocation",
  "vn-golf":             "SportsActivityLocation",
  "sports":              "SportsActivityLocation",
  "vn-sports":           "SportsActivityLocation",
  "mart":                "GroceryStore",
  "vn-mart":             "GroceryStore",
  "realestate":          "RealEstateAgent",
  "vn-realestate":       "RealEstateAgent",
  "karaoke":             "EntertainmentBusiness",
  "vn-karaoke":          "EntertainmentBusiness",
  "bar":                 "BarOrPub",
  "vn-bar":              "BarOrPub",
};

function getCategoryLabel(categoryId: string): string {
  if (CATEGORY_LABELS[categoryId]) return CATEGORY_LABELS[categoryId];
  for (const [key, val] of Object.entries(CATEGORY_LABELS)) {
    if (categoryId.startsWith(key)) return val;
  }
  return "업소";
}

function getCategorySchemaType(categoryId: string): string {
  if (CATEGORY_SCHEMA_TYPE[categoryId]) return CATEGORY_SCHEMA_TYPE[categoryId];
  for (const [key, val] of Object.entries(CATEGORY_SCHEMA_TYPE)) {
    if (categoryId.startsWith(key)) return val;
  }
  return "LocalBusiness";
}

// ── HTML 템플릿 로드 ─────────────────────────────────────────────────
function getHtmlTemplate(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "dist", "public", "index.html"),
    ...(typeof __dirname !== "undefined" ? [path.resolve(__dirname, "public", "index.html")] : []),
    path.resolve(process.cwd(), "server", "public", "index.html"),
    path.resolve(process.cwd(), "client", "index.html"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, "utf-8");
      if (content.includes('src="/src/main.tsx"') || content.includes("src='/src/main.tsx'")) continue;
      return content;
    }
  }
  return null;
}

// ── 메타 + JSON-LD 주입 ──────────────────────────────────────────────
function injectMeta(html: string, meta: {
  title: string;
  description: string;
  image: string;
  url: string;
  jsonLd?: object | object[];
}): string {
  const { title, description, image, url, jsonLd } = meta;
  const esc = (s: string) => s.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  let result = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(description)}"`)
    .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${esc(title)}"`)
    .replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${esc(description)}"`)
    .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${esc(image)}"`)
    .replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${esc(url)}"`)
    .replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${esc(title)}"`)
    .replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${esc(description)}"`)
    .replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${esc(image)}"`)
    .replace(/<link rel="canonical"[^>]*>/, '');

  // canonical + JSON-LD를 </head> 바로 앞에 삽입
  const canonical = `<link rel="canonical" href="${url}" />`;
  const ldScripts = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd])
        .map(ld => `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`)
        .join("\n")
    : "";

  result = result.replace("</head>", `${canonical}\n${ldScripts}\n</head>`);
  return result + "\n<!-- seo-injected -->";
}

// ── WebSite 스키마 (공통) ────────────────────────────────────────────
const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "씬짜오 다낭",
  "alternateName": "XinChao DaNang",
  "url": BASE_URL,
  "description": DEFAULT_DESC,
  "inLanguage": "ko-KR",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": `${BASE_URL}/places?q={search_term_string}`
    },
    "query-input": "required name=search_term_string"
  }
};

// ── LocalBusiness JSON-LD (업소 상세) ────────────────────────────────
function buildLocalBusinessJsonLd(biz: any, url: string, categoryId: string): object {
  const schemaType = getCategorySchemaType(categoryId);
  const categoryLabel = getCategoryLabel(categoryId);

  const ld: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    "name": biz.name,
    "description": biz.description || `다낭 ${categoryLabel} ${biz.name}`,
    "url": url,
    "image": biz.mainImage || DEFAULT_IMAGE,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": biz.address || "",
      "addressLocality": "Da Nang",
      "addressCountry": "VN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 16.0544,
      "longitude": 108.2022
    },
    "areaServed": {
      "@type": "City",
      "name": "Da Nang"
    },
    "inLanguage": "ko-KR",
    "isPartOf": {
      "@type": "WebSite",
      "name": "씬짜오 다낭",
      "url": BASE_URL
    }
  };

  if (biz.phone) ld["telephone"] = biz.phone;
  if (biz.kakaoId) ld["contactPoint"] = { "@type": "ContactPoint", "contactType": "customer service", "identifier": biz.kakaoId };

  return ld;
}

// ── Article JSON-LD (가이드 상세) ─────────────────────────────────────
function buildArticleJsonLd(guide: any, url: string): object {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": guide.title,
    "description": (guide.summary || guide.description || "").slice(0, 160),
    "image": guide.thumbnailUrl || guide.mainImage || DEFAULT_IMAGE,
    "url": url,
    "author": {
      "@type": "Organization",
      "name": "씬짜오 다낭",
      "url": BASE_URL
    },
    "publisher": {
      "@type": "Organization",
      "name": "씬짜오 다낭",
      "url": BASE_URL,
      "logo": {
        "@type": "ImageObject",
        "url": `${BASE_URL}/icon-192x192.png`
      }
    },
    "dateModified": guide.updatedAt
      ? new Date(guide.updatedAt).toISOString()
      : new Date().toISOString(),
    "inLanguage": "ko-KR",
    "about": {
      "@type": "TouristDestination",
      "name": "다낭",
      "containedInPlace": { "@type": "Country", "name": "베트남" }
    }
  };
}

// ── 페이지별 정적 JSON-LD ────────────────────────────────────────────
const PAGE_JSON_LD: Record<string, object | object[]> = {
  "/places": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "다낭 한인 업소 목록",
      "description": "다낭 한인 맛집, 마사지샵, 숙소, 환전소 등 모든 한인 업소 정보",
      "url": `${BASE_URL}/places`,
      "itemListOrder": "https://schema.org/ItemListOrderAscending"
    }
  ],
  "/currency": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "다낭에서 환전하는 가장 좋은 방법은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "다낭에서는 현지 한인 환전소를 이용하면 은행보다 환율이 유리합니다. 씬짜오 다낭 앱에서 실시간 환율을 확인하고 최적의 환전소를 찾을 수 있습니다."
          }
        },
        {
          "@type": "Question",
          "name": "다낭 ATM에서 수수료 없이 출금하는 방법은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "BIDV, Agribank ATM에서 트래블월렛 카드나 트래블로그 카드를 사용하면 수수료 없이 베트남 동(VND)을 출금할 수 있습니다."
          }
        },
        {
          "@type": "Question",
          "name": "베트남 동(VND) 1만동은 한국 돈으로 얼마인가요?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "베트남 동(VND) 1만동은 한화 약 500~530원 수준입니다. 정확한 실시간 환율은 씬짜오 다낭 환전 페이지에서 확인할 수 있습니다."
          }
        },
        {
          "@type": "Question",
          "name": "다낭 공항에서 환전해야 하나요?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "공항 환전소는 환율이 불리한 경우가 많습니다. 최소 금액만 환전하거나 ATM을 이용하고, 시내 한인 환전소를 방문하는 것을 추천합니다."
          }
        }
      ]
    }
  ],
  "/guides": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "다낭 여행 가이드",
      "description": "다낭 필수 관광코스, 여행 준비물, 현지인 추천 맛집 가이드",
      "url": `${BASE_URL}/guides`,
      "about": {
        "@type": "TouristDestination",
        "name": "다낭",
        "containedInPlace": { "@type": "Country", "name": "베트남" }
      }
    }
  ],
  "/community": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "DiscussionForumPosting",
      "name": "다낭 여행 커뮤니티",
      "description": "다낭 여행자들의 생생한 후기, 꿀팁, 질문을 자유롭게 나누는 커뮤니티",
      "url": `${BASE_URL}/community`,
      "inLanguage": "ko-KR"
    }
  ],
  "/communication": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "다낭 여행에서 꼭 필요한 베트남어 표현은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "씬짜오(Xin chào, 안녕하세요), 깜언(Cảm ơn, 감사합니다), 바오 니에우(Bao nhiêu, 얼마예요?), 몬 나이(Món này, 이것) 등이 기본 필수 표현입니다."
          }
        },
        {
          "@type": "Question",
          "name": "베트남어 발음이 어려운데 현지에서 소통하는 방법은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "씬짜오 다낭 앱의 베트남어 회화카드를 화면에 보여주면 직접 발음하지 않고도 현지인과 소통할 수 있습니다."
          }
        }
      ]
    }
  ],
  "/airport": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "다낭 공항 패스트트랙이란?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "다낭 공항 패스트트랙은 입국심사와 세관을 빠르게 통과할 수 있는 유료 서비스입니다. 한국 여행사나 현지 에이전시를 통해 사전 예약하면 대기 시간을 크게 줄일 수 있습니다."
          }
        },
        {
          "@type": "Question",
          "name": "다낭 공항에서 시내까지 가는 방법은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "다낭 공항에서 시내(미케비치, 한강)까지 그랩(Grab) 택시로 약 10~20분, 요금은 5만~10만동 수준입니다. 한인 픽업 서비스도 씬짜오 다낭 앱에서 찾을 수 있습니다."
          }
        }
      ]
    }
  ],
  "/itinerary": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "name": "다낭 여행 일정 플래너",
      "description": "다낭 자유여행 일정을 직접 계획하고 저장하는 맞춤 여행 코스 플래너",
      "url": `${BASE_URL}/itinerary`,
      "applicationCategory": "TravelApplication",
      "operatingSystem": "Web",
      "offers": { "@type": "Offer", "price": "0", "priceCurrency": "KRW" }
    }
  ],
  "/checklist": [
    WEBSITE_SCHEMA,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "다낭 여행 준비물로 꼭 챙겨야 할 것은?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "여권(유효기간 6개월 이상), 여행자 보험, 베트남 동 현금, 선크림(자외선 강함), 모기 기피제, 우기 대비 우산, 편한 샌들이 필수입니다."
          }
        },
        {
          "@type": "Question",
          "name": "다낭 여행 시 비자가 필요한가요?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "한국 여권 소지자는 베트남 무비자로 45일 체류 가능합니다. 단, 여권 유효기간이 6개월 이상 남아 있어야 합니다."
          }
        }
      ]
    }
  ],
};

// ── 홈페이지 JSON-LD ─────────────────────────────────────────────────
const HOME_JSON_LD: object[] = [
  WEBSITE_SCHEMA,
  {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    "name": "다낭",
    "alternateName": "Da Nang",
    "description": "베트남 중부의 대표 해변 도시. 한국인 여행자에게 인기 있는 다낭의 맛집, 마사지, 숙소, 관광지 정보를 씬짜오 다낭에서 확인하세요.",
    "url": BASE_URL,
    "image": DEFAULT_IMAGE,
    "containedInPlace": { "@type": "Country", "name": "베트남", "alternateName": "Vietnam" },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 16.0544,
      "longitude": 108.2022
    },
    "touristType": [
      { "@type": "Audience", "audienceType": "한국인 여행자" }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "씬짜오 다낭",
    "alternateName": "XinChao DaNang",
    "url": BASE_URL,
    "logo": `${BASE_URL}/icon-192x192.png`,
    "sameAs": [],
    "description": "한국인 다낭 여행자를 위한 종합 가이드 앱. 565개 이상의 한인·베트남 업소 정보 제공."
  }
];

// ── 메타 데이터 조회 함수 ─────────────────────────────────────────────
async function getBusinessMeta(idParam: string): Promise<{ title: string; description: string; image: string; url: string; biz: any; categoryId: string } | null> {
  try {
    let biz: any = null;

    if (/^\d+$/.test(idParam)) {
      biz = await (storage as any).getBusinessByShortId(parseInt(idParam));
    }
    if (!biz) {
      biz = await (storage as any).getBusinessRegistration(idParam);
    }
    if (!biz || !biz.isActive || biz.status !== "approved") return null;

    const categoryId = biz.categoryId || "";
    const categoryLabel = getCategoryLabel(categoryId);
    const title = `${biz.name} | 다낭 ${categoryLabel} | 씬짜오 다낭`;
    const descParts: string[] = [];
    if (biz.description) descParts.push(biz.description);
    if (biz.address) descParts.push(`📍 ${biz.address}`);
    const description = descParts.join(" · ") || `다낭 ${categoryLabel} ${biz.name} 정보 - 씬짜오 다낭`;
    const image = biz.mainImage || DEFAULT_IMAGE;
    const urlId = biz.shortId ?? idParam;
    const url = `${BASE_URL}/places/${urlId}`;

    return { title, description, image, url, biz, categoryId };
  } catch {
    return null;
  }
}

async function getGuideMeta(idParam: string): Promise<{ title: string; description: string; image: string; url: string; guide: any } | null> {
  try {
    const guide = await (storage as any).getPremiumGuide(idParam);
    if (!guide || !guide.isActive) return null;

    const title = `${guide.title} | 다낭 가이드 | 씬짜오 다낭`;
    const description = (guide.summary || guide.description || `다낭 여행 가이드 - ${guide.title}`).slice(0, 160);
    const image = guide.thumbnailUrl || guide.mainImage || DEFAULT_IMAGE;
    const url = `${BASE_URL}/guides/${idParam}`;

    return { title, description, image, url, guide };
  } catch {
    return null;
  }
}

// ── 정적 페이지 메타 ─────────────────────────────────────────────────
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

// ── 미들웨어 등록 ────────────────────────────────────────────────────
export function setupSeoMiddleware(app: Express) {
  // dev 모드에서는 SEO 주입을 건너뜀
  if (process.env.NODE_ENV !== "production") return;

  // 업소 상세 — LocalBusiness JSON-LD
  app.get(["/places/:id", "/places/:id/*"], async (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/") || req.path.match(/\.\w+$/)) return next();

    try {
      const result = await getBusinessMeta(req.params.id);
      if (!result) return next();

      const html = getHtmlTemplate();
      if (!html) return next();

      const { biz, categoryId, ...meta } = result;
      const jsonLd = [
        WEBSITE_SCHEMA,
        buildLocalBusinessJsonLd(biz, meta.url, categoryId),
      ];

      const injected = injectMeta(html, { ...meta, jsonLd });
      return res.status(200).set("Content-Type", "text/html").end(injected);
    } catch {
      return next();
    }
  });

  // 가이드 상세 — Article JSON-LD
  app.get(["/guides/:id", "/guides/:id/*"], async (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/") || req.path.match(/\.\w+$/)) return next();

    try {
      const result = await getGuideMeta(req.params.id);
      if (!result) return next();

      const html = getHtmlTemplate();
      if (!html) return next();

      const { guide, ...meta } = result;
      const jsonLd = [
        WEBSITE_SCHEMA,
        buildArticleJsonLd(guide, meta.url),
      ];

      const injected = injectMeta(html, { ...meta, jsonLd });
      return res.status(200).set("Content-Type", "text/html").end(injected);
    } catch {
      return next();
    }
  });

  // 홈페이지 — TouristDestination + WebSite JSON-LD
  app.get("/", (_req: Request, res: Response, next: NextFunction) => {
    const html = getHtmlTemplate();
    if (!html) return next();

    const injected = injectMeta(html, {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESC,
      image: DEFAULT_IMAGE,
      url: BASE_URL,
      jsonLd: HOME_JSON_LD,
    });
    return res.status(200).set("Content-Type", "text/html").end(injected);
  });

  // 정적 페이지 — 페이지별 FAQPage / WebPage JSON-LD
  const staticPages = Object.keys(PAGE_META);
  app.get(staticPages, (req: Request, res: Response, next: NextFunction) => {
    const pageMeta = PAGE_META[req.path];
    if (!pageMeta) return next();

    const html = getHtmlTemplate();
    if (!html) return next();

    const pageUrl = `${BASE_URL}${req.path}`;
    const pageJsonLd = PAGE_JSON_LD[req.path] ?? [
      WEBSITE_SCHEMA,
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": pageMeta.title,
        "description": pageMeta.description,
        "url": pageUrl,
        "isPartOf": { "@type": "WebSite", "name": "씬짜오 다낭", "url": BASE_URL },
        "inLanguage": "ko-KR"
      }
    ];

    const injected = injectMeta(html, {
      title: pageMeta.title,
      description: pageMeta.description,
      image: DEFAULT_IMAGE,
      url: pageUrl,
      jsonLd: pageJsonLd,
    });
    return res.status(200).set("Content-Type", "text/html").end(injected);
  });
}
