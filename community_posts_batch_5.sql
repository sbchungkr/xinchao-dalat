-- Batch 5/8 (Posts 21-25)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'cb695866-9559-4942-836b-4ee27d8131af',
  'living',
  '가사 서비스',
  '<p><span style="color: rgb(26, 26, 26);">청소 서비스</span></p><p>정기 청소 월 100-200만동 (주 2-3회).<br>일회성 청소 20-30만동.<br>부동산 중개인 통해 연결 가능.</p><p><span style="color: rgb(26, 26, 26);">세탁 서비스</span></p><p>세탁소 kg당 2-3만동.<br>드라이클리닝 별도 요금.<br>Grab으로 픽업/배송 가능한 곳도 있음.</p><p><span style="color: rgb(26, 26, 26);">수리 업체</span></p><p>에어컨, 전기, 배관 수리.<br>부동산 또는 건물 관리인 통해 연락.<br>출장비 10-20만동 + 수리비.</p><p><span style="color: rgb(26, 26, 26);">이사 서비스</span></p><p>소형 이사 100-200만동.<br>대형 300-500만동.<br>한국인 이사업체 있음.</p><p><span style="color: rgb(26, 26, 26);">인테리어 업체</span></p><p>한국인 운영 인테리어 업체 존재.<br>가구 제작, 리모델링 가능.<br>견적 무료.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:19:46.483Z',
  '2026-01-26T09:19:46.483Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '9f2b375b-6d7a-4a97-a191-328fc0dccaf1',
  'living',
  '생활정보 팁',
  '<p><span style="color: rgb(26, 26, 26);">가전제품</span></p><p>전자제품 구매처: 디엔메이삭, Nguyen Kim.<br>가격 비교 후 구매 권장.<br>보증 기간 확인 필수.</p><p><span style="color: rgb(26, 26, 26);">오토바이 용품</span></p><p>헬멧: 30-100만동.<br>우의: 10-30만동.<br>액세서리 전문점 다수.</p><p><span style="color: rgb(26, 26, 26);">다이소</span></p><p>다이소 다낭점 운영중.<br>생활용품 저렴하게 구매.<br>품질은 한국산과 동일.</p><p><span style="color: rgb(26, 26, 26);">약국</span></p><p>상비약 구매 및 처방.<br>영어 소통 가능한 약국 있음.<br>24시간 약국도 일부 운영.</p><p><span style="color: rgb(26, 26, 26);">유심 관리</span></p><p>기한 확인 및 연장 방법.<br>충전 미리미리 해두기.<br>기간 만료시 번호 삭제됨.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:20:44.837Z',
  '2026-01-26T09:20:44.837Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '5e426d33-a102-480b-927a-2113d80685cd',
  'sports',
  '헬스&운동시설',
  '<p><span style="color: rgb(26, 26, 26);">헬스장</span></p><p>캘리포니아 피트니스, 시티짐, 로컬 헬스장.<br>월 50-150만동.<br>장기 등록시 할인 많음.</p><p><span style="color: rgb(26, 26, 26);">수영장</span></p><p>호텔 수영장 데이패스 10-20만동.<br>풀빌라 숙소 이용 추천.<br>공공 수영장 적음.</p><p><span style="color: rgb(26, 26, 26);">골프장</span></p><p>BRG 다낭, 몽고메리링크스, 바나힐스 골프.<br>그린피 200-400만동.<br>캐디비 40-50만동 별도.</p><p><span style="color: rgb(26, 26, 26);">조깅코스</span></p><p>미케비치 해변 (5km).<br>한강 산책로, 썬월드 공원.<br>이른 아침 또는 저녁 추천.</p><p><span style="color: rgb(26, 26, 26);">요가 &amp; 필라테스</span></p><p>외국인 대상 요가원 다수.<br>드롭인 20-30만동.<br>월정액 100-200만동.</p><p><span style="color: rgb(26, 26, 26);">축구 &amp; 배드민턴</span></p><p>풋살장 1시간 50만동 수준.<br>배드민턴장 예약 필수.<br>교민 동호회 활발.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:21:48.505Z',
  '2026-01-26T09:21:48.505Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '32e0f17a-f319-4155-9f5f-4c2e3e403c50',
  'sports',
  '취미, 동호회 관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">서핑</span></p><p>미케비치 서핑스쿨 다수.<br>입문 레슨 60-100만동/2시간.<br>장비 렌탈 별도 20만동.</p><p><span style="color: rgb(26, 26, 26);">다이빙</span></p><p>손트라반도, 참섬 다이빙 스팟.<br>체험 다이빙 150만동.<br>자격증 과정 800만동부터.</p><p><span style="color: rgb(26, 26, 26);">요리 클래스</span></p><p>베트남 요리 클래스 30-50만동.<br>반미, 쌀국수, 스프링롤 만들기.<br>영어 진행.</p><p><span style="color: rgb(26, 26, 26);">동호회 활동</span></p><p>골프, 축구, 러닝, 등산 동호회 활발.<br>카톡 단톡방, 페이스북 그룹 검색.</p><p><span style="color: rgb(26, 26, 26);">사진 &amp; 미술</span></p><p>사진 동호회, 미술 클래스 있음.<br>외국인 대상 영어 클래스도 운영.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:22:53.595Z',
  '2026-01-26T09:22:53.595Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '90b81a9d-1f3a-490e-9d5c-86845c64a5af',
  'living',
  '일반 카페/코워킹 카페 관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">노마드 카페 추천</span></p><p>43 Factory, The Espresso Station, Cong Caphe.<br>WiFi 빠르고 콘센트 많음.<br>아메리카노 4-6만동.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">WiFi 속도</span></p><p>대부분 카페 50-100Mbps.<br>스타벅스, 하이랜드 안정적.<br>호텔 라운지 무료 이용도 방법.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">노트북 작업 에티켓</span></p><p>피크타임(점심) 피하기.<br>음료 주문 후 2-3시간 이용 적절.<br>일부 카페 시간 제한 있음.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">도서관 &amp; 스터디카페</span></p><p>다낭 공공도서관 외국인 이용 가능.<br>스터디카페 적음.<br>코워킹 스페이스가 대안.<br><br><span style="color: rgb(26, 26, 26);">코워킹 스페이스</span></p><p>Hi4 등.<br>일일권 20-30만동.<br>월정액 200-400만동.<br>미케비치, 한강 인근 다수.</p><p></p><p></p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  3,
  '2026-01-26T09:24:23.577Z',
  '2026-01-26T09:34:46.373Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

