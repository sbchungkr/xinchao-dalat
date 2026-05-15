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
    stagePadding: 8,
    popoverOffset: 10,
    steps: [
      {
        popover: {
          title: "🌟 씬짜오 다낭 인터랙티브 투어",
          description: "앱의 주요 기능을 직접 화면에서 안내해드립니다. 다음 버튼을 눌러 시작하세요!",
          side: "over",
          align: "center",
        },
      },
      {
        element: "[data-testid='dashboard-grid']",
        popover: {
          title: "📱 주요 기능 카드",
          description: "체크리스트, 날씨, 환율, 업소 찾기 등 여행에 필요한 모든 기능이 여기 있습니다. 카드를 탭하면 해당 기능으로 바로 이동합니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(1)",
        popover: {
          title: "✅ 사전여행 체크리스트",
          description: "여권·비자·항공권 등 다낭 여행 필수 준비물을 체크하세요. 로그인하면 모든 기기에서 동기화됩니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(3)",
        popover: {
          title: "💱 환율/환전/ATM",
          description: "실시간 원-동 환율을 확인하고 금액을 바로 계산하세요. 다낭 현지 ATM 위치 정보도 함께 제공됩니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > div:nth-child(6)",
        popover: {
          title: "🏢 다낭 핫플레이스",
          description: "한인 업소와 베트남 현지 업소를 카테고리별로 탐색하세요. 영업 중인 업소를 초록색으로 바로 확인할 수 있습니다.",
          side: "left",
          align: "start",
        },
      },
      {
        element: "[data-testid='button-menu']",
        popover: {
          title: "☰ 전체 메뉴",
          description: "왼쪽 상단 메뉴 버튼을 누르면 모든 기능 목록을 볼 수 있습니다. 일정표, 커뮤니티, 여행 팁 등 더 많은 기능이 있습니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='tab-검색']",
        popover: {
          title: "🔍 빠른 검색",
          description: "하단 검색 탭에서 업소 이름이나 카테고리를 직접 검색하세요. 원하는 정보를 가장 빠르게 찾는 방법입니다.",
          side: "top",
          align: "center",
        },
      },
      {
        element: "[data-testid='nav-bottom-tabs']",
        popover: {
          title: "🧭 하단 네비게이션",
          description: "내 리스트·검색·홈·통번역·설정, 5개 탭으로 앱의 핵심 기능에 바로 접근하세요.",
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
