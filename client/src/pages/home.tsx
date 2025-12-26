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
import heroImage from "@assets/stock_images/da_nang_vietnam_city_ba4c7cad.jpg";

const dashboardCards = [
  {
    title: "여행 체크리스트",
    subtitle: "사전여행체크",
    icon: CheckSquare,
    href: "/checklist",
    iconColor: "#5DBDBD"
  },
  {
    title: "실시간 날씨",
    subtitle: "서울 ☀ -6°  다낭 ☁ 20°",
    icon: Cloud,
    href: "/weather",
    iconColor: "#4A90D9"
  },
  {
    title: "환율/환전/ATM",
    subtitle: "달러/원/동",
    icon: CreditCard,
    href: "/currency",
    iconColor: "#5DBDBD"
  },
  {
    title: "스마트폰 유심",
    subtitle: "USim/eSim/로밍",
    icon: Smartphone,
    href: "/usim",
    iconColor: "#5DBDBD"
  },
  {
    title: "공항 가이드",
    subtitle: "입국 & 교통",
    icon: Plane,
    href: "/airport",
    iconColor: "#5DBDBD"
  },
  {
    title: "추천 관광지",
    subtitle: "다낭/호이안 필수 관광코스",
    icon: MapPin,
    href: "/spots",
    iconColor: "#5DBDBD"
  },
  {
    title: "추천 업소",
    subtitle: "호텔/식당/카페/마사지/기타",
    icon: Building2,
    href: "/places",
    iconColor: "#5DBDBD"
  },
  {
    title: "다낭 여행팁",
    subtitle: "교통/음식/쇼핑/문화 가이드",
    icon: Lightbulb,
    href: "/travel-tips",
    iconColor: "#5DBDBD"
  },
  {
    title: "다낭 커뮤니티",
    subtitle: "유튜브/카페/단톡방",
    icon: Users,
    href: "/community",
    iconColor: "#5DBDBD"
  },
  {
    title: "내 리스트",
    subtitle: "내가 찜한 장소",
    icon: Heart,
    href: "/my-list",
    iconColor: "#FF6B6B"
  },
  {
    title: "번역 & 통역",
    subtitle: "스마트 번역",
    icon: Languages,
    href: "/translator",
    iconColor: "#9C27B0"
  },
  {
    title: "프리미엄 정보/장기거주자용 정보",
    subtitle: "",
    icon: Crown,
    href: "/long-term",
    iconColor: "#9C27B0",
    badge: "프리미엄 서비스",
    badgeVariant: "premium" as const
  },
  {
    title: "긴급상황 발생시",
    subtitle: "영사관/공안/병원",
    icon: AlertTriangle,
    href: "/emergency",
    iconColor: "#F44336"
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      {/* Header with hamburger menu and search */}
      <header className="bg-white dark:bg-[#2A2C2E] px-4 py-3 flex items-center justify-between border-b border-[#E0E0E0] dark:border-[#404244]">
        <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="button-menu">
          <Menu className="w-5 h-5 text-[#666666] dark:text-[#BBBBBB]" />
        </Button>
        <div className="text-center">
          <h1 className="text-lg sm:text-xl font-bold text-[#5DBDBD] flex items-center justify-center gap-1" data-testid="text-app-title">
            <Plane className="w-4 h-4 sm:w-5 sm:h-5" />
            Smart Tour Guide
          </h1>
          <p className="text-xs sm:text-sm text-[#666666] dark:text-[#BBBBBB]">
            내 손안의 스마트한 여행가이드
          </p>
        </div>
        <Link href="/search">
          <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="button-search">
            <Search className="w-5 h-5 text-[#666666] dark:text-[#BBBBBB]" />
          </Button>
        </Link>
      </header>

      {/* Hero Image Section */}
      <div className="relative w-full h-28 sm:h-36 md:h-44 lg:h-52 overflow-hidden">
        <img 
          src={heroImage} 
          alt="Da Nang cityscape" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#F8F9FA] dark:to-[#1A1A1A] opacity-40" />
      </div>

      {/* Dashboard Cards Grid */}
      <main className="px-3 sm:px-4 md:px-6 lg:px-8 py-4 max-w-5xl mx-auto -mt-4 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4" data-testid="dashboard-grid">
          {dashboardCards.map((card) => (
            <DashboardCard
              key={card.title}
              title={card.title}
              subtitle={card.subtitle}
              icon={card.icon}
              href={card.href}
              iconColor={card.iconColor}
              badge={card.badge}
              badgeVariant={card.badgeVariant}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
