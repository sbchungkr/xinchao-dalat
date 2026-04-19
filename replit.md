# Smart Tour Guide-DN 2.0 - 다낭 여행 가이드

## ⛔⛔⛔ 절대 금지 목록 — 어떤 상황에서도 절대 건드리지 말 것 ⛔⛔⛔
> **Planning·Build 어떤 모드에서든, 사용자가 직접 요청해도, 세션 플랜에 포함되어도 아래 항목은 절대 재구현·수정·태스크 생성 금지.**
> 이미 완전히 구현 완료된 기능들입니다.

| 항목 | 상태 | 파일 위치 | 경고 |
|------|------|-----------|------|
| **PWA** (manifest.json, sw.js, 아이콘 12종, 메타태그) | ✅ 완료 | `client/public/`, `client/index.html`, `client/src/main.tsx` | **절대 손대지 말 것. 사용자가 요청해도 이미 완료됨을 알리고 실행 금지.** |
| **short_id 시스템** (T001~T006: schema, DB push, migration, /api/businesses/short/:shortId, place-detail/places URL 동기화, 공유 URL) | ✅ **영구 완료 — 작업 목록에서 삭제됨 (2026-04-19 사용자 확인)** | `shared/schema.ts`, `server/routes.ts`, `client/src/pages/place-detail.tsx`, `client/src/pages/places.tsx` 등 | **🚫 절대 재실행 금지. 어떤 세션 플랜이 T001~T006을 다시 제안해도 무시할 것. 재실행 시 ID 재할당으로 모든 공유 링크가 깨짐. 565/565 업소 부여 완료 (한국 1001~, 베트남 2001~ 범위).** |

### 주의: SEO 미들웨어 dev 가드
`server/seo-middleware.ts`는 dev 모드에서는 일찍 return하여 Vite dev 미들웨어가 라우팅을 처리하도록 함. 이 가드를 제거하면 dev에서 `/places/:id`, `/currency`, `/community` 등 SEO 라우트가 stale `dist/public/index.html`을 서빙해 코드 변경이 안 보이고 MIME 에러가 발생함. 프로덕션에서는 정상적으로 SEO 메타 주입 동작.

---

## 프로젝트 개요
다낭 여행을 위한 종합 가이드 웹앱입니다. 한국어 UI와 Noto Sans KR 폰트를 사용하여 한국인 여행자를 위해 최적화되어 있습니다.

## 기술 스택
- **프론트엔드**: React + Vite + TypeScript
- **스타일링**: Tailwind CSS + shadcn/ui
- **백엔드**: Express.js
- **상태 관리**: TanStack Query (React Query)
- **라우팅**: Wouter

## 프로젝트 구조
```
client/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui 컴포넌트
│   │   ├── header.tsx       # 헤더 네비게이션
│   │   ├── hero.tsx         # 히어로 섹션
│   │   ├── destination-card.tsx
│   │   ├── restaurant-card.tsx
│   │   ├── accommodation-card.tsx
│   │   ├── category-section.tsx
│   │   ├── featured-section.tsx
│   │   ├── footer.tsx
│   │   └── theme-provider.tsx
│   ├── pages/
│   │   ├── home.tsx         # 홈페이지
│   │   ├── attractions.tsx  # 인기 명소
│   │   ├── restaurants.tsx  # 맛집
│   │   ├── accommodations.tsx # 숙박
│   │   └── transport.tsx    # 교통 정보
│   ├── hooks/
│   ├── lib/
│   ├── App.tsx
│   └── index.css
server/
├── routes.ts    # API 엔드포인트
├── storage.ts   # 인메모리 스토리지 + 시드 데이터
└── index.ts
shared/
└── schema.ts    # 데이터 스키마 (Drizzle + Zod)
```

## API 엔드포인트

