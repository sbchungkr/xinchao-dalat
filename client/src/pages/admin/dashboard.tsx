import { useQuery } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { useAuth } from "@/hooks/use-auth";
import { 
  Users, 
  Eye, 
  Crown, 
  Banknote,
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  User
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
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

interface WeeklyData {
  day: string;
  visitors: number;
}

interface UserDistribution {
  country: string;
  count: number;
  color: string;
}

interface RecentActivity {
  action: string;
  user: string;
  time: string;
  type: string;
}

interface DashboardData {
  stats: DashboardStats;
  trafficTrends: TrafficData[];
  weeklyVisitors: WeeklyData[];
  countryDistribution: UserDistribution[];
  recentActivity: RecentActivity[];
}

function StatCard({ 
  title, 
  value, 
  growth, 
  icon: Icon, 
  iconBg,
  prefix = "",
  suffix = "",
  isLoading = false,
  onClick,
  testId,
}: { 
  title: string;
  value: number;
  growth: number;
  icon: React.ElementType;
  iconBg: string;
  prefix?: string;
  suffix?: string;
  isLoading?: boolean;
  onClick?: () => void;
  testId?: string;
}) {
  const isPositive = growth >= 0;
  const clickable = !!onClick;
  
  return (
    <Card
      className={`p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] ${clickable ? 'cursor-pointer hover:shadow-md hover:border-[#1E3A5F] dark:hover:border-[#3B82F6] transition-all active:scale-[0.99]' : ''}`}
      onClick={onClick}
      data-testid={testId}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          {isLoading ? (
            <div className="h-8 w-20 bg-[#E2E8F0] dark:bg-[#334155] rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-[#0F172A] dark:text-white">
              {prefix}{value.toLocaleString()}{suffix}
            </p>
          )}
          <div className="flex items-center gap-1 mt-1 whitespace-nowrap">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-[#1E3A5F] flex-shrink-0" strokeWidth={2.5} />
            ) : (
              <TrendingDown className="w-4 h-4 text-[#EF4444] flex-shrink-0" strokeWidth={2.5} />
            )}
            <span className={`text-sm font-medium ${isPositive ? 'text-[#1E3A5F]' : 'text-[#EF4444]'}`}>
              {isPositive ? '+' : ''}{growth}%
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">지난주 대비</span>
          </div>
        </div>
        <Icon className="w-6 h-6 text-[#1E3A5F]" strokeWidth={2.5} />
      </div>
    </Card>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/admin/dashboard"],
    queryFn: async () => {
      const response = await fetch("/api/admin/dashboard", { credentials: "include" });
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 5,
  });

  const stats = data?.stats;
  const trafficData = data?.trafficTrends || [];
  const weeklyData = data?.weeklyVisitors || [];
  const distribution = data?.countryDistribution || [];
  const activities = data?.recentActivity || [];

  // Map user country value to display name
  const getUserCountryDisplayName = (country: string | null | undefined): string | null => {
    if (!country) return null;
    const countryMap: Record<string, string> = {
      "korea": "한국",
      "kr": "한국",
      "south korea": "한국",
      "vietnam": "베트남",
      "vn": "베트남",
      "japan": "일본",
      "jp": "일본",
      "usa": "미국",
      "us": "미국",
      "united states": "미국",
      "unknown": "기타",
    };
    return countryMap[country.toLowerCase()] || country;
  };

  const userCountry = getUserCountryDisplayName(user?.lastLoginCountry);
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [visitorsOpen, setVisitorsOpen] = useState(false);

  interface TodayVisitor {
    sessionId: string | null;
    userId: string | null;
    email: string | null;
    displayName: string | null;
    country: string | null;
    ipAddress: string | null;
    userAgent: string | null;
    pageViews: number;
    firstSeen: string;
    lastSeen: string;
  }

  const { data: visitorsData, isLoading: visitorsLoading, isError: visitorsError } = useQuery<{ visitors: TodayVisitor[] }>({
    queryKey: ["/api/admin/today-visitors"],
    queryFn: async () => {
      const response = await fetch("/api/admin/today-visitors", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch visitors");
      return response.json();
    },
    enabled: visitorsOpen,
    staleTime: 1000 * 30,
  });

  const formatTime = (iso: string | null) => {
    if (!iso) return "-";
    try {
      // DB에서 타임존 없는 문자열("2026-06-09 06:56:00")로 반환될 경우 UTC임을 명시
      const utcIso = /[Z+]/.test(iso) ? iso : iso.replace(' ', 'T') + 'Z';
      return new Date(utcIso).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Seoul' });
    } catch {
      return "-";
    }
  };
  const visitorLabel = (v: TodayVisitor) => {
    if (v.userId) return v.displayName || v.email || v.userId.slice(0, 8);
    return "게스트";
  };
  const deviceIcon = (ua: string | null) => {
    if (!ua) return "🖥️";
    const u = ua.toLowerCase();
    if (u.includes("bot") || u.includes("crawler") || u.includes("spider") || u.includes("agent")) return "🤖";
    if (u.includes("mobile") || u.includes("android") || u.includes("iphone")) return "📱";
    if (u.includes("tablet") || u.includes("ipad")) return "📲";
    return "🖥️";
  };
  const countryFlag = (code: string | null) => {
    if (!code || code.length !== 2) return code || "-";
    const base = 0x1F1E6;
    const flag = String.fromCodePoint(base + code.charCodeAt(0) - 65, base + code.charCodeAt(1) - 65);
    return `${flag} ${code}`;
  };
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };
  
  const isToday = (date: Date | null) => {
    if (!date) return false;
    return date.getTime() === today.getTime();
  };
  
  const isSelected = (date: Date | null) => {
    if (!date) return false;
    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);
    return date.getTime() === selected.getTime();
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-end mb-2">
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="px-2.5 py-1.5 h-auto bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#334155]"
                data-testid="button-date-picker"
              >
                <Calendar className="w-4 h-4 text-[#64748B] mr-1.5" />
                <span className="text-base text-[#0F172A] dark:text-white font-medium">
                  {selectedDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4 bg-white dark:bg-white" align="end">
              <div className="flex items-center justify-between mb-4">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-[#0F172A] hover:bg-[#F1F5F9]"
                  onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="font-semibold text-[#0F172A]">
                  {calendarMonth.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' })}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-[#0F172A] hover:bg-[#F1F5F9]"
                  onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-[#64748B] mb-2">
                {['일', '월', '화', '수', '목', '금', '토'].map(day => (
                  <div key={day} className="py-1">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getDaysInMonth(calendarMonth).map((date, idx) => (
                  <button
                    key={idx}
                    disabled={!date}
                    onClick={() => {
                      if (date) {
                        setSelectedDate(date);
                        setCalendarOpen(false);
                      }
                    }}
                    className={`
                      h-8 w-8 rounded-md text-sm flex items-center justify-center transition-colors text-[#0F172A]
                      ${!date ? 'invisible' : ''}
                      ${isToday(date) ? 'ring-2 ring-red-500' : ''}
                      ${isSelected(date) ? 'bg-[#1E3A5F] text-white' : 'hover:bg-[#F1F5F9]'}
                    `}
                  >
                    {date?.getDate()}
                  </button>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-[#0F172A] border-[#E2E8F0] hover:bg-[#F1F5F9]"
                  onClick={() => {
                    setSelectedDate(new Date());
                    setCalendarMonth(new Date());
                    setCalendarOpen(false);
                  }}
                >
                  오늘로 이동
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="전체 회원"
            value={stats?.totalUsers || 0}
            growth={stats?.userGrowth || 0}
            icon={Users}
            iconBg="bg-[#1E3A5F]"
            suffix="명"
            isLoading={isLoading}
          />
          <StatCard
            title="오늘 방문자"
            value={stats?.todayVisitors || 0}
            growth={stats?.visitorGrowth || 0}
            icon={Eye}
            iconBg="bg-[#1E3A5F]"
            suffix="명"
            isLoading={isLoading}
            onClick={() => setVisitorsOpen(true)}
            testId="card-today-visitors"
          />
          <StatCard
            title="프리미엄 회원"
            value={stats?.premiumUsers || 0}
            growth={stats?.premiumGrowth || 0}
            icon={Crown}
            iconBg="bg-[#1E3A5F]"
            suffix="명"
            isLoading={isLoading}
          />
          <StatCard
            title="총 매출"
            value={stats?.totalRevenue || 0}
            growth={stats?.revenueGrowth || 0}
            icon={Banknote}
            iconBg="bg-[#1E3A5F]"
            suffix="원"
            isLoading={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">트래픽 추이</h3>
            <div className="h-[280px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-pulse text-[#64748B]">로딩중...</div>
                </div>
              ) : trafficData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trafficData} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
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
                      width={36}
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
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  트래픽 데이터가 없습니다
                </div>
              )}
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">주간 방문자</h3>
            <div className="h-[180px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-pulse text-[#64748B]">로딩중...</div>
                </div>
              ) : weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData} margin={{ left: -10, right: 10, top: 5, bottom: 0 }}>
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
                      width={36}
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
                      fill="#1E3A5F" 
                      radius={[4, 4, 0, 0]}
                      name="방문자"
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  데이터가 없습니다
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">국가별 사용자 분포</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">전체 사용자 국가 분포</p>
            </div>
            <div className="flex items-center gap-8">
              <div className="w-[180px] h-[180px]">
                {isLoading ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="animate-pulse text-[#64748B]">로딩중...</div>
                  </div>
                ) : distribution.length > 0 && distribution[0].count > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="count"
                      >
                        {distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#64748B] text-sm">
                    데이터 없음
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-4">
                {distribution.length > 0 && distribution[0].count > 0 ? (
                  distribution.map((item) => {
                    const isUserCountry = userCountry === item.country;
                    return (
                      <div key={item.country} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {isUserCountry ? (
                            <div className="w-4 h-4 rounded-full bg-[#1E3A5F] flex items-center justify-center">
                              <User className="w-2.5 h-2.5 text-white" />
                            </div>
                          ) : (
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: item.color }}
                            />
                          )}
                          <span className={`text-sm ${isUserCountry ? 'font-semibold text-[#1E3A5F] dark:text-white' : 'text-[#0F172A] dark:text-white'}`}>
                            {item.country}
                            {isUserCountry && <span className="ml-1 text-xs text-[#64748B]">(내 위치)</span>}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                          {item.count.toLocaleString()}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-[#64748B]">사용자 데이터가 없습니다</div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <Dialog open={visitorsOpen} onOpenChange={setVisitorsOpen}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle>오늘 방문자 목록</DialogTitle>
            </DialogHeader>
            <div className="overflow-auto flex-1 -mx-6 px-6">
              {visitorsLoading ? (
                <div className="py-12 text-center text-sm text-[#64748B]">불러오는 중...</div>
              ) : visitorsError ? (
                <div className="py-12 text-center text-sm text-[#EF4444]">목록을 불러오지 못했습니다.</div>
              ) : !visitorsData || visitorsData.visitors.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#64748B]" data-testid="text-no-visitors">오늘 방문자가 없습니다</div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs text-[#64748B] mb-3">
                    총 <span className="font-semibold text-[#0F172A] dark:text-white">{visitorsData.visitors.length}</span>명
                    {" · "}
                    <span className="text-[#10B981]">회원 {visitorsData.visitors.filter(v => v.userId).length}</span>
                    {" · "}
                    <span>게스트 {visitorsData.visitors.filter(v => !v.userId).length}</span>
                  </div>
                  <table className="w-full text-sm">
                    <thead className="text-xs text-[#64748B] dark:text-[#94A3B8] border-b border-[#E2E8F0] dark:border-[#334155] sticky top-0 bg-white dark:bg-[#0F172A]">
                      <tr className="text-left">
                        <th className="py-2 pr-3 font-medium">방문자</th>
                        <th className="py-2 pr-3 font-medium hidden sm:table-cell">기기</th>
                        <th className="py-2 pr-3 font-medium hidden sm:table-cell">국가</th>
                        <th className="py-2 pr-3 font-medium hidden sm:table-cell">IP</th>
                        <th className="py-2 pr-3 font-medium text-right">PV</th>
                        <th className="py-2 font-medium">방문 시각</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visitorsData.visitors.map((v, idx) => {
                        const isBot = deviceIcon(v.userAgent) === "🤖";
                        return (
                          <tr
                            key={`${v.sessionId || v.ipAddress || 'u'}-${idx}`}
                            className={`border-b border-[#F1F5F9] dark:border-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] transition-colors ${isBot ? "opacity-50" : ""}`}
                            data-testid={`row-visitor-${idx}`}
                          >
                            <td className="py-2 pr-3">
                              <div className={`font-medium ${v.userId ? "text-[#0F172A] dark:text-white" : "text-[#64748B]"}`} data-testid={`text-visitor-label-${idx}`}>
                                {visitorLabel(v)}
                              </div>
                              {v.email && <div className="text-xs text-[#94A3B8] truncate max-w-[140px]">{v.email}</div>}
                            </td>
                            <td className="py-2 pr-3 text-base hidden sm:table-cell" title={v.userAgent || ''}>{deviceIcon(v.userAgent)}</td>
                            <td className="py-2 pr-3 text-sm hidden sm:table-cell">{countryFlag(v.country)}</td>
                            <td className="py-2 pr-3 font-mono text-xs text-[#64748B] hidden sm:table-cell">{v.ipAddress || '-'}</td>
                            <td className="py-2 pr-3 text-right font-medium text-[#0F172A] dark:text-white">{v.pageViews}</td>
                            <td className="py-2 text-xs text-[#64748B]">
                              <div>{formatTime(v.lastSeen)}</div>
                              {v.firstSeen !== v.lastSeen && (
                                <div className="text-[#94A3B8]">첫 {formatTime(v.firstSeen)}</div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
