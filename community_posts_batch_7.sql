-- Batch 7/8 (Posts 31-35)
-- Run this in production database SQL tab

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '0ac34645-d59e-4fa1-a210-fc0dfbf43da7',
  'realestate',
  '부동산 임대',
  '<p><span style="color: rgb(26, 26, 26);">부동산 중개</span></p><p>외국인 전문 부동산 있음.<br>한국인 에이전트 활동.<br>중개 수수료 월세 1개월치.</p><p></p><p><span style="color: rgb(26, 26, 26);">장기 거주 원룸</span></p><p>월세 원룸 정보.<br>400-800만동/월.<br>보증금 1-2개월치.</p><p></p><p>장기거주 호텔</p><p>장기거주 가능호텔 문의</p><p>800만동~1200만동/월</p><p>예약시 일부호텔 보증금 요구</p><p></p><p><span style="color: rgb(26, 26, 26);">아파트</span></p><p>가족 단위 아파트.<br>1000-2000만동/월.<br>모나치, 빈홈, 아주라아파트 인기.</p><p></p><p><span style="color: rgb(26, 26, 26);">풀빌라</span></p><p>프라이빗 풀빌라 렌탈.<br>월 2000-5000만동.<br>장기 계약시 할인 가능.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:32:48.476Z',
  '2026-01-26T09:32:48.476Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  '0f35b8dc-d355-4f3c-b10a-2173511f5eda',
  'learning',
  '베트남어 학원',
  '<p><span style="color: rgb(26, 26, 26);">다낭 외국어대 어학원</span></p><p>다낭대학교 베트남어 과정.<br>학기제 운영, 1학기 약 3개월.<br>학생 비자 발급 가능.</p><p><span style="color: rgb(26, 26, 26);">123 어학원</span></p><p>📍 모나치아파트 근처<br><br>[그룹반]<br>• 기간: 10주 과정<br>• 수업: 월·수·금 15:30-17:00 (90분)<br>• 비용: 300만동/10주<br><br>[1:1 개인수업]<br>• 주 2회 90분: 200만동/월<br>• 주 3회 90분: 300만동/월<br><br>📞 0912-502-846<br>💬 카톡: 123vietnamese<br>📍 16b Trần Quang Diệu, An Hải Tây, Sơn Trà</p><p><span style="color: rgb(26, 26, 26);">한강 어학원</span></p><p>📍 팜반동 근처<br><br>[그룹반]<br>• 수업: 월·수·금 10:30-12:00 (90분)<br>• 비용: 200만동/월<br><br>[1:1 개인수업]<br>• 수업: 월·수·금 10:30-12:00 (90분)<br>• 비용: 360만동/월<br><br>📞 0384-864-710<br>💬 카톡: noni1<br>📍 61 Lê Ninh, An Hải Bắc, Sơn Trà</p><p><span style="color: rgb(26, 26, 26);">ICLS 다낭</span></p><p>📍 다낭대 근처<br><br>[1:1 개인수업]<br>• 주 2회 (월 8회) 90분: 200만동/월<br>• 주 2회 (월 8회) 60분: 160만동/월<br><br>📞 0236-3695-506<br>🌐 iclsdanang.net<br>📍 169 Tố Hữu, Phường Khuê Trung, Quận Cẩm Lệ</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:36:23.040Z',
  '2026-01-26T09:36:23.040Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'd33124c1-8c32-49a3-8fc7-477206b52ba4',
  'shopping',
  '쇼핑관련 팁',
  '<p><span style="color: rgb(26, 26, 26);">쇼핑몰</span></p><p>빈컴플라자, 롯데마트, Go마트, 인도차이나<br>브랜드 의류, 전자제품, 생활용품 구매 가능</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">면세점</span></p><p>다낭 공항 면세점 규모 작음.<br>인천공항 면세가 더 저렴한 경우 많음.<br>담배, 주류 면세 한도 확인.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">택스리펀드</span></p><p>200만동 이상 구매시 VAT 환급 가능.<br>공항 환급 창구 이용.<br>영수증, 택스리펀드 양식 필요.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">로컬 시장</span></p><p>한시장, 꼰시장 기념품 저렴.<br>흥정 필수 (처음 가격의 50-70% 목표).<br>현금 준비.</p><p></p><p></p><p><span style="color: rgb(26, 26, 26);">온라인 쇼핑</span></p><p>Shopee, Lazada 베트남 대표 쇼핑앱.<br>배송 2-5일.<br>현금결제(COD) 가능.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:37:56.838Z',
  '2026-01-26T09:37:56.838Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'a0ad5011-5928-40e5-acab-92d0795c21b2',
  'travel',
  '교통관련',
  '<p><span style="color: rgb(26, 26, 26);">버스 터미널</span></p><p>시외버스 이용 안내.<br>다낭 버스 터미널 위치 확인.<br>호이안, 후에, 호치민행 버스.</p><p><span style="color: rgb(26, 26, 26);">기차 예약</span></p><p>vexere.com 이용법.<br>온라인 예약 가능.<br>다낭역에서 하노이, 호치민행.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:38:33.232Z',
  '2026-01-26T09:38:33.232Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

INSERT INTO community_posts (id, category, title, content, cover_image, images, author_id, author_name, is_pinned, is_active, view_count, created_at, updated_at)
VALUES (
  'd9b26e7c-89b0-48ec-9509-ffc859481296',
  'community',
  '소셜앱',
  '<p><span style="color: rgb(26, 26, 26);">소셜 앱</span></p><p>틴더, 미프, 헬로톡 활용법.<br>외국인 친구 사귀기 좋음.<br>프로필 사진 중요.</p><p><span style="color: rgb(26, 26, 26);">다낭 당근마켓</span></p><p>개인 거래 플랫폼 (3일 주기).<br>중고물품 거래 활발.<br>한인 커뮤니티 활용.</p><p><span style="color: rgb(26, 26, 26);">교민 할인샵</span></p><p>씬짜오 다낭 10-30% 할인.<br>한인업소 할인 혜택.<br>멤버십 가입 필요.</p>',
  '',
  ARRAY[]::text[],
  '8e38bea9-54f7-4e7f-a5df-4aa1ba90ead3',
  '관리자',
  false,
  true,
  1,
  '2026-01-26T09:39:35.486Z',
  '2026-01-26T09:39:35.486Z'
) ON CONFLICT (id) DO UPDATE SET
  category=EXCLUDED.category, title=EXCLUDED.title, content=EXCLUDED.content,
  cover_image=EXCLUDED.cover_image, images=EXCLUDED.images, author_id=EXCLUDED.author_id,
  author_name=EXCLUDED.author_name, is_pinned=EXCLUDED.is_pinned, is_active=EXCLUDED.is_active,
  view_count=EXCLUDED.view_count, created_at=EXCLUDED.created_at, updated_at=EXCLUDED.updated_at;

