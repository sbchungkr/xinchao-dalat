import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export const APP_TOUR_FLAG = "xinchao_tour_start";

export function startAppTour() {
  const driverObj = driver({
    showProgress: true,
    nextBtnText: "다음 →",
    prevBtnText: "← 이전",
    doneBtnText: "완료 ✓",
    progressText: "{{current}} / {{total}}",
    allowClose: true,
    overlayOpacity: 0.6,
    stagePadding: 6,
    popoverOffset: 10,
    steps: [
      {
        popover: {
          title: "🌟 씬짜오 다낭 앱 투어",
          description: "다낭 여행에 필요한 모든 기능을 화면에서 직접 안내합니다. 다음 버튼을 눌러 시작하세요!",
          side: "over",
          align: "center",
        },
      },
      {
        element: "[data-testid='dashboard-grid']",
        popover: {
          title: "📱 메인 기능 카드 8개",
          description: "체크리스트·날씨·환율·여행도우미·관광코스·핫플레이스·게시판·비즈니스 문의. 원하는 카드를 탭하면 해당 기능으로 바로 이동합니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(1)",
        popover: {
          title: "✅ 사전여행 체크리스트",
          description: "여권·비자·항공권·숙박·환전 등 출발 전 준비물을 항목별로 체크하세요. 로그인 시 모든 기기에서 자동 동기화됩니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(2)",
        popover: {
          title: "🌤 실시간 날씨",
          description: "다낭 현지 실시간 기온·습도·강수 확률을 확인하세요. 시간대별·주간 예보로 여행 일정을 미리 준비할 수 있습니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(3)",
        popover: {
          title: "💱 환율/환전/ATM",
          description: "원-동(KRW↔VND) 실시간 환율 조회 및 즉시 계산. 다낭 현지 환전소 위치·ATM 정보, 환전 수수료 절약 팁도 함께 제공됩니다.",
          side: "bottom",
          align: "center",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(4)",
        popover: {
          title: "💡 다낭여행 도우미",
          description: "일정표 만들기, 현지 소통카드(베트남어 번역), 공항 입국 팁, 긴급 상황 대처법까지 여행 전 과정을 도와드립니다.",
          side: "left",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(5)",
        popover: {
          title: "📍 다낭 필수 관광코스",
          description: "다낭·호이안 필수 명소를 코스별로 정리했습니다. 바나힐·미케비치·호이안 구시가지 등 인기 스팟을 효율적으로 둘러보세요.",
          side: "left",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(6)",
        popover: {
          title: "🏢 다낭 핫플레이스",
          description: "한인 업소(식당·마사지·마트·병원 등)와 베트남 현지 업소를 카테고리별로 탐색. 영업 중인 업소는 초록색으로 표시됩니다.",
          side: "left",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(7)",
        popover: {
          title: "📋 공지/뉴스/게시판",
          description: "공관 공지, 다낭 현지 뉴스, 자유게시판·질문 답변·맛집 후기 등 커뮤니티를 이용하세요. 프리미엄 회원은 더 많은 콘텐츠를 이용할 수 있습니다.",
          side: "top",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(8)",
        popover: {
          title: "💼 비즈니스 문의",
          description: "업소 입점 문의·광고·협업 제안·앱 개선 제보·긴급 공지 요청을 보내실 수 있습니다.",
          side: "top",
          align: "start",
        },
      },
      {
        element: "[data-testid='button-menu']",
        popover: {
          title: "☰ 전체 메뉴",
          description: "상단 좌측 메뉴를 누르면 앱의 모든 기능 목록이 펼쳐집니다. 통번역·커뮤니티·설정 등 하단 탭에 없는 기능도 여기서 바로 접근할 수 있습니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='tab-검색']",
        popover: {
          title: "🔍 검색",
          description: "업소 이름·카테고리·지역 키워드로 빠르게 검색하세요. 가장 빠르게 원하는 장소를 찾는 방법입니다.",
          side: "top",
          align: "center",
        },
      },
      {
        element: "[data-testid='nav-bottom-tabs']",
        popover: {
          title: "🧭 하단 네비게이션",
          description: "내 리스트·검색·홈·통번역·설정 5개 탭으로 핵심 기능에 바로 접근하세요. '내 리스트'에 저장한 업소·명소를 언제든 확인할 수 있습니다.",
          side: "top",
          align: "center",
        },
      },
    ],
    onDestroyStarted: () => {
      driverObj.destroy();
    },
  });

  driverObj.drive();
}
