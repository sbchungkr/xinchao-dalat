-- Batch 1/8 (Posts 1-5)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '948eb12d-299b-4f9b-8760-612133908b74',
  'living',
  '이사짐 옮길때',
  '1. Lalamove (라라무브)
베트남 호치민/하노이 등 주요 도시에서 오토바이, 밴, 트럭 등 다양한 운송 옵션을 제공. 
가구·짐 운반, 이사도 가능

2. Ahamove (아하무브)
라라무브와 비슷한 주문형 배송/운송 앱. 
오토바이부터 트럭까지 선택 가능하고, 빠른 배송과 차량 예약이 특징.

3. GrabExpress (그랩익스프레스)
베트남에서 인기 많은 Grab 앱 안에 있는 패키지·물품 배송 서비스. 
이삿짐 트럭보다는 오토바이/소형 배송이 빠르지만 물건 옮기기엔 충분.',
  '/objects/uploads/42dcea2f-2c3a-4c00-a08a-ef1fadb6322d',
  ARRAY[]::text[],
  'system',
  '관리자',
  false,
  true,
  13,
  '2026-01-23T08:22:14.837Z',
  '2026-01-23T08:22:14.837Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '1441c6b4-8de5-4e89-a212-6af69f3d23ae',
  'living',
  '트래블 카드',
  '<ol><li><p>트래블 카드 종류<br>- 트래블로그, 쏠트래블, 트래블월렛</p></li><li><p><img src="/objects/uploads/2d92f2e4-2c0b-4a69-8907-3c0f15944a04">트래블 카드 무료 수수료 ATM</p></li></ol><p><img src="/objects/uploads/bdc7b561-5957-43e6-9317-063391f6ad61"><br>3. 트래블 카드 사용법<br>-잘 사용한다.</p>',
  '/objects/uploads/4b80d95a-d829-477a-a7f7-564f50e07425',
  ARRAY[]::text[],
  'system',
  '관리자',
  false,
  true,
  3,
  '2026-01-23T08:22:14.837Z',
  '2026-01-26T10:20:41.653Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'cf14f8d3-6fb3-4ebd-95a7-c2c8693a19f2',
  'living',
  '2026년 베트남 휴일',
  '2026년 베트남 휴일',
  '/objects/uploads/2dfd91fa-f6e2-4477-aa04-0f68e2cf28c8',
  ARRAY[]::text[],
  'system',
  '관리자',
  false,
  true,
  9,
  '2026-01-23T08:22:14.837Z',
  '2026-01-23T08:22:14.837Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '20cbd588-428c-4a67-a0b5-01f0066a4ae1',
  'qna',
  '사우나 추천해 주세요',
  '<p><img src="/objects/uploads/9b855a67-f3c1-40b3-bdc8-3977c538100f"><br>몸 좀 지지고 싶은데 사우나 어디가 좋아요?</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  5,
  '2026-01-24T04:21:25.780Z',
  '2026-01-25T15:19:29.679Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '12af29e5-2582-4e46-80c9-abf1b41580aa',
  'free',
  '테스트 입니다.',
  '<p><span style="font-family: &quot;Noto Sans KR&quot;; font-size: 18px;">테스트 입니다.</span><br><br><span style="font-family: &quot;Noto Sans KR&quot;; font-size: 18px;">이번에는 잘 될까요?</span></p><p><span style="font-family: &quot;Noto Sans KR&quot;; font-size: 18px;">알아맞춰 보세요.</span><br><img src="/objects/uploads/a5da54e0-bc7b-4c16-b5ec-944bb8751d88"><img src="/objects/uploads/c01fef7c-50ab-4e1f-8298-56cd194ac428"></p>',
  '/objects/uploads/a5da54e0-bc7b-4c16-b5ec-944bb8751d88',
  ARRAY[]::text[],
  '91501fcd-176f-4afa-834a-ebbf1a248f35',
  '관리자',
  false,
  true,
  16,
  '2026-01-24T13:56:12.324Z',
  '2026-01-26T10:10:28.575Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

