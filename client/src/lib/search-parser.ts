// Korean Natural Language Search Parser
// Parses Korean search queries into structured search filters

export interface ParsedSearchQuery {
  categories: string[];
  services: string[];
  menuKeywords: string[];
  freeTextSearch?: string; // 자유 텍스트 검색 (메뉴, 서비스, 업소명에서 검색)
  openAt?: string; // HH:MM format
  closeAt?: string; // HH:MM format
  open24?: boolean;
  openNow?: boolean;
  breakfastAvailable?: boolean; // 아침식사 가능 (24시간 or 08:00 이전 오픈)
  originalQuery: string;
  parsedDescription: string;
}

// Category mappings (Korean keywords -> category IDs)
const CATEGORY_MAPPINGS: Record<string, string[]> = {
  'massage': ['마사지', '맛사지', '안마', '스파'],
  'foot-massage': ['풋마사지', '발마사지', '발맛사지', '풋맛사지'],
  'beauty': ['네일', '네일샵', '미용', '헤어', '머리', '뷰티'],
  'bathhouse': ['목욕탕', '사우나', '때밀이', '찜질방', '목욕'],
  'restaurant': ['맛집', '식당', '레스토랑', '음식점'],
  'restaurant-bbq': ['고깃집', '고기집', 'bbq', '바베큐', '바비큐', '삼겹살집', '갈비집', '구이집', '막창집', '삼겹살', '목살', '갈비', '막창', '곱창', '등갈비', '항정살'],
  'bar': ['포차', '술집', '바', '펍', '호프', '주점'],
  'cafe': ['카페', '커피', '커피숍', '카페테리아'],
  'karaoke': ['노래방', '가라오케', '노래', 'ktv'],
  'golf': ['골프', '스크린골프', '골프연습장'],
  'hotel': ['호텔', '숙소', '숙박', '리조트', '게스트하우스'],
  'tour': ['투어', '여행', '관광'],
  'rentcar': ['렌트카', '렌터카', '차량대여'],
  'motorbike': ['오토바이', '바이크', '스쿠터', '전기오토바이', '오토바이렌탈', '오토바이대여', '50cc', '125cc'],
  'mart': ['마트', '슈퍼', '편의점', '상점'],
};

// Service tag mappings
const SERVICE_MAPPINGS: Record<string, string[]> = {
  '풋마사지': ['풋마사지', '발마사지', '발'],
  '타이마사지': ['타이마사지', '타이', '태국'],
  '아로마': ['아로마', '아로마테라피', '오일'],
  '스웨디시': ['스웨디시', '스웨덴'],
  '때밀이': ['때밀이', '때밀기', '때'],
  '커트': ['커트', '컷', '자르기'],
  '염색': ['염색', '칼라'],
  '네일아트': ['네일아트', '네일', '젤네일'],
};

// Time expression patterns
const TIME_PATTERNS = {
  // 24시간 영업
  open24: /24시간|24시|풀타임|종일|연중무휴/,
  
  // 새벽/아침/저녁 + 시간 (~부터, ~에 문여는, ~에 영업하는 등)
  openAt: /(?:새벽|아침|오전)?\s*(\d{1,2})시(?:\s*반)?(?:부터|에\s*영업|에\s*오픈|부터\s*영업|에\s*문\s*여는|에\s*문여는|문\s*여는|문여는|영업하는|오픈하는)/,
  
  // ~까지 (영업 종료)
  closeAt: /(?:새벽|밤|저녁|오후)?\s*(\d{1,2})시(?:\s*반)?(?:까지|까지\s*영업)/,
  
  // 현재 영업중 - 다양한 패턴 지원
  openNow: /지금\s*영업중인|지금\s*영업하는|지금\s*영업하고\s*있는|지금\s*영업|지금\s*문\s*여는|지금\s*문여는|지금\s*문\s*열고\s*있는|지금\s*문열고\s*있는|지금\s*문연|현재\s*영업중인|현재\s*영업하는|현재\s*영업하고\s*있는|현재\s*영업|현재\s*오픈|영업\s*중인|영업중인|오픈\s*중인|열려\s*있는/,
  
  // 아침식사 가능 - 24시간 또는 오전 8시 이전 오픈
  breakfast: /아침\s*식사|아침식사|조식|아침\s*밥|아침밥|모닝\s*식사|모닝식사|아침\s*메뉴|브런치/,
};

