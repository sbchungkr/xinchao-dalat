import { db } from "./db";
import { communityPosts } from "@shared/schema";
import { sql } from "drizzle-orm";

interface SeedPost {
  category: string;
  title: string;
  content: string;
  isPinned?: boolean;
}

const SEED_POSTS: SeedPost[] = [
  // ── 공항입국 가이드 (5개) ──
  {
    category: "travel",
    title: "다낭 공항 입국수속 완벽 가이드",
    isPinned: false,
    content: `<h2>다낭 공항 입국수속 순서</h2>
<p>다낭 국제공항 도착 후 입국 절차를 단계별로 안내합니다.</p>

<h3>1단계 — 입국심사 (Immigration)</h3>
<ul>
  <li>비행기 하차 후 Immigration 표지판을 따라 이동</li>
  <li>Foreigner(외국인) 줄에 줄을 서 여권 제출</li>
  <li>베트남은 한국인 15일 무비자 입국 가능 (단, 베트남 체류 30일 이상 시 e비자 필요)</li>
  <li>성수기 동시 도착 시 20~30분 대기 가능 — 여유 시간 확보 추천</li>
</ul>

<h3>⚡ 패스트트랙 서비스</h3>
<ul>
  <li>유료 서비스로 입국심사 대기줄을 건너뛰고 VIP 전용 통로로 빠르게 통과</li>
  <li>1인당 약 11,000~13,000원 (클룩·KKday 등에서 사전 예약)</li>
  <li>⚠️ 패스트트랙으로 심사는 빠르지만, 위탁수하물 수령까지는 시간이 걸릴 수 있음</li>
</ul>

<h3>2단계 — 수하물 수령 (Baggage Claim)</h3>
<ul>
  <li>안내 전광판에서 항공편 편명 확인 후 해당 컨베이어 벨트로 이동</li>
  <li>수하물 분실 시: 수하물 태그 지참하여 항공사 카운터에 즉시 신고 (PIR 접수)</li>
  <li>입국심사가 빨라도 수하물 수령까지 상당한 시간 소요 가능</li>
</ul>

<h3>3단계 — 세관 신고 (Customs)</h3>
<ul>
  <li>신고 물품 없으면 Green Lane(녹색 통로) 통과</li>
  <li>$700 초과 물품, 육류·과일류, 외화 $5,000 이상은 반드시 신고</li>
  <li>담배 200개비, 주류 1.5L 이하 면세</li>
</ul>

<h3>💡 입국 팁</h3>
<ul>
  <li>항공권·호텔 예약 확인서 출력 or 화면 저장 추천</li>
  <li>입국 서류(Arrival Card)는 기내 배포 또는 공항에서 작성 (요즘은 e-Gate 도입으로 불필요한 경우도 있음)</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭공항 그랩(Grab) 완벽 이용 가이드",
    isPinned: false,
    content: `<h2>다낭공항 그랩(Grab) 이용 방법</h2>
<p>공항 도착 후 시내까지 가장 안전하고 저렴하게 이동하는 방법입니다.</p>

<h3>그랩 픽업존 위치</h3>
<ul>
  <li>입국장 출구로 나온 뒤 횡단보도를 건너 좌측으로 이동</li>
  <li><strong>'그랩 픽업존(Grab Pick-up Zone)'</strong> 표지판을 따라가면 됩니다</li>
  <li>그랩존에 직원 상주 — 도움이 필요하면 바로 문의 가능</li>
</ul>

<h3>그랩 호출 순서</h3>
<ul>
  <li>유심이 없는 경우 공항 와이파이에 연결하여 그랩 앱 호출 가능</li>
  <li>Grab 앱에서 목적지 입력 → 4인승·7인승·고급 차량 선택</li>
  <li>차량 번호판 확인 후 탑승</li>
  <li>결제 카드 등록 시 공항 출차 주차비도 자동 결제 → 목적지 도착 시 현금 불필요</li>
</ul>

<h3>요금 및 소요 시간</h3>
<ul>
  <li>시내(안트엉·미케비치): 약 10~15만동 (5,000~7,500원), 20~30분</li>
  <li>호이안: 약 30~40만동, 40~50분</li>
  <li>⚠️ 요금은 탑승 시간·날씨·공휴일에 따라 달라질 수 있음</li>
</ul>

<h3>⚠️ 주의사항</h3>
<ul>
  <li>공항 내 호객행위 택시 절대 이용 금지 (바가지 위험)</li>
  <li>"그랩 대신 잡아주겠다"거나 스마트폰을 보자고 하면 사기꾼 — 무시하세요</li>
  <li>그랩 앱 미리 설치 및 결제 수단 등록 필수</li>
  <li>그랩 외 대안: inDrive, XanhSM 앱도 사용 가능</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭공항 시내 이동방법 총정리",
    isPinned: false,
    content: `<h2>다낭공항 → 시내 이동 수단 비교</h2>
<p>다낭 국제공항에서 시내·호텔까지 이동하는 모든 방법을 정리했습니다.</p>

<h3>🥇 그랩(Grab) — 가장 추천</h3>
<ul>
  <li>요금: 약 10~15만동 (5,000~7,500원)</li>
  <li>소요 시간: 20~30분</li>
  <li>장점: 요금 확정, 바가지 없음, 앱으로 간편 호출</li>
  <li>위치: 입국장 출구 → 횡단보도 건너 좌측 그랩 픽업존</li>
</ul>

<h3>🚕 미터 택시 (Vinasun·Mai Linh)</h3>
<ul>
  <li>요금: 미터기 기준 약 10~18만동 (공항 할증 있음)</li>
  <li>⚠️ 탑승 전 미터기 작동 확인 필수</li>
  <li>추천 택시: 비나선(Vinasun), 마이린(Mai Linh) — 흰색/녹색 공식 차량만 이용</li>
  <li>호객행위 택시는 절대 이용 금지</li>
</ul>

<h3>🏨 호텔 픽업 서비스</h3>
<ul>
  <li>고급 리조트·호텔의 경우 사전 예약으로 픽업 서비스 제공</li>
  <li>요금: 호텔에 따라 다름 (보통 $10~30)</li>
  <li>장점: 짐 걱정 없이 편안한 이동</li>
  <li>예약 방법: 호텔 예약 시 픽업 옵션 선택 또는 직접 문의</li>
</ul>

<h3>🚌 공항 버스</h3>
<ul>
  <li>F1, F5 등 시내버스 운행 (약 5,000~10,000동)</li>
  <li>가장 저렴하지만 배차 간격 길고 짐 많을 시 불편</li>
  <li>장거리 여행 가방 있을 경우 비추천</li>
</ul>

<h3>💡 이동 팁</h3>
<ul>
  <li>일행이 3~4명이면 그랩 7인승(GrabXL)이 경제적</li>
  <li>새벽 도착 시에도 그랩은 24시간 운행</li>
  <li>현금 부족 시 공항 BIDV ATM에서 출금 후 이용 (입국장 출구 우측)</li>
</ul>`,
  },
  {
    category: "living",
    title: "다낭 유심(USIM) 완벽 가이드",
    isPinned: false,
    content: `<h2>다낭 유심 구입·교체 완벽 가이드</h2>
<p>베트남 도착 직후 데이터를 바로 사용할 수 있도록 유심 준비 방법을 안내합니다.</p>

<h3>유심 구입 방법 4가지</h3>
<ul>
  <li><strong>사전 준비 (추천):</strong> 한국에서 클룩·KKday·트립닷컴 등으로 구매 후 인천공항 수령 → 다낭 도착 후 자가 교체</li>
  <li><strong>공항 수령:</strong> 한국에서 인터넷 구매 → 다낭공항 그랩존 근처 사무실에서 수령 (직원이 교체해 줌)</li>
  <li><strong>공항 구매:</strong> 다낭공항 로비에서 직접 구매 (약간 비쌈, 직원이 교체해 줌)</li>
  <li><strong>시내 구매:</strong> 시내 통신사 대리점에서 구매 (가장 저렴, 여권 필요)</li>
</ul>

<h3>추천 통신사 비교</h3>
<ul>
  <li><strong>Viettel:</strong> 베트남 1위, 커버리지 최고, 산악·지방 지역도 OK</li>
  <li><strong>Mobifone:</strong> 도시 지역 품질 좋음, 관광객 패키지 다양</li>
  <li><strong>Vinaphone:</strong> 가성비 좋음, 데이터 넉넉</li>
  <li>→ <strong>추천: Viettel 또는 Mobifone</strong></li>
</ul>

<h3>데이터 요금제</h3>
<ul>
  <li>7일 무제한: 약 10~15만동 (5,000~7,500원)</li>
  <li>15일 무제한: 약 20~25만동 (10,000~12,500원)</li>
  <li>30일 무제한: 약 30~40만동 (15,000~20,000원)</li>
  <li>⚠️ '무제한'도 일정 용량 초과 시 속도 제한 있을 수 있음</li>
</ul>

<h3>eSIM 이용 방법</h3>
<ul>
  <li>한국에서 미리 준비: 에어알로, 홀라플라이, 유심사 등에서 구매</li>
  <li>설정: QR코드 스캔 → 설정에서 eSIM 추가 → 베트남 도착 후 활성화</li>
  <li>장점: 물리적 SIM 교체 불필요, 기존 한국 번호 유지 가능</li>
  <li>단, eSIM 지원 기기인지 먼저 확인 필수</li>
</ul>

<h3>💡 유심 교체 팁</h3>
<ul>
  <li>기존 유심은 유심트레이 핀과 함께 잘 보관할 것</li>
  <li>듀얼심 기기: eSIM + 기존 유심으로 한국 번호도 유지 가능</li>
  <li>공항 로비 구매는 약간 비싸므로 사전 준비 또는 시내 구매 추천</li>
</ul>`,
  },
  {
    category: "finance",
    title: "다낭 공항 환전소·ATM 이용 가이드",
    isPinned: false,
    content: `<h2>다낭 공항 환전소 & ATM 위치</h2>
<p>다낭 공항 도착 직후 현금을 어디서, 어떻게 준비할지 안내합니다.</p>

<h3>환전소 위치 & 운영 시간</h3>
<ul>
  <li>입국장 바깥쪽 (세관 통과 직후)에 환전소 있음 — 새벽까지 운영</li>
  <li>5만원권 환전 가능</li>
  <li>시내까지 이동 시 필요한 소액만 환전 추천 (환율이 시내보다 불리)</li>
  <li>주요 환전소: Vietcombank, BIDV 공항 지점</li>
</ul>

<h3>ATM 위치</h3>
<ul>
  <li><strong>BIDV ATM:</strong> 입국장을 나와 오른쪽 (24시간 운영)</li>
  <li><strong>Vietin ATM:</strong> 출국장 2층</li>
  <li>인출 한도: 1회 약 200~500만동 (카드사마다 다름)</li>
  <li>수수료: ATM 현지 수수료 약 2~4만동 + 카드사 해외 수수료</li>
</ul>

<h3>트래블 카드 활용 팁</h3>
<ul>
  <li><strong>트래블월렛·트래블로그·하나 트래블리·신한 SOL 트래블:</strong> 해외 ATM 수수료 무료 또는 할인</li>
  <li>출발 전 원화로 충전 후 베트남 ATM에서 동화 인출</li>
  <li>환율 우대 + 수수료 절약 가능</li>
</ul>

<h3>환전 팁</h3>
<ul>
  <li>공항 환전은 소액만 (그랩비 + 첫날 식사비 정도)</li>
  <li>시내 환전소가 환율 유리 (한강 근처 사설 환전소 추천)</li>
  <li>한국 원화 → 베트남 동화로 직접 환전 (달러 경유 불필요)</li>
  <li>5만원권이 만원권보다 환율 유리한 경우 많음</li>
</ul>`,
  },

  // ── travel-tips.json 섹션별 (15개) ──
  {
    category: "travel",
    title: "다낭 교통 완벽 가이드 (Grab·inDrive·XanhSM·오토바이)",
    isPinned: false,
    content: `<h2>다낭 교통 수단 총정리</h2>
<p>다낭에서 이동할 때 가장 많이 사용하는 교통 수단을 비교합니다.</p>

<h3>그랩(Grab) — 가장 대중적</h3>
<ul>
  <li>베트남 필수 앱! 목적지 입력 후 차량 선택</li>
  <li>GrabCar(택시형), GrabBike(오토바이) 선택 가능</li>
  <li>현금/카드 결제 모두 가능</li>
  <li>요금 미리 확정 → 바가지 걱정 없음</li>
</ul>

<h3>인드라이브(inDrive) — 가격 협상 가능</h3>
<ul>
  <li>원하는 가격 제시 후 기사가 수락하면 매칭</li>
  <li>그랩보다 저렴할 수 있음</li>
  <li>현금 결제 위주, 장거리 이동 시 유용</li>
</ul>

<h3>쌘SM(XanhSM) — 전기차 택시</h3>
<ul>
  <li>빈그룹 운영 친환경 전기차 택시 앱</li>
  <li>요금 비교적 저렴하고 차량 깨끗함</li>
  <li>빈펄·빈홈 이용 시 특히 편리</li>
</ul>

<h3>미터 택시 (Vinasun·Mai Linh)</h3>
<ul>
  <li>추천 택시: 비나선(Vinasun), 마이린(Mai Linh)</li>
  <li>탑승 전 미터기 작동 확인 필수</li>
  <li>기본요금 약 12,000동, 잔돈 준비하면 편리</li>
</ul>

<h3>오토바이·스쿠터 렌트</h3>
<ul>
  <li>1일 약 15~20만동 (7,500~10,000원)</li>
  <li>50cc 이상 오토바이는 국제운전면허증 필요</li>
  <li>헬멧 착용 필수, 오른쪽 통행, 경적은 인사!</li>
  <li>우기철 도로 미끄러움 주의</li>
</ul>

<h3>렌트카</h3>
<ul>
  <li>요금: 1일 약 $40~80 (차종에 따라 다름)</li>
  <li>국제운전면허증 필수, 한국 면허증도 함께 지참</li>
  <li>교통 복잡·오토바이 많음 → 초보자는 기사 포함 렌트 추천 (1일 $60~100)</li>
  <li>주유소에서 현금 결제 위주</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 필수 음식 완전정복 (퍼·반미·반쎄오·해산물)",
    isPinned: false,
    content: `<h2>다낭에서 꼭 먹어야 할 음식</h2>
<p>다낭 여행에서 절대 놓치면 안 되는 현지 음식을 소개합니다.</p>

<h3>퍼(Pho) — 쌀국수</h3>
<ul>
  <li>베트남 대표 음식! 소고기(퍼보) 또는 닭고기(퍼가) 선택</li>
  <li>숙주·라임·고수 추가하여 먹기</li>
  <li>현지 가격 약 4~6만동 (2,000~3,000원)</li>
</ul>

<h3>반미(Banh Mi) — 바게트 샌드위치</h3>
<ul>
  <li>베트남식 바게트 샌드위치로 고기·파테·채소가 들어감</li>
  <li>길거리 노점에서 2~3만동 (1,000~1,500원)</li>
  <li>아침 식사로 최고!</li>
</ul>

<h3>분짜(Bun Cha)</h3>
<ul>
  <li>숯불에 구운 돼지고기와 쌀국수, 느억맘 소스에 찍어 먹음</li>
  <li>하노이 스타일이지만 다낭에서도 인기</li>
</ul>

<h3>반쎄오(Banh Xeo) — 베트남 부침개</h3>
<ul>
  <li>새우·돼지고기·숙주 속재료, 쌀종이에 싸서 느억맘에 찍어 먹음</li>
  <li>바삭한 식감이 일품!</li>
</ul>

<h3>까오러우(Cao Lau) — 호이안 전통 국수</h3>
<ul>
  <li>두꺼운 면에 돼지고기·채소 토핑</li>
  <li>다낭 근처 호이안에서 꼭 먹어볼 것!</li>
</ul>

<h3>미꽝(Mi Quang) — 다낭 대표 국수</h3>
<ul>
  <li>얇고 넓은 쌀국수 면에 새우·돼지고기·땅콩 토핑</li>
  <li>다낭 로컬 맛집에서 약 3~5만동</li>
</ul>

<h3>해산물</h3>
<ul>
  <li>미케비치 해산물 식당 추천</li>
  <li>랍스터·새우·조개류 신선, kg당 가격 확인 후 주문</li>
  <li>흥정 가능!</li>
</ul>

<h3>💡 주문 팁</h3>
<ul>
  <li>고수 빼주세요: <strong>'Không rau mùi' (콩 라우 무이)</strong></li>
  <li>덜 맵게: <strong>'Ít cay' (잇 까이)</strong></li>
  <li>안 맵게: <strong>'Không cay' (콩 까이)</strong></li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 미슐랭 가이드 맛집 총정리 (2025-2026)",
    isPinned: false,
    content: `<h2>다낭 미슐랭 가이드 선정 맛집</h2>
<p>미슐랭 가이드에 선정된 다낭·호이안 지역 레스토랑을 정리했습니다.</p>

<h3>⭐ 미슐랭 원스타</h3>
<ul>
  <li><strong>La Maison 1888:</strong> 인터콘티넨탈 다낭 선반도 리조트 내</li>
  <li>프렌치 파인다이닝, 셰프 Pierre Gagnaire 운영</li>
  <li>베트남 현지 식재료로 만든 프랑스 정통 요리</li>
  <li>5~7코스 세트 메뉴, 사전 예약 필수!</li>
</ul>

<h3>🌿 그린스타 (지속가능성)</h3>
<ul>
  <li><strong>Nén Restaurant:</strong> 2024년 베트남 최초 그린스타 수상</li>
  <li>친환경 지속가능한 베트남 요리, 로컬 재료·제로웨이스트</li>
  <li>2025년에도 그린스타 유지</li>
</ul>

<h3>🍜 빕구르망 (가성비 맛집)</h3>
<p><strong>[국수/면요리]</strong></p>
<ul>
  <li>Mi Quang 1A — 다낭 대표 미꽝, 약 45,000동</li>
  <li>Bun Thit Nuong Dang Van Bi — 35년 전통 분짓느엉</li>
  <li>Bun Bo Hue Ba Thuong — 후에식 매콤한 쌀국수</li>
</ul>
<p><strong>[반쎄오/현지요리]</strong></p>
<ul>
  <li>Banh Xeo 76 — 바삭한 베트남식 팬케이크</li>
  <li>Thia Go — 깔끔한 호텔식, 1인 약 8,000원</li>
  <li>Quan Nhan — 오리죽 전문, 오후 10시~자정 영업</li>
</ul>
<p><strong>[퓨전/혁신]</strong></p>
<ul>
  <li>Nu Do Kitchen — 마스터셰프 준우승자 운영</li>
  <li>Que Xua — 전통 베트남 요리</li>
</ul>

<h3>📋 미슐랭 셀렉티드 (2025 신규)</h3>
<ul>
  <li>Bếp Cuốn — 베트남 롤 전문, 남북 정통요리</li>
  <li>Bún Riêu Cua 39 — 게살 쌀국수, 오전만 영업</li>
  <li>Mộc — 신선한 해산물, 랍스터 갈릭버터 추천</li>
</ul>

<h3>💡 예약 팁</h3>
<ul>
  <li>원스타 레스토랑은 최소 1~2주 전 예약 필수</li>
  <li>빕구르망은 현장 방문 가능하나 점심시간 대기 많음</li>
  <li>Google Maps에서 영업시간 미리 확인 추천</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 추천 여행 일정 (2박3일·3박4일·4박5일)",
    isPinned: false,
    content: `<h2>다낭 추천 여행 코스</h2>
<p>여행 기간별로 최적화된 다낭 일정을 소개합니다.</p>

<h3>⏱ 2박 3일 — 알짜 코스</h3>
<ul>
  <li><strong>Day 1:</strong> 미케비치 해변 → 한강 야경 → 용다리 불쇼 (토·일 21:00, 21:45)</li>
  <li><strong>Day 2:</strong> 바나힐 종일 투어 (골든브릿지 + 판타지파크)</li>
  <li><strong>Day 3:</strong> 호이안 올드타운 → 야시장 → 귀국</li>
</ul>

<h3>⏱ 3박 4일 — 여유 코스</h3>
<ul>
  <li><strong>Day 1:</strong> 도착 → 미케비치 → 저녁 마사지</li>
  <li><strong>Day 2:</strong> 바나힐 or 오행산 + 참조각박물관</li>
  <li><strong>Day 3:</strong> 호이안 투어 + 야시장</li>
  <li><strong>Day 4:</strong> 한시장 쇼핑 → 카페 투어 → 귀국</li>
</ul>

<h3>⏱ 4박 5일 — 완전정복</h3>
<ul>
  <li><strong>Day 1:</strong> 미케비치 → 한강 야경 → 용다리</li>
  <li><strong>Day 2:</strong> 바나힐 종일 (골든브릿지 + 테마파크)</li>
  <li><strong>Day 3:</strong> 오행산 → 참조각박물관 → 로컬 맛집 투어</li>
  <li><strong>Day 4:</strong> 호이안 자전거 투어 → 등불 띄우기</li>
  <li><strong>Day 5:</strong> 해변 스파 → 쇼핑 → 귀국</li>
</ul>

<h3>👨‍👩‍👧‍👦 가족여행 추천</h3>
<ul>
  <li>바나힐 판타지파크 (실내 놀이공원)</li>
  <li>아시아파크 (선월드 케이블카 포함)</li>
  <li>물놀이: 호텔 풀 또는 리조트 워터파크 추천</li>
</ul>

<h3>💑 커플여행 추천</h3>
<ul>
  <li>미케비치 선셋 산책</li>
  <li>호이안 등불축제 (매월 음력 14~15일)</li>
  <li>루프탑 바에서 야경 감상</li>
  <li>커플 스파·마사지 (리조트 스파 추천)</li>
</ul>

<h3>💡 일정 짤 때 팁</h3>
<ul>
  <li>바나힐은 오전 출발 추천 (오후에 구름·안개 많음)</li>
  <li>호이안은 오전 방문 후 오후 야시장까지 풀데이 추천</li>
  <li>용다리 불쇼는 토·일요일 21:00, 21:45 두 번 진행</li>
</ul>`,
  },
  {
    category: "living",
    title: "베트남 문화 & 에티켓 완벽 가이드",
    isPinned: false,
    content: `<h2>베트남 현지 문화 & 에티켓</h2>
<p>현지인과 좋은 관계를 유지하기 위한 필수 에티켓을 정리했습니다.</p>

<h3>💰 팁 문화</h3>
<ul>
  <li>호텔 포터: 2~5만동 (1,000~2,500원)</li>
  <li>마사지: 5~10만동 (만족 시)</li>
  <li>레스토랑: 필수 아님, 서비스 좋으면 5~10%</li>
  <li>택시/그랩: 불필요</li>
</ul>

<h3>🛕 사원·절 방문 예절</h3>
<ul>
  <li>무릎과 어깨를 가리는 복장 필수</li>
  <li>신발 벗고 입장</li>
  <li>불상 앞 사진 촬영 주의</li>
  <li>큰 소리 금지, 기부함에 소액 기부 권장</li>
</ul>

<h3>🛒 흥정 문화</h3>
<ul>
  <li>시장·노점: 처음 부른 가격의 50~70%에서 시작</li>
  <li>웃으며 여유 있게 흥정</li>
  <li>거절해도 다시 돌아오면 OK</li>
  <li>대형마트·편의점은 정찰제 (흥정 불가)</li>
</ul>

<h3>🚫 피해야 할 행동</h3>
<ul>
  <li>머리 만지기 금지 (특히 어린이)</li>
  <li>발로 물건·사람 가리키기 금지</li>
  <li>큰 소리로 화내기 금지</li>
  <li>공공장소에서 과도한 애정표현 자제</li>
</ul>

<h3>📷 사진 촬영 주의사항</h3>
<ul>
  <li>현지인 촬영 전 동의 구하기</li>
  <li>군사시설·공항 촬영 금지</li>
  <li>사원 내부 촬영 시 허가 확인</li>
  <li>어린이 사진은 부모 동의 필수</li>
</ul>

<h3>💡 현지 생활 팁</h3>
<ul>
  <li>베트남인들은 기본적으로 친절하고 호기심 많음</li>
  <li>식당에서 큰 소리로 직원 부르는 것은 일반적</li>
  <li>음식 남기기는 실례가 아님 (오히려 배불리 먹었다는 표시)</li>
</ul>`,
  },
  {
    category: "shopping",
    title: "다낭 쇼핑 & 기념품 완벽 가이드",
    isPinned: false,
    content: `<h2>다낭 쇼핑 & 기념품 가이드</h2>
<p>다낭에서 쇼핑할 때 알아두면 유용한 정보를 정리했습니다.</p>

<h3>🏆 인기 기념품 TOP 5</h3>
<ul>
  <li><strong>1위:</strong> G7 커피·콩 커피 (베트남 커피믹스)</li>
  <li><strong>2위:</strong> 캐슈넛·마카다미아 (진공포장 추천)</li>
  <li><strong>3위:</strong> 논라 (베트남 전통 고깔모자)</li>
  <li><strong>4위:</strong> 아오자이 (베트남 전통 의상)</li>
  <li><strong>5위:</strong> 코코넛 오일·현지 화장품</li>
</ul>

<h3>🛍️ 주요 쇼핑 장소</h3>
<ul>
  <li><strong>한시장 (Han Market):</strong> 기념품·옷·음식 (흥정 필수)</li>
  <li><strong>Go마트·빅씨:</strong> 대량 구매 & 식료품</li>
  <li><strong>롯데마트:</strong> 한국인 친화적, 가격 안정적</li>
  <li><strong>빈컴플라자:</strong> 고급 쇼핑몰, 브랜드 제품</li>
  <li><strong>콩띠엔 로드:</strong> 소품·의류 쇼핑 골목</li>
</ul>

<h3>🎯 흥정 적정 가격</h3>
<ul>
  <li>시장: 처음 가격의 50~60% 목표</li>
  <li>관광지 노점: 30~50% 깎기 가능</li>
  <li>웃으며 여유 있게, 안되면 떠나는 척이 효과적!</li>
</ul>

<h3>✈️ 한국 반입 금지 품목</h3>
<ul>
  <li><strong>⚠️ 육류·육가공품 절대 금지!</strong></li>
  <li>과일류 대부분 금지 (망고스틴, 두리안 등)</li>
  <li>씨앗류 금지</li>
  <li>위반 시 과태료 최대 1,000만원</li>
</ul>

<h3>💳 면세 한도</h3>
<ul>
  <li>주류 2병 (2L 이하)</li>
  <li>담배 200개비</li>
  <li>향수 60ml</li>
  <li>총 구매액 $800 초과 시 세금 부과</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 마사지·스파 이용 완벽 가이드",
    isPinned: false,
    content: `<h2>다낭 마사지 & 스파 이용 가이드</h2>
<p>다낭 여행의 백미, 가성비 좋은 마사지를 제대로 즐기는 방법입니다.</p>

<h3>💆 마사지 종류</h3>
<ul>
  <li><strong>베트남 전통 마사지:</strong> 강한 압력, 시원한 느낌</li>
  <li><strong>타이 마사지:</strong> 스트레칭 위주, 유연성 향상</li>
  <li><strong>아로마 마사지:</strong> 오일 사용, 릴렉스 효과</li>
  <li><strong>핫스톤 마사지:</strong> 온열 돌 사용, 피로 회복</li>
  <li><strong>발 마사지:</strong> 발 반사 구역 자극, 여행 후 피로 해소</li>
</ul>

<h3>💰 가격대 안내</h3>
<ul>
  <li>로컬샵 발마사지: 15~20만동 (1시간)</li>
  <li>로컬샵 전신마사지: 25~35만동 (1시간)</li>
  <li>고급 스파 전신: 50~100만동 (1시간)</li>
  <li>호텔 스파: 100만동 이상</li>
</ul>

<h3>🙏 팁 가이드</h3>
<ul>
  <li>만족스러우면 5~10만동 (2,500~5,000원) 직접 마사지사에게 전달</li>
  <li>필수는 아니지만 좋은 서비스를 받았다면 감사 표현 추천</li>
</ul>

<h3>📝 예약 & 이용 팁</h3>
<ul>
  <li>인기 스파는 성수기 사전 예약 필수</li>
  <li>그랩으로 이동 시 정확한 주소 확인</li>
  <li>귀중품은 락커에 보관</li>
  <li>로컬 마사지샵은 구글 리뷰 먼저 확인 추천</li>
</ul>

<h3>🗣️ 유용한 베트남어</h3>
<ul>
  <li>세게 해주세요: <strong>Manh hơn (마인 헌)</strong></li>
  <li>약하게 해주세요: <strong>Nhẹ hơn (녜 헌)</strong></li>
  <li>아파요: <strong>Đau quá (다우 꽈)</strong></li>
  <li>좋아요: <strong>Tốt lắm (똣 럼)</strong></li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 골프 여행 완벽 가이드",
    isPinned: false,
    content: `<h2>다낭 골프 여행 가이드</h2>
<p>동남아 골프 성지 다낭에서 즐기는 골프 여행 정보를 정리했습니다.</p>

<h3>⛳ 주요 골프장</h3>
<ul>
  <li><strong>바나힐스 골프클럽:</strong> 산악 코스, 멋진 경치, 쾌적한 기온</li>
  <li><strong>몽고메리 링크스:</strong> 해안가 위치, 링크스 스타일, 바다 뷰</li>
  <li><strong>다낭 골프클럽:</strong> 시내 접근성 좋음, 플랫 코스</li>
  <li><strong>BRG 다낭:</strong> 니클라우스 설계, 난이도 높음</li>
  <li><strong>호이안 하이랜즈:</strong> 호이안 근처, 18홀 챔피언십 코스</li>
</ul>

<h3>💰 그린피 가격대</h3>
<ul>
  <li>평일: $80~150 (코스에 따라 다름)</li>
  <li>주말: $100~200</li>
  <li>새벽·황혼 라운드: 30~50% 할인</li>
  <li>예약 사이트(GolfBookingSystem, iGolfVN)를 통해 할인 가능</li>
</ul>

<h3>👩 캐디피 & 팁</h3>
<ul>
  <li>캐디피: 약 40~60만동 (2인 기준)</li>
  <li>팁: 20~40만동 (플레이 만족도에 따라)</li>
  <li>한국어 가능 캐디 요청 가능한 코스도 있음</li>
</ul>

<h3>🎒 준비물</h3>
<ul>
  <li>골프화·장갑은 개인 지참 추천 (렌탈 가능하지만 $30~50 추가)</li>
  <li>자외선 차단제 필수 (다낭 자외선 강함)</li>
  <li>우기철(9~11월)은 우산·우비 반드시 준비</li>
  <li>경기 시작 전 물·음료 충분히 준비</li>
</ul>

<h3>💡 골프 여행 팁</h3>
<ul>
  <li>한국 출발 전 클럽백 위탁수하물로 부칠 경우 항공사 초과요금 확인</li>
  <li>호텔 픽업 포함 골프 패키지 이용 시 이동 편리</li>
  <li>성수기(12~3월)는 예약이 빨리 찬다 — 2~3주 전 예약 추천</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 날씨별 여행 팁 (건기·우기·태풍)",
    isPinned: false,
    content: `<h2>다낭 날씨 & 계절별 여행 팁</h2>
<p>다낭은 크게 건기와 우기로 나뉩니다. 시기에 맞는 여행 준비를 안내합니다.</p>

<h3>☀️ 건기 (2월~8월)</h3>
<ul>
  <li>여행 최적기! 맑고 더움 (30~38도)</li>
  <li>자외선 차단제(SPF 50+)·선글라스·모자 필수</li>
  <li>수분 섭취 충분히 (하루 2L 이상)</li>
  <li>해수욕·수상 스포츠·스노클링 최적 시즌</li>
</ul>

<h3>🌧️ 우기 (9월~1월)</h3>
<ul>
  <li>스콜성 비 잦음 (주로 오후~밤에 집중)</li>
  <li>우산·우비 필수</li>
  <li>오전에 야외 관광, 오후는 실내 활동 추천</li>
  <li>호텔·항공권 가격 저렴 (비수기 할인)</li>
</ul>

<h3>🌀 태풍 시즌 (10~11월)</h3>
<ul>
  <li>태풍 가능성 있음 — 출발 전 기상예보 반드시 확인</li>
  <li><strong>여행자 보험 필수 가입</strong></li>
  <li>실내 관광지(박물관·마사지·쇼핑몰) 대안 준비</li>
  <li>홍수 발생 시 낮은 지역 이동 주의</li>
</ul>

<h3>📅 계절별 추천 활동</h3>
<ul>
  <li><strong>건기:</strong> 해수욕, 스노클링, 바나힐, 골프</li>
  <li><strong>우기:</strong> 스파·마사지, 쇼핑, 박물관, 요리 클래스</li>
  <li><strong>연중:</strong> 호이안 관광, 맛집 투어, 커피 투어</li>
</ul>

<h3>💡 날씨 관련 앱 추천</h3>
<ul>
  <li>AccuWeather (시간별 예보 정확)</li>
  <li>Windy (태풍·기상 상황 모니터링)</li>
  <li>다낭 날씨 기상청: <strong>nchmf.gov.vn</strong></li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 여행 복장 가이드 (월별 기온)",
    isPinned: false,
    content: `<h2>다낭 월별 기온 & 추천 복장</h2>
<p>월별 기온과 날씨에 맞는 옷차림을 안내합니다.</p>

<h3>1~2월 (건기 초반) — 평균 20~25도</h3>
<ul>
  <li>낮: 반팔, 얇은 긴팔</li>
  <li>저녁: 얇은 가디건, 긴바지</li>
  <li>필수: 자외선 차단제, 선글라스</li>
  <li>💡 아침저녁 쌀쌀할 수 있어 겉옷 준비</li>
</ul>

<h3>3~4월 (건기) — 평균 25~30도</h3>
<ul>
  <li>낮: 반팔, 반바지, 원피스</li>
  <li>저녁: 얇은 옷 그대로 OK</li>
  <li>필수: 모자, 선크림, 선글라스</li>
  <li>💡 가장 여행하기 좋은 시기, 가벼운 옷차림</li>
</ul>

<h3>5~8월 (한여름) — 평균 30~38도</h3>
<ul>
  <li>낮: 반팔, 반바지, 통풍 좋은 린넨 소재</li>
  <li>필수: 모자, 양산, 선크림 SPF50+</li>
  <li>💡 매우 더움! 땀 흡수 잘되는 소재 추천</li>
</ul>

<h3>9~10월 (우기 초반) — 평균 25~32도</h3>
<ul>
  <li>반팔, 반바지 + 우비·우산 필수</li>
  <li>저녁: 얇은 긴팔, 긴바지</li>
  <li>💡 갑작스러운 스콜 대비, 빨리 마르는 옷 추천</li>
</ul>

<h3>11~12월 (우기) — 평균 22~28도</h3>
<ul>
  <li>반팔·긴팔 혼용</li>
  <li>저녁: 얇은 재킷·가디건 필수</li>
  <li>필수: 우산, 방수 신발, 겉옷</li>
</ul>

<h3>📋 복장 필수 체크리스트</h3>
<ul>
  <li>반팔 3~4장, 반바지 2~3장, 긴바지 1~2장</li>
  <li>신발: 샌들 + 운동화 (방수면 더 좋음)</li>
  <li>수영복: 호텔 풀·해변용 필수</li>
  <li><strong>사원 방문용:</strong> 무릎·어깨 덮는 옷 필수</li>
  <li>실내 에어컨 강함 → 얇은 겉옷 지참</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 성수기 & 비수기 완벽 정리",
    isPinned: false,
    content: `<h2>다낭 성수기 & 비수기 정보</h2>
<p>여행 시기에 따른 가격 차이와 특징을 정리했습니다.</p>

<h3>🔴 성수기 (Peak Season)</h3>
<ul>
  <li><strong>기간:</strong> 12월~3월, 7월~8월</li>
  <li>한국인 여행객 최다 방문 시기 (설·추석 연휴, 여름방학 포함)</li>
  <li>항공권·호텔 가격 상승</li>
  <li>최소 2~3개월 전 예약 권장</li>
  <li>인기 레스토랑·마사지샵 사전 예약 필수</li>
</ul>

<h3>🟢 비수기 (Off Season)</h3>
<ul>
  <li><strong>기간:</strong> 4월~6월, 9월~11월</li>
  <li>항공권·호텔 가격 30~50% 저렴</li>
  <li>우기(9~11월)는 비 올 수 있으나 대부분 짧은 스콜</li>
  <li>혼잡 없이 여유로운 관광 가능</li>
  <li>투어·액티비티 할인 프로모션 많음</li>
</ul>

<h3>⭐ 추천 방문 시기</h3>
<ul>
  <li><strong>베스트:</strong> 2월~5월 (건기 + 비수기 겹침, 날씨·가격 최상)</li>
  <li><strong>가성비:</strong> 4월~6월 (저렴한 가격, 좋은 날씨)</li>
  <li><strong>피하면 좋은 때:</strong> 10~11월 (태풍 시즌)</li>
</ul>

<h3>💰 시기별 가격 차이 (비교)</h3>
<ul>
  <li>항공권: 성수기 대비 비수기 20~40% 저렴</li>
  <li>호텔: 성수기 대비 비수기 30~50% 저렴</li>
  <li>투어·액티비티: 비수기 할인 프로모션 많음</li>
</ul>

<h3>💡 예약 팁</h3>
<ul>
  <li>설·추석 연휴는 특히 비싸므로 미리 예약하거나 피하는 것이 좋음</li>
  <li>비수기라도 인기 리조트는 일찍 매진될 수 있음</li>
  <li>항공권은 출발 6~8주 전 예약이 가장 저렴한 경우 많음</li>
</ul>`,
  },
  {
    category: "travel",
    title: "다낭 인생샷 & 사진 명소 가이드 (TOP 5)",
    isPinned: false,
    content: `<h2>다낭 인생샷 명소 가이드</h2>
<p>다낭에서 꼭 남겨야 할 인생샷 포인트를 소개합니다.</p>

<h3>📸 인스타 핫플 TOP 5</h3>
<ul>
  <li><strong>1위. 용다리(Dragon Bridge):</strong> 야간 불쇼 (토·일 21:00, 21:45)</li>
  <li><strong>2위. 호이안 등불거리:</strong> 매월 음력 14일 등불 행사 (랜턴 페스티벌)</li>
  <li><strong>3위. 바나힐 골든브릿지:</strong> 거대한 손 위 황금다리, 구름 위 사진</li>
  <li><strong>4위. 미케비치 선셋:</strong> 해질녘 17:00~18:30 황금빛 노을</li>
  <li><strong>5위. 호이안 핑크성당:</strong> 파스텔 핑크색 외벽, 인스타 명소</li>
</ul>

<h3>⏰ 시간대별 촬영 팁</h3>
<ul>
  <li><strong>일출:</strong> 5:30~6:30 — 미케비치 (사람 적고 황금빛 조명)</li>
  <li><strong>골든아워:</strong> 17:00~18:30 — 전망대·해변 (따뜻한 빛)</li>
  <li><strong>야경:</strong> 19:00 이후 — 용다리, 한강 다리, 호이안 랜턴</li>
</ul>

<h3>🏙️ 호이안 포토존</h3>
<ul>
  <li><strong>등불거리:</strong> 해질녘부터 랜턴 불빛으로 분위기 최고</li>
  <li><strong>내원교(일본다리):</strong> 오전 방문 추천 (오후에 관광객 붐빔)</li>
  <li><strong>노란 벽 골목:</strong> 언제든 예쁨, 이른 아침에 사람 적음</li>
  <li><strong>투본강 배 타기:</strong> 저녁 등불 시간에 강에서 랜턴 띄우기</li>
</ul>

<h3>📷 촬영 팁</h3>
<ul>
  <li>사람 피하려면 이른 아침 (6~8시) 방문</li>
  <li>삼각대 있으면 야경 촬영 유리 (장노출 필요)</li>
  <li>드론: 대부분 관광지 금지 — 반드시 사전 확인</li>
  <li>우기철은 방수 케이스 필수</li>
</ul>`,
  },
  {
    category: "living",
    title: "다낭 통신·인터넷 완벽 가이드 (유심·eSIM·와이파이)",
    isPinned: false,
    content: `<h2>다낭 통신 & 인터넷 가이드</h2>
<p>다낭 여행 중 인터넷을 끊김 없이 사용하기 위한 방법을 안내합니다.</p>

<h3>📍 유심 구매 장소</h3>
<ul>
  <li><strong>공항 도착층:</strong> 입국장 나오면 바로 통신사 부스 있음 (24시간)</li>
  <li><strong>편의점:</strong> Full Market, Winmart+ 등에서 구매 가능</li>
  <li><strong>통신사 대리점:</strong> 시내 곳곳에 위치 (Viettel, Mobifone, Vinaphone)</li>
  <li>💡 공항에서 바로 구매하면 도착 즉시 사용 가능!</li>
</ul>

<h3>📶 추천 통신사 비교</h3>
<ul>
  <li><strong>Viettel:</strong> 베트남 1위, 커버리지 최고, 산악·지방 지역도 OK</li>
  <li><strong>Mobifone:</strong> 도시 지역 품질 좋음, 관광객 패키지 다양</li>
  <li><strong>Vinaphone:</strong> 가성비 좋음, 데이터 넉넉</li>
  <li>→ <strong>추천: Viettel 또는 Mobifone</strong></li>
</ul>

<h3>💰 데이터 요금제</h3>
<ul>
  <li>7일 무제한: 약 10~15만동 (5,000~7,500원)</li>
  <li>15일 무제한: 약 20~25만동 (10,000~12,500원)</li>
  <li>30일 무제한: 약 30~40만동 (15,000~20,000원)</li>
  <li>⚠️ '무제한'도 일정 용량 초과 시 속도 제한 있을 수 있음</li>
</ul>

<h3>📲 eSIM 이용 방법</h3>
<ul>
  <li>한국에서 미리 준비: 에어알로, 홀라플라이, 유심사 등</li>
  <li>설정: QR코드 스캔 → eSIM 추가 → 베트남 도착 후 활성화</li>
  <li>장점: 물리적 SIM 교체 불필요, 기존 번호 유지 가능</li>
  <li>⚠️ eSIM 지원 기기인지 먼저 확인!</li>
</ul>

<h3>📡 와이파이 이용 팁</h3>
<ul>
  <li>호텔·카페: 대부분 무료 와이파이 제공</li>
  <li>속도 안정적인 카페: 하이랜드커피, 스타벅스</li>
  <li>포켓와이파이: 여러 명이면 공항 대여 추천 (1일 약 3~5만동)</li>
  <li>⚠️ 공용 와이파이에서 금융거래·개인정보 입력 피하세요</li>
</ul>`,
  },
  {
    category: "living",
    title: "베트남 전기·생활 기본 정보 (전압·콘센트·물)",
    isPinned: false,
    content: `<h2>베트남 전기 & 생활 기본 정보</h2>
<p>베트남 현지 생활에서 알아두면 유용한 기본 정보입니다.</p>

<h3>⚡ 전압 안내</h3>
<ul>
  <li>베트남 전압: <strong>220V, 50Hz</strong></li>
  <li>한국과 동일 → 한국 전자제품 그대로 사용 가능!</li>
  <li>변압기 불필요: 드라이기, 고데기, 충전기 모두 OK</li>
  <li>⚠️ 110V 제품(일부 미국산)은 변압기 필요</li>
</ul>

<h3>🔌 콘센트·플러그 타입</h3>
<ul>
  <li>베트남: A타입(2구 납작) + C타입(2구 둥근) 혼용</li>
  <li>한국 플러그: 대부분 호환됨 (2구 둥근 타입)</li>
  <li>3구 플러그는 어댑터 필요할 수 있음</li>
  <li>💡 혹시 모르니 만능 어댑터 하나 챙기면 안심!</li>
</ul>

<h3>🔋 멀티탭·충전 팁</h3>
<ul>
  <li>USB 멀티탭: 여러 기기 동시 충전 편리 (강력 추천)</li>
  <li>호텔 콘센트: 보통 2~3개 — 부족할 수 있음</li>
  <li>보조배터리: 외출 시 필수! 10,000mAh 이상 추천</li>
</ul>

<h3>💧 식수 안내</h3>
<ul>
  <li>수돗물은 마시면 안 됨 — 생수 구입 필수</li>
  <li>생수 0.5L: 편의점 5,000동 (250원), 마트에서 더 저렴</li>
  <li>호텔에서 제공하는 생수 무료인 경우 많음</li>
</ul>

<h3>🌀 정전 대비</h3>
<ul>
  <li>우기철 간헐적 정전 가능성 있음</li>
  <li>호텔: 대부분 비상발전기 있어 걱정 없음</li>
  <li>준비: 휴대폰 손전등 앱, 보조배터리 충전해두기</li>
</ul>

<h3>🌡️ 기타 생활 정보</h3>
<ul>
  <li>시간대: 베트남 시간 = 한국 시간 - 2시간 (UTC+7)</li>
  <li>화폐 단위: 베트남 동(VND), 1만동 ≈ 500원</li>
  <li>편의점: Circle K, GS25, FamilyMart, Winmart+ 등</li>
</ul>`,
  },
  {
    category: "living",
    title: "다낭 식당·카페 이용 팁 (물수건·계산·베트남어)",
    isPinned: false,
    content: `<h2>다낭 식당 & 카페 이용 팁</h2>
<p>현지 식당과 카페를 더 편리하게 이용하는 팁을 모았습니다.</p>

<h3>🧻 물수건 (Khăn lạnh) 안내</h3>
<ul>
  <li><strong>유료입니다!</strong> 대부분 2,000~5,000동 (100~250원)</li>
  <li>포장 뜯으면 자동 계산 — 사용 전 확인</li>
  <li>거절 방법: 손사래 치며 <strong>'Không cần' (콩 껀 = 필요없어요)</strong></li>
</ul>

<h3>💳 계산 방법</h3>
<ul>
  <li>테이블에서 계산 (손들어 직원 호출)</li>
  <li>계산서 요청: <strong>'Tính tiền' (띤 띠엔)</strong> 또는 손으로 사인 제스처</li>
  <li>로컬 식당은 현금만 받는 곳 많음 — 현금 준비 필수</li>
  <li>영수증 금액 확인 후 지불</li>
</ul>

<h3>☕ 베트남 커피 종류</h3>
<ul>
  <li><strong>카페 쓰어다 (Cà phê sữa đá):</strong> 연유 아이스커피, 달콤하고 진함</li>
  <li><strong>카페 덴 (Cà phê đen):</strong> 블랙커피, 베트남식 아이스 아메리카노</li>
  <li><strong>소금커피:</strong> 커피 위에 짭짤한 크림, 독특한 맛</li>
  <li><strong>코코넛커피 (콩카페 시그니처):</strong> 꼭 맛보세요!</li>
</ul>

<h3>🗣️ 주문할 때 유용한 베트남어</h3>
<ul>
  <li>고수 빼주세요: <strong>Không rau mùi (콩 라우 무이)</strong></li>
  <li>덜 맵게: <strong>Ít cay (잇 까이)</strong></li>
  <li>이거 주세요: <strong>Cho tôi cái này (쪼 또이 까이 나이)</strong></li>
  <li>계산해주세요: <strong>Tính tiền (띤 띠엔)</strong></li>
  <li>맛있어요: <strong>Ngon lắm (응온 럼)</strong></li>
</ul>

<h3>🍽️ 식당 이용 에티켓</h3>
<ul>
  <li>일부 로컬 식당은 신발 벗고 입장</li>
  <li>후루룩 소리 내며 먹어도 OK (현지 문화)</li>
  <li>젓가락을 밥그릇에 수직으로 꽂지 않기 (불길한 의미)</li>
  <li>로컬 식당일수록 맛있는 경우 많아요!</li>
</ul>

<h3>💡 카페 이용 팁</h3>
<ul>
  <li>로컬 카페: 15,000~30,000동 (750~1,500원)</li>
  <li>하이랜드커피: 30,000~50,000동</li>
  <li>스타벅스: 60,000~100,000동</li>
  <li>로컬 카페가 맛도 좋고 가격도 저렴해요!</li>
</ul>`,
  },
];

