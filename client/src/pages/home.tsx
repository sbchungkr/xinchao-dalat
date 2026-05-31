import { useState, useEffect, useRef } from "react";
import { startAppTour, APP_TOUR_FLAG, FIRST_TOUR_KEY } from "@/lib/app-tour";
import { 
  CheckSquare, 
  Cloud, 
  CreditCard, 
  Smartphone, 
  MapPin, 
  Building2,
  Lightbulb,
  Crown,
  Briefcase,
  Menu,
  Search,
  Settings,
  Bell,
  QrCode,
  X,
  BookOpen,
  ChevronRight
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DashboardCard } from "@/components/dashboard-card";
import { HeroBanner } from "@/components/hero-banner";
import { WeatherSubtitle } from "@/components/weather-subtitle";
import { AiChatWidget } from "@/components/ai-chat-widget";
import { useTheme } from "@/components/theme-provider";
import { SlideMenu } from "@/components/slide-menu";
import { useAuth } from "@/hooks/use-auth";

import { AnnouncementPopup } from "@/components/announcement-popup";
import { WeatherTrendPreview } from "@/components/weather-trend-preview";
import mangoLogo from "@/assets/mango-logo.png";
import checklistImage from "@assets/thumbnails/thumb_01_1768683552434_thumb.webp";
import weatherImage from "@assets/thumbnails/다운로드_1768686176845_thumb.webp";
import currencyImage from "@assets/thumbnails/Vietnamese-Currency-1_1768687843245_thumb.webp";
import landmarksImage from "@assets/thumbnails/b4a12d1d608341cf8f3cfca61fd751a4_1768683413920_thumb.webp";
import tipsImage from "@assets/thumbnails/travel_planning_map__f5f388b7_thumb.webp";
import hotplacesImage from "@/assets/images/danang-hotplace.jpg";
import premiumImage from "@assets/thumbnails/premium_1768685864477_thumb.webp";
import businessImage from "@assets/thumbnails/image_1768686537346_thumb.webp";

const slogans = [
  "다낭여행, 이거 하나면 끝!",
  "당신의 똑똑한 다낭여행 파트너",
  "다낭 여행의 모든것",
  "쉽고 편한 다낭여행의 시작",
  "내 손안의 스마트한 여행가이드"
];

const dashboardCards = [
  {
    title: "사전여행 체크리스트",
    subtitle: "사전여행체크",
    icon: CheckSquare,
    href: "/checklist",
    image: checklistImage
  },
  {
    title: "실시간 날씨",
    subtitle: "",
    icon: Cloud,
    href: "/weather",
    useWeatherSubtitle: true,
    image: weatherImage
  },
  {
    title: "환율/환전/ATM",
    subtitle: "실시간환율/환전소/ATM",
    icon: CreditCard,
    href: "/currency",
    image: currencyImage
  },
  {
    title: "다낭여행 도우미",
    subtitle: "일정표/소통카드/공항입국팁/긴급상황",
    icon: Lightbulb,
    href: "/travel-tips",
    image: tipsImage,
    imageHeight: "h-20"
  },
  {
    title: "다낭 필수 관광코스",
    subtitle: "다낭/호이안 필수 관광코스",
    icon: MapPin,
    href: "/spots",
    image: landmarksImage
  },
  {
    title: "다낭 핫플레이스",
    subtitle: "호텔/식당/카페/마사지/기타",
    icon: Building2,
    href: "/places",
    titleStyle: "themed" as const,
    image: hotplacesImage
  },
  {
    title: "공지/뉴스/게시판",
    subtitle: "공관공지/뉴스/게시판",
    icon: Crown,
    href: "/premium",
    image: premiumImage
  },
  {
    title: "비즈니스 문의/제안/제보/긴급공지요청",
    subtitle: "입점문의/광고/협업/제안",
    icon: Briefcase,
    href: "/business-inquiry",
    image: businessImage
  }
];

const rotatingTitles = [
  { main: "XinChao DaNang", sub: "씬짜오 다낭" },
  { main: "씬짜오 다낭", sub: "XinChao DaNang" },
];

interface Notification {
  id: string;
  isRead: boolean;
}


const GUIDE_BANNER_KEY = "guide_banner_dismissed_at";
const GUIDE_BANNER_DAYS = 30;

