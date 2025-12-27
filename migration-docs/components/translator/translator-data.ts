// SmartGuide DaNang v2.0 - 번역 & 통역 데이터 타입 및 초기 데이터
// React + Vite 웹앱용

export interface Phrase {
  korean: string;
  vietnamese: string;
  pronunciation: string;
}

export type PhraseCategory = 
  | "airport" 
  | "hotel" 
  | "restaurant" 
  | "cafe" 
  | "massage" 
  | "market" 
  | "transport" 
  | "sightseeing" 
  | "emergency";

export interface CategoryInfo {
  id: PhraseCategory;
  title: string;
  icon: string;
}

// 카테고리 정보
export const CATEGORIES: CategoryInfo[] = [
  { id: "airport", title: "공항", icon: "plane" },
  { id: "hotel", title: "호텔", icon: "home" },
  { id: "restaurant", title: "식당", icon: "utensils" },
  { id: "cafe", title: "카페", icon: "coffee" },
  { id: "massage", title: "마사지샵", icon: "heart" },
  { id: "market", title: "시장", icon: "shopping-bag" },
  { id: "transport", title: "교통", icon: "car" },
  { id: "sightseeing", title: "관광지", icon: "camera" },
  { id: "emergency", title: "응급상황", icon: "alert-circle" },
];

// 기본 번역 예시 (API 실패 시 사용)
export const SAMPLE_TRANSLATIONS: Record<string, string> = {
  "안녕하세요": "Xin chào",
  "감사합니다": "Cảm ơn",
  "얼마예요": "Bao nhiêu tiền",
  "맛있어요": "Ngon quá",
  "화장실 어디예요": "Nhà vệ sinh ở đâu",
  "물 주세요": "Cho tôi nước",
  "계산해 주세요": "Tính tiền",
  "도와주세요": "Giúp tôi",
  "죄송합니다": "Xin lỗi",
  "이것 주세요": "Cho tôi cái này",
};