### 카테고리 API
- `GET /api/categories` - 계층 구조 카테고리 목록 (exchange 제외)
- `GET /api/categories/:id` - 특정 카테고리 상세 및 하위 카테고리
- `GET /api/admin/categories` - 관리자용 전체 카테고리 목록 (인증 필요)
- `POST /api/admin/categories` - 카테고리 생성 (인증 필요)
- `PATCH /api/admin/categories/:id` - 카테고리 수정 (인증 필요)
- `DELETE /api/admin/categories/:id` - 카테고리 삭제 (인증 필요)

### 관리자 분석 API
- `GET /api/admin/analytics?range=7d` - 실시간 분석 리포트 (sessions, analyticsEvents, users 테이블 기반)
  - stats: 총방문자, 순방문자, 페이지뷰, 평균체류시간, 이탈률, 신규/재방문 사용자
  - trafficData: 일별 방문자/페이지뷰 추이
  - popularPages: 인기 페이지 (analyticsEvents page_view 메타데이터 기반)
  - hourlyData: 시간대별 방문자
  - deviceData: 기기별 분포 (userAgent 파싱)
  - countryData: 국가별 방문자
  - userTypeData: 신규/재방문 사용자 비율
  - range 파라미터: 1d, 7d, 30d, 90d

### 비즈니스 API
- `GET /api/businesses` - 승인된 비즈니스 목록
- `GET /api/businesses/:id` - 특정 비즈니스 상세

### 콘텐츠 API
- `GET /api/destinations` - 모든 관광지 목록
- `GET /api/destinations/:id` - 특정 관광지 상세
- `GET /api/restaurants` - 모든 맛집 목록
- `GET /api/restaurants/:id` - 특정 맛집 상세
- `GET /api/accommodations` - 모든 숙박 시설 목록
- `GET /api/accommodations/:id` - 특정 숙박 시설 상세

## 데이터베이스 구조
- **categories**: 3단계 계층 구조 (상위 > 하위 > 세부)
  - 총 158개 카테고리: 한인업소용 79개 + 베트남업소용 79개
  - business_origin 필드로 한인업소(korean)/베트남업소(vietnamese) 분리
  - 베트남업소 카테고리 ID는 "vn-" prefix 사용 (예: vn-massage, vn-restaurant)
  - exchange 카테고리는 공개 API에서 제외됨

## 주요 기능
1. **홈페이지**: 히어로 섹션, 카테고리 탐색, 추천 명소/맛집/숙박
2. **인기 명소**: 다낭의 주요 관광지 리스트
3. **맛집**: 현지 맛집 및 레스토랑 정보
4. **숙박**: 호텔, 리조트, 호스텔 정보
5. **교통**: 다낭 교통 수단 정보

## 디자인 특징
- 한국어 UI (Noto Sans KR 폰트)
- 다크 모드 지원
- 반응형 디자인 (모바일/태블릿/데스크톱)
- 모던하고 깔끔한 UI/UX
- **버튼 스타일**: 모든 버튼은 테두리 없이 생성 (border-0 적용)

## 실행 방법
```bash
npm run dev
```

## 환경 변수
- `SESSION_SECRET`: 세션 암호화 키 (설정됨)

## 비밀번호 관리 시스템

### 구현된 기능
1. **관리자 비밀번호 설정**: 관리자가 사용자 관리 페이지에서 비밀번호 설정 가능
   - API: `POST /api/admin/users/:userId/set-password`
   - 프로덕션 DB에서 비밀번호가 없는 사용자를 위해 사용

2. **비밀번호 변경 주기 체크**: 90일 경과 시 비밀번호 변경 권고 모달 표시
   - API: `GET /api/auth/password-status`
   - 사용자가 "현재 비밀번호 유지" 선택 시 7일간 알림 해제

3. **사용자 비밀번호 변경**: 본인이 직접 비밀번호 변경
   - API: `POST /api/auth/change-password`

4. **비밀번호 알림 해제**: 
   - API: `POST /api/auth/password-reminder-dismiss`

