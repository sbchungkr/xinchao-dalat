import { useState, useEffect } from "react";
import { 
  CheckSquare, 
  Cloud, 
  CreditCard, 
  Smartphone, 
  Plane, 
  MapPin, 
  Building2,
  Lightbulb,
  Crown,
  AlertTriangle,
  Briefcase,
  Menu,
  Search,
  Settings,
  Bell
} from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DashboardCard } from "@/components/dashboard-card";
import { HeroBanner } from "@/components/hero-banner";
import { WeatherSubtitle } from "@/components/weather-subtitle";
import { useTheme } from "@/components/theme-provider";
import { SlideMenu } from "@/components/slide-menu";
import { useAuth } from "@/hooks/use-auth";

import mangoLogo from "@/assets/mango-logo.png";
import checklistImage from "@assets/thumbnails/thumb_01_1768683552434_thumb.webp";
import weatherImage from "@assets/thumbnails/다운로드_1768686176845_thumb.webp";
import currencyImage from "@assets/thumbnails/Vietnamese-Currency-1_1768687843245_thumb.webp";
import airportImage from "@assets/thumbnails/airport_terminal_arr_0b7ece18_thumb.webp";
import landmarksImage from "@assets/thumbnails/b4a12d1d608341cf8f3cfca61fd751a4_1768683413920_thumb.webp";
import tipsImage from "@assets/thumbnails/travel_planning_map__f5f388b7_thumb.webp";
import hotplacesImage from "@assets/thumbnails/da-nang-vietnam-nightlife-09_1686936400_1768687807822_thumb.webp";
import premiumImage from "@assets/thumbnails/premium_1768685864477_thumb.webp";
import emergencyImage from "@assets/thumbnails/image_1768686255091_thumb.webp";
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
    subtitle: "실시간 환율/환전소",
    icon: CreditCard,
    href: "/currency",
    image: currencyImage
  },
  {
    title: "다낭공항 입국가이드",
    subtitle: "공항입국 /시내이동 가이드",
    icon: Plane,
    href: "/airport",
    image: airportImage
  },
  {
    title: "다낭 필수 관광코스",
    subtitle: "다낭/호이안 필수 관광코스",
    icon: MapPin,
    href: "/spots",
    image: landmarksImage
  },
  {
    title: "다낭여행 꿀팁",
    subtitle: "교통/음식/쇼핑/문화 가이드",
    icon: Lightbulb,
    href: "/travel-tips",
    image: tipsImage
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
    title: "프리미엄 정보/장기거주자용 정보",
    subtitle: "",
    icon: Crown,
    href: "/premium",
    badge: "프리미엄 서비스",
    badgeVariant: "premium" as const,
    image: premiumImage
  },
  {
    title: "긴급상황 발생시",
    subtitle: "영사관/공안/병원",
    icon: AlertTriangle,
    href: "/emergency",
    isEmergency: true,
    image: emergencyImage
  },
  {
    title: "비즈니스 문의/제안/제보",
    subtitle: "입점문의, 광고, 협업, 샵관리 프로그램제작문의",
    icon: Briefcase,
    href: "/business-inquiry",
    image: businessImage
  }
];

const rotatingTitles = [
  { main: "XinChao DaNang", sub: "신짜오 다낭" },
  { main: "신짜오 다낭", sub: "XinChao DaNang" },
];

interface Notification {
  id: string;
  isRead: boolean;
}

export default function Home() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const [sloganIndex, setSloganIndex] = useState(0);
  const [titleIndex, setTitleIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isSlideMenuOpen, setIsSlideMenuOpen] = useState(false);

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

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      {/* Slide Menu */}
      <SlideMenu isOpen={isSlideMenuOpen} onClose={() => setIsSlideMenuOpen(false)} />

      {/* Header with hamburger menu and search */}
      <header className="px-4 py-2 flex items-center justify-between border-b border-[#E0E0E0] dark:border-[#404244]" style={{ backgroundColor: primaryColor }}>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-10 w-10 text-white hover:bg-white/20" 
          data-testid="button-menu"
          onClick={() => setIsSlideMenuOpen(true)}
        >
          <Menu className="w-8 h-8" strokeWidth={3} />
        </Button>
        <div className="text-center flex flex-col items-center">
          <div 
            className="flex items-center gap-1.5 transition-opacity duration-700 ease-in-out"
            style={{ opacity: isVisible ? 1 : 0 }}
          >
            <img src={mangoLogo} alt="XinChao DaNang" className="w-6 h-6 sm:w-7 sm:h-7 object-contain" />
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
        <div className="flex items-center gap-1">
          {user && (
            <Link href="/notifications">
              <Button variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/20 relative" data-testid="button-notifications">
                <Bell className="w-7 h-7" strokeWidth={2.5} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center font-bold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Button>
            </Link>
          )}
          <Link href="/search">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/20" data-testid="button-search">
              <Search className="w-8 h-8" strokeWidth={3} />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Banner with 5 scrolling images */}
      <HeroBanner />

      {/* Dashboard Cards Grid */}
      <main className="px-2 sm:px-3 md:px-4 lg:px-6 py-4 max-w-7xl mx-auto -mt-1 lg:mt-2 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-2 sm:gap-2.5" data-testid="dashboard-grid">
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
    </div>
  );
}
