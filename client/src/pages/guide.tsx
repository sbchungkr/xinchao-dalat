import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, DollarSign, CheckSquare, Calendar, Heart, MessageSquare, ChevronRight, BookOpen, MapPin, ArrowRight, Play } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { APP_TOUR_FLAG } from "@/lib/app-tour";

function PhoneScreenshot({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (failed) return null;
  return (
    <div className="flex justify-center" data-testid="guide-phone-screenshot">
      <div className="relative rounded-[22px] overflow-hidden shadow-xl bg-[#111]" style={{ width: 160, border: "3px solid #1a1a1a" }}>
        {/* 상단 상태바 */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#111]">
          <span className="text-white text-[8px] font-semibold">9:41</span>
          <div className="flex items-center gap-0.5">
            <div className="flex gap-[1.5px] items-end" style={{ height: 10 }}>
              {[0.4, 0.6, 0.8, 1].map((h, i) => (
                <div key={i} className="w-[2.5px] bg-white rounded-sm" style={{ height: `${h * 10}px` }} />
              ))}
            </div>
            <div className="w-4 h-2.5 border border-white rounded-[2px] flex items-center px-0.5 ml-1">
              <div className="flex-1 h-full bg-white rounded-[1px]" />
            </div>
          </div>
        </div>
        {/* 스크린샷 */}
        <img
          src={src}
          alt={alt}
          className="w-full block"
          onError={() => setFailed(true)}
          loading="lazy"
        />
        {/* 홈 인디케이터 */}
        <div className="flex justify-center py-2 bg-white dark:bg-[#111]">
          <div className="w-10 h-[3px] rounded-full bg-gray-300" />
        </div>
      </div>
    </div>
  );
}

const tabs = [
  {
    id: "places",
    label: "업소 찾기",
    icon: Search,
    color: "#5DBDBD",
    href: "/places",
    hrefLabel: "업소 찾기 바로가기",
    image: "/guide-images/places.jpg",
    steps: [
      {
        title: "카테고리 선택",
        image: "/guide-images/places.jpg",
        desc: "홈 화면에서 원하는 카테고리(한인업소·베트남업소)를 선택하세요. 식당, 마사지, 마트 등 다양한 업종으로 분류되어 있습니다.",
      },
      {
        title: "업소 목록 탐색",
        image: "/guide-images/places.jpg",
        desc: "카테고리 진입 후 업소 카드를 스크롤하며 살펴보세요. 영업 중인 업소는 초록색, 영업 종료는 빨간색 표시로 쉽게 확인할 수 있습니다.",
      },
      {
        title: "상세 정보 확인 및 저장",
        image: "/guide-images/places-detail.jpg",
        desc: "업소를 탭하면 주소·전화번호·영업시간을 확인할 수 있습니다. 하트 버튼을 눌러 '내 리스트'에 저장해두세요.",
      },
    ],
  },
  {
    id: "currency",
    label: "환율 계산",
    icon: DollarSign,
    color: "#4CAF82",
    href: "/currency",
    hrefLabel: "환율 계산 바로가기",
    image: "/guide-images/currency.jpg",
    steps: [
      {
        title: "환율 탭으로 이동",
        image: "/guide-images/currency.jpg",
        desc: "홈 화면 하단 '통·번역' 탭 또는 메뉴에서 '환율 계산'을 선택하세요. 실시간 원-동(KRW↔VND) 환율이 자동으로 표시됩니다.",
      },
      {
        title: "금액 입력",
        image: "/guide-images/currency.jpg",
        desc: "원화 또는 동화 중 하나의 금액을 입력하면 반대쪽 금액이 자동으로 계산됩니다. 환전 수수료를 고려한 참고 금액도 함께 표시됩니다.",
      },
      {
        title: "환율 정보 확인",
        image: "/guide-images/currency.jpg",
        desc: "은행별 환율 비교, 달랏 현지 환전소 위치 정보, 환전 팁까지 한 페이지에서 확인하세요.",
      },
    ],
  },
  {
    id: "checklist",
    label: "여행 체크리스트",
    icon: CheckSquare,
    color: "#F59E0B",
    href: "/checklist",
    hrefLabel: "체크리스트 바로가기",
    image: "/guide-images/checklist.jpg",
    steps: [
      {
        title: "체크리스트 열기",
        image: "/guide-images/checklist.jpg",
        desc: "홈 화면 또는 설정 메뉴에서 '여행 체크리스트'를 선택하세요. 여권·비자·항공권 등 달랏 여행에 필요한 필수 준비물이 정리되어 있습니다.",
      },
      {
        title: "항목 체크",
        image: "/guide-images/checklist.jpg",
        desc: "준비가 완료된 항목을 탭하여 체크하세요. 상단 진행바로 전체 준비 현황을 한눈에 파악할 수 있으며, 서버에 자동 저장됩니다.",
      },
      {
        title: "메모 & 항공편 조회",
        image: "/guide-images/checklist.jpg",
        desc: "하단 메모란에 개인 준비물을 자유롭게 기록하세요. 인천공항 실시간 출발 현황 iframe도 바로 확인 가능합니다.",
      },
    ],
  },
  {
    id: "itinerary",
    label: "일정표",
    icon: Calendar,
    color: "#8B5CF6",
    href: "/itinerary",
    hrefLabel: "일정표 바로가기",
    image: "/guide-images/itinerary.jpg",
    steps: [
      {
        title: "일정표 만들기",
        image: "/guide-images/itinerary.jpg",
        desc: "일정표 메뉴에서 '새 일정 만들기'를 선택하고, 여행 시작일·종료일을 설정하세요. 프리미엄 회원은 추천 템플릿을 바탕으로 빠르게 시작할 수 있습니다.",
      },
      {
        title: "일정 추가",
        image: "/guide-images/itinerary.jpg",
        desc: "날짜별로 방문할 장소, 식당, 액티비티를 자유롭게 추가하세요. 업소 상세 페이지에서 '일정에 추가' 버튼을 눌러 바로 연동할 수도 있습니다.",
      },
      {
        title: "저장 & 공유",
        image: "/guide-images/itinerary.jpg",
        desc: "일정표는 서버에 자동 저장되어 다른 기기에서도 동일하게 확인됩니다. 완성된 일정을 PDF 또는 링크로 동행자와 공유하세요.",
      },
    ],
  },
  {
    id: "mylist",
    label: "내 리스트",
    icon: Heart,
    color: "#EF4444",
    href: "/my-list",
    hrefLabel: "내 리스트 바로가기",
    image: "/guide-images/mylist.jpg",
    steps: [
      {
        title: "업소 저장",
        image: "/guide-images/places-detail.jpg",
        desc: "업소 카드나 상세 페이지의 하트(♥) 버튼을 탭하면 내 리스트에 저장됩니다. 로그인 후에는 서버에 저장되어 어느 기기에서나 동기화됩니다.",
      },
      {
        title: "리스트 관리",
        image: "/guide-images/mylist.jpg",
        desc: "하단 탭 '내 리스트'에서 저장한 업소 목록을 확인하세요. 카테고리별로 필터링하거나 메모를 추가해 더 체계적으로 관리할 수 있습니다.",
      },
      {
        title: "업소 바로 이동",
        image: "/guide-images/places-detail.jpg",
        desc: "리스트에서 업소를 탭하면 상세 페이지로 바로 이동합니다. 전화 걸기, 지도 보기, 공유하기 기능도 상세 페이지에서 바로 사용하세요.",
      },
    ],
  },
  {
    id: "community",
    label: "커뮤니티",
    icon: MessageSquare,
    color: "#3B82F6",
    href: "/community",
    hrefLabel: "커뮤니티 바로가기",
    image: "/guide-images/community.jpg",
    steps: [
      {
        title: "커뮤니티 탭 선택",
        image: "/guide-images/community.jpg",
        desc: "하단 내비게이션 또는 홈 화면에서 '커뮤니티'를 선택하세요. 자유게시판, 질문/답변, 맛집 후기 등 다양한 게시판이 마련되어 있습니다.",
      },
      {
        title: "게시글 읽기 & 반응",
        image: "/guide-images/community-board.jpg",
        desc: "달랏 여행 정보, 꿀팁, 현지 후기를 읽고 좋아요와 댓글로 소통하세요. 최신 순·인기 순으로 정렬해 원하는 정보를 빠르게 찾을 수 있습니다.",
      },
      {
        title: "질문 & 정보 공유",
        image: "/guide-images/community-board.jpg",
        desc: "'글쓰기' 버튼을 눌러 달랏 여행 중 궁금한 점을 질문하거나 유용한 정보를 공유하세요. 현지 거주자와 선배 여행자들이 빠르게 답변해드립니다.",
      },
    ],
  },
];

export default function Guide() {
  const [activeTab, setActiveTab] = useState("places");
  const { primaryColor } = useTheme();
  const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];
  const [, navigate] = useLocation();

  function startTour() {
    localStorage.setItem(APP_TOUR_FLAG, "0");
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#1A1A1A] pb-24">
      <PageHeader
        title="앱 사용 가이드"
        subtitle="씬짜오 달랏, 이렇게 사용하세요"
        icon={BookOpen}
      />

      <main className="max-w-lg lg:max-w-2xl mx-auto px-4 py-5">
        {/* 히어로 섹션 */}
        <div
          className="rounded-2xl p-5 mb-4 text-white shadow-md"
          style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}cc 100%)` }}
          data-testid="guide-hero"
        >
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-xs font-medium mb-3">
            <MapPin className="w-3 h-3" />
            앱 사용 가이드
          </span>
          <h1 className="text-xl font-bold leading-snug mb-4">
            달랏여행의 모든것,<br />씬짜오 달랏
          </h1>
          <button
            onClick={startTour}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white font-semibold text-sm border-0 transition-opacity hover:opacity-90 active:opacity-80"
            style={{ color: primaryColor }}
            data-testid="button-start-tour"
          >
            <Play className="w-4 h-4 fill-current" />
            씬짜오 달랏 앱 투어시작
          </button>
        </div>

        {/* 탭 네비게이션 */}
        <div
          className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide"
          style={{ scrollbarWidth: "none" }}
          data-testid="guide-tab-nav"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-shrink-0 flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 transition-all bg-white dark:bg-[#2A2C2E]"
                style={{
                  borderColor: isActive ? tab.color : "transparent",
                  backgroundColor: isActive ? `${tab.color}15` : undefined,
                }}
                data-testid={`tab-${tab.id}`}
              >
                <Icon
                  className="w-5 h-5"
                  style={{ color: isActive ? tab.color : "#999999" }}
                />
                <span
                  className="text-xs font-medium whitespace-nowrap"
                  style={{ color: isActive ? tab.color : "#888888" }}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 탭 콘텐츠 */}
        <div
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          data-testid="guide-tab-content"
        >
          {/* 탭 헤더 */}
          <div
            className="px-5 py-4 flex items-center gap-3"
            style={{ backgroundColor: `${currentTab.color}18` }}
          >
            {(() => {
              const Icon = currentTab.icon;
              return (
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: currentTab.color }}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
              );
            })()}
            <div>
              <h2
                className="text-base font-bold"
                style={{ color: currentTab.color }}
              >
                {currentTab.label}
              </h2>
              <p className="text-xs text-[#888888] dark:text-[#AAAAAA]">
                3단계로 빠르게 시작하기
              </p>
            </div>
          </div>

          {/* 단계별 설명 (스크린샷 위, 설명 아래) */}
          <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {currentTab.steps.map((step, idx) => (
              <div key={idx} className="px-5 py-5" data-testid={`guide-step-${idx + 1}`}>
                {/* 번호 + 타이틀 */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white"
                    style={{ backgroundColor: currentTab.color }}
                  >
                    {idx + 1}
                  </div>
                  <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {step.title}
                  </p>
                </div>
                {/* 폰 스크린샷 (설명 위) */}
                <div className="mb-3">
                  <PhoneScreenshot
                    src={step.image ?? currentTab.image}
                    alt={`${currentTab.label} ${idx + 1}단계 화면`}
                  />
                </div>
                {/* 설명 */}
                <p className="text-sm text-[#666666] dark:text-[#AAAAAA] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* 바로가기 버튼 */}
          <div className="px-5 pb-5">
            <Link href={currentTab.href}>
              <button
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-medium border-0 transition-opacity hover:opacity-90"
                style={{ backgroundColor: currentTab.color }}
                data-testid="guide-goto-button"
              >
                {currentTab.hrefLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>

        {/* 하단 안내 */}
        <div className="mt-5 p-4 bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${primaryColor}20` }}
            >
              <MessageSquare className="w-4 h-4" style={{ color: primaryColor }} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">
                궁금한 점이 있으신가요?
              </p>
              <p className="text-xs text-[#666666] dark:text-[#AAAAAA] leading-relaxed mb-2">
                커뮤니티 질문/답변 게시판에 남겨주시면 현지 거주자와 선배 여행자들이 빠르게 답변해드립니다.
              </p>
              <Link href="/community">
                <button
                  className="flex items-center gap-1 text-xs font-medium border-0"
                  style={{ color: primaryColor }}
                  data-testid="guide-community-link"
                >
                  커뮤니티 바로가기
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
