import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export const APP_TOUR_FLAG = "xinchao_tour_start";
export const TOUR_PAGE_KEY = "xinchao_tour_page";

export interface TourPageState {
  path: string;
  title: string;
  description: string;
  nextHomeStep: number;
}

const FEATURE_STEP_PAGES: Record<number, Omit<TourPageState, "nextHomeStep">> = {
  2: { path: "/checklist",       title: "✅ 사전여행 체크리스트", description: "항목을 탭해 준비물을 체크하세요. 진행바로 전체 현황을 한눈에 파악할 수 있으며 서버에 자동 저장됩니다." },
  3: { path: "/weather",         title: "🌤 실시간 날씨",        description: "다낭 현재 기온·체감온도·강수 확률을 확인하세요. 시간대별·주간 예보로 여행 일정을 미리 준비하세요." },
  4: { path: "/currency",        title: "💱 환율/환전/ATM",       description: "원화·동화·달러 금액을 입력하면 실시간으로 환전금액이 계산됩니다. 현지 환전소의 실시간 환전율과 환전소 위치, 트래블 카드, ATM 정보도 확인하세요." },
  5: { path: "/travel-tips",     title: "💡 다낭여행 도우미",     description: "일정표, 소통카드(베트남어 번역), 공항 입국 팁, 긴급 상황 가이드를 모두 이곳에서 확인하세요." },
  6: { path: "/spots",           title: "📍 다낭 필수 관광코스",  description: "다낭·호이안 필수 명소를 코스별로 정리했습니다. 바나힐·미케비치·호이안 구시가지를 효율적으로 둘러보세요." },
  7: { path: "/places",          title: "🏢 다낭 핫플레이스",     description: "한인·베트남 업소를 카테고리별로 탐색하세요. 업소별 영업여부, 공지사항이나 이벤트, 쿠폰등을 확인할 수 있습니다. 방문을 원하는 업소는 찜버튼으로 내 리스트에 저장하세요." },
  8: { path: "/premium",         title: "📋 공지/뉴스/게시판",    description: "공관 공지, 현지 뉴스, 자유게시판·질문 답변을 이용하세요. 프리미엄 회원은 더 많은 콘텐츠를 이용할 수 있습니다." },
  9: { path: "/business-inquiry",title: "💼 비즈니스 문의",       description: "업소 입점 문의, 광고, 협업 제안, 앱 개선 제보를 여기서 보내주세요." },
};

export const FIRST_TOUR_KEY = "xinchao_first_tour_done";

