import { 
  CheckSquare, 
  Cloud, 
  DollarSign, 
  MapPin, 
  Utensils, 
  Languages,
  Lightbulb,
  Plane,
  Phone,
  Crown
} from "lucide-react";
import { DashboardCard } from "@/components/dashboard-card";

const dashboardCards = [
  {
    title: "체크리스트",
    description: "여행 준비물을 체크해보세요",
    icon: CheckSquare,
    href: "/checklist",
    color: "#5DBDBD"
  },
  {
    title: "날씨",
    description: "다낭 vs 한국 날씨 비교",
    icon: Cloud,
    href: "/weather",
    color: "#4A90D9"
  },
  {
    title: "환율",
    description: "원화 ↔ 동 환율 계산기",
    icon: DollarSign,
    href: "/currency",
    color: "#4CAF50"
  },
  {
    title: "관광지",
    description: "다낭 인기 관광 명소",
    icon: MapPin,
    href: "/spots",
    color: "#FF6B6B",
    badge: "16곳"
  },
  {
    title: "맛집/장소",
    description: "추천 맛집 및 편의시설",
    icon: Utensils,
    href: "/places",
    color: "#FF9800",
    badge: "12곳+"
  },
  {
    title: "상황별 회화",
    description: "베트남어 필수 회화 모음",
    icon: Languages,
    href: "/phrases",
    color: "#9C27B0"
  },
  {
    title: "여행 팁",
    description: "교통, 음식, 문화 정보",
    icon: Lightbulb,
    href: "/travel-tips",
    color: "#FFC107"
  },
  {
    title: "공항 가이드",
    description: "다낭 국제공항 이용 안내",
    icon: Plane,
    href: "/airport",
    color: "#00BCD4"
  },
  {
    title: "응급 정보",
    description: "긴급 연락처 및 병원 정보",
    icon: Phone,
    href: "/emergency",
    color: "#F44336"
  },
  {
    title: "장기거주 가이드",
    description: "비자, 주거, 생활 정보",
    icon: Crown,
    href: "/long-term",
    color: "#FFD700",
    badge: "프리미엄"
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#5DBDBD] to-[#7DD4D4] px-4 pt-12 pb-8">
        <div className="max-w-lg mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1" data-testid="text-app-title">
            스마트가이드 다낭
          </h1>
          <p className="text-white/90 text-sm">
            다낭 여행의 모든 것을 한눈에
          </p>
        </div>
      </header>

      <main className="px-4 -mt-4 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-3" data-testid="dashboard-grid">
          {dashboardCards.map((card) => (
            <DashboardCard
              key={card.title}
              title={card.title}
              description={card.description}
              icon={card.icon}
              href={card.href}
              color={card.color}
              badge={card.badge}
            />
          ))}
        </div>

        <div className="mt-6 bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-tip">
          <h2 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
            다낭 여행 꿀팁
          </h2>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
            그랩(Grab) 앱은 필수! 택시보다 저렴하고 바가지 걱정이 없어요. 
            미케비치는 새벽 일출이 아름답고, 한시장은 오전에 방문하면 더 신선한 물건을 살 수 있어요.
          </p>
        </div>
      </main>
    </div>
  );
}
