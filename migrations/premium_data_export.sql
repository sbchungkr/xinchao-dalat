-- Premium Data Export for Production Database
-- Generated from Development Database
-- Run this in Production Database SQL Editor

-- ============================================
-- 1. PREMIUM SECTION FILTERS (7 rows)
-- ============================================
INSERT INTO premium_section_filters (id, name, icon, "order", is_active) VALUES
('all', '전체', 'grid', 0, true),
('travel', '여행코스', 'map', 1, true),
('essential', '생활필수', 'home', 2, true),
('leisure', '건강여가', 'heart', 3, true),
('longstay', '장기체류', 'briefcase', 4, true),
('info', '정보학습', 'book-open', 5, true),
('community', '커뮤니티', 'users', 6, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 2. PREMIUM CATEGORIES (39 rows)
-- ============================================
INSERT INTO premium_categories (id, section, title, icon, is_special_link, link_to, link_type, is_restaurant_list, restaurant_categories, is_communication_card, card_categories, "order", is_active) VALUES
('itinerary', 'travel', '나만의 일정표 만들기', 'calendar', true, '/itinerary', NULL, false, NULL, false, NULL, 0, true),
('monthly', 'travel', '다낭 한달살기 가이드', 'home', false, NULL, NULL, false, NULL, false, NULL, 1, true),
('courses', 'travel', '유형별 여행코스', 'compass', false, NULL, NULL, false, NULL, false, NULL, 2, true),
('drive', 'travel', '추천 드라이브 코스', 'navigation', false, NULL, NULL, false, NULL, false, NULL, 3, true),
('events', 'travel', '시즌별 이벤트 & 축제', 'calendar', false, NULL, NULL, false, NULL, false, NULL, 4, true),
('weather', 'travel', '날씨 & 계절 가이드', 'cloud', false, NULL, NULL, false, NULL, false, NULL, 5, true),
('hoian', 'travel', '근교여행 호이안 가이드', 'map-pin', false, NULL, NULL, false, NULL, false, NULL, 6, true),
('banahill', 'travel', '바나힐 완벽가이드', 'sun', false, NULL, NULL, false, NULL, false, NULL, 7, true),
('restaurants', 'travel', '다낭 맛집 TOP 30', 'coffee', false, NULL, NULL, false, NULL, false, NULL, 8, true),
('medical', 'essential', '의료 & 병원 가이드', 'plus-circle', false, NULL, NULL, false, NULL, false, NULL, 9, true),
('finance', 'essential', '금융 & 은행', 'credit-card', false, NULL, NULL, false, NULL, false, NULL, 10, true),
('telecom', 'essential', '통신 & 인터넷', 'wifi', false, NULL, NULL, false, NULL, false, NULL, 11, true),
('koreanfood', 'essential', '한인 마트 & 식료품', 'shopping-cart', false, NULL, NULL, false, NULL, false, NULL, 12, true),
('homeservice', 'essential', '가사 서비스', 'tool', false, NULL, NULL, false, NULL, false, NULL, 13, true),
('living', 'essential', '생활 정보', 'shopping-bag', false, NULL, NULL, false, NULL, false, NULL, 14, true),
('rentcar', 'essential', '렌터카 & 픽업서비스', 'truck', false, NULL, NULL, false, NULL, false, NULL, 15, true),
('fitness', 'leisure', '헬스 & 운동시설', 'activity', false, NULL, NULL, false, NULL, false, NULL, 16, true),
('hobby', 'leisure', '취미 & 클래스', 'star', false, NULL, NULL, false, NULL, false, NULL, 17, true),
('cafeworking', 'leisure', '카페 & 코워킹', 'coffee', false, NULL, NULL, false, NULL, false, NULL, 18, true),
('dating', 'leisure', '데이트 & 로맨스', 'sun', false, NULL, NULL, false, NULL, false, NULL, 19, true),
('entertainment', 'leisure', '유흥 & 엔터테인먼트', 'music', false, NULL, NULL, false, NULL, false, NULL, 20, true),
('massage', 'leisure', '마사지 & 스파 상세가이드', 'heart', false, NULL, NULL, false, NULL, false, NULL, 21, true),
('visa', 'longstay', '비자런', 'file-text', false, NULL, NULL, false, NULL, false, NULL, 22, true),
('legal', 'longstay', '법률 & 행정', 'file', false, NULL, NULL, false, NULL, false, NULL, 23, true),
('realestate', 'longstay', '부동산 & 렌탈', 'key', false, NULL, NULL, false, NULL, false, NULL, 24, true),
('business', 'longstay', '비즈니스 & 원격근무', 'briefcase', false, NULL, NULL, false, NULL, false, NULL, 25, true),
('insurance', 'longstay', '보험 & 안전', 'shield', false, NULL, NULL, false, NULL, false, NULL, 26, true),
('education', 'info', '베트남어 강좌', 'book-open', false, NULL, NULL, false, NULL, false, NULL, 27, true),
('shopping', 'info', '쇼핑 & 면세', 'package', false, NULL, NULL, false, NULL, false, NULL, 28, true),
('transport', 'info', '교통', 'truck', false, NULL, NULL, false, NULL, false, NULL, 29, true),
('social', 'community', '소셜 & 커뮤니티', 'users', false, NULL, NULL, false, NULL, false, NULL, 30, true),
('guide', 'community', '한국어 여행 가이드/통역', 'user-check', false, NULL, NULL, false, NULL, false, NULL, 31, true),
('pets', 'community', '반려동물 동반 가이드', 'heart', false, NULL, NULL, false, NULL, false, NULL, 32, true),
('danang-youtubers', 'community', '다낭주재 유튜버', 'youtube', false, NULL, 'youtube', false, NULL, false, NULL, 33, true),
('naver-cafe', 'community', '다낭관련 네이버카페', 'message-square', false, NULL, 'naver', false, NULL, false, NULL, 34, true),
('kakao-chat', 'community', '카카오톡 단톡방', 'message-circle', false, NULL, 'kakao', false, NULL, false, NULL, 35, true),
('barbershops', 'travel', '이발관', 'scissors', false, NULL, NULL, true, '{"전체","한국식 이발관","로컬 이발관"}', false, NULL, 36, true),
('communication-cards', 'essential', '한국어-베트남어 소통카드', 'message-circle', false, NULL, NULL, false, NULL, true, '{"마사지샵","카페","식당","쇼핑","약국","택시"}', 37, true),
('korean-restaurants', 'travel', '다낭 한식 맛집 리스트', 'utensils', false, NULL, NULL, true, '{"전체","한식/백반","분식","삼겹살/고기","탕/국물","족발/보쌈","중식","횟집","포차","돈까스/기타"}', false, NULL, 38, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 3. PREMIUM GUIDES (2 rows)
-- ============================================
INSERT INTO premium_guides (id, category_id, guide_type, title, subtitle, content, summary, cover_image, images, videos, duration, difficulty, highlights, locations, tags, view_count, "order", is_active, is_premium_only, created_at, updated_at) VALUES
('1576f5de-0361-48d4-9600-87e2b2d8621c', NULL, 'living_guide', '이사짐 옮길때', '이사업체', '1. Lalamove (라라무브)
베트남 호치민/하노이 등 주요 도시에서 오토바이, 밴, 트럭 등 다양한 운송 옵션을 제공. 
가구·짐 운반, 이사도 가능

2. Ahamove (아하무브)
라라무브와 비슷한 주문형 배송/운송 앱. 
오토바이부터 트럭까지 선택 가능하고, 빠른 배송과 차량 예약이 특징.

3. GrabExpress (그랩익스프레스)
베트남에서 인기 많은 Grab 앱 안에 있는 패키지·물품 배송 서비스. 
이삿짐 트럭보다는 오토바이/소형 배송이 빠르지만 물건 옮기기엔 충분.', '이사짐 운반 서비스', '/objects/uploads/42dcea2f-2c3a-4c00-a08a-ef1fadb6322d', '{}', '{}', NULL, NULL, '{}', NULL, '{}', 2, 0, true, true, '2026-01-17 19:54:55.060123', '2026-01-17 19:54:55.060123'),
('c446080d-4bbd-43a5-9eee-ee1cec822903', NULL, 'monthly', '2026년 베트남 휴일', '2026년 베트남 휴일', '2026년 베트남 휴일', '2026년 베트남 휴일', '/objects/uploads/2dfd91fa-f6e2-4477-aa04-0f68e2cf28c8', '{}', '{}', NULL, NULL, '{}', NULL, '{}', 3, 0, true, true, '2026-01-17 19:49:33.053875', '2026-01-17 19:49:33.053875')
ON CONFLICT (id) DO NOTHING;

INSERT INTO premium_items (id, category_id, title, description, "order", is_active) VALUES
('51431e6d-08ea-4c2b-88b2-9b6d0575f093', 'itinerary', '3박4일~6박7일 샘플 일정', E'다양한 샘플 일정표를 제공합니다. 템플릿을 선택하고 나만의 일정으로 수정해보세요.', 0, true),
('39b6ead8-fbc0-4df0-814f-91a5f895035f', 'itinerary', '일정 추가/수정/삭제', E'시간, 장소, 카테고리, 메모를 자유롭게 편집할 수 있습니다.', 1, true),
('0f564665-c4d1-46f5-b81a-d71ad5c65484', 'itinerary', '여러 개 일정표 관리', E'여행별로 여러 개의 일정표를 만들고 관리할 수 있습니다.', 2, true),
('f69b6bec-4608-492f-a4e4-5ff272481b7f', 'monthly', '숙소 구하기', E'호텔, 원룸, 아파트 장기 렌탈 가능.
에어비앤비, 부동산 중개인 활용 추천.
월 400-800만동 (20-40만원) 수준.', 0, true),
('e23e35d5-4343-48c1-8ee3-191e0201ea6d', 'monthly', '식당 & 마트', E'한식당 밀집 지역: 미케비치, 한강 인근.
로컬 마트: Big C, Lotte Mart, Go! 마트.
배달앱: Grab Food, ShopeeFood 활용.', 1, true),
('1871ba4e-608b-42ea-bb0a-fc7ddf307f82', 'monthly', '취미 생활', E'헬스장 월 50-150만동.
수영장: 호텔 데이패스 10-20만동.
요가, 필라테스 스튜디오 다수.', 2, true),
('1cc817b1-69d0-4eee-a2a4-ce78d5a335f2', 'monthly', '언어 학습', E'베트남어 기초 회화 익히면 편리.
어학원 월 200-400만동.
1:1 과외도 가능.', 3, true),
('b0f30295-33d5-41b9-b258-54867452896f', 'monthly', '오토바이 렌탈', E'50cc 전기 바이크: 월 100-150만동.
125cc 스쿠터: 월 150-200만동.
장기 렌탈시 할인 협상 가능.', 4, true),
('9db0b41a-bf34-429d-8661-3e33ed50619b', 'courses', '맛집 코스', E'현지인 추천 맛집 투어 코스.
해산물 → 쌀국수 → 반미 → 디저트.
반나절 코스로 구성 가능.', 0, true),
('023f444a-87e5-4e8c-a6fb-a8fa6815f3f4', 'courses', '카페 코스', E'인스타 감성 카페 투어.
43 Factory, Cong Caphe 필수.
한강변 루프탑 카페 추천.', 1, true),
('69444b43-8952-45f6-aa95-3c1927e923fa', 'courses', '힐링 코스', E'스파, 마사지, 요가 힐링 여행.
프리미엄 스파 90분 50만동.
호텔 스파 이용도 추천.', 2, true),
('481ac57e-027e-46f1-9921-f2e5f17233b2', 'courses', '액티비티 코스', E'서핑, 스쿠버, 패러세일링.
미케비치 서핑 레슨 60-100만동.
참섬 스노클링 투어 인기.', 3, true),
('a9132782-110a-45ae-b399-c1ff2e72064d', 'courses', '카지노 코스', E'다낭 카지노 가이드.
크라운플라자, 하얏트 카지노.
외국인 전용, 여권 필수.', 4, true),
('fe12f678-ea93-4b9f-9931-f56e9ea185b6', 'courses', '골프 코스', E'골프장 소개 및 라운딩 팁.
BRG 다낭, 몽고메리링크스.
그린피 200-400만동.', 5, true),
('656a0264-21d6-4e42-9e68-fcd4bc0fcc39', 'drive', '영응사 해변 드라이브', E'다낭 → 영응사 → 인터컨티넨탈 해변.
소요시간 약 1시간.
해안도로 절경 포인트.', 0, true),
('e72fe96e-6e85-47ad-a572-12cd2cb34af8', 'drive', '하이번패스 코스', E'다낭 → 하이번패스 → 랑코비치.
베트남 최고 해안도로.
왕복 4-5시간 소요.', 1, true),
('5573ac9c-38e7-48ea-b7ab-f8da7c489258', 'drive', '핫스프링파크 코스', E'다낭 → 핫스프링파크 → 로컬마을.
온천 테마파크 체험.
자연 속 힐링 코스.', 2, true),
('2933b2ed-4d89-4460-8408-bbed3466627d', 'events', '뗏 (Tet) 설날', E'음력 1-2월, 베트남 최대 명절.
많은 상점 휴무 주의.
불꽃놀이, 꽃시장 볼거리 풍성.', 0, true),
('adcce4f8-e99b-4252-899c-631c4ad89382', 'events', '국제불꽃축제', E'6-7월 한강에서 개최.
각국 불꽃팀 경연 대회.
무료 관람, 주변 교통 혼잡 주의.', 1, true),
('271dbfe8-07af-4ce1-a993-bdb16f3b6fa0', 'events', '호이안 등불축제', E'매월 음력 14-15일 호이안 구시가지.
형형색색 등불, 배타기 체험.
저녁 방문 추천.', 2, true),
('f220f295-5cc7-47c4-8d93-2f3106638062', 'events', '크리스마스 & 연말', E'12월 성당, 호텔 장식 화려함.
핑크성당 인기 포토존.
연말 파티 클럽 다수.', 3, true),
('4e057753-ff7e-413e-b29e-92cdbbcc7062', 'events', '독립기념일', E'9월 2일 국경일.
공휴일로 일부 상점 휴무.
거리 퍼레이드, 불꽃놀이 있음.', 4, true),
('9ba6be31-76e5-4820-a879-ac3d7324e1b6', 'weather', '우기 & 건기', E'건기: 2-8월 (맑음, 고온).
우기: 9-1월 (스콜, 태풍).
9-11월 가장 비 많음.', 0, true),
('e4d90714-d3d0-405c-a1d0-bf9e1a5f582a', 'weather', '태풍 대비', E'10-11월 태풍 시즌.
항공편 결항 가능성 있음.
숙소 고층 피하고, 비상식량 준비 권장.', 1, true),
('16dfe711-1e8d-440e-b7fa-a95798303d71', 'weather', '계절별 여행 팁', E'3-5월 해변 최적기.
6-8월 무더위 주의.
12-2월 선선하고 관광 성수기.', 2, true),
('a261fa30-eb8d-4074-bf06-e3f0cc639783', 'weather', '우기 여행 팁', E'우기에도 오전 맑은 경우 많음.
우산/우비 필수 준비.
실내 관광지 (바나힐, 박물관) 활용.', 3, true),
('741775da-5df4-4aff-ae61-abdf0b76cd66', 'hoian', '올드타운 관광', E'입장권 12만동 (5개 명소 포함).
일본교, 복건회관, 풍흥고가 필수 코스.
낮에는 더워서 오후 4시 이후 방문 추천.
야간 등불거리 분위기 최고.', 0, true),
('e2e49936-b492-443d-8446-6ef58fcf2d92', 'hoian', '호이안 3대 맛집', E'까오라우 (볶음 쌀국수) 4만동.
화이트로즈 (새우만두) 5만동.
반미푸옹 (반미) 3만동.
현지인 맛집은 줄 서서 대기.', 1, true),
('2f82d23d-c665-465f-971c-a4289277c718', 'hoian', '재단사 맞춤옷', E'원피스 40-80만동, 정장 150-300만동.
아오자이 50-100만동.
1-2일 제작, 피팅 2회 이상 권장.
유명 재단사는 예약 필수.', 2, true),
('cbadc679-7631-422f-ae03-9947c4463633', 'hoian', '안방비치', E'호이안 해변 리조트 밀집 지역.
서핑 가능, 파도 좋음.
해변 레스토랑에서 해산물 식사.
선베드 10만동, 일몰 명소로 인기.', 3, true),
('19abaad5-3b6c-4746-b4a1-b224804b8182', 'hoian', '바구니배 체험', E'코코넛숲 바구니배 투어 15-25만동.
뱃사공이 배 돌리기 묘기.
게잡이 체험 포함.
팁 5만동 정도, 오전 시원할 때 추천.', 4, true),
('5a44a5d2-91b6-4795-9636-ffa657deeab8', 'hoian', '호이안 야시장', E'저녁 6시부터 야시장 오픈.
등불 기념품, 수공예품 쇼핑.
흥정 필수 (50-70% 목표).
강변에서 소원등 띄우기 2만동.', 5, true),
('dbf7da07-fa4f-4ddd-a630-a0065fa4dc8b', 'banahill', '입장권 & 케이블카', E'성인 85만동, 어린이 70만동.
온라인 예약 10% 할인.
케이블카 왕복, 놀이기구 무제한 포함.
식사 별도, 성수기 현장 구매시 대기 1시간 이상.', 0, true),
('70de71c0-99d8-4572-97a5-153186225f69', 'banahill', '골든브릿지', E'거대한 손 조형물이 다리를 받치는 인생샷 명소.
오전 9-10시 사람 적음.
오후는 대기줄 길어짐.
날씨 흐리면 안개로 시야 안 좋음.', 1, true),
('ec1dfdab-f52c-484b-8597-078cda89fccb', 'banahill', '놀이기구 가이드', E'프리폴, 알파인코스터, 범퍼카, 회전목마 등 무료.
프리폴 스릴 만점, 알파인코스터 인기 1위.
대기시간 15-30분.
키 제한 있는 기구 확인 필요.', 2, true),
('c9418fe5-f6df-4789-90ff-bb6f283edd82', 'koreanfood', '한식당 추천', E'미케비치 한식거리, 용다리 인근 한식촌.
김치찌개 7-10만동.
삼겹살 세트 30만동 수준.', 2, true),
('fe6edc93-8390-4d9a-8666-43bc21ae9a0e', 'banahill', '식당 & 맥주', E'푸드코트 뷔페 25-35만동.
단품 10-15만동.
맥주 페스티벌 기간 할인 행사.
프랑스 마을 카페에서 커피 한잔 추천.', 3, true),
('90622e48-ac3c-428e-8135-51c5aba11337', 'banahill', '추천 코스 (6시간)', E'오전 9시 입장 → 골든브릿지 (사진).
→ 프랑스마을 산책 → 점심 뷔페.
→ 놀이기구 → 알파인코스터.
→ 오후 3시 하산.
여유있게 8시간도 가능.', 4, true),
('4686413a-e798-4304-92be-5f9dece1ac6a', 'banahill', '날씨 & 복장', E'산 정상이라 시내보다 5-10도 낮음.
긴팔 또는 가디건 필수.
우기에는 우비 준비.
안개 끼면 골든브릿지 사진 어려움.', 5, true),
('aad1aff2-a592-487b-ad9d-fa7023cb42af', 'restaurants', '해산물 맛집 BEST 5', E'베만 (Be Man): 현지인 인기, 게 1kg 40만동.
저녁 웨이팅 1시간.
하이산꽌: 미케비치 바다뷰, 새우구이 필수.
반꾸옥: 조개구이 전문, 1인 15만동.', 0, true),
('d3cb2d88-899c-46c6-9b5d-306996646a67', 'restaurants', '반미 맛집', E'반미바: 3만동에 푸짐한 양, 줄 서서 대기.
마담칸: 호이안 반미 퀸, 특제 소스.
반미휀: 속 재료 풍부.
아침 식사로 최고.', 2, true),
('5492968b-d6ca-41ba-8ef7-9962d4837dc6', 'restaurants', '분짜 & 분보 맛집', E'분짜하노이: 숯불향 분짜 5만동, 하노이 스타일 정통.
분보후에: 매콤한 소고기 쌀국수 6만동.
레몬그라스 향이 특징.
분팃느엉: 숯불구이 돼지고기, 7만동.', 3, true),
('3ede9199-f439-483d-8a14-539a93ec2ce4', 'restaurants', '반쎄오 & 넴르이', E'반쎄오바즈엉: 정통 베트남 부침개.
1장 4만동, 새우+고기 푸짐.
넴르이다낭: 직접 싸먹는 재미, 세트 8만동.
채소와 소스 무한리필.', 4, true),
('aee44045-8a94-4acb-9edc-2e626e7e9008', 'restaurants', '미꽝 & 까오라우', E'미꽝1A: 다낭 대표 쌀국수.
국물 적고 면 쫄깃, 5만동.
미꽝바무이: 50년 전통, 현지인 맛집.
까오라우 (호이안): 호이안 가면 필수.', 5, true),
('58fadef3-f97a-4280-aeab-7dc639404e50', 'restaurants', '커피 & 카페 맛집', E'콩카페: 코코넛 커피 필수, 인스타 감성.
하이랜드: 베트남 스타벅스급, 어디서나.
포미커피: 연유라떼 진함.
더커피하우스: 에어컨 시원, 노마드 작업용.', 6, true),
('eab38b35-d6b9-4ee6-b62e-44b29061e72b', 'restaurants', '디저트 & 빙수', E'쩨 (Che): 베트남 전통 디저트.
코코넛밀크+팥+젤리 3만동.
쩨바콩가이: 30가지 토핑 선택.
망고빙수 현지 카페 8만동.', 7, true),
('42ecca39-fc89-4045-a7e1-4076819710fa', 'restaurants', '한식당 추천 TOP 5', E'본가: 삼겹살 세트 25만동, 고기 질 좋음.
고향집: 김치찌개 8만동, 집밥 느낌.
명동칼국수: 칼국수 7만동, 얼큰한 국물.
한마음: 냉면 12만동, 여름 인기.', 8, true),
('a2f169eb-1121-4586-8f27-84ae81f356f2', 'restaurants', '고급 레스토랑 TOP 3', E'La Maison 1888: 미슐랭급 프렌치.
코스 150만동~, 인터컨 내부.
Madame Lan: 고급 베트남 요리, 분위기 좋음.
논라쿠킹클래스: 요리 체험+식사 80만동.', 9, true),
('47c10e92-9d9e-4bbb-843a-e222e400c7ea', 'restaurants', '루프탑 & 바', E'스카이36: 노보텔 36층, 다낭 최고 전망.
칵테일 15만동~.
브릴리언트탑: 한강 야경, 맥주 5만동.
에덴루프탑: 미케비치 뷰, 선셋 타임 인기.', 10, true),
('b0afbe79-92f6-412e-bff4-8197d850e5fe', 'restaurants', '야시장 & 길거리 음식', E'손짜야시장: 해산물 포장마차.
조개구이 1접시 5만동.
헬리오야시장: 관광객용, 다양한 메뉴.
반짱 (라이스페이퍼) 2만동, 현금 준비 필수.', 11, true),
('106db8f7-2f5a-4647-b8de-aea642c7190c', 'medical', '한국어 가능 병원', E'패밀리메디컬 프랙티스: 24시간 응급 서비스.
빈멕 국제병원: 한국어 통역 지원.
예약 후 방문 권장.', 0, true),
('c0d96e55-e694-4942-9f46-389a88faea48', 'medical', '치과', E'다낭치과, 스마일치과 등 한국인 전문 치과.
스케일링 30만동, 발치 50만동 수준.
예약 필수.', 1, true),
('c174aa49-d933-424d-a000-07dbaa376354', 'medical', '약국 이용법', E'NHA THUOC (약국) 간판 찾기.
처방전 없이 대부분 약 구매 가능.
영어/한국어 약 이름 준비 권장.', 2, true),
('05390b25-0b14-4560-9b24-bcf33b856d44', 'medical', '응급상황 대처', E'응급전화 115, 경찰 113.
빈멕병원 응급실 24시간 운영.
여행자보험 사본 항상 소지 권장.', 3, true),
('5bbe38b0-535a-4c14-a42b-afdc421e2309', 'medical', '건강검진 패키지', E'빈멕, 패밀리메디컬에서 종합검진 가능.
가격 200-500만동.
결과 영문/한글 제공.', 4, true),
('59c3ebb2-384b-4ac9-ba6c-4a75be935a02', 'medical', '한의원 & 침술', E'전통 베트남 침술원 다수.
1회 시술 15-30만동.
한국인 운영 한의원도 있음.', 5, true),
('b4fe3bbc-50dd-442f-846b-432bf1f4067b', 'finance', '은행 계좌 개설', E'비자 소지자 계좌 개설 가능.
Vietcombank, BIDV, Techcombank 추천.
여권, 비자, 거주지 증명 필요.
개설 수수료 약 10만동.', 0, true),
('2b77d282-87e2-491a-b647-2a2c6d892644', 'finance', '해외 송금', E'Wise, 센트비(Sentbe) 가장 저렴.
은행 송금 수수료 높음.
100만원 송금시 Wise 약 5천원, 은행 약 3만원 차이.', 1, true),
('31fab730-3dac-4c97-9bcb-aba28d7ac086', 'finance', '세금 & 납부', E'거주자 세금 5-35% 누진세.
자영업자 부가세 10%.
세금 납부는 온라인 뱅킹 또는 세무서 방문.', 2, true),
('ddfbb4f5-56c3-4ecb-be60-da92b3b0beac', 'finance', '카드 사용 팁', E'대부분 Visa/Master 가능.
현금 결제시 5-10% 할인 많음.
ATM 출금 수수료 약 5-6만동.', 3, true),
('abda4eaf-be6d-4dc0-a34e-1f3aa8c7fbbf', 'finance', '모바일뱅킹', E'Techcombank, VPBank 앱 영어 지원.
공과금, 전화요금 자동이체 설정 가능.', 4, true),
('15ef5d8e-c7b8-4a6c-acfe-f5de247094e6', 'telecom', '장기 유심 요금제', E'Viettel, Mobifone, Vinaphone 3사.
월 10만동-20만동으로 무제한 데이터.
여권 지참하여 대리점 방문.', 0, true),
('476d6df7-beef-4e5a-8402-7bb5fbc22704', 'telecom', '유심 연장 방법', E'앱으로 충전 또는 편의점에서 충전카드 구매.
Momo, ZaloPay 앱으로 간편 충전 가능.', 1, true),
('cf9ef2c9-4d4c-4b16-bdbf-5c2ac38ea852', 'telecom', '인터넷 설치', E'FPT, Viettel, VNPT 3사.
월 20-40만동.
설치비 무료 또는 10만동 수준.
설치 1-3일 소요.', 2, true),
('a59470d3-51cf-490f-b094-da352422ebf8', 'telecom', '공유기 & 속도', E'기본 제공 공유기 성능 낮음.
별도 구매 권장 (TP-Link 약 50만동).
100Mbps 기본, 200Mbps 업그레이드 가능.', 3, true),
('9d499266-86c8-4bfc-8e80-5d31870d4d95', 'koreanfood', '한인마트', E'한인마트 다낭점 (미케비치), K마트 (한강 근처).
라면, 김치, 고추장 등 한국 식품 구비.
한국보다 20-30% 비쌈.', 0, true),
('8b6d4884-7752-4cc7-9366-a677a4fc2ba2', 'koreanfood', '배달앱', E'Grab Food, ShopeeFood, Baemin Vietnam.
한식당 배달 가능.
배달비 1-3만동.', 1, true),
('08ce1ecd-bd92-49c4-91a6-ed8ac05354ea', 'koreanfood', '로컬마트 활용', E'Big C, Lotte Mart, Go! 마트.
과일, 채소 저렴.
Grab으로 대형마트 쇼핑 후 귀가.', 3, true),
('8426fa1e-973d-49f0-b6be-96b9aa3274f0', 'koreanfood', '정육점 & 해산물', E'한시장 해산물 싱싱하고 저렴.
정육 그램당 가격 확인 필수.
흥정 가능.', 4, true),
('05a8d82f-9da4-49f7-9108-2eaaa45b2b5e', 'homeservice', '청소 서비스', E'정기 청소 월 100-200만동 (주 2-3회).
일회성 청소 20-30만동.
부동산 중개인 통해 연결 가능.', 0, true),
('6b1910f7-7580-45c6-a3fe-76abefb58d03', 'homeservice', '세탁 서비스', E'세탁소 kg당 2-3만동.
드라이클리닝 별도 요금.
Grab으로 픽업/배송 가능한 곳도 있음.', 1, true),
('092c0cdc-f7b0-4c01-bdb5-6eb60fccd8f3', 'homeservice', '수리 업체', E'에어컨, 전기, 배관 수리.
부동산 또는 건물 관리인 통해 연락.
출장비 10-20만동 + 수리비.', 2, true),
('be704099-be1a-4717-ae52-852d1a83b501', 'homeservice', '이사 서비스', E'소형 이사 100-200만동.
대형 300-500만동.
한국인 이사업체 있음.', 3, true),
('ce6689b0-6803-41a2-be9e-d75edc626308', 'homeservice', '인테리어 업체', E'한국인 운영 인테리어 업체 존재.
가구 제작, 리모델링 가능.
견적 무료.', 4, true),
('56184d0a-f851-458c-8058-9a602b89731b', 'living', '대한민국 영사관', E'긴급 연락처 및 위치.
다낭 영사관: 0236-357-9876.
여권 분실, 긴급상황 대처.', 0, true),
('26d30f5b-af07-40ef-b007-1aa1687f570f', 'living', '가전제품', E'전자제품 구매처: 디엔메이삭, Nguyen Kim.
가격 비교 후 구매 권장.
보증 기간 확인 필수.', 1, true),
('dc2db1cc-a773-4767-b810-90568cb3d6a3', 'living', '오토바이 용품', E'헬멧: 30-100만동.
우의: 10-30만동.
액세서리 전문점 다수.', 2, true),
('f132c2f9-d9d4-4382-a587-3c1be43a0e42', 'living', '다이소', E'다이소 다낭점 운영중.
생활용품 저렴하게 구매.
품질은 한국산과 동일.', 3, true),
('65206e16-9160-4735-8c12-d5c59becebd3', 'living', '약국', E'상비약 구매 및 처방.
영어 소통 가능한 약국 있음.
24시간 약국도 일부 운영.', 4, true),
('2fb74387-7708-4e42-a0b1-33ed4ca98d0b', 'living', '유심 관리', E'기한 확인 및 연장 방법.
충전 미리미리 해두기.
기간 만료시 번호 삭제됨.', 5, true),
('86da5afb-2c68-4bb8-8b38-3600b21d5e38', 'rentcar', '공항 픽업 서비스', E'Grab 공항픽업 15-20만동.
호텔 픽업 무료-30만동.
한국인 픽업 서비스 25-40만동.
도착 시간 알려주면 게이트 앞 대기.', 0, true),
('b0c1fbb5-7c2a-4932-8941-a2b31453a735', 'rentcar', '골프장 픽업', E'골프장 왕복 픽업 50-100만동 (거리별 상이).
BRG, 몽고메리 등 주요 골프장 픽업 서비스.
사전 예약 필수, 새벽 티오프도 가능.', 1, true),
('21bc46f0-a2d2-46fa-a1e9-dedd13d590e9', 'rentcar', '렌터카 (자가운전)', E'4인승 하루 80-120만동.
7인승 120-180만동.
국제면허증 필수.
보험 포함 여부 확인 필요.', 2, true),
('802cc8bf-f1a7-4f76-943b-86c4ba0cd402', 'rentcar', '기사포함 렌터카', E'기사+차량 하루 150-250만동.
장거리 여행시 추천.
후에, 호이안, 바나힐 투어에 적합.
기사 식사비 별도 또는 포함 협의.', 3, true),
('6a9d9268-1fac-4866-b404-bd7acbb6af9d', 'rentcar', '호이안 투어 차량', E'다낭-호이안 왕복 차량 대절 80-120만동.
올드타운 드롭 후 자유여행.
지정 시간 픽업, 야시장까지 이용 가능.', 4, true),
('fe64a6f5-6184-4f1e-a8e0-def987b24bfa', 'rentcar', '후에 투어 차량', E'다낭-후에 왕복 200-300만동.
하이번 패스 경유 또는 터널 경유 선택.
왕복 8-10시간 소요.
기사 점심 포함 협의.', 5, true),
('5eecca04-7c52-4acc-b392-a248c2402395', 'fitness', '헬스장', E'캘리포니아 피트니스, 시티짐, 로컬 헬스장.
월 50-150만동.
장기 등록시 할인 많음.', 0, true),
('1f82fb0e-7e5d-45a2-81bc-987af95e4a05', 'fitness', '수영장', E'호텔 수영장 데이패스 10-20만동.
풀빌라 숙소 이용 추천.
공공 수영장 적음.', 1, true),
('9e66c312-d5ca-41ea-87f7-674f27b44a9e', 'fitness', '골프장', E'BRG 다낭, 몽고메리링크스, 바나힐스 골프.
그린피 200-400만동.
캐디비 40-50만동 별도.', 2, true),
('c1314f0d-793f-4c2b-8722-5870a987e08e', 'fitness', '조깅코스', E'미케비치 해변 (5km).
한강 산책로, 썬월드 공원.
이른 아침 또는 저녁 추천.', 3, true),
('0b961ad0-b830-4c73-ab6f-4ce388f9f8c4', 'fitness', '요가 & 필라테스', E'외국인 대상 요가원 다수.
드롭인 20-30만동.
월정액 100-200만동.', 4, true),
('944206c0-47fd-42bf-88ba-2ca4bd7d253c', 'fitness', '축구 & 배드민턴', E'풋살장 1시간 50만동 수준.
배드민턴장 예약 필수.
교민 동호회 활발.', 5, true),
('2f4009ca-2739-47b8-83e8-27e6ac8592e6', 'hobby', '서핑', E'미케비치 서핑스쿨 다수.
입문 레슨 60-100만동/2시간.
장비 렌탈 별도 20만동.', 0, true),
('697d0e27-f9d9-44ea-b355-f8420db57957', 'hobby', '다이빙', E'손트라반도, 참섬 다이빙 스팟.
체험 다이빙 150만동.
자격증 과정 800만동부터.', 1, true),
('ed396b21-452b-410b-966c-3c3ef64a6bf9', 'hobby', '요리 클래스', E'베트남 요리 클래스 30-50만동.
반미, 쌀국수, 스프링롤 만들기.
영어 진행.', 2, true),
('dcea4f98-7505-447c-a4cc-13007c66e90f', 'hobby', '동호회 활동', E'골프, 축구, 러닝, 등산 동호회 활발.
카톡 단톡방, 페이스북 그룹 검색.', 3, true),
('f11300b8-4f3a-4096-8063-22a5713db171', 'hobby', '사진 & 미술', E'사진 동호회, 미술 클래스 있음.
외국인 대상 영어 클래스도 운영.', 4, true),
('efdb7d05-8800-4f29-ba5e-6f8a6edc3752', 'cafeworking', '노마드 카페 추천', E'43 Factory, The Espresso Station, Cong Caphe.
WiFi 빠르고 콘센트 많음.
아메리카노 4-6만동.', 0, true),
('1afad2c5-b375-4a6d-8bd7-212e1905faf9', 'cafeworking', 'WiFi 속도', E'대부분 카페 50-100Mbps.
스타벅스, 하이랜드 안정적.
호텔 라운지 무료 이용도 방법.', 1, true),
('48ce897a-176d-4b92-920d-b82e8f5eccb1', 'cafeworking', '노트북 작업 에티켓', E'피크타임(점심) 피하기.
음료 주문 후 2-3시간 이용 적절.
일부 카페 시간 제한 있음.', 2, true),
('0ef8b8bb-2eaa-4788-a8bc-2c48f8ce4e34', 'cafeworking', '도서관 & 스터디카페', E'다낭 공공도서관 외국인 이용 가능.
스터디카페 적음.
코워킹 스페이스가 대안.', 3, true),
('5ee1a0fb-fb12-474b-82d2-4186a51bd1a0', 'dating', '데이트 코스', E'썬월드 바나힐, 미케비치 선셋.
한강 야경, 호이안 등불거리.
로맨틱한 분위기 장소 다수.', 0, true),
('3f27c9bc-4fb5-4fe9-b10e-8d0cdf3e59e2', 'dating', '레스토랑 추천', E'스카이36 루프탑바, La Maison 1888.
Madame Lan 분위기 좋음.
파인다이닝 15-50만동.', 1, true),
('7b9d32c6-3b0a-4305-826f-a0b06806e6de', 'dating', '소셜 앱 활용', E'틴더, 범블 외국인 많음.
프로필 사진 중요.
첫 만남은 공공장소에서.', 2, true),
('407a30c2-b88f-4242-8c44-cb683cc33019', 'dating', '문화 차이', E'베트남 연애문화 보수적인 편.
가족 중시.
진지한 만남 원하는 경우 많음.', 3, true),
('99771ffb-fd42-4594-8b13-ee99e8681ebf', 'entertainment', '골프장', E'골프 예약 및 픽업 서비스.
BRG, 몽고메리, 바나힐스.
사전 예약 필수.', 0, true),
('902a09d1-11b1-4851-9988-3bd0169a0e3e', 'entertainment', '카지노', E'다낭 카지노 가이드.
외국인 전용, 여권 필수.
크라운플라자, 하얏트 카지노.', 1, true),
('583c9808-4c1b-445c-bb95-98da555004ca', 'entertainment', '클럽 & 바', E'나이트라이프 정보.
한강변, 미케비치 클럽 밀집.
주말 파티 분위기.', 2, true),
('c5a69639-5d74-4804-9267-d17d852de0a2', 'entertainment', '마사지', E'VIP 스파 & 마사지.
프리미엄 서비스 이용 가능.
예약 추천.', 3, true),
('5f9cbdb9-8c18-4572-8e4d-c4526423061d', 'entertainment', '가라오케', E'노래방 & 가라오케.
한국식 노래방도 있음.
시간당 요금제.', 4, true),
('d172bed9-2049-4e2a-bcb0-d0afa55403fc', 'massage', '로컬 마사지샵', E'전신 마사지 1시간 15-25만동.
발마사지 1시간 10-15만동.
팁 2-5만동 별도.
미케비치, 한강변에 밀집.
호객행위 주의, 가격표 확인 후 입장.', 0, true),
('daa99dce-4cbf-4e5e-96c1-9d7b3edbb366', 'massage', '프리미엄 스파', E'헤라스파: 한국인 인기, 90분 50만동.
퀸스파: 청결하고 서비스 좋음, 60분 40만동.
예약 추천, 커플룸 별도 요금.
한국어 메뉴판 있음.', 1, true),
('d7fb6358-e4cd-4b1b-b70b-2a7f47e37b68', 'massage', '호텔 스파', E'인터컨티넨탈 스파: 90분 150만동~, 최고급 시설.
하얏트 스파: 바다뷰, 120분 200만동.
숙박객 할인 있음.
사전 예약 필수, 팁 포함.', 2, true),
('1a7d2ef7-cf5d-49d1-bc9a-6d29f0588814', 'massage', '발마사지 전문', E'로컬 발마사지샵 1시간 10만동부터.
지압 강도 조절 가능.
에어컨 시원한 곳 선택.
한국인 많이 찾는 곳은 가격 조금 높음.', 3, true),
('e654b66b-d83c-4eb4-9d0c-2a7357993329', 'massage', '타이 마사지', E'타이 전통 마사지 1시간 20-30만동.
스트레칭 위주, 근육통에 효과.
강도 세니 약하게 요청 가능.
편한 옷 제공됨.', 4, true),
('732d5a52-5efd-46a4-a0bf-1d270572160f', 'massage', '마사지 팁 & 주의사항', E'팁은 서비스 만족시 3-5만동 적당.
귀중품 라커 보관.
서비스 범위 사전 확인 필수.
영수증 요청하면 제공.
불편하면 즉시 말하기.', 5, true),
('56fc60ab-5c6e-428f-839a-164e45319f34', 'visa', '라오바오 비자런', E'방법, 소요 시간, 비용 안내.
다낭에서 육로로 라오스 국경까지.
당일치기 가능, 왕복 8-10시간.', 0, true),
('f46c705a-3965-46de-91b1-716170be81ce', 'visa', '버스 이용', E'대중교통 비자런 가이드.
현지 버스 이용시 저렴.
편의성은 떨어짐.', 1, true),
('725d70e1-9ffd-47de-8dd5-3e7e76b84d95', 'visa', '린비자', E'대행 서비스 이용 방법.
비용 높지만 편리함.
시간 절약 가능.', 2, true),
('6ad466ca-32de-43f3-abce-2ea69f620998', 'visa', '개인 렌트', E'직접 차량 렌트 비자런.
자유로운 일정 가능.
국제면허증 필요.', 3, true),
('c00ec756-5af0-4800-be42-306d33724bd1', 'legal', '거주증 발급', E'장기 비자 소지자 거주증(TRC) 발급 가능.
이민국 방문 또는 대행.
발급비 약 100만동.', 0, true),
('178ba249-165e-4fe6-8ce5-b14564dd8608', 'legal', '공증 & 번역', E'공증사무소에서 서류 공증.
번역 공증 1장 10-20만동.
한국 대사관 영사 확인 가능.', 1, true),
('6c14a36f-be89-437a-9d60-59593d638f06', 'legal', '대사관 & 영사관', E'주호치민 대사관 관할.
다낭 영사관 긴급 여권 발급 가능.
예약 필수 (02-36-357-9876).', 2, true),
('bd57f4bb-10ff-47aa-960d-2fa100b894fe', 'legal', '노동 허가증', E'베트남 취업시 노동허가증 필수.
발급 2-3개월 소요.
고용주 스폰서 필요.', 3, true),
('1e2272b1-42cd-42e3-9c97-6de7ae2d8251', 'legal', '운전면허 전환', E'한국 면허증 → 베트남 면허 전환 가능.
건강검진, 서류 준비 후 교통국 방문.
1-2주 소요.', 4, true),
('899ef9e4-b379-4485-882f-6a88dcb26d98', 'realestate', '부동산 중개', E'외국인 전문 부동산 있음.
한국인 에이전트 활동.
중개 수수료 월세 1개월치.', 0, true),
('bd3581b9-bb16-4201-b2d7-6e7688489153', 'realestate', '바이크 렌탈', E'K바이크 등 장기 렌탈.
월 100-200만동.
보험 포함 여부 확인.', 1, true),
('82d32d76-3471-4340-860a-6fa8c8ae0c7c', 'realestate', '장기 거주 원룸', E'월세 원룸 정보.
400-800만동/월.
보증금 1-2개월치.', 2, true),
('7844ebe0-c51d-436d-a1cd-90ee78b2a601', 'realestate', '아파트', E'가족 단위 아파트.
1000-2000만동/월.
빈홈, 아지머스 인기.', 3, true),
('70b1e911-fa6d-42b1-b269-790b72a1038e', 'realestate', '풀빌라', E'프라이빗 풀빌라 렌탈.
월 2000-5000만동.
장기 계약시 할인 가능.', 4, true),
('cd5d8dad-8ccb-4159-a59d-5afbe1b251a9', 'business', '코워킹 스페이스', E'Toong, Dreamplex, Hub 등.
일일권 20-30만동.
월정액 200-400만동.
미케비치, 한강 인근 다수.', 0, true),
('6de024f5-758a-4093-859c-2b0ae51c14a7', 'business', '법인 설립', E'외국인 법인 설립 가능.
컨설팅 업체 통해 진행 권장.
설립비 2000-5000만동.
1-3개월 소요.', 1, true),
('abf55f84-b235-49c3-bf04-6eaf92cd134e', 'business', '세무 & 회계', E'외국인 대상 세무사, 회계사 있음.
월 세무대행 100-300만동.
영어 서비스 가능.', 2, true),
('e8c199c1-3263-4fba-9f6a-f587b4cffcab', 'business', '비즈니스 비자', E'DN 비자 (비즈니스), DT 비자 (투자자).
스폰서 기업 필요.
발급 1-2주.', 3, true),
('cad735a6-3bc7-43c0-9d94-f98d7b1cd36c', 'business', '은행 법인계좌', E'법인 등록 후 계좌 개설 가능.
Vietcombank, Sacombank 외국인 친화적.
서류 준비 많음.', 4, true),
('f7b3bedc-47a8-4f07-89db-16cc3f2f3ff0', 'insurance', '여행자보험', E'한국 출국 전 가입 필수.
삼성화재, DB손보, 현대해상 등.
1개월 3-10만원대.
코로나 포함 확인.', 0, true),
('a7902d49-776f-4e20-a515-5926acfe708f', 'insurance', '현지 보험', E'장기 체류시 현지 건강보험 가입 가능.
Bao Viet, PVI 등.
연 500만-2000만동.', 1, true),
('d55001b6-8a1d-4899-a94d-f2cc35e5d5ec', 'insurance', '사기 주의사항', E'택시 바가지, 환전 사기, 가짜 투어 주의.
Grab 이용 권장.
환전은 공식 환전소에서.', 2, true),
('e352783a-c5f3-4d29-b8e2-014a95b66277', 'insurance', '안전 수칙', E'귀중품 조심, 야간 외출시 주의.
오토바이 사고 가장 많음.
헬멧 필수 착용.', 3, true),
('7c833dc2-c132-469f-b320-3e99de311f8a', 'insurance', '분실물 대처', E'여권 분실시 영사관 연락.
카드 분실시 즉시 정지.
경찰 신고서(Police Report) 발급받기.', 4, true),
('02590698-1a68-483f-9b53-891036597ede', 'education', '다낭 외국어대 어학원', E'다낭대학교 베트남어 과정.
학기제 운영, 1학기 약 3개월.
학생 비자 발급 가능.', 0, true),
('a282483f-1059-4011-90f6-3be9a2fec994', 'education', '123 어학원', E'📍 모나치아파트 근처

[그룹반]
• 기간: 10주 과정
• 수업: 월·수·금 15:30-17:00 (90분)
• 비용: 300만동/10주

[1:1 개인수업]
• 주 2회 90분: 200만동/월
• 주 3회 90분: 300만동/월

📞 0912-502-846
💬 카톡: 123vietnamese
📍 16b Trần Quang Diệu, An Hải Tây, Sơn Trà', 1, true),
('7f33196b-968a-4295-b7de-7a861a80835d', 'education', '한강 어학원', E'📍 팜반동 근처

[그룹반]
• 수업: 월·수·금 10:30-12:00 (90분)
• 비용: 200만동/월

[1:1 개인수업]
• 수업: 월·수·금 10:30-12:00 (90분)
• 비용: 360만동/월

📞 0384-864-710
💬 카톡: noni1
📍 61 Lê Ninh, An Hải Bắc, Sơn Trà', 2, true),
('c5c08079-018e-42a8-a98e-3d1a710ad5ed', 'education', 'ICLS 다낭', E'📍 다낭대 근처

[1:1 개인수업]
• 주 2회 (월 8회) 90분: 200만동/월
• 주 2회 (월 8회) 60분: 160만동/월

📞 0236-3695-506
🌐 iclsdanang.net
📍 169 Tố Hữu, Phường Khuê Trung, Quận Cẩm Lệ', 3, true),
('00e47431-5d36-474e-8808-aa7eddd8b271', 'shopping', '쇼핑몰', E'빈컴플라자, 롯데마트, Go마트, 인디라마트.
브랜드 의류, 전자제품, 생활용품 구매 가능.', 0, true),
('74ff85bf-5a35-4d5f-b663-3fe141ddf18a', 'shopping', '면세점', E'다낭 공항 면세점 규모 작음.
인천공항 면세가 더 저렴한 경우 많음.
담배, 주류 면세 한도 확인.', 1, true),
('3e02ca42-8d40-43a3-9cf2-c5bd1aae1728', 'shopping', '택스리펀드', E'200만동 이상 구매시 VAT 환급 가능.
공항 환급 창구 이용.
영수증, 택스리펀드 양식 필요.', 2, true),
('79c6cfab-2fed-4bd5-bbb7-f249af8ce616', 'shopping', '로컬 시장', E'한시장, 꼰시장 기념품 저렴.
흥정 필수 (처음 가격의 50-70% 목표).
현금 준비.', 3, true),
('0d26d95d-48dd-4e4b-a862-f1ca71c738bd', 'shopping', '온라인 쇼핑', E'Shopee, Lazada 베트남 대표 쇼핑앱.
배송 2-5일.
현금결제(COD) 가능.', 4, true),
('85d24356-5532-4533-91ed-11f13ec15f65', 'transport', '버스 터미널', E'시외버스 이용 안내.
다낭 버스 터미널 위치 확인.
호이안, 후에, 호치민행 버스.', 0, true),
('36a6195a-3597-475c-a0fb-98b91742f4f8', 'transport', '기차 예약', E'vexere.com 이용법.
온라인 예약 가능.
다낭역에서 하노이, 호치민행.', 1, true),
('d7b5af73-8607-474c-92f9-fa03944a982c', 'social', '소셜 앱', E'틴더, 미프, 헬로톡 활용법.
외국인 친구 사귀기 좋음.
프로필 사진 중요.', 0, true),
('10f3bf30-5ce3-46cc-9fbe-a9c883f82f42', 'social', '다낭 당근마켓', E'개인 거래 플랫폼 (3일 주기).
중고물품 거래 활발.
한인 커뮤니티 활용.', 1, true),
('a24b722f-0c15-43bb-b60d-bcebc31ca444', 'social', '교민 할인샵', E'씬짜오 다낭 10-30% 할인.
한인업소 할인 혜택.
멤버십 가입 필요.', 2, true),
('88c22421-12ae-4858-86d5-3d1b38d8453a', 'guide', '베트남인 가이드', E'현지인 가이드 연결.
반나절 50-80만동.
영어/한국어 가능한 가이드.', 0, true),
('bae8dcd2-1d88-446b-aa8b-a2a536e35393', 'guide', '한국인 가이드', E'한국인 가이드 서비스.
하루 150-250만동.
맞춤 투어 가능.', 1, true),
('44522480-9722-44f5-9d6c-e529b1e840be', 'guide', '한국어 통역', E'비즈니스 통역 서비스.
시간당 50-100만동.
사전 예약 필수.', 2, true),
('b86d36c9-a0cb-4bee-83e6-40020b6434c6', 'pets', '펫프렌들리 숙소', E'일부 아파트, 풀빌라 반려동물 허용.
사전 확인 필수.
추가 보증금 요구 가능.', 0, true),
('2a12c46d-95a4-4793-8a85-cb4c0f67bde5', 'pets', '동물병원', E'다낭 펫 클리닉, 아시아펫 등.
예방접종, 건강검진 가능.
검진비 30-50만동.', 1, true),
('3ad4aaba-a6d5-4a1e-90ff-e01a6b535b9f', 'pets', '검역 절차', E'한국에서 반입시 광견병 항체검사, 건강증명서 필수.
베트남 도착 후 검역소 확인.', 2, true),
('5beb2678-af66-4c10-b9ad-ad2bc5f3f63d', 'pets', '펫샵 & 용품', E'PetMart, 로컬 펫샵 다수.
사료, 간식 한국보다 저렴.
수입 브랜드는 비슷하거나 비쌈.', 3, true),
('1d91f830-3d4b-476d-ba5c-98eb04101e3d', 'pets', '펫시터 서비스', E'외국인 대상 펫시터 있음.
하루 30-50만동.
카톡/Zalo로 예약.', 4, true),
('bf132dc8-67d9-4fc6-8b48-ab964cd135ef', 'danang-youtubers', '다낭이쁜이', E'구독자 20.3만명
다낭 현지정보, 썬스파 운영
https://www.youtube.com/@danangcutie', 0, true),
('fcffc676-ae52-46ab-affd-cc7e5601ce29', 'danang-youtubers', '하씨와 박도린이', E'구독자 9.51만명
한베커플, 에피소드, 현지정보
https://www.youtube.com/@HassiDorin', 1, true),
('18b83a8d-1b8a-43a9-8f54-6385b2b2edb6', 'danang-youtubers', '뷰모리', E'구독자 8.4만명
다낭·나트랑 여행정보, 뷰모리 기념품샵 운영
https://www.youtube.com/@viewmory', 2, true),
('b86c21c6-437c-445b-8934-70d4cbb066de', 'danang-youtubers', '다낭오가네', E'구독자 7.5만명
한베커플 가족 에피소드, 골프여행사 운영
https://www.youtube.com/@다낭오가네', 3, true),
('345d5ecf-02a0-447c-b8df-e5f634a018d9', 'danang-youtubers', '다낭 홈타이거', E'구독자 7.23만명
베트남 밤문화, 유흥정보 중심
https://www.youtube.com/@jayd3533', 4, true),
('af2bafa2-ff91-4ac7-920d-8e1fd6bfa071', 'danang-youtubers', '노는남자 꾸기', E'구독자 6.76만명
한베커플 생활 에피소드, 유흥업소 소개
https://www.youtube.com/@ggoogi', 5, true),
('c789f290-e353-46d4-ae9f-54ba96fd1b71', 'danang-youtubers', '다낭맨', E'구독자 4.12만명
한베커플 가족 에피소드, 베리굿샵 운영
https://www.youtube.com/@danangman1341', 6, true),
('b81ac9de-c21b-49d2-8050-412b18980c4c', 'danang-youtubers', '브이몽TV', E'구독자 4만명
현지정보, 브이몽 기념품샵 운영
https://www.youtube.com/@vmongtv', 7, true),
('a6cd79b3-0827-4137-b3ee-29ac0c10de98', 'danang-youtubers', '베트남 돌총각', E'구독자 2.63만명
현지정보, 동마켓 운영
https://www.youtube.com/@dolchonggak-vn', 8, true),
('ebf13b9b-b4ac-4c9c-a0fa-783dadccb509', 'danang-youtubers', '서도리', E'구독자 1.36만명
현지정보, 로컬맛집 먹방
https://www.youtube.com/@seo.do_ri', 9, true),
('50b30d8d-1448-4b10-8311-48dba1a4df0f', 'danang-youtubers', '다낭스타', E'구독자 8.48천명
한베커플 현지정보, 여행정보, 로컬맛집
https://www.youtube.com/@danangstar', 10, true),
('b6ecf662-3d6d-48ce-924b-23443a02cbf1', 'danang-youtubers', '다낭이지', E'구독자 8.45천명
현지정보, 로컬맛집, 마사지, 카페 정보
https://www.youtube.com/@danangeasy', 11, true),
('aaf99f58-9286-4efb-912e-98e946d25bb8', 'danang-youtubers', '다낭조타낭', E'구독자 8.1천명
현지정보, 다낭 생활 정보
https://www.youtube.com/@다낭조타낭', 12, true),
('195bb411-9c6f-43d0-9362-294ba41ec51d', 'danang-youtubers', '망고크루', E'구독자 7.25천명
생활정보, 쇼핑정보
https://www.youtube.com/@망고크루_MangoCrew', 13, true),
('b020c623-921b-4e54-9fdc-c6c968e7bcaa', 'danang-youtubers', '다낭왕 레오', E'구독자 2.71천명
식당정보 중심
https://www.youtube.com/@danangkingleo', 14, true),
('375107a9-488e-4850-b58a-be00ded01e6f', 'naver-cafe', '다낭도깨비', E'다낭 정보 공유 네이버 카페
https://cafe.naver.com/happyibook', 0, true),
('986c69c0-c233-47d7-b8a4-84caf52632fa', 'naver-cafe', '다낭고스트', E'다낭 여행 및 생활 정보
https://cafe.naver.com/warcraftgamemap', 1, true),
('26e6b276-4ec6-458f-99b6-0c9eac14d30a', 'naver-cafe', '베트남보물창고', E'베트남 전반 정보 공유
https://cafe.naver.com/grownman', 2, true),
('bf106cbb-9214-4006-bb73-fdc9884a55d5', 'naver-cafe', '다사남', E'다낭을 사랑하는 남자들
https://cafe.naver.com/luvya', 3, true),
('c86529fb-dd01-4a4a-a877-c6c55afe1b7a', 'naver-cafe', '다낭아지트', E'다낭 현지 정보 및 교류
https://cafe.naver.com/fobn', 4, true),
('835417cd-9340-436f-94dc-9b076e2f9fdc', 'naver-cafe', '베트남플레이', E'베트남 여행 정보 공유
https://cafe.naver.com/bnteam1', 5, true),
('664b5a40-3ec4-4580-b5d8-4c2b9f289cab', 'kakao-chat', '씬짜오 다낭 여행 가이드', E'다낭 여행 정보 공유 카카오톡 오픈채팅
실시간 질문 및 정보 교환 가능', 0, true),
('2671adfb-bf55-405c-b5fc-257faac35fad', 'restaurants', '쌀국수 (퍼) 맛집', E'퍼홍: 40년 전통, 4만동.
새벽부터 현지인 줄.
퍼29: 깔끔한 맛, 관광객 인기.
퍼리엔: 24시간 영업, 야식용.', 1, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 5. PREMIUM KOREAN RESTAURANTS (50 rows)
-- ============================================
INSERT INTO premium_korean_restaurants (id, name, menu, category, map_url, badge, "order", is_active) VALUES
('d3d4f3f7-d892-4a80-8650-6ee0f6bee9f1', '아잉낌식당', '한식, 분식', '분식', 'https://maps.app.goo.gl/mHkhbAtbrVdyRaf67', NULL, 0, true),
('4c332ddd-55a2-490b-868d-2a8688d374e4', '오감', '한정식, 생선구이, 떡갈비, 알탕', '한식/백반', 'https://maps.app.goo.gl/aiFzktL7RQyXKpox5', NULL, 1, true),
('e6d101d6-3ded-498d-8870-7ea471afbe31', '삼덕화백집', '한식당, 샤브전골, 감자탕, 비빔밥', '한식/백반', 'https://maps.app.goo.gl/GLQD6bFa3eTN9DYi9', NULL, 2, true),
('7c17b2af-d19b-4a50-b044-cf3dcc18a13c', '정릉집', '추어탕, 나주곰탕', '탕/국물', 'https://maps.app.goo.gl/5NvMLic9wa8DP3MF7', NULL, 3, true),
('030b556c-d0b2-4ea4-b359-61aa99e9ba2c', '도도한삼계탕', '닭볶음탕, 갈비탕, 삼계탕', '탕/국물', 'https://maps.app.goo.gl/fQCQssFmQAiMuegF7', NULL, 4, true),
('57342cc2-4189-46b6-a4e0-5cf6867d0293', '소소한갈비', '소갈비, 된장찌개, 냉면', '삼겹살/고기', 'https://maps.app.goo.gl/oZBUMDumAJHYFK6A7', NULL, 5, true),
('78569527-75fe-483b-b41a-49737098afa4', '김떡순', '분식', '분식', 'https://maps.app.goo.gl/6xsJeNvWotbFSDFj8', NULL, 6, true),
('21e537c1-333e-4f68-a2b6-118347391c2e', '광주김밥', '분식', '분식', 'https://maps.app.goo.gl/cB2cm96eCneoVzc69', NULL, 7, true),
('61a5320c-7d64-425e-ae8f-75694d5ac144', '바바뷔페', '중식뷔페', '중식', 'https://maps.app.goo.gl/gomwm1MNUvs2wT837', NULL, 8, true),
('7a6dc5a6-f704-4130-ae75-1b8d6c10b941', '진미족발', '족발, 보쌈, 뼈해장국', '족발/보쌈', 'https://maps.app.goo.gl/bHNyMi1KkHeLstmn8', NULL, 9, true),
('65733f7a-704d-4c85-8295-86ba67c3a2f1', '돼지발꼬락', '족발, 보쌈, 막국수', '족발/보쌈', 'https://maps.app.goo.gl/XKuSNzJQJ3DRVugKA', NULL, 10, true),
('ef2e910b-bb1a-4c32-a997-c5837ac04c30', '고향집', '한식, 백반', '한식/백반', 'https://maps.app.goo.gl/9cdNaCNF9JSNYojr6', NULL, 12, true),
('b5d40844-692f-44e5-92ca-970f0b601a32', '칠성돈까스', '돈까스', '돈까스/기타', 'https://maps.app.goo.gl/sui6RWxGFkE9iukz8', NULL, 13, true),
('f0015144-1dbd-4e2b-b7f0-3b3cf3f33f3e', '소문난 부산돼지국밥', '국밥', '탕/국물', 'https://maps.app.goo.gl/fBojMMJQC2FemfY97', NULL, 14, true),
('2f1dea2c-a11f-49b5-8d19-9708b66f1f4d', '온달설렁탕', '곰탕, 설렁탕, 뼈해장국', '탕/국물', 'https://maps.app.goo.gl/TBeVJDHJBTQotNf96', NULL, 15, true),
('0fc143b3-37d0-4a91-a15c-b66c895781dd', '초원식당', '한식백반, 순대국, 해장국', '한식/백반', 'https://maps.app.goo.gl/zkCfYUVpc5LMSmAJ6', NULL, 16, true),
('9516b0f1-1cdb-4ea3-a5a5-e444562bf14f', '무쇠고기쌀롱', '삼겹살, 김치찌개, 냉면', '삼겹살/고기', 'https://maps.app.goo.gl/TwMWgQPCDzT1dWkf9', NULL, 17, true),
('2345289b-2df5-4b66-b4b9-2a843ee29e93', '삼덕면옥', '냉면, 육전', '돈까스/기타', 'https://maps.app.goo.gl/yexd6FUfgcnATBvi6', NULL, 18, true),
('d40be59c-faa3-4a41-a2d7-2b7351feb07b', '먹쌈한정식', '한정식', '한식/백반', 'https://maps.app.goo.gl/k35Mui8spXKWaUVo8', NULL, 19, true),
('13ebde46-5b18-4fe7-afe7-4d9189e0703d', '솔향', '한정식', '한식/백반', 'https://maps.app.goo.gl/GtjFRz36NMN3Qd2z5', NULL, 20, true),
('6edd5b92-e9f4-4fc2-a674-a48b44bedfa8', '호호식당', '쭈삼, 오삼, 삼겹살, 덮밥', '한식/백반', 'https://maps.app.goo.gl/cbRzfejj4JksMy1E6', NULL, 21, true),
('e3f051f5-fce6-4e8c-a6ea-19f4b649bce9', '참나무집', '닭볶음탕, 닭한마리, 초계국수', '탕/국물', 'https://maps.app.goo.gl/K3cMdFyysvBGxg6m9', NULL, 22, true),
('ad5fdafb-ae99-428a-a889-a84b0202aa52', '오늘은등갈비', '김치등갈비찜, 등갈비구이', '삼겹살/고기', 'https://maps.app.goo.gl/fxY4dfBxxQSrps1DA', NULL, 23, true),
('58ba2f6c-7add-4295-bafd-d20113780a98', '목구멍', '삼겹살', '삼겹살/고기', 'https://maps.app.goo.gl/Q8Wr1iuAirA8kuAE8', NULL, 24, true),
('c5e5b501-ace9-429d-85df-4797e64a5a23', '곱창집', '곱창, 곱창전골, 낙지전골', '삼겹살/고기', 'https://maps.app.goo.gl/PrrDQAfqpNCSXz3t9', NULL, 25, true),
('12420780-7331-485a-b51d-03073d2b357d', '독도식당', '한식포차 & 노래룸', '한식/백반', 'https://maps.app.goo.gl/dGFZKq4b43UgxJj8A', NULL, 26, true),
('0d722e31-1070-4a77-80a6-18029b96a847', '쭈꾸뽕', '철판요리, 전골류, 족발', '한식/백반', 'https://maps.app.goo.gl/Kn4oikeutd2UiysA9', NULL, 27, true),
('32140bbb-e9c9-4313-a09f-b3a3782e0466', '퇴근길', '냉동삼겹살', '삼겹살/고기', 'https://maps.app.goo.gl/GYSWPeWQ6rhHPhfo6', NULL, 28, true),
('664d9210-f13b-422d-be80-57ec6e8372f0', '국제시장', '냉삼, 대패, 삼겹 종류많음', '삼겹살/고기', 'https://maps.app.goo.gl/n8p3cxpBDqVm3ZWz7', NULL, 29, true),
('1831be97-00e6-40d8-8376-d1c1d6b1108b', '반주', '한식백반', '한식/백반', 'https://maps.app.goo.gl/9hkM47T5hJKgG7qs9', NULL, 30, true),
('156e7fc7-da44-4687-964a-aa35192d62e7', '영포차', '한식포차, 식사가능', '포차', 'https://maps.app.goo.gl/a58kHr9bJzwSe19k6', '팜반동', 31, true),
('a3cf15e2-bb67-4d69-a94b-5b95479169f3', '다빈', '중국집, 간짜장 맛집', '중식', 'https://maps.app.goo.gl/NoJL4u1Y8mb3F8jv5', NULL, 32, true),
('0389cdc7-b232-4351-8463-b7034fe141b9', '혜원각', '중국집, 양 엄청많음', '중식', 'https://maps.app.goo.gl/x1wo321gZ2PpLS3J6', NULL, 33, true),
('4d895acf-549e-4196-9509-80e445587400', '도야짬뽕', '중국집, 고기짬뽕 맛집', '중식', 'https://maps.app.goo.gl/Pjf7CyTEXfbAPEpT7', NULL, 34, true),
('1eb17bd5-e2c1-482b-983d-488f12c31c57', '전설의짬뽕', '해산물짬뽕 맛집', '중식', 'https://maps.app.goo.gl/LtGpuzG3LAkMxk396', NULL, 35, true),
('fd00b603-f326-4689-8094-66f9a232a548', '포춘', '고기짜장, 짬뽕, 볶음밥 맛집', '중식', 'https://maps.app.goo.gl/mTN75c4ZhBayecJv6', NULL, 36, true),
('22168403-358a-482b-bafc-63021a0c32fc', '어수사', '횟집, 회정식', '횟집', 'https://maps.app.goo.gl/rM8GBZ12JuCE8goQ9', NULL, 37, true),
('ed490a61-56bc-41f9-bbec-26069fa50772', '청해수산', '횟집, 회정식', '횟집', 'https://maps.app.goo.gl/xPkXoUojYbd5XqD86', NULL, 38, true),
('34f66c5f-b8a2-467b-9e9f-42c4d2a76a4a', '다낭만 포차', '포차', '포차', 'https://maps.app.goo.gl/gu8mDMFMgA9zK9Z69', '팜반동', 39, true),
('9708f053-0f3c-4f92-b08d-d5b091420024', '명동포차', '포차', '포차', 'https://maps.app.goo.gl/fJwho3y4m2zKoJo48', '팜반동', 40, true),
('16102434-cb19-4669-8499-7e4437d128b6', '욜로포차', '포차', '포차', 'https://maps.app.goo.gl/LEMbtSMd8N4ek41H6', '팜반동', 41, true),
('465a9d16-75f2-4063-970d-d30147fb7c06', '낭만포차', '포차', '포차', 'https://maps.app.goo.gl/ZWeoSUnSRjrwW3HR7', '팜반동', 42, true),
('4b233f04-15ad-4b19-9f7b-5e45fb7c5e9f', '퇴근길 포차', '포차', '포차', 'https://maps.app.goo.gl/xGH9q4QmBfEbTy1m7', '팜반동', 43, true),
('0190d811-adbb-4a7a-88aa-0b4b1b21c07b', '하니야 포차', '포차', '포차', 'https://maps.app.goo.gl/qKgsPXmm6AR7vf9v8', '팜반동', 44, true),
('6f7d2b8c-e1bf-42ce-8e3d-bb3bdf3d2e2e', '실비포차 다낭', '포차', '포차', 'https://maps.app.goo.gl/jnmoMPEBBTiFqFwx6', '안트엉', 45, true),
('e37ad34e-ed65-4f59-9c44-5b384bbe2b61', '뉴 서울 포차', '포차', '포차', 'https://maps.app.goo.gl/my4fgB4hzbG91Yu38', '안트엉', 46, true),
('e043baca-387e-479a-9eea-182b3ab9fd57', '화니포차', '포차', '포차', 'https://maps.app.goo.gl/RzTVCT7KcGv8FA1u7', '안트엉', 47, true),
('71c076c4-39f4-44ae-9608-74fe957a2e0c', '달빛한잔 포차', '포차', '포차', 'https://maps.app.goo.gl/Y1KhrmF21679KAeU8', '한시장', 48, true),
('b012dfd9-b43c-4ee3-938e-8b92a215346b', '한강라면 카페', '한국라면 (24시간)', '분식', 'https://maps.app.goo.gl/vn2UiVBWEjBkcJqcA', '', 11, true)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 6. COMMUNICATION CARDS (44 rows)
-- ============================================
INSERT INTO communication_cards (id, category, korean, vietnamese, image, "order", is_active) VALUES
('d64af1c9-6223-401a-8c8b-8c13c97ab95a', '마사지샵', '전신 마사지 해주세요', 'Cho tôi massage toàn thân.', 'batch_전신_마사지_해주세요_1768048947512.jpg', 0, true),
('90cce462-8edb-4f10-90ab-d045b0d1d195', '마사지샵', '발 마사지만 받을게요', 'Tôi chỉ làm massage chân thôi.', 'batch_발_마사지만_받을게요_1768048947510.jpg', 1, true),
('9ef41917-e6c3-4c0c-b591-6705919c98b1', '마사지샵', '오일 마사지로 해주세요', 'Cho tôi massage bằng dầu.', 'batch_오일_마사지로_해주세요_1768048947511.jpg', 2, true),
('7b76b2fe-a729-4d6e-9e4d-259a9b654f3b', '마사지샵', '건식 마사지로 해주세요', 'Cho tôi massage khô.', 'batch_건식마사지로_해주세요_1768048947509.jpg', 3, true),
('bcd16906-d9ab-493e-be0f-20857a941b1e', '마사지샵', '조금 더 세게 해주세요', 'Làm mạnh hơn giúp tôi nhé.', 'batch_조금_더_세게_해주세요_1768048947512.jpg', 4, true),
('7004bd17-d393-4b1b-9401-0174175b0985', '마사지샵', '세게 하지 말아주세요', 'Làm nhẹ thôi giúp tôi nhé.', 'batch_세게하지_말아주세요_1768048947510.jpg', 5, true),
('5ad43bf1-a413-41da-9363-e89a43b9c339', '마사지샵', '천천히 해주세요', 'Làm từ từ giúp tôi nhé.', 'batch_천천히_해주세요_1768048947512.jpg', 6, true),
('2c8fcf23-db40-4a5b-9694-46fda8c4cfeb', '마사지샵', '여기 아파요', 'Chỗ này bị đau.', 'batch_여기_아파요_1768048947511.jpg', 7, true),
('d52b737a-2699-486e-9a4b-4c0b606d3d72', '마사지샵', '어깨가 아파요', 'Tôi bị đau vai.', 'batch_어깨가_아파요_1768048947511.jpg', 8, true),
('8f5b6554-0fcf-49a3-9ad2-5a8bd5daa8fa', '마사지샵', '허리가 아파요', 'Tôi bị đau lưng.', 'batch_허리가_아파요_1768048947513.jpg', 9, true),
('f5706af5-0b4d-4b9d-9f4b-5aa6751056c3', '마사지샵', '이쪽은 하지 마세요', 'Đừng massage chỗ này.', 'batch_이쪽은_하지_마세요_1768048947512.jpg', 10, true),
('01c07f0a-2bbe-4bc2-9be3-80ff74c352b9', '마사지샵', '더 이상 아프게 하지 마세요', 'Đừng làm đau nữa nhé.', 'batch_더이상_아프게_하지마세요_1768048947509.jpg', 11, true),
('4bc9f4b0-6dcb-4d33-abf1-6f17b6933ca0', '마사지샵', '얼굴 아래로 눕나요?', 'Tôi nằm sấp à?', 'batch_얼굴_아래로_눕나요_1768048947511.jpg', 12, true),
('b613ff2f-800b-4bf7-94b2-ea2576b15125', '마사지샵', '물 온도가 너무 뜨거워요', 'Nước nóng quá.', 'batch_물온도가_너무_뜨거워요_1768048947510.jpg', 13, true),
('a2a69f5c-6b9a-480c-9b10-6d8ae66e8c41', '마사지샵', '수건 좀 주세요', 'Cho tôi xin khăn.', 'batch_수건좀_주세요_1768048947510.jpg', 14, true),
('d37c1b3b-7199-450d-a959-53f324042e24', '마사지샵', '샤워 할 수 있나요?', 'Tôi có thể tắm được không?', 'batch_샤워할_수_있나요_1768048947510.jpg', 15, true),
('c14c6d1c-6743-4da1-bd4a-ef5a369175c5', '마사지샵', '카드 결제 되나요?', 'Trả bằng thẻ được không?', 'batch_카드결제_되나요_1768048947512.jpg', 16, true),
('51578c66-c28f-4b40-95ca-52456c397083', '마사지샵', '현금으로 결제할게요', 'Tôi trả bằng tiền mặt.', 'batch_현금으로_결제할께요_1768048947508.jpg', 17, true),
('15c7e0e1-1f0e-4f3b-b612-748c2cce84d5', '마사지샵', '팁은 얼마인가요?', 'Tiền tip là bao nhiêu?', 'batch_팁은_얼마인가요_1768048947513.jpg', 18, true),
('b78ad1c9-1c04-4752-b5a4-dad9df8477bf', '마사지샵', '너무 좋아요, 감사합니다', 'Rất tốt, cảm ơn nhé.', 'batch_너무_좋아요,_감사합니다_1768048947509.jpg', 19, true),
('ddb801d8-7102-418c-9f0f-36fafe3e9e83', '카페', '블랙커피 하나 주세요', 'Cho tôi một ly cà phê đen đá.', 'batch_블랙커피_하나_주세요_1768049445934.jpg', 20, true),
('f9c8c59f-6c5f-4306-b87d-8cb1b5117913', '카페', '연유 커피 하나 주세요', 'Cho tôi một ly cà phê sữa đá.', 'batch_연유커피_하나_주세요_1768049445936.jpg', 21, true),
('7a07e34a-4342-43a3-a9f6-270ae433ff19', '카페', '얼음 없이 주세요', 'Cho tôi không đá.', 'batch_얼음_없이_주세요_1768049445936.jpg', 22, true),
('6d6c4852-a10b-4446-9d83-160e86eff74d', '카페', '설탕 넣지 말아주세요', 'Cho tôi không đường.', 'batch_설탕_넣지_말아주세요_1768049445935.jpg', 23, true),
('00025dd8-127a-4cd0-989c-bd9510e0d22e', '카페', '덜 달게 해주세요', 'Làm ít ngọt giúp tôi nhé.', 'batch_덜달게_해주세요_1768049445933.jpg', 24, true),
('378b7440-4d23-4162-a8f1-7c91a90985db', '카페', '물 좀 주세요', 'Cho tôi xin nước.', 'batch_물좀_주세요_1768049445934.jpg', 25, true),
('0266dd75-de32-4a5b-95f0-e9443a98260d', '카페', '이거랑 같은 걸로 주세요', 'Cho tôi giống món này.', 'batch_이거랑_같은걸로_주세요_1768049445937.jpg', 26, true),
('ac6095f6-8288-4fe3-9df7-1b784fa68d64', '카페', '추천해주세요', 'Bạn giới thiệu món nào cho tôi?', 'batch_추천해주세요_1768049445937.jpg', 27, true),
('06de8111-595d-421c-882a-2202d9e4daae', '카페', 'Wi-Fi 비밀번호가 뭐예요?', 'Mật khẩu Wi-Fi là gì?', 'batch_wifi_비밀번호가_뭐예요_1768049445932.jpg', 28, true),
('98615b30-d496-4b7b-aa7c-6f8eb224ca92', '카페', '화장실 어디에 있어요?', 'Nhà vệ sinh ở đâu?', 'batch_화장실_어디에_있어요_1768049445938.jpg', 29, true),
('bbd8040b-aff8-4bff-a3d4-f19c147d77e5', '카페', '카드 결제 되나요?', 'Trả bằng thẻ được không?', 'batch_카드_결제_되나요_1768049445938.jpg', 30, true),
('03180a89-bf63-43f6-9a43-61fc1edd2171', '카페', '계산할게요', 'Cho tôi tính tiền.', 'batch_계산할게요_1768049445933.jpg', 31, true),
('b00e9567-e286-4ec2-985c-1c4607fada77', '식당', '예약했어요', 'Tôi đã đặt bàn trước.', 'batch_예약했어요_1768049511201.jpg', 32, true),
('217ac755-3685-4927-a03e-b7a601fbf48b', '식당', '지금 주문할게요', 'Bây giờ tôi gọi món.', 'batch_지금_주문할게요_1768049511203.jpg', 33, true),
('4f2997a7-bb3e-4fab-9d4f-3124942eb28c', '식당', '이것 하나 주세요', 'Cho tôi món này.', 'batch_이거_하나_주세요_1768049511202.jpg', 34, true),
('da8299f2-580a-45f3-a16f-c243589f72d3', '식당', '추천 메뉴 뭐예요?', 'Món nào bạn giới thiệu?', 'batch_추천메뉴_뭐예요_1768049511203.jpg', 35, true),
('03df0adb-3681-42d9-811e-5297f80a1fa6', '식당', '고수 빼주세요', 'Làm không có rau mùi nhé.', 'batch_고수_빼주세요_1768049511190.jpg', 36, true),
('2c368928-10e0-4fcb-a4a8-1d4fa14e2b82', '식당', '덜 맵게 해주세요', 'Làm ít cay giúp tôi nhé.', 'batch_덜_맵게_해주세요_1768049511191.jpg', 37, true),
('65289566-1fac-4c3b-a1ec-ece4a7b01714', '식당', '물 좀 주세요', 'Cho tôi xin nước.', 'batch_물_좀_주세요_1768049511192.jpg', 38, true),
('f2ed416e-8828-4acb-8b15-905c572ece04', '식당', '따뜻한 물 주세요', 'Cho tôi xin nước ấm.', 'batch_따뜻한_물주세요_1768049511191.jpg', 39, true),
('ce05ae61-3280-478c-a050-7c172e21b91f', '식당', '제가 주문한 게 아니에요', 'Món này tôi không gọi.', 'batch_제가_주문한게_아니에요_1768049511202.jpg', 40, true),
('6bf4707c-a3f8-4ce7-ac49-af8f0ab43e81', '식당', '포장해주세요', 'Cho tôi mang về.', 'batch_포장해주세요_1768049511204.jpg', 41, true),
('e7cbc304-6706-45db-a4e8-6cc20ad77995', '식당', '카드 결제 되나요?', 'Trả bằng thẻ được không?', 'batch_카드결제되나요_1768049511204.jpg', 42, true),
('e5d6a7bf-7fb4-4a1a-9389-f6f87f840236', '식당', '계산할게요', 'Cho tôi tính tiền.', 'batch_계산_할게요_1768049511189.jpg', 43, true)
ON CONFLICT (id) DO NOTHING;
