-- Batch 4/8 (Posts 16-20)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'cfc02279-9d9e-49c1-9630-b61a473123b2',
  'health',
  '의료/병원 가이드',
  '<p><span style="color: rgb(26, 26, 26);">한국어 가능 병원</span></p><p>패밀리메디컬 프랙티스: 24시간 응급 서비스.<br>빈멕 국제병원: 한국어 통역 지원.<br>예약 후 방문 권장.</p><p><span style="color: rgb(26, 26, 26);">치과</span></p><p>안전치과 - 한국인 전문 치과.<br>스케일링 30만동, 발치 50만동 수준.<br>예약 필수.</p><p><span style="color: rgb(26, 26, 26);">약국 이용법</span></p><p>NHA THUOC (약국) 간판 찾기.<br>처방전 없이 대부분 약 구매 가능.<br>영어/한국어 약 이름 준비 권장.</p><p><span style="color: rgb(26, 26, 26);">응급상황 대처</span></p><p>응급전화 115, 경찰 113.<br>패밀리병원, 빈멕병원 응급실 24시간 운영.<br>여행자보험 사본 항상 소지 권장.</p><p><span style="color: rgb(26, 26, 26);">건강검진 패키지</span></p><p>빈멕, 패밀리메디컬에서 종합검진 가능.<br>가격 200-500만동.<br>결과 영문/한글 제공.</p><p><span style="color: rgb(26, 26, 26);">한의원 &amp; 침술</span></p><p>박한의원 - 한국인 의원, 침, 부항 가능<br>1회 시술 15-30만동.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:10:31.932Z',
  '2026-01-26T09:10:31.932Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '1e0b6d0f-ca97-454f-a64f-c8fed8773cba',
  'finance',
  '금융관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">은행 계좌 개설</span></p><p>비자 소지자 계좌 개설 가능.<br>Vietcombank, BIDV, Techcombank 추천.<br>여권, 비자, 거주지 증명 필요.<br>개설 수수료 약 10만동.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">해외 송금</span></p><p>크로스(Cross), 센트비(Sentbe) 송금앱 수수료 저렴.<br>은행 송금 수수료 높음.<br>100만원 송금시 크로스나 센트비 약 5천원, 은행 약 3만원</p><p></p><p><span style="color: rgb(26, 26, 26);">세금 &amp; 납부</span></p><p>거주자 세금 5-35% 누진세.<br>자영업자 부가세 10%.<br>세금 납부는 온라인 뱅킹 또는 세무서 방문.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">카드 사용 팁</span></p><p>대부분 Visa/Master 가능.<br>현금 결제시 5-10% 할인 많음.<br>ATM 출금 수수료 약 5-6만동.</p><p><span style="color: rgb(26, 26, 26);">모바일뱅킹</span></p><p>Techcombank, VPBank 앱 영어 지원.<br>공과금, 전화요금 자동이체 설정 가능.<br><br>GLN</p><p>QR코드로 결제가능</p><p>결제수수료 매우낮음</p><p>VN pay, Momo pay 가능 업소에서 사용가능</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:13:38.086Z',
  '2026-01-26T09:13:38.086Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '4ac08ff0-40b2-4f3c-b95e-a1d10e7d80f7',
  'living',
  '통신/인터넷 관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">장기 유심 요금제</span></p><p>Viettel, Mobifone, Vinaphone 3사.<br>월 10만동-20만동으로 무제한 데이터.<br>여권 지참하여 대리점 방문.</p><p><span style="color: rgb(26, 26, 26);">유심 연장 방법</span></p><p>앱으로 충전 또는 편의점에서 충전카드 구매.<br>Momo, ZaloPay 앱으로 간편 충전 가능.</p><p><span style="color: rgb(26, 26, 26);">인터넷 설치</span></p><p>FPT, Viettel, VNPT 3사.<br>월 20-40만동.<br>설치비 무료 또는 10만동 수준.<br>설치 1-3일 소요.</p><p><span style="color: rgb(26, 26, 26);">공유기 &amp; 속도</span></p><p>기본 제공 공유기 성능 낮음.<br>별도 구매 권장 (TP-Link 약 50만동).<br>100Mbps 기본, 200Mbps 업그레이드 가능.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:14:37.566Z',
  '2026-01-26T09:14:37.566Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'af87f3de-0281-4461-a520-9e21bdac3afe',
  'travel',
  '렌트카 관련 가이드',
  '<p><span style="color: rgb(26, 26, 26);">렌터카 (자가운전)</span></p><p>4인승 하루 80-120만동.<br>7인승 120-180만동.<br>국제면허증 필수.<br>보험 포함 여부 확인 필요.</p><p></p><p><span style="color: rgb(26, 26, 26);">기사포함 렌터카</span></p><p>기사+차량 하루 150-250만동.<br>장거리 여행시 추천.<br>후에, 호이안, 바나힐 투어에 적합.<br>기사 식사비 별도 또는 포함 협의.</p><p></p><p><span style="color: rgb(26, 26, 26);">호이안 투어 차량</span></p><p>다낭-호이안 왕복 차량 대절 80-120만동.<br>올드타운 드롭 후 자유여행.<br>지정 시간 픽업, 야시장까지 이용 가능.</p><p></p><p><span style="color: rgb(26, 26, 26);">후에 투어 차량</span></p><p>다낭-후에 왕복 200-300만동.</p><p>하이번 패스 경유 또는 터널 경유 선택.<br>왕복 8-10시간 소요.<br>기사 점심 포함 협의.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  2,
  '2026-01-26T09:17:27.773Z',
  '2026-01-26T09:17:42.152Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '0688a3c5-3afd-493b-8249-03cd2b188252',
  'living',
  '식품구입 가이드',
  '<p><span style="color: rgb(26, 26, 26);">한인마트</span></p><p>한인마트 다낭점 (미케비치), K마트 (한강 근처).<br>라면, 김치, 고추장 등 한국 식품 구비.<br>한국보다 20-30% 비쌈.</p><p></p><p><span style="color: rgb(26, 26, 26);">배달앱</span></p><p>Grab Food, ShopeeFood, Baemin Vietnam.<br>한식당 배달 가능.<br>배달비 1-3만동.</p><p></p><p><span style="color: rgb(26, 26, 26);">한식당 추천</span></p><p>미케비치 한식거리, 용다리 인근 한식촌.<br>김치찌개 7-10만동.<br>삼겹살 세트 30만동 수준.</p><p></p><p><span style="color: rgb(26, 26, 26);">로컬마트 활용</span></p><p>Big C, Lotte Mart, Go! 마트.<br>과일, 채소 저렴.<br>Grab으로 대형마트 쇼핑 후 귀가.</p><p></p><p><span style="color: rgb(26, 26, 26);">정육점 &amp; 해산물</span></p><p>한시장 해산물 싱싱하고 저렴.<br>정육 그램당 가격 확인 필수.<br>흥정 가능.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:19:00.343Z',
  '2026-01-26T09:19:00.343Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

