# 번역 & 통역 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
translator/
├── index.ts              # 모듈 진입점 (export)
├── TranslatorPage.tsx    # 번역 메인 페이지
├── TranslatorPage.css    # 메인 페이지 스타일
├── PhrasesPage.tsx       # 상황별 표현 페이지
├── PhrasesPage.css       # 표현 페이지 스타일
├── useTranslator.ts      # 번역 훅
├── translator-data.ts    # 9개 카테고리 × 20개 표현 데이터
└── README.md             # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **이미지 번역** | 라이브 텍스트, 구글 번역, 파파고 앱 실행 |
| **텍스트 번역** | 한국어 ↔ 베트남어 실시간 번역 (Google API) |
| **언어 스왑** | 한 버튼으로 입력/출력 언어 교체 |
| **상황별 표현** | 9개 카테고리 × 20개 표현 (총 180개) |
| **발음 가이드** | 한글 발음 표기 |
| **복사 기능** | 베트남어 텍스트 클립보드 복사 |

## 9개 카테고리

| ID | 한국어 | 아이콘 | 표현 수 |
|---|-------|--------|--------|
| airport | 공항 | plane | 20개 |
| hotel | 호텔 | home | 20개 |
| restaurant | 식당 | utensils | 20개 |
| cafe | 카페 | coffee | 20개 |
| massage | 마사지샵 | heart | 20개 |
| market | 시장 | shopping-bag | 20개 |
| transport | 교통 | car | 20개 |
| sightseeing | 관광지 | camera | 20개 |
| emergency | 응급상황 | alert-circle | 20개 |

## 사용법

### 1. 파일 복사

`translator/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 라우터 설정 (React Router 예시)

```tsx
import { TranslatorPage, PhrasesPage, PhraseCategory } from './components/translator';
import { useNavigate, useParams } from 'react-router-dom';

function TranslatorWrapper() {
  const navigate = useNavigate();

  return (
    <TranslatorPage
      primaryColor="#5DBDBD"
      onCategoryClick={(category) => navigate(`/translator/phrases/${category}`)}
    />
  );
}

function PhrasesWrapper() {
  const { category } = useParams<{ category: PhraseCategory }>();
  const navigate = useNavigate();

  return (
    <PhrasesPage
      category={category as PhraseCategory || "airport"}
      primaryColor="#5DBDBD"
      onBack={() => navigate(-1)}
    />
  );
}

// 라우터 설정
const routes = [
  { path: '/translator', element: <TranslatorWrapper /> },
  { path: '/translator/phrases/:category', element: <PhrasesWrapper /> },
];
```

## Props

### TranslatorPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `onCategoryClick` | function | - | 카테고리 클릭 콜백 |

### PhrasesPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `category` | PhraseCategory | required | 표현 카테고리 ID |
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `onBack` | function | - | 뒤로가기 콜백 |

## 번역 API

- **Google Translate API** (무료, 비공식)
- 엔드포인트: `https://translate.googleapis.com/translate_a/single`
- API 키 불필요
- 폴백: 기본 샘플 번역 사용

## 표현 데이터 구조

```ts
interface Phrase {
  korean: string;      // 한국어 문장
  vietnamese: string;  // 베트남어 번역
  pronunciation: string; // 한글 발음
}

// 예시
{
  korean: "안녕하세요",
  vietnamese: "Xin chào",
  pronunciation: "씬 짜오"
}
```

## 커스텀 훅 사용

```tsx
import { useTranslator } from './components/translator';

function MyComponent() {
  const {
    inputText,
    translatedText,
    isTranslating,
    fromLang,
    setInputText,
    translate,
    swapLanguages,
    clearInput,
  } = useTranslator();

  return (
    <div>
      <textarea
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
      />
      <button onClick={translate}>
        {isTranslating ? "번역 중..." : "번역하기"}
      </button>
      <div>{translatedText}</div>
    </div>
  );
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
  getCategoryInfo,      // 카테고리 정보 조회
  getPhrasesByCategory, // 카테고리별 표현 조회
} from './components/translator';

// 예시
const info = getCategoryInfo("airport"); // { id: "airport", title: "공항", icon: "plane" }
const phrases = getPhrasesByCategory("restaurant"); // 식당 표현 20개
```
