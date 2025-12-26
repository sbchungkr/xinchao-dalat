# 환율/환전/ATM 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
currency/
├── index.ts           # 모듈 진입점 (export)
├── CurrencyPage.tsx   # 메인 페이지 컴포넌트
├── CurrencyPage.css   # 스타일시트
├── currency-data.ts   # 타입 정의 및 데이터
├── useCurrency.ts     # 환율 계산 훅
└── README.md          # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **실시간 환율** | USD/KRW/VND 환율 API 조회 |
| **환율 계산기** | 3개 통화 양방향 실시간 변환 |
| **환전소 위치** | 3개 주요 환전소 (지도 연결) |
| **환전 팁** | 4가지 환전 꿀팁 |
| **수수료 무료 ATM** | 5개 트래블 카드별 ATM 검색 |
| **즐겨찾기** | 환전소/ATM 카드 즐겨찾기 지원 |

## 사용법

### 1. 파일 복사

`currency/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 컴포넌트 import

```tsx
import { CurrencyPage } from './components/currency';

function App() {
  const [favorites, setFavorites] = useState({
    exchangeLocations: [],
    atmCards: [],
  });

  const handleToggleFavorite = (type: 'exchangeLocations' | 'atmCards', id: string) => {
    setFavorites(prev => ({
      ...prev,
      [type]: prev[type].includes(id)
        ? prev[type].filter(fid => fid !== id)
        : [...prev[type], id],
    }));
  };

  return (
    <CurrencyPage
      primaryColor="#5DBDBD"
      favorites={favorites}
      onToggleFavorite={handleToggleFavorite}
    />
  );
}
```

### 3. 라우터 설정

```tsx
import { CurrencyPage } from './components/currency';

const routes = [
  { path: '/currency', element: <CurrencyPage /> },
];
```

## Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `favorites` | object | `{ exchangeLocations: [], atmCards: [] }` | 즐겨찾기 상태 |
| `onToggleFavorite` | function | - | 즐겨찾기 토글 콜백 |

## API 정보

- **환율 API**: [fawazahmed0/currency-api](https://github.com/fawazahmed0/currency-api)
- **무료**, API 키 불필요
- USD 기준 환율 조회 후 KRW/VND 계산

## 이미지 설정

`currency-data.ts`의 `EXCHANGE_LOCATIONS`에서 이미지 경로를 수정하세요:

```ts
{
  id: "1",
  name: "한시장 환전소",
  image: "/images/han-market.jpg", // 실제 이미지 경로로 변경
  // ...
}
```

## UI 특징

| 요소 | 설명 |
|-----|------|
| **환율 헤더 카드** | primaryColor 배경, 3개 환율 표시 |
| **환율 계산기** | 3개 통화 입력 (양방향 계산) |
| **환전소 카드** | 이미지 + 정보 + 지도 버튼 |
| **ATM 카드** | 아이콘 + 카드 정보 + 지도 검색 |
| **반응형** | 모바일: 세로 배치, 데스크탑: 가로 배치 |

## 통화 포맷

| 통화 | 포맷 예시 |
|-----|----------|
| USD | `100.00 $` |
| KRW | `147,500 ₩` |
| VND | `2.630.000 ₫` |

## CSS 변수

```css
:root {
  --color-primary: #5DBDBD;
  --color-background-root: #FFFFFF;
  --color-background-secondary: #F0F0F0;
  --color-text-primary: #1A1A1A;
  --color-text-tertiary: #999999;
  --radius-md: 16px;
  --radius-lg: 20px;
}
```
