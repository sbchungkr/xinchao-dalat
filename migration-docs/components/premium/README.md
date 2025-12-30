# 프리미엄/장기거주자용 정보 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
premium/
├── index.ts              # 모듈 진입점 (export)
├── PremiumPage.tsx       # 프리미엄 정보 페이지
├── PremiumPage.css       # 페이지 스타일
├── premium-data.ts       # 30+ 카테고리 데이터
└── README.md             # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **6개 섹션 필터** | 전체, 여행코스, 생활필수, 건강여가, 장기체류, 정보학습, 커뮤니티 |
| **30+ 카테고리** | 아코디언 형식으로 펼쳐보기 |
| **프리미엄 배지** | 유료 콘텐츠 표시 |
| **외부 링크** | 일부 항목 외부 링크 연결 |
| **반응형 그리드** | 모바일 1열 → 태블릿/데스크탑 2열 |

## 6개 섹션

| 섹션 | 카테고리 수 | 설명 |
|-----|-----------|------|
| **여행코스** | 8개 | 한달살기, 여행코스, 드라이브, 이벤트, 날씨, 호이안, 바나힐, 맛집 |
| **생활필수** | 9개 | 의료, 금융, 통신, 마트, 가사, 생활, 미용, 렌터카 |
| **건강여가** | 7개 | 헬스, 취미, 카페, 데이트, 유흥, 마사지 |
| **장기체류** | 5개 | 비자런, 법률, 부동산, 비즈니스, 보험 |
| **정보학습** | 4개 | 교육, 베트남어, 쇼핑, 교통 |
| **커뮤니티** | 3개 | 소셜, 가이드, 반려동물 |

## 프리미엄 카테고리

| 카테고리 | 내용 |
|---------|------|
| 다낭 한달살기 가이드 | 숙소, 식당, 취미, 언어, 바이크 |
| 근교여행 호이안 가이드 | 올드타운, 맛집, 재단사, 안방비치, 바구니배 |
| 바나힐 완벽가이드 | 입장권, 골든브릿지, 놀이기구, 식당, 코스 |
| 다낭 맛집 TOP 30 | 해산물, 쌀국수, 반미, 분짜, 커피, 한식 등 12개 섹션 |
| 데이트 & 로맨스 | 데이트 코스, 레스토랑, 소셜앱, 문화차이 |
| 유흥 & 엔터테인먼트 | 골프, 카지노, 클럽, 마사지, 가라오케 |

## 사용법

### 1. 파일 복사

`premium/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 라우터 설정 (React Router 예시)

```tsx
import { PremiumPage } from './components/premium';

function PremiumWrapper() {
  return (
    <PremiumPage primaryColor="#5DBDBD" />
  );
}

// 라우터 설정
const routes = [
  { path: '/premium', element: <PremiumWrapper /> },
  { path: '/longterm', element: <PremiumWrapper /> },
];
```

## Props

### PremiumPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |

## 데이터 구조

### Category

```ts
interface Category {
  id: string;           // 고유 ID
  title: string;        // 카테고리 제목
  icon: string;         // Feather 아이콘 이름
  items: CategoryItem[];// 하위 항목들
  isPremium?: boolean;  // 프리미엄 여부
  section: SectionType; // 소속 섹션
}
```

### CategoryItem

```ts
interface CategoryItem {
  title: string;       // 항목 제목
  description: string; // 항목 설명
  icon?: string;       // 아이콘 (선택)
  link?: string;       // 외부 링크 (선택)
}
```

## CSS 변수

```css
:root {
  --color-primary: #5DBDBD;
  --color-background-root: #FFFFFF;
  --color-background-secondary: #F0F0F0;
  --color-text-primary: #1A1A1A;
  --color-text-secondary: #666666;
  --radius-md: 16px;
  --radius-lg: 20px;
}
```

## 유틸리티 함수

```ts
import { 
  CATEGORIES,                   // 전체 카테고리
  SECTION_FILTERS,              // 섹션 필터 목록
  getCategoriesBySection,       // 섹션별 필터링
  getCategoryById,              // ID로 조회
  getPremiumCategories,         // 프리미엄만 조회
  getCategoriesCountBySection,  // 섹션별 개수
} from './components/premium';

// 예시
const travelCategories = getCategoriesBySection('travel');
const premiumOnly = getPremiumCategories();
console.log(getCategoriesCountBySection()); 
// { all: 30, travel: 8, essential: 9, leisure: 7, longstay: 5, info: 4, community: 3 }
```

## 아이콘 목록

| 아이콘 | 카테고리 |
|-------|---------|
| home | 한달살기 |
| compass | 여행코스 |
| navigation | 드라이브 |
| calendar | 이벤트 |
| cloud | 날씨 |
| map-pin | 호이안 |
| sun | 바나힐, 데이트 |
| coffee | 맛집, 카페 |
| plus-circle | 의료 |
| credit-card | 금융 |
| wifi | 통신 |
| shopping-cart | 마트 |
| tool | 가사 |
| shopping-bag | 생활 |
| scissors | 미용 |
| truck | 렌터카, 교통 |
| activity | 헬스 |
| star | 취미 |
| music | 유흥 |
| heart | 마사지, 반려동물 |
| file-text | 비자런 |
| file | 법률 |
| key | 부동산 |
| briefcase | 비즈니스 |
| shield | 보험 |
| book-open | 교육 |
| message-circle | 베트남어 |
| package | 쇼핑 |
| users | 소셜 |
| user-check | 가이드 |
