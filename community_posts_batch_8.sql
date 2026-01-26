-- Batch 8/8 (Posts 36-39)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '7185148d-7d46-430b-ada1-c890f3bb5da4',
  'travel',
  '여행가이드/통역 관련',
  '<p><span style="color: rgb(26, 26, 26);">베트남인 가이드</span></p><p>현지인 가이드 연결.<br>반나절 50-80만동.<br>영어/한국어 가능한 가이드.</p><p><span style="color: rgb(26, 26, 26);">한국인 가이드</span></p><p>한국인 가이드 서비스.<br>하루 150-250만동.<br>맞춤 투어 가능.</p><p><span style="color: rgb(26, 26, 26);">한국어 통역</span></p><p>비즈니스 통역 서비스.<br>시간당 50-100만동.<br>사전 예약 필수.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:40:26.362Z',
  '2026-01-26T09:40:26.362Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '2b7d9fe1-35cf-4696-9dd9-ff6f1b6897dc',
  'travel',
  '반려동물 동반가이드',
  '<p><span style="color: rgb(26, 26, 26);">펫프렌들리 숙소</span></p><p>일부 아파트, 풀빌라 반려동물 허용.<br>사전 확인 필수.<br>추가 보증금 요구 가능.</p><p><span style="color: rgb(26, 26, 26);">동물병원</span></p><p>다낭 펫 클리닉, 아시아펫 등.<br>예방접종, 건강검진 가능.<br>검진비 30-50만동.</p><p><span style="color: rgb(26, 26, 26);">검역 절차</span></p><p>한국에서 반입시 광견병 항체검사, 건강증명서 필수.<br>베트남 도착 후 검역소 확인.</p><p><span style="color: rgb(26, 26, 26);">펫샵 &amp; 용품</span></p><p>PetMart, 로컬 펫샵 다수.<br>사료, 간식 한국보다 저렴.<br>수입 브랜드는 비슷하거나 비쌈.</p><p><span style="color: rgb(26, 26, 26);">펫시터 서비스</span></p><p>외국인 대상 펫시터 있음.<br>하루 30-50만동.<br>카톡/Zalo로 예약.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T09:41:29.654Z',
  '2026-01-26T09:41:29.654Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '549dccf5-31f7-45a7-a864-62fc220a24d9',
  'community',
  '다낭주재 유튜버',
  '<p>.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T09:42:39.622Z',
  '2026-01-26T09:42:39.622Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '5fb25914-b912-4365-9e86-673ec2a6c775',
  'community',
  '다낭관련 네이버카페',
  '<p>.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T09:42:57.771Z',
  '2026-01-26T09:42:57.771Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