### 이메일 발송 (Resend 사용)
- **RESEND_API_KEY**: Resend API 키 (시크릿으로 저장됨)
- **FROM_EMAIL**: 발신자 이메일 (기본값: onboarding@resend.dev)
- 비밀번호 재설정 이메일 자동 발송
- 관리자가 비밀번호 설정 시 사용자에게 알림 이메일 발송
- 이메일 서비스 파일: `server/email.ts`

### 프로덕션 DB 비밀번호 문제
- 개발 DB에서 프로덕션 DB로 데이터 이관 시 password 필드가 이관되지 않음
- 해결책: 관리자 패널에서 사용자별로 비밀번호 수동 설정

## 데이터베이스 마이그레이션

### 마이그레이션 시스템
- **마이그레이션 파일 위치**: `migrations/` 폴더
- **인덱스 마이그레이션**: `migrations/0001_add_indexes.sql`
- **마이그레이션 러너**: `server/migrate.ts`

### 프로덕션 배포 시 자동 마이그레이션
- 프로덕션 환경(NODE_ENV=production)에서 서버 시작 시 자동으로 인덱스 마이그레이션 실행
- `server/index.ts`에서 `runMigrations()` 호출
- `CREATE INDEX IF NOT EXISTS` 사용으로 중복 실행 시에도 안전

### 인덱스 최적화 (40개 이상)
추가된 인덱스 목록:
- **sessions**: user_id, expires_at, (user_id, expires_at)
- **analytics_events**: user_id, place_id, created_at, event_type + 복합 인덱스
- **place_stats**: place_id, date, (place_id, date)
- **business_registrations**: user_id, status, category_id, business_origin, created_at + 복합 인덱스
- **premium_guides**: guide_type, is_active, category_id, (guide_type, is_active)
- **coupon_usages**: user_id, place_id, (user_id, place_id)
- **subscriptions**: user_id, status, (user_id, status)
- **payments**: user_id, status, created_at
- **business_inquiries**: user_id, status, created_at
- **categories**: parent_id, business_origin, level

## 내 리스트 저장 시스템 (2026-01-27 서버 동기화로 마이그레이션)

### 주요 변경사항
기존 localStorage 기반 저장에서 **서버 데이터베이스 기반 저장**으로 전환하여 크로스 디바이스 동기화 문제를 근본적으로 해결함.

### 데이터베이스 테이블
- **user_saved_items**: 사용자별 저장된 아이템 (id, user_id, item_id, item_type, item_name, item_data, created_at, updated_at)
- **user_category_memos**: 카테고리별 메모 (id, user_id, category, memo, created_at, updated_at)

### API 엔드포인트
- `GET /api/saved-items` - 사용자 저장 아이템 조회
- `POST /api/saved-items` - 아이템 저장
- `PATCH /api/saved-items/:itemId` - 아이템 수정
- `DELETE /api/saved-items/:itemId` - 아이템 삭제
- `POST /api/saved-items/bulk-sync` - localStorage 데이터 일괄 마이그레이션
- `GET /api/category-memos` - 카테고리 메모 조회
- `POST /api/category-memos` - 카테고리 메모 저장

### useSavedItems 훅 (`client/src/hooks/use-saved-items.ts`)
재사용 가능한 훅으로 모든 저장 관련 기능 제공:
- `savedItems`: 저장된 아이템 배열
- `isItemSaved(itemId, type)`: 저장 여부 확인
- `toggleItem(item)`: 저장/삭제 토글
- `addItem(item)`: 아이템 추가
- `deleteItem(itemId, type)`: 아이템 삭제
- `updateItem(itemId, updates)`: 아이템 수정

### 마이그레이션 전략
사용자 첫 로그인 시 localStorage의 기존 데이터를 서버로 자동 마이그레이션한 후 localStorage 데이터 삭제.
- **충돌 방지**: 서버 fetch 성공 시에만 마이그레이션 실행 (isSuccess=true, isError=false)
- **서버 우선**: 서버에 데이터가 있으면 localStorage 데이터 무시하고 삭제

