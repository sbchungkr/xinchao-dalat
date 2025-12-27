# 긴급상황 안내 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
emergency/
├── index.ts              # 모듈 진입점 (export)
├── EmergencyPage.tsx     # 긴급상황 안내 페이지
├── EmergencyPage.css     # 페이지 스타일
├── emergency-data.ts     # 긴급 연락처 및 대처 방법 데이터
└── README.md             # 이 파일
```

## 기능

| 섹션 | 설명 |
|-----|------|
| **긴급 전화번호** | 경찰(113), 구급차(115), 소방서(114), 대사관 |
| **여권 분실시** | 5단계 대처 방법 + 팁 |
| **물품 도난시** | 5단계 대처 방법 + 팁 |
| **사고/응급 의료** | 5단계 대처 방법 |
| **한국어 통역 병원** | 3개 병원 정보 (전화, 지도) |
| **한국인 직원 약국** | 약국 정보 (전화, 카톡, 지도) |
| **커뮤니티 팁** | 다사모 오픈채팅 연결 |

## 긴급 전화번호

| 서비스 | 번호 |
|-------|------|
| 경찰 (공안) | 113 |
| 구급차 | 115 |
| 소방서 | 114 |
| 대한민국 대사관 | +84-24-3831-5110 |
| 영사콜센터 (24시간) | +82-2-3210-0404 |

## 한국어 통역 가능 병원

| 병원명 | 특징 |
|-------|------|
| Vinmec(빈멕) 국제병원 | 24시간 응급실, 한국어 통역 |
| Family(패밀리) 병원 | 외국인 전문 진료 |
| Hoan My(환미) 병원 | 종합병원, 한국어 통역 |

## 사용법

### 1. 파일 복사

`emergency/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 라우터 설정 (React Router 예시)

```tsx
import { EmergencyPage } from './components/emergency';

function EmergencyWrapper() {
  return (
    <EmergencyPage primaryColor="#5DBDBD" />
  );
}

// 라우터 설정
const routes = [
  { path: '/emergency', element: <EmergencyWrapper /> },
];
```

## Props

### EmergencyPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |

## 외부 연동

| 기능 | 동작 |
|-----|------|
| **전화하기** | `tel:` 프로토콜로 전화 앱 실행 |
| **지도보기** | 구글맵에서 위치 검색 |
| **카카오톡** | 카카오 오픈채팅 열기 |
| **다사모** | 다낭 한인 커뮤니티 오픈채팅 |

## 데이터 구조

### EmergencyContact

```ts
interface EmergencyContact {
  name: string;        // 한글 이름
  nameVi?: string;     // 베트남어 이름
  phone?: string;      // 전화번호
  address?: string;    // 주소
  note?: string;       // 추가 정보
  hours?: string;      // 운영 시간
  hasKorean?: boolean; // 한국어 통역 여부
  kakaoId?: string;    // 카카오톡 ID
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

## 색상 체계

| 섹션 | 배지 색상 |
|-----|----------|
| 긴급 전화번호 | #FF4444 (빨강) |
| 여권 분실 | #5B8DEF (파랑) |
| 물품 도난 | #9B59B6 (보라) |
| 응급 의료 | #E74C3C (빨강) |
| 병원 | #27AE60 (초록) |
| 약국 | #5DADE2 (하늘) |

## 유틸리티 함수

```ts
import { 
  EMERGENCY_NUMBERS,   // 긴급 전화번호
  HOSPITALS,           // 병원 목록
  KOREAN_PHARMACY,     // 한국인 약국
  PASSPORT_LOSS_STEPS, // 여권 분실 대처
  THEFT_STEPS,         // 도난 대처
  ACCIDENT_STEPS,      // 사고 대처
  DASAMO_INFO,         // 다사모 정보
  TIPS,                // 팁 메시지
} from './components/emergency';

// 예시
console.log(EMERGENCY_NUMBERS.police); // "113"
console.log(HOSPITALS[0].name); // "Vinmec(빈멕) 국제병원"
```
