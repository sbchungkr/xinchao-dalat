import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { useAuth } from "@/hooks/use-auth";
import { 
  BarChart3,
  Users,
  Eye,
  Clock,
  TrendingUp,
  TrendingDown,
  MapPin,
  Smartphone,
  Monitor,
  Globe,
  Star,
  Calendar,
  Download,
  User,
  Loader2,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Cell,
} from "recharts";

interface AnalyticsResponse {
  stats: {
    totalVisitors: number;
    uniqueVisitors: number;
    pageViews: number;
    avgSessionDuration: string;
    bounceRate: number;
    newUsers: number;
    returningUsers: number;
    visitorGrowth: number;
    pageViewGrowth: number;
  };
  trafficData: Array<{ date: string; visitors: number; pageViews: number }>;
  popularPages: Array<{ page: string; views: number; percentage: number }>;
  hourlyData: Array<{ hour: string; visitors: number }>;
  deviceData: Array<{ name: string; value: number; color: string }>;
  countryData: Array<{ country: string; visitors: number; percentage: number }>;
  userTypeData: Array<{ name: string; value: number; color: string }>;
}

interface ReferrersResponse {
  sources: Array<{ source: string; visitors: number; pageViews: number; percentage: number }>;
  total: number;
}

const SOURCE_ICONS: Record<string, string> = {
  '네이버': '🟢',
  '구글': '🔵',
  '다음': '🟡',
  '카카오': '🟠',
  '인스타그램': '🟣',
  '페이스북': '🔷',
  '유튜브': '🔴',
  'X(트위터)': '⬛',
  '빙': '🔵',
  '직접 입력': '🏠',
  '내부링크': '🔗',
};

