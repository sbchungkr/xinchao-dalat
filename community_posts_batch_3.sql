-- Batch 3/8 (Posts 11-15)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '09d74bf5-2317-4816-9225-c7b4ac4ccbe9',
  'festival',
  '시즌별 이벤트/축제',
  '<p><span style="color: rgb(26, 26, 26);">뗏 (Tet) 설날</span></p><p>음력 1-2월, 베트남 최대 명절.<br>많은 상점 휴무 주의.<br>불꽃놀이, 꽃시장 볼거리 풍성.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">국제불꽃축제</span></p><p>6-7월 한강에서 개최.<br>각국 불꽃팀 경연 대회.<br>무료 관람, 주변 교통 혼잡 주의.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">호이안 등불축제</span></p><p>매월 음력 14-15일 호이안 구시가지.<br>형형색색 등불, 배타기 체험.<br>저녁 방문 추천.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">크리스마스 &amp; 연말</span></p><p>12월 성당, 호텔 장식 화려함.<br>핑크성당 인기 포토존.<br>연말 파티 클럽 다수.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">독립기념일</span></p><p>9월 2일 국경일.<br>공휴일로 일부 상점 휴무.<br>거리 퍼레이드, 불꽃놀이 있음.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:03:56.728Z',
  '2026-01-26T09:03:56.728Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '239559d3-0324-4913-bf29-e2ddd280a210',
  'travel',
  '계절별 날씨 가이드',
  '<p><span style="color: rgb(26, 26, 26);">우기 &amp; 건기</span></p><p>건기: 2-8월 (맑음, 고온).<br>우기: 9-1월 (스콜, 태풍).<br>9-11월 가장 비 많음.</p><p><span style="color: rgb(26, 26, 26);">태풍 대비</span></p><p>10-11월 태풍 시즌.<br>항공편 결항 가능성 있음.<br>숙소 고층 피하고, 비상식량 준비 권장.</p><p><span style="color: rgb(26, 26, 26);">계절별 여행 팁</span></p><p>3-5월 해변 최적기.<br>6-8월 무더위 주의.<br>12-2월 선선하고 관광 성수기.</p><p><span style="color: rgb(26, 26, 26);">우기 여행 팁</span></p><p>우기에도 오전 맑은 경우 많음.<br>우산/우비 필수 준비.<br>실내 관광지 (바나힐, 박물관) 활용.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:05:07.902Z',
  '2026-01-26T09:05:07.902Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '9038a58b-de5b-4823-aff7-b0ec0f6979ac',
  'travel',
  '호이안 여행 팁',
  '<p><span style="color: rgb(26, 26, 26);">올드타운 관광</span></p><p>입장권 12만동 (5개 명소 포함).<br>일본교, 복건회관, 풍흥고가 필수 코스.<br>낮에는 더워서 오후 4시 이후 방문 추천.<br>야간 등불거리 분위기 최고.</p><p><span style="color: rgb(26, 26, 26);">호이안 3대 맛집</span></p><p>까오라우 (볶음 쌀국수) 4만동.<br>화이트로즈 (새우만두) 5만동.<br>반미푸옹 (반미) 3만동.<br>현지인 맛집은 줄 서서 대기.</p><p><span style="color: rgb(26, 26, 26);">재단사 맞춤옷</span></p><p>원피스 40-80만동, 정장 150-300만동.<br>아오자이 50-100만동.<br>1-2일 제작, 피팅 2회 이상 권장.<br>유명 재단사는 예약 필수.</p><p><span style="color: rgb(26, 26, 26);">안방비치</span></p><p>호이안 해변 리조트 밀집 지역.<br>서핑 가능, 파도 좋음.<br>해변 레스토랑에서 해산물 식사.<br>선베드 10만동, 일몰 명소로 인기.</p><p><span style="color: rgb(26, 26, 26);">바구니배 체험</span></p><p>코코넛숲 바구니배 투어 15-25만동.<br>뱃사공이 배 돌리기 묘기.<br>게잡이 체험 포함.<br>팁 5만동 정도, 오전 시원할 때 추천.</p><p><span style="color: rgb(26, 26, 26);">호이안 야시장</span></p><p>저녁 6시부터 야시장 오픈.<br>등불 기념품, 수공예품 쇼핑.<br>흥정 필수 (50-70% 목표).<br>강변에서 소원등 띄우기 2만동.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:06:11.093Z',
  '2026-01-26T09:06:11.093Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '4e23d263-fc85-4bd6-9e08-cbc3b9726492',
  'travel',
  '바나힐 관광 팁',
  '<p><span style="color: rgb(26, 26, 26);">입장권 &amp; 케이블카</span></p><p>성인 85만동, 어린이 70만동.<br>온라인 예약 10% 할인.<br>케이블카 왕복, 놀이기구 무제한 포함.<br>식사 별도, 성수기 현장 구매시 대기 1시간 이상.</p><p><span style="color: rgb(26, 26, 26);">골든브릿지</span></p><p>거대한 손 조형물이 다리를 받치는 인생샷 명소.<br>오전 9-10시 사람 적음.<br>오후는 대기줄 길어짐.<br>날씨 흐리면 안개로 시야 안 좋음.</p><p><span style="color: rgb(26, 26, 26);">놀이기구 가이드</span></p><p>프리폴, 알파인코스터, 범퍼카, 회전목마 등 무료.<br>프리폴 스릴 만점, 알파인코스터 인기 1위.<br>대기시간 15-30분.<br>키 제한 있는 기구 확인 필요.</p><p><span style="color: rgb(26, 26, 26);">식당 &amp; 맥주</span></p><p>푸드코트 뷔페 25-35만동.<br>단품 10-15만동.<br>맥주 페스티벌 기간 할인 행사.<br>프랑스 마을 카페에서 커피 한잔 추천.</p><p><span style="color: rgb(26, 26, 26);">추천 코스 (6시간)</span></p><p>오전 9시 입장 → 골든브릿지 (사진).<br>→ 프랑스마을 산책 → 점심 뷔페.<br>→ 놀이기구 → 알파인코스터.<br>→ 오후 3시 하산.<br>여유있게 8시간도 가능.</p><p><span style="color: rgb(26, 26, 26);">날씨 &amp; 복장</span></p><p>산 정상이라 시내보다 5-10도 낮음.<br>긴팔 또는 가디건 필수.<br>우기에는 우비 준비.<br>안개 끼면 골든브릿지 사진 어려움.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:07:08.588Z',
  '2026-01-26T09:07:08.588Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '099e12f4-9dfe-4e6f-bafd-d4d645a72f0f',
  'recommend',
  '다낭 맛집 TOP 30',
  '<p><span style="color: rgb(26, 26, 26);">해산물 맛집 BEST 5</span></p><p>베만 (Be Man): 현지인 인기, 게 1kg 40만동.<br>저녁 웨이팅 1시간.<br>하이산꽌: 미케비치 바다뷰, 새우구이 필수.<br>반꾸옥: 조개구이 전문, 1인 15만동.</p><p><span style="color: rgb(26, 26, 26);">쌀국수 (퍼) 맛집</span></p><p>퍼홍: 40년 전통, 4만동.<br>새벽부터 현지인 줄.<br>퍼29: 깔끔한 맛, 관광객 인기.<br>퍼리엔: 24시간 영업, 야식용.</p><p><span style="color: rgb(26, 26, 26);">반미 맛집</span></p><p>반미바: 3만동에 푸짐한 양, 줄 서서 대기.<br>마담칸: 호이안 반미 퀸, 특제 소스.<br>반미휀: 속 재료 풍부.<br>아침 식사로 최고.</p><p><span style="color: rgb(26, 26, 26);">분짜 &amp; 분보 맛집</span></p><p>분짜하노이: 숯불향 분짜 5만동, 하노이 스타일 정통.<br>분보후에: 매콤한 소고기 쌀국수 6만동.<br>레몬그라스 향이 특징.<br>분팃느엉: 숯불구이 돼지고기, 7만동.</p><p><span style="color: rgb(26, 26, 26);">반쎄오 &amp; 넴르이</span></p><p>반쎄오바즈엉: 정통 베트남 부침개.<br>1장 4만동, 새우+고기 푸짐.<br>넴르이다낭: 직접 싸먹는 재미, 세트 8만동.<br>채소와 소스 무한리필.</p><p><span style="color: rgb(26, 26, 26);">미꽝 &amp; 까오라우</span></p><p>미꽝1A: 다낭 대표 쌀국수.<br>국물 적고 면 쫄깃, 5만동.<br>미꽝바무이: 50년 전통, 현지인 맛집.<br>까오라우 (호이안): 호이안 가면 필수.</p><p><span style="color: rgb(26, 26, 26);">커피 &amp; 카페 맛집</span></p><p>콩카페: 코코넛 커피 필수, 인스타 감성.<br>하이랜드: 베트남 스타벅스급, 어디서나.<br>포미커피: 연유라떼 진함.<br>더커피하우스: 에어컨 시원, 노마드 작업용.</p><p><span style="color: rgb(26, 26, 26);">디저트 &amp; 빙수</span></p><p>쩨 (Che): 베트남 전통 디저트.<br>코코넛밀크+팥+젤리 3만동.<br>쩨바콩가이: 30가지 토핑 선택.<br>망고빙수 현지 카페 8만동.</p><p><span style="color: rgb(26, 26, 26);">한식당 추천 TOP 5</span></p><p>본가: 삼겹살 세트 25만동, 고기 질 좋음.<br>고향집: 김치찌개 8만동, 집밥 느낌.<br>명동칼국수: 칼국수 7만동, 얼큰한 국물.<br>한마음: 냉면 12만동, 여름 인기.</p><p><span style="color: rgb(26, 26, 26);">고급 레스토랑 TOP 3</span></p><p>La Maison 1888: 미슐랭급 프렌치.<br>코스 150만동~, 인터컨 내부.<br>Madame Lan: 고급 베트남 요리, 분위기 좋음.<br>논라쿠킹클래스: 요리 체험+식사 80만동.</p><p><span style="color: rgb(26, 26, 26);">루프탑 &amp; 바</span></p><p>스카이36: 노보텔 36층, 다낭 최고 전망.<br>칵테일 15만동~.<br>브릴리언트탑: 한강 야경, 맥주 5만동.<br>에덴루프탑: 미케비치 뷰, 선셋 타임 인기.</p><p><span style="color: rgb(26, 26, 26);">야시장 &amp; 길거리 음식</span></p><p>손짜야시장: 해산물 포장마차.<br>조개구이 1접시 5만동.<br>헬리오야시장: 관광객용, 다양한 메뉴.<br>반짱 (라이스페이퍼) 2만동, 현금 준비 필수.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:08:24.613Z',
  '2026-01-26T09:08:24.613Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