export async function seedCommunityPosts(): Promise<void> {
  try {
    const existing = await db
      .select({ title: communityPosts.title })
      .from(communityPosts);
    const existingTitles = new Set(existing.map((p) => p.title));

    const toInsert = SEED_POSTS.filter((p) => !existingTitles.has(p.title));

    if (toInsert.length === 0) {
      console.log("[seed-community] 여행정보 게시글: 이미 모두 등록되어 있습니다.");
      return;
    }

    console.log(`[seed-community] ${toInsert.length}개 게시글 등록 시작...`);

    for (const post of toInsert) {
      const [maxResult] = await db
        .select({ maxNum: sql<number>`COALESCE(MAX(${communityPosts.postNumber}), 0)` })
        .from(communityPosts);
      const nextPostNumber = (maxResult?.maxNum ?? 0) + 1;

      await db.insert(communityPosts).values({
        postNumber: nextPostNumber,
        category: post.category,
        title: post.title,
        content: post.content,
        coverImage: null,
        images: [],
        authorId: "system",
        authorName: "관리자",
        authorRole: "admin",
        isPinned: post.isPinned ?? false,
        isActive: true,
        isCompleted: false,
      });

      console.log(`[seed-community] 등록: [${post.category}] ${post.title}`);
    }

    console.log(`[seed-community] ✅ ${toInsert.length}개 게시글 등록 완료`);
  } catch (err) {
    console.error("[seed-community] 게시글 시딩 오류:", err);
  }
}