export function startAppTour(navigate: (path: string) => void, primaryColor = "#5DBDBD", startFromStep = 0) {
  document.documentElement.style.setProperty("--driver-tour-color", primaryColor);
  const driverObj = driver({
    showProgress: true,
    nextBtnText: "다음 →",
    prevBtnText: "← 이전",
    doneBtnText: "완료 ✓",
    progressText: "{{current}} / {{total}}",
    allowClose: true,
    overlayOpacity: 0.7,
    stagePadding: 6,
    popoverOffset: 10,
    onNextClick: (_el, _step, { driver: d }) => {
      const idx = d.getActiveIndex() ?? -1;
      const feature = FEATURE_STEP_PAGES[idx];
      if (feature) {
        localStorage.setItem(TOUR_PAGE_KEY, JSON.stringify({
          ...feature,
          nextHomeStep: idx + 1,
        } satisfies TourPageState));
        driverObj.destroy();
        navigate(feature.path);
      } else {
        driverObj.moveNext();
      }
    },
    onDestroyStarted: () => {
      driverObj.destroy();
    },
    steps: [
      {
        popover: {
          title: "🌟 씬짜오 다낭 앱 투어",
          description: "다낭 여행에 필요한 모든 기능을 화면에서 직접 안내합니다. 각 카드를 실제로 보여드릴게요!",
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
        element: "[data-testid='dashboard-grid'] > a:nth-child(1)",
        popover: {
          title: "✅ 사전여행 체크리스트",
          description: "여권·비자·항공권·숙박·환전 등 출발 전 준비물을 항목별로 체크하세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(2)",
        popover: {
          title: "🌤 실시간 날씨",
          description: "다낭 현지 실시간 기온·습도·강수 확률을 확인하세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "bottom",
          align: "end",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(3)",
        popover: {
          title: "💱 환율/환전/ATM",
          description: "원화·동화·달러 금액을 입력하면 실시간으로 환전금액이 계산됩니다. 현지 환전소의 실시간 환전율과 환전소 위치, 트래블카드, ATM 정보도 확인하세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(4)",
        popover: {
          title: "💡 다낭여행 도우미",
          description: "일정표, 소통카드(베트남어 번역), 공항 입국 팁, 긴급 상황 대처법을 여기서 모두 확인하세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "bottom",
          align: "end",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(5)",
        popover: {
          title: "📍 다낭 필수 관광코스",
          description: "다낭·호이안 필수 명소를 코스별로 정리했습니다. 바나힐·미케비치·호이안 구시가지를 효율적으로 둘러보세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "top",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(6)",
        popover: {
          title: "🏢 다낭 핫플레이스",
          description: "한인 업소(식당·마사지·카페·마트·병원 등)와 베트남 현지 업소를 카테고리별로 탐색할 수 있습니다.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "top",
          align: "end",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(7)",
        popover: {
          title: "📋 공지/뉴스/게시판",
          description: "공관공지, 현지뉴스, 자유게시판, 질문답변등 게시판기능을 이용해 보세요.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "top",
          align: "start",
        },
      },
      {
        element: "[data-testid='dashboard-grid'] > a:nth-child(8)",
        popover: {
          title: "💼 비즈니스 문의",
          description: "업소 입점 문의·광고·협업 제안·앱 개선 제보·긴급 공지 요청을 보내실 수 있습니다.\n\n다음을 누르면 실제 화면으로 이동합니다! →",
          side: "top",
          align: "end",
        },
      },
      {
        element: "[data-testid='button-menu']",
        popover: {
          title: "☰ 전체 메뉴",
          description: "상단 좌측 메뉴를 누르면 회원정보, 예약확인, 내 문의내역, 설정등 앱의 기능 목록이 펼쳐집니다.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "[data-testid='nav-bottom-tabs']",
        popover: {
          title: "🧭 하단 네비게이션",
          description: "내 리스트·검색·홈·통번역·설정 5개 탭으로 핵심 기능에 바로 접근하세요.",
          side: "top",
          align: "center",
        },
      },
      {
        element: "[data-testid='tab-내 리스트']",
        popover: {
          title: "❤️ 내 리스트",
          description: "하트(찜) 버튼으로 저장한 업소·명소를 언제든 확인할 수 있습니다. 저장 목록을 카테고리별로 관리하세요.",
          side: "top",
          align: "start",
        },
      },
      {
        element: "[data-testid='tab-검색']",
        popover: {
          title: "🔍 검색",
          description: "업소 이름·카테고리·지역 이나 게시판의 내용을 빠르게 검색하실 수 있습니다.",
          side: "top",
          align: "center",
        },
      },
      {
        element: "[data-testid='tab-통·번역']",
        popover: {
          title: "🌐 통·번역",
          description: "한국어↔베트남어 실시간 번역. 현지에서 소통이 어려울 때 바로 번역해보세요. 소통카드로 자주 쓰는 문장도 빠르게 활용하세요.",
          side: "top",
          align: "end",
        },
      },
      {
        popover: {
          title: "🎉 앱 투어 완료!",
          description: "앱 투어를 모두 마쳤습니다.\n씬짜오 다낭앱이 즐거운 다낭여행의 파트너가 되길 바랍니다.",
          side: "over",
          align: "center",
        },
      },
    ],
  });

  driverObj.drive(startFromStep);
}