// Time period mappings
const TIME_PERIODS: Record<string, number> = {
  '새벽': 0,    // Add offset for disambiguation
  '아침': 6,
  '오전': 9,
  '낮': 12,
  '오후': 14,
  '저녁': 18,
  '밤': 21,
};

function normalizeTime(timeStr: string, period?: string): string {
  let hour = parseInt(timeStr, 10);
  
  // Handle half hour
  const isHalf = timeStr.includes('반');
  const minutes = isHalf ? '30' : '00';
  
  // Adjust hour based on period
  if (period) {
    const offset = TIME_PERIODS[period];
    if (offset !== undefined) {
      // If hour is less than 12 and period suggests PM, add 12
      if (hour < 12 && (period === '오후' || period === '저녁' || period === '밤')) {
        hour += 12;
      }
      // Handle 새벽 (early morning) - hours 1-6 stay as is
      // Handle 아침/오전 - hours stay as is (6-12)
    }
  }
  
  // Clamp to valid range
  if (hour > 24) hour = hour % 24;
  
  return `${hour.toString().padStart(2, '0')}:${minutes}`;
}

function findMatchingCategories(query: string): string[] {
  const categories: string[] = [];
  const lowerQuery = query.toLowerCase();
  
  // Collect all keywords with their category IDs
  const allKeywords: { keyword: string; categoryId: string }[] = [];
  for (const [categoryId, keywords] of Object.entries(CATEGORY_MAPPINGS)) {
    for (const keyword of keywords) {
      allKeywords.push({ keyword: keyword.toLowerCase(), categoryId });
    }
  }
  
  // Sort by keyword length (longest first) to match longer keywords first
  allKeywords.sort((a, b) => b.keyword.length - a.keyword.length);
  
  // Track which parts of the query have been matched
  let remainingQuery = lowerQuery;
  
  for (const { keyword, categoryId } of allKeywords) {
    if (remainingQuery.includes(keyword)) {
      if (!categories.includes(categoryId)) {
        categories.push(categoryId);
      }
      // Remove matched keyword from remaining query to prevent substring matches
      remainingQuery = remainingQuery.replace(keyword, '');
    }
  }
  
  return categories;
}

function findMatchingServices(query: string): string[] {
  const services: string[] = [];
  const lowerQuery = query.toLowerCase();
  
  for (const [serviceTag, keywords] of Object.entries(SERVICE_MAPPINGS)) {
    for (const keyword of keywords) {
      if (lowerQuery.includes(keyword.toLowerCase())) {
        if (!services.includes(serviceTag)) {
          services.push(serviceTag);
        }
      }
    }
  }
  
  return services;
}

function extractMenuKeywords(query: string): string[] {
  // Extract potential menu/food items
  // Common patterns: "X 파는", "X 있는", "X 메뉴"
  const menuPatterns = [
    /([가-힣]+)\s*(?:파는|있는|메뉴|먹을)/g,
    /([가-힣]+)\s*맛집/g,
  ];
  
  const keywords: string[] = [];
  for (const pattern of menuPatterns) {
    let match;
    while ((match = pattern.exec(query)) !== null) {
      const keyword = match[1];
      // Filter out common words
      if (!['업소', '곳', '가게', '식당', '집'].includes(keyword)) {
        keywords.push(keyword);
      }
    }
  }
  
  return keywords;
}

function buildDescription(result: ParsedSearchQuery): string {
  const parts: string[] = [];
  
  // Categories
  if (result.categories.length > 0) {
    const catNames = result.categories.map(cat => {
      const entry = Object.entries(CATEGORY_MAPPINGS).find(([id]) => id === cat);
      return entry ? entry[1][0] : cat;
    });
    parts.push(`카테고리: ${catNames.join(', ')}`);
  }
  
  // Services
  if (result.services.length > 0) {
    parts.push(`서비스: ${result.services.join(', ')}`);
  }
  
  // Menu keywords
  if (result.menuKeywords.length > 0) {
    parts.push(`메뉴: ${result.menuKeywords.join(', ')}`);
  }
  
  // Time conditions
  if (result.open24) {
    parts.push('24시간 영업');
  }
  if (result.breakfastAvailable) {
    parts.push('아침식사 가능 (24시간 또는 오전 8시 이전 오픈)');
  }
  if (result.openAt) {
    parts.push(`${result.openAt}부터 영업`);
  }
  if (result.closeAt) {
    parts.push(`${result.closeAt}까지 영업`);
  }
  if (result.openNow) {
    parts.push('현재 영업중');
  }
  if (result.freeTextSearch) {
    parts.push(`검색어: "${result.freeTextSearch}"`);
  }
  
  if (parts.length === 0) {
    return '검색 조건을 인식하지 못했습니다. 다른 표현으로 시도해주세요.';
  }
  
  return parts.join(' | ');
}

