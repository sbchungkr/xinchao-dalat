-- Batch 6/8 (Posts 26-30)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '88de99e6-ba27-472c-b43f-b495c3c473c4',
  'sports',
  '이성 데이트 관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">데이트 코스</span></p><p>썬월드 바나힐, 미케비치 선셋.<br>한강 야경, 호이안 등불거리.<br>로맨틱한 분위기 장소 다수.</p><p><span style="color: rgb(26, 26, 26);">레스토랑 추천</span></p><p>스카이36 루프탑바, La Maison 1888.<br>Madame Lan 분위기 좋음.<br>파인다이닝 15-50만동.</p><p><span style="color: rgb(26, 26, 26);">소셜 앱 활용</span></p><p>틴더, 범블 외국인 많음.<br>프로필 사진 중요.<br>첫 만남은 공공장소에서.</p><p><span style="color: rgb(26, 26, 26);">문화 차이</span></p><p>베트남 연애문화 보수적인 편.<br>가족 중시.<br>진지한 만남 원하는 경우 많음.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T09:25:52.573Z',
  '2026-01-26T09:25:52.573Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '9e0dcec5-917a-496f-b324-dfe1e9e1df39',
  'nightlife',
  '유흥 & 엔터테인먼트 관련 가이드',
  '<p><span style="color: rgb(26, 26, 26);">골프장</span></p><p>골프 예약 및 픽업 서비스.<br>BRG, 몽고메리, 바나힐스.<br>사전 예약 필수.</p><p><span style="color: rgb(26, 26, 26);">카지노</span></p><p>다낭 카지노 가이드.<br>외국인 전용, 여권 필수.<br>크라운플라자, 하얏트 카지노.</p><p><span style="color: rgb(26, 26, 26);">클럽 &amp; 바</span></p><p>나이트라이프 정보.<br>한강변, 미케비치 클럽 밀집.<br>주말 파티 분위기.</p><p><span style="color: rgb(26, 26, 26);">마사지</span></p><p>VIP 스파 &amp; 마사지.<br>프리미엄 서비스 이용 가능.<br>예약 추천.</p><p><span style="color: rgb(26, 26, 26);">가라오케</span></p><p>노래방 &amp; 가라오케.<br>한국식 노래방도 있음.<br>시간당 요금제.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:26:58.856Z',
  '2026-01-26T09:26:58.856Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '2dd122fa-dd0f-4cb9-8ab6-b278cb19f892',
  'travel',
  '로컬 마사지샵 이용 가이드',
  '<p><span style="color: rgb(26, 26, 26);">로컬 마사지샵</span></p><p>전신 마사지 1시간 15-25만동.<br>발마사지 1시간 10-15만동.<br>팁 2-5만동 별도.<br>미케비치, 한강변에 밀집.<br>호객행위 주의, 가격표 확인 후 입장.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">호텔 스파</span></p><p>인터컨티넨탈 스파: 90분 150만동~, 최고급 시설.<br>하얏트 스파: 바다뷰, 120분 200만동.<br>숙박객 할인 있음.<br>사전 예약 필수, 팁 포함.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">발마사지 전문</span></p><p>로컬 발마사지샵 1시간 10만동부터.<br>지압 강도 조절 가능.<br>에어컨 시원한 곳 선택.<br>한국인 많이 찾는 곳은 가격 조금 높음.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">타이 마사지</span></p><p>타이 전통 마사지 1시간 20-30만동.<br>스트레칭 위주, 근육통에 효과.<br>강도 세니 약하게 요청 가능.<br>편한 옷 제공됨.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">마사지 팁 &amp; 주의사항</span></p><p>팁은 서비스 만족시 3-5만동 적당.<br>귀중품 라커 보관.<br>서비스 범위 사전 확인 필수.<br>영수증 요청하면 제공.<br>불편하면 즉시 말하기.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:28:29.141Z',
  '2026-01-26T09:28:29.141Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'fcaa3919-233d-44ff-a80d-c175eb5c673b',
  'living',
  '비자런 관련',
  '<p><span style="color: rgb(26, 26, 26);">라오바오 비자런</span></p><p>방법, 소요 시간, 비용 안내.<br>다낭에서 육로로 라오스 국경까지.<br>당일치기 가능, 왕복 8-10시간.</p><p><span style="color: rgb(26, 26, 26);">버스 이용</span></p><p>대중교통 비자런 가이드.<br>현지 버스 이용시 저렴.<br>편의성은 떨어짐.</p><p><span style="color: rgb(26, 26, 26);">린비자</span></p><p>대행 서비스 이용 방법.<br>비용 높지만 편리함.<br>시간 절약 가능.</p><p><span style="color: rgb(26, 26, 26);">개인 렌트</span></p><p>직접 차량 렌트 비자런.<br>자유로운 일정 가능.<br>국제면허증 필요.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:29:34.063Z',
  '2026-01-26T09:29:34.063Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'aa1c4b29-7f6e-4e4a-8144-fee2ad53875b',
  'legal',
  '법률&행정 관련 가이드',
  '<p><span style="color: rgb(26, 26, 26);">거주증 발급</span></p><p>장기 비자 소지자 거주증(TRC) 발급 가능.<br>이민국 방문 또는 대행.<br>발급비 약 100만동.</p><p><span style="color: rgb(26, 26, 26);">공증 &amp; 번역</span></p><p>공증사무소에서 서류 공증.<br>번역 공증 1장 10-20만동.<br>한국 대사관 영사 확인 가능.</p><p><span style="color: rgb(26, 26, 26);">대사관 &amp; 영사관</span></p><p>주호치민 대사관 관할.<br>다낭 영사관 긴급 여권 발급 가능.<br>예약 필수 (02-36-357-9876).</p><p><span style="color: rgb(26, 26, 26);">노동 허가증</span></p><p>베트남 취업시 노동허가증 필수.<br>발급 2-3개월 소요.<br>고용주 스폰서 필요.</p><p><span style="color: rgb(26, 26, 26);">운전면허 전환</span></p><p>한국 면허증 → 베트남 면허 전환 가능.<br>건강검진, 서류 준비 후 교통국 방문.<br>1-2주 소요.<br><br><span style="color: rgb(26, 26, 26);">법인 설립</span></p><p>외국인 법인 설립 가능.<br>컨설팅 업체 통해 진행 권장.<br>설립비 2000-5000만동.<br>1-3개월 소요.</p><p><span style="color: rgb(26, 26, 26);"><br>세무 &amp; 회계</span></p><p>외국인 대상 세무사, 회계사 있음.<br>월 세무대행 100-300만동.<br>영어 서비스 가능.</p><p><span style="color: rgb(26, 26, 26);"><br>비즈니스 비자</span></p><p>DN 비자 (비즈니스), DT 비자 (투자자).<br>스폰서 기업 필요.<br>발급 1-2주.</p><p><span style="color: rgb(26, 26, 26);"><br>은행 법인계좌</span></p><p>법인 등록 후 계좌 개설 가능.<br>Vietcombank, Sacombank 외국인 친화적.<br>서류 준비 많음.</p><p></p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  3,
  '2026-01-26T09:30:23.500Z',
  '2026-01-26T09:33:48.956Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