// 상황별 표현 데이터 (9개 카테고리, 각 20개씩)
export const PHRASES_BY_CATEGORY: Record<PhraseCategory, Phrase[]> = {
  airport: [
    { korean: "입국 심사대가 어디예요?", vietnamese: "Quầy nhập cảnh ở đâu?", pronunciation: "꽈이 냡까잉 어 더우?" },
    { korean: "짐 찾는 곳이 어디예요?", vietnamese: "Chỗ lấy hành lý ở đâu?", pronunciation: "쪼 러이 하잉 리 어 더우?" },
    { korean: "택시 타는 곳이 어디예요?", vietnamese: "Bến taxi ở đâu?", pronunciation: "벤 택시 어 더우?" },
    { korean: "환전소가 어디예요?", vietnamese: "Quầy đổi tiền ở đâu?", pronunciation: "꽈이 도이 띠엔 어 더우?" },
    { korean: "유심 살 수 있어요?", vietnamese: "Tôi có thể mua SIM không?", pronunciation: "또이 꼬 테 무아 심 콩?" },
    { korean: "다낭 시내까지 얼마예요?", vietnamese: "Đi trung tâm Đà Nẵng bao nhiêu?", pronunciation: "디 쭝 떰 다낭 바오 니에우?" },
    { korean: "출국장이 어디예요?", vietnamese: "Cổng khởi hành ở đâu?", pronunciation: "꽁 커이 하잉 어 더우?" },
    { korean: "비행기가 연착됐어요?", vietnamese: "Máy bay có bị trễ không?", pronunciation: "마이 바이 꼬 비 째 콩?" },
    { korean: "탑승구가 어디예요?", vietnamese: "Cổng lên máy bay ở đâu?", pronunciation: "꽁 렌 마이 바이 어 더우?" },
    { korean: "여권을 잃어버렸어요", vietnamese: "Tôi bị mất hộ chiếu", pronunciation: "또이 비 맛 호 찌에우" },
    { korean: "짐이 안 나왔어요", vietnamese: "Hành lý của tôi chưa ra", pronunciation: "하잉 리 꾸어 또이 쯔어 라" },
    { korean: "세관 신고할 게 있어요", vietnamese: "Tôi có đồ cần khai báo hải quan", pronunciation: "또이 꼬 도 껀 카이 바오 하이 꽌" },
    { korean: "면세점이 어디예요?", vietnamese: "Cửa hàng miễn thuế ở đâu?", pronunciation: "꾸어 항 미엔 투에 어 더우?" },
    { korean: "ATM이 어디 있어요?", vietnamese: "Máy ATM ở đâu?", pronunciation: "마이 ATM 어 더우?" },
    { korean: "화장실이 어디예요?", vietnamese: "Nhà vệ sinh ở đâu?", pronunciation: "냐 베 씽 어 더우?" },
    { korean: "흡연실이 어디예요?", vietnamese: "Phòng hút thuốc ở đâu?", pronunciation: "퐁 훗 투옥 어 더우?" },
    { korean: "라운지가 어디예요?", vietnamese: "Phòng chờ VIP ở đâu?", pronunciation: "퐁 쩌 VIP 어 더우?" },
    { korean: "충전할 곳이 있어요?", vietnamese: "Có chỗ sạc pin không?", pronunciation: "꼬 쪼 삭 삔 콩?" },
    { korean: "관광 비자예요", vietnamese: "Visa du lịch", pronunciation: "비자 주 릭" },
    { korean: "5일 머물 거예요", vietnamese: "Tôi ở 5 ngày", pronunciation: "또이 어 남 응아이" },
  ],
  hotel: [
    { korean: "체크인 하고 싶어요", vietnamese: "Tôi muốn nhận phòng", pronunciation: "또이 무온 년 퐁" },
    { korean: "체크아웃은 몇 시예요?", vietnamese: "Mấy giờ trả phòng?", pronunciation: "머이 저 짜 퐁?" },
    { korean: "방 열쇠 주세요", vietnamese: "Cho tôi chìa khóa phòng", pronunciation: "쪼 또이 찌아 콰 퐁" },
    { korean: "수건 더 주세요", vietnamese: "Cho tôi thêm khăn", pronunciation: "쪼 또이 템 칸" },
    { korean: "에어컨이 안 돼요", vietnamese: "Máy lạnh không hoạt động", pronunciation: "마이 라잉 콩 호앗 동" },
    { korean: "와이파이 비밀번호가 뭐예요?", vietnamese: "Mật khẩu wifi là gì?", pronunciation: "멋 커우 와이파이 라 지?" },
    { korean: "조식은 몇 시부터예요?", vietnamese: "Mấy giờ có ăn sáng?", pronunciation: "머이 저 꼬 안 상?" },
    { korean: "짐 맡아 주세요", vietnamese: "Giữ hành lý giúp tôi", pronunciation: "쥬 하잉 리 쥽 또이" },
    { korean: "레이트 체크아웃 되나요?", vietnamese: "Có thể trả phòng muộn không?", pronunciation: "꼬 테 짜 퐁 무온 콩?" },
    { korean: "얼리 체크인 되나요?", vietnamese: "Có thể nhận phòng sớm không?", pronunciation: "꼬 테 년 퐁 썸 콩?" },
    { korean: "방을 바꿀 수 있어요?", vietnamese: "Tôi có thể đổi phòng không?", pronunciation: "또이 꼬 테 도이 퐁 콩?" },
    { korean: "뷰 좋은 방으로 주세요", vietnamese: "Cho tôi phòng có view đẹp", pronunciation: "쪼 또이 퐁 꼬 뷰 뎁" },
    { korean: "온수가 안 나와요", vietnamese: "Không có nước nóng", pronunciation: "콩 꼬 느억 농" },
    { korean: "TV가 안 켜져요", vietnamese: "TV không mở được", pronunciation: "티비 콩 머 드억" },
    { korean: "청소해 주세요", vietnamese: "Làm ơn dọn phòng", pronunciation: "람 언 존 퐁" },
    { korean: "청소 안 해도 돼요", vietnamese: "Không cần dọn phòng", pronunciation: "콩 껀 존 퐁" },
    { korean: "수영장이 어디예요?", vietnamese: "Hồ bơi ở đâu?", pronunciation: "호 버이 어 더우?" },
    { korean: "헬스장이 어디예요?", vietnamese: "Phòng gym ở đâu?", pronunciation: "퐁 짐 어 더우?" },
    { korean: "룸서비스 주문할게요", vietnamese: "Tôi muốn gọi room service", pronunciation: "또이 무온 고이 룸 써비스" },
    { korean: "모닝콜 부탁해요", vietnamese: "Làm ơn gọi tôi dậy", pronunciation: "람 언 고이 또이 저이" },
  ],
  restaurant: [
    { korean: "메뉴판 주세요", vietnamese: "Cho tôi xem thực đơn", pronunciation: "쪼 또이 쎔 틱 던" },
    { korean: "추천 메뉴가 뭐예요?", vietnamese: "Món nào ngon?", pronunciation: "몬 나오 응온?" },
    { korean: "이거 주세요", vietnamese: "Cho tôi cái này", pronunciation: "쪼 또이 까이 나이" },
    { korean: "매운 거 빼 주세요", vietnamese: "Không cay", pronunciation: "콩 까이" },
    { korean: "고수 빼 주세요", vietnamese: "Không rau mùi", pronunciation: "콩 라우 무이" },
    { korean: "맛있어요", vietnamese: "Ngon quá", pronunciation: "응온 꽈" },
    { korean: "계산해 주세요", vietnamese: "Tính tiền", pronunciation: "띤 띠엔" },
    { korean: "카드 돼요?", vietnamese: "Có thể trả bằng thẻ không?", pronunciation: "꼬 테 짜 방 테 콩?" },
    { korean: "2명이에요", vietnamese: "Hai người", pronunciation: "하이 응으어이" },
    { korean: "예약했어요", vietnamese: "Tôi đã đặt bàn", pronunciation: "또이 다 닷 반" },
    { korean: "자리 있어요?", vietnamese: "Có chỗ trống không?", pronunciation: "꼬 쪼 쫑 콩?" },
    { korean: "밖에 앉을게요", vietnamese: "Tôi muốn ngồi ngoài", pronunciation: "또이 무온 응오이 응오아이" },
    { korean: "에어컨 있는 곳으로요", vietnamese: "Cho chỗ có máy lạnh", pronunciation: "쪼 쪼 꼬 마이 라잉" },
    { korean: "물 주세요", vietnamese: "Cho tôi nước", pronunciation: "쪼 또이 느억" },
    { korean: "밥 더 주세요", vietnamese: "Cho thêm cơm", pronunciation: "쪼 템 껌" },
    { korean: "소스 더 주세요", vietnamese: "Cho thêm nước chấm", pronunciation: "쪼 템 느억 짬" },
    { korean: "너무 짜요", vietnamese: "Mặn quá", pronunciation: "만 꽈" },
    { korean: "덜 익었어요", vietnamese: "Chưa chín", pronunciation: "쯔어 찐" },
    { korean: "포장해 주세요", vietnamese: "Cho mang về", pronunciation: "쪼 망 베" },
    { korean: "영수증 주세요", vietnamese: "Cho tôi hóa đơn", pronunciation: "쪼 또이 화 던" },
  ],
  cafe: [
    { korean: "아메리카노 주세요", vietnamese: "Cho tôi cà phê đen", pronunciation: "쪼 또이 까 페 뎅" },
    { korean: "아이스로 주세요", vietnamese: "Cho đá", pronunciation: "쪼 다" },
    { korean: "핫으로 주세요", vietnamese: "Cho nóng", pronunciation: "쪼 농" },
    { korean: "설탕 빼 주세요", vietnamese: "Không đường", pronunciation: "콩 드엉" },
    { korean: "연유 커피 주세요", vietnamese: "Cho tôi cà phê sữa", pronunciation: "쪼 또이 까 페 쓰어" },
    { korean: "코코넛 커피 있어요?", vietnamese: "Có cà phê dừa không?", pronunciation: "꼬 까 페 즈어 콩?" },
    { korean: "포장해 주세요", vietnamese: "Cho mang đi", pronunciation: "쪼 망 디" },
    { korean: "여기서 먹을게요", vietnamese: "Ăn tại đây", pronunciation: "안 따이 더이" },
    { korean: "라떼 주세요", vietnamese: "Cho tôi latte", pronunciation: "쪼 또이 라떼" },
    { korean: "카푸치노 주세요", vietnamese: "Cho tôi cappuccino", pronunciation: "쪼 또이 까뿌치노" },
    { korean: "녹차 라떼 주세요", vietnamese: "Cho tôi trà xanh sữa", pronunciation: "쪼 또이 짜 싸잉 쓰어" },
    { korean: "스무디 주세요", vietnamese: "Cho tôi sinh tố", pronunciation: "쪼 또이 씽 또" },
    { korean: "망고 스무디요", vietnamese: "Sinh tố xoài", pronunciation: "씽 또 소아이" },
    { korean: "사이즈 뭐 있어요?", vietnamese: "Có size nào?", pronunciation: "꼬 사이즈 나오?" },
    { korean: "라지 사이즈로요", vietnamese: "Size lớn", pronunciation: "사이즈 런" },
    { korean: "샷 추가해 주세요", vietnamese: "Thêm shot", pronunciation: "템 샷" },
    { korean: "시럽 빼 주세요", vietnamese: "Không siro", pronunciation: "콩 시로" },
    { korean: "우유 바꿀 수 있어요?", vietnamese: "Có thể đổi sữa không?", pronunciation: "꼬 테 도이 쓰어 콩?" },
    { korean: "디저트 뭐 있어요?", vietnamese: "Có món tráng miệng gì?", pronunciation: "꼬 몬 짱 미엥 지?" },
    { korean: "케이크 주세요", vietnamese: "Cho tôi bánh ngọt", pronunciation: "쪼 또이 바잉 응옷" },
  ],
  massage: [
    { korean: "예약했어요", vietnamese: "Tôi đã đặt trước", pronunciation: "또이 다 닷 쯔억" },
    { korean: "전신 마사지 얼마예요?", vietnamese: "Massage toàn thân bao nhiêu?", pronunciation: "맛사지 또안 턴 바오 니에우?" },
    { korean: "1시간으로 주세요", vietnamese: "Cho tôi 1 tiếng", pronunciation: "쪼 또이 못 띠엥" },
    { korean: "더 세게 해 주세요", vietnamese: "Mạnh hơn", pronunciation: "마잉 헌" },
    { korean: "더 약하게 해 주세요", vietnamese: "Nhẹ hơn", pronunciation: "녜 헌" },
    { korean: "여기가 아파요", vietnamese: "Đau ở đây", pronunciation: "다우 어 더이" },
    { korean: "시원해요", vietnamese: "Thoải mái quá", pronunciation: "토아이 마이 꽈" },
    { korean: "팁 드릴게요", vietnamese: "Tôi cho tiền tip", pronunciation: "또이 쪼 띠엔 팁" },
    { korean: "발 마사지 주세요", vietnamese: "Cho tôi massage chân", pronunciation: "쪼 또이 맛사지 쩐" },
    { korean: "얼굴 마사지 있어요?", vietnamese: "Có massage mặt không?", pronunciation: "꼬 맛사지 맛 콩?" },
    { korean: "오일 마사지로요", vietnamese: "Massage dầu", pronunciation: "맛사지 저우" },
    { korean: "타이 마사지로요", vietnamese: "Massage Thái", pronunciation: "맛사지 타이" },
    { korean: "2시간으로 주세요", vietnamese: "Cho tôi 2 tiếng", pronunciation: "쪼 또이 하이 띠엥" },
    { korean: "커플 마사지 되나요?", vietnamese: "Có massage đôi không?", pronunciation: "꼬 맛사지 도이 콩?" },
    { korean: "사우나도 포함이에요?", vietnamese: "Có bao gồm xông hơi không?", pronunciation: "꼬 바오 곰 쏭 허이 콩?" },
    { korean: "목이 많이 뻐근해요", vietnamese: "Cổ tôi rất mỏi", pronunciation: "꼬 또이 럿 모이" },
    { korean: "어깨가 아파요", vietnamese: "Vai tôi đau", pronunciation: "바이 또이 다우" },
    { korean: "허리가 아파요", vietnamese: "Lưng tôi đau", pronunciation: "릉 또이 다우" },
    { korean: "조금만 쉬어도 될까요?", vietnamese: "Tôi có thể nghỉ một chút không?", pronunciation: "또이 꼬 테 응이 못 쭛 콩?" },
    { korean: "물 마실 수 있어요?", vietnamese: "Tôi có thể uống nước không?", pronunciation: "또이 꼬 테 우옹 느억 콩?" },
  ],
  market: [
    { korean: "이거 얼마예요?", vietnamese: "Cái này bao nhiêu tiền?", pronunciation: "까이 나이 바오 니에우 띠엔?" },
    { korean: "너무 비싸요", vietnamese: "Đắt quá", pronunciation: "닷 꽈" },
    { korean: "깎아 주세요", vietnamese: "Giảm giá đi", pronunciation: "잠 자 디" },
    { korean: "현금으로 할게요", vietnamese: "Tôi trả tiền mặt", pronunciation: "또이 짜 띠엔 맛" },
    { korean: "이거 살게요", vietnamese: "Tôi mua cái này", pronunciation: "또이 무아 까이 나이" },
    { korean: "봉투 주세요", vietnamese: "Cho tôi túi", pronunciation: "쪼 또이 뚜이" },
    { korean: "시식해도 돼요?", vietnamese: "Tôi có thể thử không?", pronunciation: "또이 꼬 테 투 콩?" },
    { korean: "더 있어요?", vietnamese: "Còn nữa không?", pronunciation: "꼰 느어 콩?" },
    { korean: "다른 색깔 있어요?", vietnamese: "Có màu khác không?", pronunciation: "꼬 마우 칵 콩?" },
    { korean: "더 큰 사이즈 있어요?", vietnamese: "Có size lớn hơn không?", pronunciation: "꼬 사이즈 런 헌 콩?" },
    { korean: "더 작은 사이즈 있어요?", vietnamese: "Có size nhỏ hơn không?", pronunciation: "꼬 사이즈 뇨 헌 콩?" },
    { korean: "이거 신선해요?", vietnamese: "Cái này tươi không?", pronunciation: "까이 나이 뜨어이 콩?" },
    { korean: "1킬로 주세요", vietnamese: "Cho tôi 1 ký", pronunciation: "쪼 또이 못 끼" },
    { korean: "반만 주세요", vietnamese: "Cho tôi nửa thôi", pronunciation: "쪼 또이 느어 토이" },
    { korean: "선물 포장해 주세요", vietnamese: "Gói quà giúp tôi", pronunciation: "고이 꽈 쥽 또이" },
    { korean: "환불 되나요?", vietnamese: "Có thể hoàn tiền không?", pronunciation: "꼬 테 호안 띠엔 콩?" },
    { korean: "교환 되나요?", vietnamese: "Có thể đổi không?", pronunciation: "꼬 테 도이 콩?" },
    { korean: "세일 중이에요?", vietnamese: "Đang giảm giá à?", pronunciation: "당 잠 자 아?" },
    { korean: "구경만 할게요", vietnamese: "Tôi chỉ xem thôi", pronunciation: "또이 찌 쎔 토이" },
    { korean: "잔돈 없어요", vietnamese: "Tôi không có tiền lẻ", pronunciation: "또이 콩 꼬 띠엔 레" },
  ],
  transport: [
    { korean: "여기로 가 주세요", vietnamese: "Đi đến đây", pronunciation: "디 덴 더이" },
    { korean: "여기서 세워 주세요", vietnamese: "Dừng ở đây", pronunciation: "중 어 더이" },
    { korean: "얼마나 걸려요?", vietnamese: "Mất bao lâu?", pronunciation: "맛 바오 러우?" },
    { korean: "미터기 켜 주세요", vietnamese: "Bật đồng hồ đi", pronunciation: "벗 동 호 디" },
    { korean: "거스름돈 주세요", vietnamese: "Cho tôi tiền thối", pronunciation: "쪼 또이 띠엔 토이" },
    { korean: "이 주소로 가 주세요", vietnamese: "Đi địa chỉ này", pronunciation: "디 디아 찌 나이" },
    { korean: "공항으로 가 주세요", vietnamese: "Đi sân bay", pronunciation: "디 썬 바이" },
    { korean: "호텔로 가 주세요", vietnamese: "Đi khách sạn", pronunciation: "디 칵 산" },
    { korean: "빨리 가 주세요", vietnamese: "Đi nhanh", pronunciation: "디 냥" },
    { korean: "천천히 가 주세요", vietnamese: "Đi chậm thôi", pronunciation: "디 쩜 토이" },
    { korean: "에어컨 켜 주세요", vietnamese: "Bật máy lạnh", pronunciation: "벗 마이 라잉" },
    { korean: "창문 열어 주세요", vietnamese: "Mở cửa sổ", pronunciation: "머 꾸어 쏘" },
    { korean: "여기가 맞아요?", vietnamese: "Đây có đúng không?", pronunciation: "더이 꼬 둥 콩?" },
    { korean: "아직 멀었어요?", vietnamese: "Còn xa không?", pronunciation: "꼰 싸 콩?" },
    { korean: "그랩으로 불렀어요", vietnamese: "Tôi đặt Grab", pronunciation: "또이 닷 그랩" },
    { korean: "오토바이 대여하고 싶어요", vietnamese: "Tôi muốn thuê xe máy", pronunciation: "또이 무온 투에 쎄 마이" },
    { korean: "헬멧 있어요?", vietnamese: "Có mũ bảo hiểm không?", pronunciation: "꼬 무 바오 히엠 콩?" },
    { korean: "기름 넣어야 해요", vietnamese: "Cần đổ xăng", pronunciation: "껀 도 쌍" },
    { korean: "주유소가 어디예요?", vietnamese: "Trạm xăng ở đâu?", pronunciation: "짬 쌍 어 더우?" },
    { korean: "타이어가 펑크 났어요", vietnamese: "Bánh xe bị xẹp", pronunciation: "바잉 쎄 비 쎕" },
  ],
  sightseeing: [
    { korean: "입장권 얼마예요?", vietnamese: "Vé vào cửa bao nhiêu?", pronunciation: "베 바오 꾸어 바오 니에우?" },
    { korean: "사진 찍어도 돼요?", vietnamese: "Có thể chụp ảnh không?", pronunciation: "꼬 테 쭙 아잉 콩?" },
    { korean: "몇 시에 닫아요?", vietnamese: "Mấy giờ đóng cửa?", pronunciation: "머이 저 동 꾸어?" },
    { korean: "가이드 있어요?", vietnamese: "Có hướng dẫn viên không?", pronunciation: "꼬 흐엉 전 비엔 콩?" },
    { korean: "화장실이 어디예요?", vietnamese: "Nhà vệ sinh ở đâu?", pronunciation: "냐 베 씽 어 더우?" },
    { korean: "지도 있어요?", vietnamese: "Có bản đồ không?", pronunciation: "꼬 반 도 콩?" },
    { korean: "여기가 유명해요?", vietnamese: "Chỗ này nổi tiếng à?", pronunciation: "쪼 나이 노이 띠엥 아?" },
    { korean: "사진 찍어 주세요", vietnamese: "Chụp ảnh giúp tôi", pronunciation: "쭙 아잉 쥽 또이" },
    { korean: "케이블카 타는 곳이 어디예요?", vietnamese: "Chỗ đi cáp treo ở đâu?", pronunciation: "쪼 디 깝 째오 어 더우?" },
    { korean: "걸어서 얼마나 걸려요?", vietnamese: "Đi bộ mất bao lâu?", pronunciation: "디 보 맛 바오 러우?" },
    { korean: "셔틀버스 있어요?", vietnamese: "Có xe buýt đưa đón không?", pronunciation: "꼬 쎄 붓 드어 돈 콩?" },
    { korean: "짐 보관소 있어요?", vietnamese: "Có chỗ gửi hành lý không?", pronunciation: "꼬 쪼 귀 하잉 리 콩?" },
    { korean: "음식 반입 가능해요?", vietnamese: "Có thể mang đồ ăn vào không?", pronunciation: "꼬 테 망 도 안 바오 콩?" },
    { korean: "몇 시에 열어요?", vietnamese: "Mấy giờ mở cửa?", pronunciation: "머이 저 머 꾸어?" },
    { korean: "할인 있어요?", vietnamese: "Có giảm giá không?", pronunciation: "꼬 잠 자 콩?" },
    { korean: "아이 입장료 있어요?", vietnamese: "Trẻ em có phải mua vé không?", pronunciation: "째 엠 꼬 파이 무아 베 콩?" },
    { korean: "여기서 수영해도 돼요?", vietnamese: "Có thể bơi ở đây không?", pronunciation: "꼬 테 버이 어 더이 콩?" },
    { korean: "해변이 깨끗해요?", vietnamese: "Bãi biển có sạch không?", pronunciation: "바이 비엔 꼬 삭 콩?" },
    { korean: "일몰이 몇 시예요?", vietnamese: "Mấy giờ hoàng hôn?", pronunciation: "머이 저 호앙 혼?" },
    { korean: "야경이 예뻐요?", vietnamese: "Cảnh đêm có đẹp không?", pronunciation: "까잉 뎀 꼬 뎁 콩?" },
  ],
  emergency: [
    { korean: "도와주세요!", vietnamese: "Giúp tôi!", pronunciation: "쥽 또이!" },
    { korean: "경찰 불러 주세요", vietnamese: "Gọi cảnh sát giúp tôi", pronunciation: "고이 까잉 삿 쥽 또이" },
    { korean: "병원 어디예요?", vietnamese: "Bệnh viện ở đâu?", pronunciation: "벵 비엔 어 더우?" },
    { korean: "약국 어디예요?", vietnamese: "Nhà thuốc ở đâu?", pronunciation: "냐 투옥 어 더우?" },
    { korean: "배가 아파요", vietnamese: "Tôi đau bụng", pronunciation: "또이 다우 붕" },
    { korean: "열이 나요", vietnamese: "Tôi bị sốt", pronunciation: "또이 비 솟" },
    { korean: "머리가 아파요", vietnamese: "Tôi đau đầu", pronunciation: "또이 다우 더우" },
    { korean: "설사해요", vietnamese: "Tôi bị tiêu chảy", pronunciation: "또이 비 띠에우 짜이" },
    { korean: "토할 것 같아요", vietnamese: "Tôi muốn nôn", pronunciation: "또이 무온 논" },
    { korean: "알레르기가 있어요", vietnamese: "Tôi bị dị ứng", pronunciation: "또이 비 지 응" },
    { korean: "지갑을 잃어버렸어요", vietnamese: "Tôi bị mất ví", pronunciation: "또이 비 맛 비" },
    { korean: "핸드폰을 잃어버렸어요", vietnamese: "Tôi bị mất điện thoại", pronunciation: "또이 비 맛 디엔 토아이" },
    { korean: "도둑이야!", vietnamese: "Cướp!", pronunciation: "끄업!" },
    { korean: "대사관에 연락해 주세요", vietnamese: "Liên hệ đại sứ quán giúp tôi", pronunciation: "리엔 헤 다이 쓰 꽌 쥽 또이" },
    { korean: "한국어 하는 사람 있어요?", vietnamese: "Có ai nói tiếng Hàn không?", pronunciation: "꼬 아이 노이 띠엥 한 콩?" },
    { korean: "약 좀 주세요", vietnamese: "Cho tôi thuốc", pronunciation: "쪼 또이 투옥" },
    { korean: "진통제 있어요?", vietnamese: "Có thuốc giảm đau không?", pronunciation: "꼬 투옥 잠 다우 콩?" },
    { korean: "감기약 주세요", vietnamese: "Cho tôi thuốc cảm", pronunciation: "쪼 또이 투옥 깜" },
    { korean: "반창고 있어요?", vietnamese: "Có băng dán không?", pronunciation: "꼬 방 잔 콩?" },
    { korean: "보험 있어요", vietnamese: "Tôi có bảo hiểm", pronunciation: "또이 꼬 바오 히엠" },
  ],
};

// 카테고리 정보 조회
export const getCategoryInfo = (id: PhraseCategory): CategoryInfo | undefined => {
  return CATEGORIES.find(cat => cat.id === id);
};

// 카테고리별 표현 조회
export const getPhrasesByCategory = (category: PhraseCategory): Phrase[] => {
  return PHRASES_BY_CATEGORY[category] || [];
};

// 번역 API 엔드포인트 (무료 Google Translate)
export const TRANSLATE_API = "https://translate.googleapis.com/translate_a/single";