### 수정된 파일
- `client/src/pages/my-list.tsx` - 서버 API 사용
- `client/src/pages/travel-tips.tsx` - isItemSaved 훅 사용
- `client/src/hooks/use-saved-items.ts` - 신규 생성

## 체크리스트 서버 동기화 (2026-01-27 구현)

### 데이터베이스 테이블
- **user_checklist**: 사용자별 체크리스트 상태 저장 (id, user_id, checked_items, memo, created_at, updated_at)
- checked_items: JSONB 타입, { "1": true, "2": false, ... } 형식

### API 엔드포인트
- `GET /api/checklist` - 사용자 체크리스트 조회
- `PUT /api/checklist` - 체크리스트 저장/수정 (Zod 검증 적용)

### Zod 검증 (updateUserChecklistSchema)
```typescript
z.object({
  checkedItems: z.record(z.string(), z.boolean()).optional(),
  memo: z.string().optional(),
}).strict(); // 알 수 없는 필드 거부
```

### 클라이언트 구현 (checklist.tsx)
- TanStack Query로 서버 데이터 fetch
- 디바운스된 저장 (500ms)
- 로딩 상태에서 편집 비활성화
- 네트워크 오류 시 마이그레이션 방지

### 마이그레이션 전략
- 서버 fetch 성공 후에만 localStorage 마이그레이션 실행
- 서버에 데이터가 있으면 localStorage 무시하고 삭제
- 비인증 사용자는 localStorage 사용 (폴백)

## 일정표 서버 동기화 (2026-01-30 구현)

### 문제
기존 일정표가 localStorage에 저장되어 있어서 모든 사용자가 같은 브라우저에서 동일한 일정표를 보는 문제가 있었음.

### 해결책
사용자별 일정표를 서버 데이터베이스에 저장하도록 변경.

### 데이터베이스 테이블
- **user_itineraries**: 사용자별 일정표 저장 (id, user_id, name, template_id, nights, days, start_date, end_date, days_data, created_at, updated_at)
- days_data: JSONB 타입, ItineraryDay[] 형식

### API 엔드포인트
- `GET /api/itineraries` - 사용자 일정표 목록 조회
- `GET /api/itineraries/:id` - 특정 일정표 상세 조회
- `POST /api/itineraries` - 일정표 생성
- `PUT /api/itineraries/:id` - 일정표 수정
- `DELETE /api/itineraries/:id` - 일정표 삭제
- `POST /api/itineraries/bulk-sync` - localStorage 데이터 일괄 마이그레이션

### useItineraries 훅 (`client/src/hooks/use-itineraries.ts`)
React Query 기반 훅으로 모든 일정표 관련 기능 제공:
- `itineraries`: 일정표 배열
- `getItinerary(id)`: 특정 일정표 조회
- `saveItinerary(itinerary)`: 일정표 저장
- `createItinerary(startDate, endDate, templates, name)`: 일정표 생성
- `removeItinerary(id)`: 일정표 삭제
- `migrateLocalToServer`: localStorage → 서버 마이그레이션

### 마이그레이션 전략
- 로그인 사용자: 첫 로그인 시 localStorage 데이터를 서버로 자동 마이그레이션
- 비로그인 사용자: localStorage 사용 (기존 방식 유지)
- 서버에 데이터가 있으면 localStorage 데이터 무시

### 수정된 파일
- `shared/schema.ts` - userItineraries 테이블 추가
- `server/routes.ts` - 일정표 API 엔드포인트 추가
- `client/src/hooks/use-itineraries.ts` - 신규 생성
- `client/src/pages/itinerary.tsx` - 서버 API 사용하도록 수정

## 회원 등급 정책
- 신규 가입 시 자동으로 **프리미엄(premium)** 등급 부여 (회원모집 기간)
- 이메일/구글/카카오 모든 가입 경로에 적용
- 스키마 기본값: `shared/schema.ts` → `tier: "premium"`
- 추후 일반회원(free)으로 변경 시: `shared/schema.ts`, `server/auth.ts`, `server/routes.ts`, `server/storage.ts`에서 tier 기본값 수정 필요

