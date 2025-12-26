import { 
  CheckSquare, 
  Cloud, 
  CreditCard, 
  Smartphone, 
  Plane, 
  MapPin, 
  Building2,
  Lightbulb,
  Users,
  Heart,
  Languages,
  Crown,
  AlertTriangle,
  Menu,
  Search
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { DashboardCard } from "@/components/dashboard-card";
import { HeroBanner } from "@/components/hero-banner";
import { WeatherSubtitle } from "@/components/weather-subtitle";
import { useTheme } from "@/components/theme-provider";

const dashboardCards = [
  {
    title: "여행 체크리스트",
    subtitle: "사전여행체크",
    icon: CheckSquare,
    href: "/checklist"
  },
  {
    title: "실시간 날씨",
    subtitle: "",
    icon: Cloud,
    href: "/weather",
    useWeatherSubtitle: true
  },
  {
    title: "환율/환전/ATM",
    subtitle: "달러/원/동",
    icon: CreditCard,
    href: "/currency"
  },
  {
    title: "스마트폰 유심",
    subtitle: "USim/eSim/로밍",
    icon: Smartphone,
    href: "/usim"
  },
  {
    title: "공항 가이드",
    subtitle: "입국 & 교통",
    icon: Plane,
    href: "/airport"
  },
  {
    title: "추천 관광지",
    subtitle: "다낭/호이안 필수 관광코스",
    icon: MapPin,
    href: "/spots"
  },
  {
    title: "추천 업소",
    subtitle: "호텔/식당/카페/마사지/기타",
    icon: Building2,
    href: "/places"
  },
  {
    title: "다낭 여행팁",
    subtitle: "교통/음식/쇼핑/문화 가이드",
    icon: Lightbulb,
    href: "/travel-tips"
  },
  {
    title: "다낭 커뮤니티",
    subtitle: "유튜브/카페/단톡방",
    icon: Users,
    href: "/community"
  },
  {
    title: "내 리스트",
    subtitle: "내가 찜한 장소",
    icon: Heart,
    href: "/my-list"
  },
  {
    title: "번역 & 통역",
    subtitle: "스마트 번역",
    icon: Languages,
    href: "/translator"
  },
  {
    title: "프리미엄 정보/장기거주자용 정보",
    subtitle: "",
    icon: Crown,
    href: "/long-term",
    badge: "프리미엄 서비스",
    badgeVariant: "premium" as const
  },
  {
    title: "긴급상황 발생시",
    subtitle: "영사관/공안/병원",
    icon: AlertTriangle,
    href: "/emergency",
    isEmergency: true
  }
];

export default function Home() {
  const { primaryColor } = useTheme();

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      {/* Header with hamburger menu and search */}
      <header className="px-4 py-3 flex items-center justify-between border-b border-[#E0E0E0] dark:border-[#404244]" style={{ backgroundColor: primaryColor }}>
        <Button variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/20 border border-white/30 bg-white/10 rounded-full" data-testid="button-menu">
          <Menu className="w-6 h-6" strokeWidth={3} />
        </Button>
        <div className="text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center justify-center gap-1.5" data-testid="text-app-title">
            <Plane className="w-5 h-5 sm:w-6 sm:h-6" />
            Smart Tour Guide
          </h1>
          <p className="text-xs sm:text-sm text-white/80">
            내 손안의 스마트한 여행가이드
          </p>
        </div>
        <Link href="/search">
          <Button variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/20 border border-white/30 bg-white/10 rounded-full" data-testid="button-search">
            <Search className="w-6 h-6" strokeWidth={3} />
          </Button>
        </Link>
      </header>

      {/* Hero Banner with 5 scrolling images */}
      <HeroBanner />

      {/* Dashboard Cards Grid */}
      <main className="px-4 sm:px-6 md:px-8 lg:px-12 py-6 max-w-6xl mx-auto mt-2 lg:mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4" data-testid="dashboard-grid">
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
            />
          ))}
        </div>
      </main>
    </div>
  );
}
