# 날씨 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
weather/
├── index.ts           # 모듈 진입점 (export)
├── WeatherPage.tsx    # 메인 페이지 컴포넌트
├── WeatherPage.css    # 스타일시트
├── weather-data.ts    # 타입 정의 및 유틸리티
├── useWeather.ts      # 날씨 데이터 훅 (Open-Meteo API)
└── README.md          # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **실시간 날씨** | 서울, 부산, 다낭 3개 도시 현재 날씨 표시 |
| **실시간 시간** | 각 도시의 현지 시간 (1초 간격 업데이트) |
| **7일 예보** | 다낭 7일간 날씨 예보 |
| **자동 새로고침** | 새로고침 버튼으로 데이터 갱신 |
| **다크모드** | `[data-theme="dark"]` 지원 |

## 사용법

### 1. 파일 복사

`weather/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 컴포넌트 import

```tsx
import { WeatherPage } from './components/weather';

function App() {
  return <WeatherPage primaryColor="#5DBDBD" />;
}
```

### 3. 라우터 설정

```tsx
import { WeatherPage } from './components/weather';

const routes = [
  { path: '/weather', element: <WeatherPage /> },
];
```

## Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 (다낭 카드 배경, 새로고침 버튼 등) |

## API 정보

- **데이터 소스**: [Open-Meteo API](https://open-meteo.com/) (무료, API 키 불필요)
- **현재 날씨**: 온도, 습도, 풍속, 날씨 상태
- **예보**: 7일간 최고/최저 기온, 날씨 상태

## 도시 설정 변경

`weather-data.ts`의 `LOCATIONS` 배열을 수정하세요:

```ts
export const LOCATIONS: LocationConfig[] = [
  { name: "서울", country: "대한민국", lat: 37.5665, lon: 126.978, timezone: "Asia/Seoul" },
  { name: "부산", country: "대한민국", lat: 35.1795, lon: 129.0756, timezone: "Asia/Seoul" },
  { name: "다낭", country: "베트남", lat: 16.0544, lon: 108.2022, timezone: "Asia/Ho_Chi_Minh" },
];
```

## 날씨 아이콘

SVG 아이콘이 내장되어 있습니다. `lucide-react` 또는 `react-icons`로 교체하려면:

```tsx
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';

// WeatherIcon 컴포넌트를 수정하여 사용
```

## UI 특징

| 요소 | 설명 |
|-----|------|
| **컴팩트 카드** | 서울, 부산 날씨 (가로 2열 배치) |
| **다낭 카드** | 메인 카드 (primaryColor 배경) |
| **7일 예보** | 리스트 형태, 오늘 빨간색 표시 |
| **로딩 상태** | 스피너 애니메이션 |
| **에러 처리** | 에러 메시지 + 재시도 버튼 |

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
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
}
```