export function parseSearchQuery(query: string): ParsedSearchQuery {
  const result: ParsedSearchQuery = {
    categories: [],
    services: [],
    menuKeywords: [],
    originalQuery: query,
    parsedDescription: '',
  };
  
  // 1. Check for 24-hour operation
  if (TIME_PATTERNS.open24.test(query)) {
    result.open24 = true;
  }
  
  // 1.5 Check for breakfast availability (아침식사 가능)
  if (TIME_PATTERNS.breakfast.test(query)) {
    result.breakfastAvailable = true;
  }
  
  // 2. Check for opening time
  const openAtMatch = query.match(TIME_PATTERNS.openAt);
  if (openAtMatch) {
    // Check for period prefix
    const periodMatch = query.match(/(새벽|아침|오전|낮|오후|저녁|밤)/);
    const period = periodMatch ? periodMatch[1] : undefined;
    result.openAt = normalizeTime(openAtMatch[1], period);
  }
  
  // 3. Check for closing time
  const closeAtMatch = query.match(TIME_PATTERNS.closeAt);
  if (closeAtMatch) {
    const periodMatch = query.match(/(새벽|아침|오전|낮|오후|저녁|밤)/);
    const period = periodMatch ? periodMatch[1] : undefined;
    result.closeAt = normalizeTime(closeAtMatch[1], period);
  }
  
  // 4. Check for "open now"
  if (TIME_PATTERNS.openNow.test(query)) {
    result.openNow = true;
  }
  
  // 5. Find matching categories
  result.categories = findMatchingCategories(query);
  
  // 6. Find matching services
  result.services = findMatchingServices(query);
  
  // 7. Extract menu keywords
  result.menuKeywords = extractMenuKeywords(query);
  
  // 8. Extract free text search terms (for searching menu/service/name directly)
  // Remove time expressions and category keywords to get pure search terms
  let freeText = query;
  // Remove time-related patterns
  freeText = freeText.replace(TIME_PATTERNS.open24, '');
  freeText = freeText.replace(TIME_PATTERNS.openAt, '');
  freeText = freeText.replace(TIME_PATTERNS.closeAt, '');
  freeText = freeText.replace(TIME_PATTERNS.openNow, '');
  freeText = freeText.replace(TIME_PATTERNS.breakfast, '');
  freeText = freeText.replace(/새벽|아침|오전|낮|오후|저녁|밤/g, '');
  freeText = freeText.replace(/\d+시(?:\s*반)?/g, '');
  // Remove category keywords (sorted by length, longest first)
  const allCategoryKeywords: string[] = [];
  for (const keywords of Object.values(CATEGORY_MAPPINGS)) {
    allCategoryKeywords.push(...keywords);
  }
  allCategoryKeywords.sort((a, b) => b.length - a.length);
  for (const kw of allCategoryKeywords) {
    freeText = freeText.replace(new RegExp(kw, 'gi'), '');
  }
  // Remove common filler words
  freeText = freeText.replace(/가능한|영업하는|문여는|문연|파는|있는|알려줘|찾아줘|추천해줘|해주세요/g, '');
  freeText = freeText.trim();
  
  if (freeText.length >= 2) {
    result.freeTextSearch = freeText;
  }
  
  // Build human-readable description
  result.parsedDescription = buildDescription(result);
  
  return result;
}

// Get all available category keywords for suggestions
export function getCategoryKeywords(): string[] {
  const keywords: string[] = [];
  for (const values of Object.values(CATEGORY_MAPPINGS)) {
    keywords.push(...values);
  }
  return keywords;
}

// Example queries for UI hints
export const EXAMPLE_QUERIES = [
  "24시간 영업하는 마사지샵",
  "풋마사지샵 알려줘",
  "새벽 4시까지 영업하는 포차",
  "아침식사 가능한 식당",
  "얼굴 마사지샵",
  "지금 영업중인 식당",
];
