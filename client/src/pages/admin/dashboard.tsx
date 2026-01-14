import { useQuery } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Users, 
  Eye, 
  Crown, 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface DashboardStats {
  totalUsers: number;
  todayVisitors: number;
  premiumUsers: number;
  totalRevenue: number;
  userGrowth: number;
  visitorGrowth: number;
  premiumGrowth: number;
  revenueGrowth: number;
}

interface TrafficData {
  date: string;
  visitors: number;
  pageViews: number;
}

interface UserDistribution {
  country: string;
  count: number;
  color: string;
}

const mockStats: DashboardStats = {
  totalUsers: 1247,
  todayVisitors: 342,
  premiumUsers: 89,
  totalRevenue: 2580000,
  userGrowth: 12.5,
  visitorGrowth: 8.3,
  premiumGrowth: 15.2,
  revenueGrowth: 23.1
};

const mockTrafficData: TrafficData[] = [
  { date: "1월 8일", visitors: 120, pageViews: 450 },
  { date: "1월 9일", visitors: 180, pageViews: 620 },
  { date: "1월 10일", visitors: 150, pageViews: 520 },
  { date: "1월 11일", visitors: 210, pageViews: 780 },
  { date: "1월 12일", visitors: 190, pageViews: 690 },
  { date: "1월 13일", visitors: 280, pageViews: 920 },
  { date: "1월 14일", visitors: 342, pageViews: 1050 },
];

const mockWeeklyData = [
  { day: "일", visitors: 180 },
  { day: "월", visitors: 220 },
  { day: "화", visitors: 342 },
  { day: "수", visitors: 280 },
  { day: "목", visitors: 310 },
  { day: "금", visitors: 290 },
  { day: "토", visitors: 250 },
];

const mockDistribution: UserDistribution[] = [
  { country: "한국", count: 892, color: "#3B82F6" },
  { country: "베트남", count: 245, color: "#10B981" },
  { country: "기타", count: 110, color: "#F59E0B" },
];

function StatCard({ 
  title, 
  value, 
  growth, 
  icon: Icon, 
  iconBg,
  prefix = "",
  suffix = ""
}: { 
  title: string;
  value: number;
  growth: number;
  icon: React.ElementType;
  iconBg: string;
  prefix?: string;
  suffix?: string;
}) {
  const isPositive = growth >= 0;
  
  return (
    <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white">
            {prefix}{value.toLocaleString()}{suffix}
          </p>
          <div className="flex items-center gap-1 mt-2">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
            ) : (
              <TrendingDown className="w-4 h-4 text-[#EF4444]" />
            )}
            <span className={`text-sm font-medium ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {isPositive ? '+' : ''}{growth}%
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">vs 지난주</span>
          </div>
        </div>
        <div className={`p-3 rounded-xl ${iconBg}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const response = await fetch("/api/admin/stats", { credentials: "include" });
      if (!response.ok) {
        return mockStats;
      }
      return response.json();
    },
    initialData: mockStats,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">대시보드</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              XinChao DaNang 현황을 한눈에 확인하세요
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
            <Calendar className="w-4 h-4 text-[#64748B]" />
            <span className="text-sm text-[#64748B]">
              {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="총 사용자"
            value={stats?.totalUsers || 0}
            growth={stats?.userGrowth || 0}
            icon={Users}
            iconBg="bg-[#3B82F6]"
            suffix="명"
          />
          <StatCard
            title="오늘 방문자"
            value={stats?.todayVisitors || 0}
            growth={stats?.visitorGrowth || 0}
            icon={Eye}
            iconBg="bg-[#10B981]"
            suffix="명"
          />
          <StatCard
            title="프리미엄 회원"
            value={stats?.premiumUsers || 0}
            growth={stats?.premiumGrowth || 0}
            icon={Crown}
            iconBg="bg-[#F59E0B]"
            suffix="명"
          />
          <StatCard
            title="총 매출"
            value={stats?.totalRevenue || 0}
            growth={stats?.revenueGrowth || 0}
            icon={DollarSign}
            iconBg="bg-[#8B5CF6]"
            prefix="₩"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">트래픽 추이</h3>
                <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">최근 7일간 방문자 및 페이지뷰</p>
              </div>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockTrafficData}>
                  <defs>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#94A3B8" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1E293B', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="pageViews" 
                    stroke="#10B981" 
                    fillOpacity={1} 
                    fill="url(#colorPageViews)"
                    name="페이지뷰"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="visitors" 
                    stroke="#3B82F6" 
                    fillOpacity={1} 
                    fill="url(#colorVisitors)"
                    name="방문자"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#3B82F6]" />
                <span className="text-sm text-[#64748B]">방문자</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#10B981]" />
                <span className="text-sm text-[#64748B]">페이지뷰</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">주간 방문자</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">요일별 방문 현황</p>
            </div>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockWeeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis 
                    dataKey="day" 
                    stroke="#94A3B8" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1E293B', 
                      border: 'none', 
                      borderRadius: '8px',
                      color: '#fff'
                    }}
                  />
                  <Bar 
                    dataKey="visitors" 
                    fill="#3B82F6" 
                    radius={[4, 4, 0, 0]}
                    name="방문자"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">국가별 사용자 분포</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">전체 사용자 국가 현황</p>
            </div>
            <div className="flex items-center gap-8">
              <div className="w-[180px] h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mockDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="count"
                    >
                      {mockDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-4">
                {mockDistribution.map((item) => (
                  <div key={item.country} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-[#0F172A] dark:text-white">{item.country}</span>
                    </div>
                    <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                      {item.count.toLocaleString()}명
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">최근 활동</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">최근 사용자 활동 로그</p>
            </div>
            <div className="space-y-4">
              {[
                { action: "새 사용자 가입", user: "kim***@gmail.com", time: "5분 전", type: "user" },
                { action: "프리미엄 구독", user: "park***@naver.com", time: "23분 전", type: "premium" },
                { action: "장소 조회", user: "익명 사용자", time: "1시간 전", type: "view" },
                { action: "새 사용자 가입", user: "lee***@kakao.com", time: "2시간 전", type: "user" },
                { action: "쿠폰 다운로드", user: "choi***@gmail.com", time: "3시간 전", type: "coupon" },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-[#E2E8F0] dark:border-[#334155] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      activity.type === 'premium' ? 'bg-[#F59E0B]' :
                      activity.type === 'user' ? 'bg-[#10B981]' :
                      'bg-[#3B82F6]'
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-[#0F172A] dark:text-white">{activity.action}</p>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{activity.user}</p>
                    </div>
                  </div>
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{activity.time}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