const SOURCE_COLORS = [
  '#1E3A5F', '#2D5A8F', '#3B6D8F', '#4A80A0', '#5A93B0',
  '#6AA6C0', '#7AB9D0', '#8ACCE0', '#9ADFEE', '#AAF2FF',
];

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  trendValue,
  isLoading = false
}: { 
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
  isLoading?: boolean;
}) {
  return (
    <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          {isLoading ? (
            <div className="h-8 w-20 bg-[#E2E8F0] dark:bg-[#334155] rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{value}</p>
          )}
          {!isLoading && trend && trendValue && (
            <div className="flex items-center gap-1 mt-1">
              {trend === "up" ? (
                <TrendingUp className="w-4 h-4 text-[#1E3A5F]" strokeWidth={2.5} />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" strokeWidth={2.5} />
              )}
              <span className={`text-sm ${trend === "up" ? "text-[#1E3A5F]" : "text-red-500"}`}>
                {trendValue}
              </span>
            </div>
          )}
        </div>
        <Icon className="w-6 h-6 text-[#1E3A5F]" strokeWidth={2.5} />
      </div>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("7d");
  const { user } = useAuth();

  const { data, isLoading } = useQuery<AnalyticsResponse>({
    queryKey: ["/api/admin/analytics", dateRange],
    queryFn: async () => {
      const response = await fetch(`/api/admin/analytics?range=${dateRange}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    },
    staleTime: 1000 * 60 * 2,
  });

  const { data: refData, isLoading: refLoading } = useQuery<ReferrersResponse>({
    queryKey: ["/api/admin/analytics/referrers", dateRange],
    queryFn: async () => {
      const response = await fetch(`/api/admin/analytics/referrers?range=${dateRange}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch referrer data");
      return response.json();
    },
    staleTime: 1000 * 60 * 2,
  });

  const { data: bannerData, isLoading: bannerLoading } = useQuery<{ clicks: number; dismisses: number }>({
    queryKey: ["/api/admin/analytics/banner-events", dateRange],
    queryFn: async () => {
      const response = await fetch(`/api/admin/analytics/banner-events?range=${dateRange}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch banner events");
      return response.json();
    },
    staleTime: 1000 * 60 * 2,
  });

  const stats = data?.stats;
  const trafficData = data?.trafficData || [];
  const popularPages = data?.popularPages || [];
  const hourlyData = data?.hourlyData || [];
  const deviceData = data?.deviceData || [];
  const countryData = data?.countryData || [];
  const userTypeData = data?.userTypeData || [];
  const sources = refData?.sources || [];

  const getUserCountryDisplayName = (country: string | null | undefined): string | null => {
    if (!country) return null;
    const countryMap: Record<string, string> = {
      "korea": "한국", "kr": "한국", "south korea": "한국",
      "vietnam": "베트남", "vn": "베트남",
      "japan": "일본", "jp": "일본",
      "usa": "미국", "us": "미국", "united states": "미국",
    };
    return countryMap[country.toLowerCase()] || country;
  };

  const userCountry = getUserCountryDisplayName(user?.lastLoginCountry);

  const visitorGrowth = stats?.visitorGrowth || 0;
  const pageViewGrowth = stats?.pageViewGrowth || 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-end gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]" data-testid="select-date-range">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1d">오늘</SelectItem>
              <SelectItem value="7d">최근 7일</SelectItem>
              <SelectItem value="30d">최근 30일</SelectItem>
              <SelectItem value="90d">최근 90일</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="총 방문자"
            value={(stats?.totalVisitors || 0).toLocaleString()}
            icon={Users}
            trend={visitorGrowth >= 0 ? "up" : "down"}
            trendValue={`${visitorGrowth >= 0 ? "+" : ""}${visitorGrowth}%`}
            isLoading={isLoading}
          />
          <StatCard
            title="페이지뷰"
            value={(stats?.pageViews || 0).toLocaleString()}
            icon={Eye}
            trend={pageViewGrowth >= 0 ? "up" : "down"}
            trendValue={`${pageViewGrowth >= 0 ? "+" : ""}${pageViewGrowth}%`}
            isLoading={isLoading}
          />
          <StatCard
            title="평균 체류시간"
            value={stats?.avgSessionDuration || "0분 0초"}
            icon={Clock}
            isLoading={isLoading}
          />
          <StatCard
            title="이탈률"
            value={`${stats?.bounceRate || 0}%`}
            icon={TrendingDown}
            isLoading={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="col-span-1 lg:col-span-2 p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">방문자 추이</h3>
            <div className="h-[280px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
                </div>
              ) : trafficData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trafficData}>
                    <defs>
                      <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1E3A5F" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#1E3A5F" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B6D8F" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3B6D8F" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={12} width={35} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255,255,255,0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="visitors" 
                      name="방문자"
                      stroke="#1E3A5F" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorVisitors)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="pageViews" 
                      name="페이지뷰"
                      stroke="#3B6D8F" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorPageViews)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  데이터가 없습니다
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">사용자 유형</h3>
            <div className="h-[180px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
                </div>
              ) : userTypeData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {userTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [value.toLocaleString() + "명", ""]}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255,255,255,0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  데이터가 없습니다
                </div>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {userTypeData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {item.name} ({item.value.toLocaleString()})
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">인기 페이지</h3>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
              </div>
            ) : popularPages.length > 0 ? (
              <div className="space-y-3">
                {popularPages.map((page, index) => (
                  <div key={page.page} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#F1F5F9] dark:bg-[#334155] flex items-center justify-center text-xs font-medium text-[#64748B]">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-[#0F172A] dark:text-white truncate">
                          {page.page}
                        </span>
                        <span className="text-sm text-[#64748B]">{page.views.toLocaleString()}</span>
                      </div>
                      <div className="mt-1 h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#1E3A5F] rounded-full"
                          style={{ width: `${Math.min(page.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-[#64748B]">
                페이지 데이터가 없습니다
              </div>
            )}
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">시간대별 방문</h3>
            <div className="h-[280px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
                </div>
              ) : hourlyData.some(d => d.visitors > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="hour" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip 
                      formatter={(value: number) => [value.toLocaleString() + "명", "방문자"]}
                      labelFormatter={(label) => `${label}시`}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255,255,255,0.95)', 
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0'
                      }}
                    />
                    <Bar 
                      dataKey="visitors" 
                      fill="#1E3A5F" 
                      radius={[4, 4, 0, 0]}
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">기기별 분포</h3>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
              </div>
            ) : deviceData.some(d => d.value > 0) ? (
              <div className="flex items-center gap-6">
                <div className="h-[160px] w-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        dataKey="value"
                        paddingAngle={2}
                      >
                        {deviceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-3">
                  {deviceData.map((device) => (
                    <div key={device.name} className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${device.color}20` }}
                      >
                        {device.name === "모바일" && <Smartphone className="w-5 h-5" style={{ color: device.color }} />}
                        {device.name === "데스크톱" && <Monitor className="w-5 h-5" style={{ color: device.color }} />}
                        {device.name === "태블릿" && <Smartphone className="w-5 h-5" style={{ color: device.color }} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-[#0F172A] dark:text-white">{device.name}</span>
                          <span className="text-sm font-bold" style={{ color: device.color }}>{device.value}%</span>
                        </div>
                        <div className="mt-1 h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full"
                            style={{ width: `${device.value}%`, backgroundColor: device.color }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-[#64748B]">
                데이터가 없습니다
              </div>
            )}
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">국가별 방문자</h3>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
              </div>
            ) : countryData.length > 0 ? (
              <div className="space-y-3">
                {countryData.map((country) => {
                  const isUserCountry = userCountry === country.country;
                  return (
                    <div key={country.country} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isUserCountry ? 'bg-[#1E3A5F]' : 'bg-[#F1F5F9] dark:bg-[#334155]'}`}>
                        {isUserCountry ? (
                          <User className="w-4 h-4 text-white" />
                        ) : (
                          <Globe className="w-4 h-4 text-[#64748B]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[#0F172A] dark:text-white">{country.country}</span>
                            {isUserCountry && (
                              <Badge className="bg-[#1E3A5F] text-white text-[10px] px-1.5 py-0">
                                내 위치
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-[#64748B]">
                            {country.visitors.toLocaleString()}명 ({country.percentage}%)
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-[#1E3A5F]"
                            style={{ width: `${country.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8 text-[#64748B]">
                국가 데이터가 없습니다
              </div>
            )}
          </Card>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">유입 경로</h3>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">총 {refData?.total?.toLocaleString() || 0}건</span>
            </div>
            {refLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
              </div>
            ) : sources.length > 0 ? (
              <div className="space-y-3">
                {sources.map((s, idx) => (
                  <div key={s.source} className="flex items-center gap-3" data-testid={`row-source-${idx}`}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F1F5F9] dark:bg-[#334155] text-base flex-shrink-0">
                      {SOURCE_ICONS[s.source] || '🌐'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-[#0F172A] dark:text-white truncate">{s.source}</span>
                        <span className="text-sm text-[#64748B] ml-2 flex-shrink-0">{s.visitors.toLocaleString()}명</span>
                      </div>
                      <div className="h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${Math.min(s.percentage, 100)}%`, backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length] }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#64748B] w-10 text-right flex-shrink-0">{s.percentage}%</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
                <ExternalLink className="w-8 h-8 text-[#CBD5E1]" />
                <p className="text-sm text-[#64748B]">아직 데이터가 없습니다</p>
                <p className="text-xs text-[#94A3B8]">오늘부터 유입 경로가 기록되기 시작합니다</p>
              </div>
            )}
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">유입 경로 비율</h3>
            <div className="h-[220px]">
              {refLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#64748B]" />
                </div>
              ) : sources.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sources}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      dataKey="visitors"
                      nameKey="source"
                      paddingAngle={2}
                    >
                      {sources.map((_, idx) => (
                        <Cell key={idx} fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [`${value.toLocaleString()}명`, name]}
                      contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: '8px', border: '1px solid #E2E8F0' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B] text-sm">데이터가 없습니다</div>
              )}
            </div>
            {sources.length > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                {sources.slice(0, 5).map((s, idx) => (
                  <div key={s.source} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length] }} />
                    <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{s.source}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">가이드 배너 효과</h3>
            <ExternalLink className="w-4 h-4 text-[#64748B]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F0F7FF] dark:bg-[#1E3A5F]/30 p-4 text-center">
              {bannerLoading ? (
                <div className="h-8 w-12 bg-[#E2E8F0] dark:bg-[#334155] rounded animate-pulse mx-auto mb-1" />
              ) : (
                <p className="text-2xl font-bold text-[#1E3A5F] dark:text-blue-300" data-testid="banner-click-count">{(bannerData?.clicks || 0).toLocaleString()}</p>
              )}
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">배너 클릭</p>
            </div>
            <div className="rounded-xl bg-[#FFF7ED] dark:bg-[#7C3D00]/20 p-4 text-center">
              {bannerLoading ? (
                <div className="h-8 w-12 bg-[#E2E8F0] dark:bg-[#334155] rounded animate-pulse mx-auto mb-1" />
              ) : (
                <p className="text-2xl font-bold text-[#C2410C] dark:text-orange-300" data-testid="banner-dismiss-count">{(bannerData?.dismisses || 0).toLocaleString()}</p>
              )}
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">배너 닫기</p>
            </div>
          </div>
          {!bannerLoading && (bannerData?.clicks || 0) + (bannerData?.dismisses || 0) > 0 && (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-3 text-center">
              클릭률: {Math.round(((bannerData?.clicks || 0) / ((bannerData?.clicks || 0) + (bannerData?.dismisses || 0))) * 100)}%
            </p>
          )}
        </Card>

        <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">GA4 연동 안내</h3>
            <ArrowUpRight className="w-4 h-4 text-[#64748B]" />
          </div>
          {import.meta.env.VITE_GA4_ID ? (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">GA4 연동 완료 — {import.meta.env.VITE_GA4_ID}</span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                <span className="text-sm text-[#F59E0B] font-medium">GA4 미연동 — 아래 절차를 따라 설정하세요</span>
              </div>
              <ol className="text-xs text-[#64748B] dark:text-[#94A3B8] space-y-1 pl-4 list-decimal">
                <li><a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="underline text-[#1E3A5F] dark:text-blue-400">analytics.google.com</a> 접속 → 속성 만들기</li>
                <li>플랫폼: 웹 → 사이트 URL: <span className="font-mono bg-[#F1F5F9] dark:bg-[#334155] px-1 rounded">xinchao.co.kr</span></li>
                <li>데이터 스트림 생성 후 <span className="font-mono font-bold">측정 ID (G-XXXXXXXXXX)</span> 복사</li>
                <li>Replit 환경변수에 <span className="font-mono bg-[#F1F5F9] dark:bg-[#334155] px-1 rounded">VITE_GA4_ID = G-XXXXXXXXXX</span> 추가</li>
                <li>앱 재배포 후 GA4 실시간 보고서에서 확인</li>
              </ol>
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