const GUIDE_BANNER_MESSAGE = { title: "앱 사용 가이드", subtitle: "씬짜오 다낭 100% 활용법 보기" };

function shouldShowGuideBanner(): boolean {
  const raw = localStorage.getItem(GUIDE_BANNER_KEY);
  if (!raw) return true;
  const dismissedAt = parseInt(raw, 10);
  if (isNaN(dismissedAt)) return true;
  const daysSince = (Date.now() - dismissedAt) / (1000 * 60 * 60 * 24);
  return daysSince >= GUIDE_BANNER_DAYS;
}

export default function Home() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [sloganIndex, setSloganIndex] = useState(0);
  const [titleIndex, setTitleIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isSlideMenuOpen, setIsSlideMenuOpen] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showGuideBanner, setShowGuideBanner] = useState(() => shouldShowGuideBanner());

  function trackBannerEvent(eventType: string) {
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      keepalive: true,
      body: JSON.stringify({ eventType }),
    }).catch(() => {});
  }

  function dismissGuideBanner(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    trackBannerEvent("guide_banner_dismiss");
    localStorage.setItem(GUIDE_BANNER_KEY, Date.now().toString());
    setShowGuideBanner(false);
  }
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      
      setTimeout(() => {
        setSloganIndex((prev) => (prev + 1) % slogans.length);
        setTitleIndex((prev) => (prev + 1) % rotatingTitles.length);
        
        setTimeout(() => {
          setIsVisible(true);
        }, 50);
      }, 800);
    }, 5000 + 800 + 800);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const flag = localStorage.getItem(APP_TOUR_FLAG);
    if (flag === null) return;
    localStorage.removeItem(APP_TOUR_FLAG);
    const startStep = parseInt(flag, 10);
    const step = isNaN(startStep) ? 0 : startStep;
    const timer = setTimeout(() => {
      startAppTour(navigate, primaryColor, step);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (localStorage.getItem(FIRST_TOUR_KEY)) return;
    localStorage.setItem(FIRST_TOUR_KEY, "1");
    const timer = setTimeout(() => {
      startAppTour(navigate, primaryColor, 0);
    }, 1200);
    return () => clearTimeout(timer);
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      {/* Slide Menu */}
      <SlideMenu isOpen={isSlideMenuOpen} onClose={() => setIsSlideMenuOpen(false)} />

      {/* Header with hamburger menu and search */}
      <header className="relative py-3 flex items-center border-b border-[#E0E0E0] dark:border-[#404244]" style={{ backgroundColor: primaryColor }}>
        {/* 햄버거 — 좌측 여백 최소화 */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="flex-none h-10 w-10 ml-1 text-white hover:bg-white/20 rounded-full" 
          data-testid="button-menu"
          onClick={() => setIsSlideMenuOpen(true)}
        >
          <Menu className="!w-5 !h-5" strokeWidth={3} />
        </Button>

        {/* 타이틀 — 절대 위치로 진정한 가운데 정렬 (텍스트만 정중앙) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div 
            className="relative flex items-center justify-center transition-opacity duration-700 ease-in-out"
            style={{ opacity: isVisible ? 1 : 0 }}
          >
            <img src={mangoLogo} alt="XinChao DaNang" className="absolute -left-8 w-6 h-6 sm:w-7 sm:h-7 object-contain rounded-full" />
            <h1 
              className="text-xl sm:text-2xl font-bold text-white tracking-tight" 
              data-testid="text-app-title"
            >
              {rotatingTitles[titleIndex].main}
            </h1>
          </div>
          <p 
            className="italic transition-opacity duration-700 ease-in-out"
            style={{ 
              fontSize: '13px', 
              color: 'rgba(255, 255, 255, 0.9)',
              opacity: isVisible ? 1 : 0
            }}
            data-testid="text-slogan"
          >
            {slogans[sloganIndex]}
          </p>
        </div>

        {/* 스페이서 */}
        <div className="flex-1" />

        {/* QR + Bell — 우측 여백 최소화, 아이콘 간격 축소 */}
        <div className="flex-none flex items-center gap-0 mr-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-9 text-white hover:bg-white/20 rounded-full"
            data-testid="button-qrcode"
            onClick={() => setShowQRModal(true)}
          >
            <QrCode className="!w-5 !h-5" strokeWidth={2} />
          </Button>
          {user && (
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="h-10 w-9 text-white hover:bg-white/20 rounded-full relative" data-testid="button-notifications">
                <Bell className="!w-5 !h-5" strokeWidth={2.5} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-bold px-1">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Button>
            </Link>
          )}
        </div>
      </header>

      {/* Hero Banner with 5 scrolling images */}
      <HeroBanner />

      {/* Dashboard Cards Grid */}
      <main className="px-2 sm:px-3 md:px-4 lg:px-4 py-4 mx-auto -mt-1 lg:mt-2 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-2.5" data-testid="dashboard-grid">
          {dashboardCards.map((card) => (
            <DashboardCard
              key={card.title}
              title={card.title}
              subtitle={card.subtitle}
              subtitleComponent={card.useWeatherSubtitle ? <WeatherSubtitle /> : undefined}
              icon={card.icon}
              href={card.href}
              badge={card.badge}
              badgeVariant={card.badgeVariant}
              isEmergency={card.isEmergency}
              titleStyle={card.titleStyle}
              image={card.image}
            />
          ))}
        </div>
      </main>

      {/* 날씨 추세 카드 */}
      <WeatherTrendPreview />

      {/* Guide Banner with Screenshots */}
      {showGuideBanner && (
      <div className="px-2 sm:px-3 md:px-4 pb-1" data-testid="guide-banner">
        <div onClick={() => { trackBannerEvent("guide_banner_click"); startAppTour(navigate, primaryColor, 0); }}>
          <div
            className="rounded-2xl overflow-hidden shadow-sm cursor-pointer"
            style={{ border: `1.5px solid ${primaryColor}40` }}
            data-testid="banner-guide-link"
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-[#2A2C2E]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: primaryColor }}>
                  <BookOpen className="w-5 h-5" strokeWidth={2} style={{ color: "#fff" }} />
                </div>
                <div>
                  <p className="font-bold text-base leading-tight text-[#1A1A1A] dark:text-[#ECEDEE]">{GUIDE_BANNER_MESSAGE.title}</p>
                  <p className="text-[13px] text-[#888] dark:text-[#AAAAAA]">{GUIDE_BANNER_MESSAGE.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4 flex-shrink-0" style={{ color: primaryColor }} />
                <button
                  onClick={dismissGuideBanner}
                  className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-[#404244] transition-colors flex-shrink-0 border-0"
                  data-testid="button-dismiss-guide-banner"
                  aria-label="가이드 배너 닫기"
                >
                  <X className="w-3 h-3 text-[#888] dark:text-[#AAAAAA]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      <AnnouncementPopup />

      {/* QR Code Modal */}
      <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
        <DialogContent className="max-w-xs w-full p-0 overflow-hidden rounded-2xl border-0 shadow-2xl [&>button]:hidden" data-testid="modal-qrcode">
          <div className="flex flex-col items-center" style={{ backgroundColor: primaryColor }}>
            <div className="w-full flex justify-end px-4 pt-4">
              <button
                onClick={() => setShowQRModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white/25 hover:bg-white/40 transition-colors"
                data-testid="button-close-qr"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
            <div className="flex flex-col items-center px-8 pb-4 -mt-1">
              <img src={mangoLogo} alt="씬짜오 다낭" className="w-10 h-10 rounded-full mb-2 shadow" />
              <h2 className="text-white font-bold text-xl leading-tight">씬짜오 다낭</h2>
              <p className="text-white/80 text-sm mb-5">xinchao.co.kr</p>
              <div className="bg-white rounded-xl p-4 shadow-lg">
                <QRCodeSVG
                  value="https://xinchao.co.kr"
                  size={200}
                  bgColor="#ffffff"
                  fgColor="#1A1A1A"
                  level="M"
                  imageSettings={{
                    src: mangoLogo,
                    x: undefined,
                    y: undefined,
                    height: 36,
                    width: 36,
                    opacity: 1,
                    excavate: true,
                  }}
                />
              </div>
              <p className="text-white/70 text-xs text-center mt-4 mb-2">
                QR코드를 스캔하면<br />씬짜오 다낭 앱으로 이동합니다
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