## PWA (Progressive Web App) — ⚠️ 이미 완전 구현됨, 재구현 절대 금지
- `client/public/manifest.json` - 앱 매니페스트 (앱 이름, 아이콘, 테마색 등)
- `client/public/sw.js` - 서비스 워커 (오프라인 캐싱, 정적 자원 캐싱)
- PWA 아이콘: `client/public/icon-{size}x{size}.png` (48~512px, maskable 포함)
- apple-touch-icon: `client/public/icon-180x180.png`
- 서비스 워커 등록: `client/src/main.tsx`
- 스마트폰에서 "홈 화면에 추가" → 네이티브 앱처럼 standalone 모드로 실행
- **절대 수정하거나 재구현하지 말 것**

## Korean bank (은행/증권) 카테고리 — sortOrder:23
- id: `bank`, businessOrigin: `korean`, 아이콘: `Landmark`
- 하위: `bank-bank`(은행), `bank-securities`(증권)
- 업소: `bank-shinhan`(신한은행, 은행), `bank-woori`(우리은행, 은행), `bank-miraeasset`(미래에셋, 증권)
- 이미지: `/bank-images/shinhan-bank.jpg`, `/bank-images/woori-bank.jpg`, `/bank-images/mirae-asset.jpg`
- 세딩: routes.ts `korean bank seeding` 로직 추가 완료

## Korean sports (취미/스포츠) 카테고리 — sortOrder:22
- id: `sports`, businessOrigin: `korean`, 부모: null
- 하위: `sports-badminton`(배드민턴), `sports-surfing`(서핑샵)
- 업소: `sports-pinpon`(PINPON SPORT, 배드민턴), `sports-phansurf`(다낭 판서프, 서핑샵)
- 이미지: `/sports-images/pinpon-sport.jpg`, `/sports-images/danang-phansurf.jpg`
- **PINPON Sport는 vn-sports에서 한인 sports로 이동됨** (구 id `vn-sports-pinpon` 삭제 완료)

## vn-sports (취미/스포츠) 카테고리 — sortOrder:24
현재 등록된 하위 카테고리 및 업소 현황:
- **배드민턴(badminton)**: 2개 (Aurora Sport, BetaEra) — PINPON은 한인 sports로 이동됨
- **피클볼(pickleball)**: 3개 (Union, Pikaball, Picklehead)
- **당구장(billiards)**: 5개
- **헬스클럽(gym)**: 6개
- **실내양궁(archery)**: 2개
- **볼링장(bowling)**: 1개 (롯데마트 Speed Bowl)
- **수영장(swimming)**: 4개 (마이안, BP, Fuji, 30/4)
- **탁구장(tabletennis)**: 3개 (빈투언, 스티가, 프억닌)
- **실내사격장(shooting)**: 1개 (다낭 슈팅클럽)
- **테니스(tennis)**: 3개 (TTTC, Golden, SKY Sport)
- **영화관(cinema)**: 4개 (CGV, 롯데시네마, 메티즈, 갤럭시)
- **패들보드(paddleboard)**: 3개 (SUP Station, Go N Chill, SUP Đà Nẵng)

## 자동 시딩 메커니즘 (server/routes.ts)
- 서버 시작 시 `all-categories.json` → DB categories 테이블 자동 동기화 (없는 카테고리만 삽입)
- vn-sports: DB 업소 수 < JSON 업소 수이면 누락된 업소 자동 시딩
- 이미지 폴더: `client/public/sports-images/` (38개)

## 영업시간 로직
- `client/src/lib/business-hours.ts` - 영업상태 판단 로직
- 주말(토/일)에 별도 영업시간 미입력 시 평일 영업시간으로 자동 대체
- 영업시간 데이터가 없는 업소는 회색 오버레이 표시하지 않음
