-- Batch 2/8 (Posts 6-10)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '17bd3750-3f11-4306-a342-eade8112c5cb',
  'free',
  '2차 테스트',
  '<p><span style="font-size: 14px;">2차로 테스트 합니다.</span></p><p><img src="/objects/uploads/c7c32005-3b6b-449e-bb92-c0b2550482f6">이번에도 잘 될지 궁금하네요.</p>',
  '/objects/uploads/c7c32005-3b6b-449e-bb92-c0b2550482f6',
  ARRAY[]::text[],
  '91501fcd-176f-4afa-834a-ebbf1a248f35',
  '관리자',
  true,
  true,
  12,
  '2026-01-24T14:20:49.250Z',
  '2026-01-25T15:07:40.752Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'af8b03d9-1117-4cc8-bb1c-9c81d435881a',
  'free',
  '영응사 가는길 공안 단속하네요',
  '<p>영응사 가는길 해안도로 끝나는 지점 얼마 안가서 공안 단속하고 있네요.<br>오토바이 운전하시는 분들은 조심하세요.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  3,
  '2026-01-25T12:07:04.286Z',
  '2026-01-26T10:20:55.830Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '4021b42f-bf3e-471c-838a-0f36248b1040',
  'travel',
  '다낭 한달살기 가이드',
  '<p><span style="color: rgb(26, 26, 26);"><strong>숙소 구하기</strong></span></p><p>호텔, 원룸, 아파트 장기 렌탈 가능.<br>에어비앤비, 부동산 중개인 활용 추천.<br>월 400-800만동 (20-40만원) 수준.</p><p></p><p><span style="color: rgb(26, 26, 26);"><strong>식당 &amp; 마트</strong></span></p><p>한식당 밀집 지역: 미케비치, 한강 인근.<br>로컬 마트: Big C, Lotte Mart, Go! 마트.<br>배달앱: Grab Food, ShopeeFood 활용.</p><p></p><p><span style="color: rgb(26, 26, 26);"><strong>취미 생활</strong></span></p><p>헬스장 월 50-150만동.<br>수영장: 호텔 데이패스 10-20만동.<br>요가, 필라테스 스튜디오 다수.</p><p></p><p><span style="color: rgb(26, 26, 26);"><strong>언어 학습</strong></span></p><p>베트남어 기초 회화 익히면 편리.<br>어학원 월 200-400만동.<br>1:1 과외도 가능.</p><p></p><p><span style="color: rgb(26, 26, 26);"><strong>오토바이 렌탈</strong></span></p><p>50cc 전기 바이크: 월 100-150만동.<br>125cc 스쿠터: 월 150-200만동.<br>장기 렌탈시 할인 협상 가능.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T08:53:25.308Z',
  '2026-01-26T08:53:25.308Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '9c5283b8-2b4c-4d18-a067-dab3fb71e4f4',
  'travel',
  '유형별 추천여행 코스',
  '<p><span style="color: rgb(26, 26, 26);">맛집 코스</span></p><p>현지인 추천 맛집 투어 코스.<br>해산물 → 쌀국수 → 반미 → 디저트.<br>반나절 코스로 구성 가능.</p><p></p><p><span style="color: rgb(26, 26, 26);">카페 코스</span></p><p>인스타 감성 카페 투어.<br>43 Factory, Cong Caphe 필수.<br>한강변 루프탑 카페 추천.</p><p></p><p><span style="color: rgb(26, 26, 26);">힐링 코스</span></p><p>스파, 마사지, 요가 힐링 여행.<br>프리미엄 스파 90분 50만동.<br>호텔 스파 이용도 추천.</p><p></p><p><span style="color: rgb(26, 26, 26);">액티비티 코스</span></p><p>서핑, 스쿠버, 패러세일링.<br>미케비치 서핑 레슨 60-100만동.<br>참섬 스노클링 투어 인기.</p><p></p><p><span style="color: rgb(26, 26, 26);">카지노 코스</span></p><p>다낭 카지노 가이드.<br>크라운플라자, 하얏트 카지노.<br>외국인 전용, 여권 필수.</p><p></p><p><span style="color: rgb(26, 26, 26);">골프 코스</span></p><p>골프장 소개 및 라운딩 팁.<br>BRG 다낭, 몽고메리링크스.<br>그린피 200-400만동.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T08:54:43.428Z',
  '2026-01-26T08:54:43.428Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'e2bcf4f8-1048-4025-98c1-064f25ef63ed',
  'travel',
  '오토바이 드라이브 추천코스',
  '<p><span style="color: rgb(26, 26, 26);">영응사 해변 드라이브</span></p><p>다낭 → 영응사 → 인터컨티넨탈 해변.<br>소요시간 약 1시간.<br>해안도로 절경 포인트.<br><br><a target="_blank" rel="noopener noreferrer nofollow" href="https://maps.app.goo.gl/xxayoQNxKzh36qG47">https://maps.app.goo.gl/xxayoQNxKzh36qG47</a><br></p><p><span style="color: rgb(26, 26, 26);">하이번패스 코스</span></p><p>다낭 → 하이번패스 → 랑코비치.<br>베트남 최고 해안도로.<br>왕복 4-5시간 소요.<br><br><a target="_blank" rel="noopener noreferrer nofollow" href="https://maps.app.goo.gl/2azpCPEiuyaM5pKw5">https://maps.app.goo.gl/2azpCPEiuyaM5pKw5</a></p><p></p><p><span style="color: rgb(26, 26, 26);">핫스프링파크 코스</span></p><p>다낭 → 핫스프링파크 → 로컬마을.<br>온천 테마파크 체험.<br>자연 속 힐링 코스.<br><br><a target="_blank" rel="noopener noreferrer nofollow" href="https://maps.app.goo.gl/SA1aQKaRUbKr48hT9">https://maps.app.goo.gl/SA1aQKaRUbKr48hT9</a></p><p></p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  4,
  '2026-01-26T08:55:49.654Z',
  '2026-01-26T09:02:48.264Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

