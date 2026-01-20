import { useState } from "react";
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
  User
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
  LineChart,
  Line
} from "recharts";

interface AnalyticsData {
  totalVisitors: number;
  uniqueVisitors: number;
  pageViews: number;
  avgSessionDuration: string;
  bounceRate: number;
  newUsers: number;
  returningUsers: number;
}

const mockAnalytics: AnalyticsData = {
  totalVisitors: 12847,
  uniqueVisitors: 8234,
  pageViews: 45692,
  avgSessionDuration: "4분 32초",
  bounceRate: 32.5,
  newUsers: 1823,
  returningUsers: 6411
};

const mockTrafficData = [
  { date: "12/15", visitors: 980, pageViews: 3650 },
  { date: "12/16", visitors: 1050, pageViews: 3920 },
  { date: "12/17", visitors: 1120, pageViews: 4180 },
  { date: "12/18", visitors: 1200, pageViews: 4520 },
  { date: "12/19", visitors: 1150, pageViews: 4380 },
  { date: "12/20", visitors: 1280, pageViews: 4850 },
  { date: "12/21", visitors: 1350, pageViews: 5120 },
  { date: "12/22", visitors: 1420, pageViews: 5480 },
  { date: "12/23", visitors: 1580, pageViews: 6020 },
  { date: "12/24", visitors: 1720, pageViews: 6580 },
  { date: "12/25", visitors: 1850, pageViews: 7120 },
  { date: "12/26", visitors: 1680, pageViews: 6450 },
  { date: "12/27", visitors: 1520, pageViews: 5820 },
  { date: "12/28", visitors: 1450, pageViews: 5520 },
  { date: "12/29", visitors: 1380, pageViews: 5280 },
  { date: "12/30", visitors: 1420, pageViews: 5450 },
  { date: "12/31", visitors: 1580, pageViews: 6120 },
  { date: "1/1", visitors: 1750, pageViews: 6780 },
  { date: "1/2", visitors: 1620, pageViews: 6250 },
  { date: "1/3", visitors: 1480, pageViews: 5680 },
  { date: "1/4", visitors: 1350, pageViews: 5120 },
  { date: "1/5", visitors: 1280, pageViews: 4850 },
  { date: "1/6", visitors: 1180, pageViews: 4480 },
  { date: "1/7", visitors: 1050, pageViews: 3980 },
  { date: "1/8", visitors: 1120, pageViews: 4250 },
  { date: "1/9", visitors: 1380, pageViews: 5620 },
  { date: "1/10", visitors: 1250, pageViews: 4920 },
  { date: "1/11", visitors: 1610, pageViews: 6180 },
  { date: "1/12", visitors: 1890, pageViews: 7290 },
  { date: "1/13", visitors: 2180, pageViews: 8420 },
  { date: "1/14", visitors: 2417, pageViews: 9010 },
];

const mockPopularPages = [
  { page: "홈페이지", views: 12450, percentage: 27.3, trend: "up" },
  { page: "프리미엄 가이드", views: 8923, percentage: 19.5, trend: "up" },
  { page: "인기 명소", views: 6234, percentage: 13.6, trend: "down" },
  { page: "맛집 정보", views: 5821, percentage: 12.7, trend: "up" },
  { page: "공항 가이드", views: 4567, percentage: 10.0, trend: "up" },
  { page: "환율 계산기", views: 3892, percentage: 8.5, trend: "down" },
  { page: "여행 체크리스트", views: 2345, percentage: 5.1, trend: "up" },
  { page: "긴급 연락처", views: 1460, percentage: 3.2, trend: "up" },
];

const mockDeviceData = [
  { name: "모바일", value: 68, color: "#1E3A5F" },
  { name: "데스크톱", value: 28, color: "#3B6D8F" },
  { name: "태블릿", value: 4, color: "#5A8CB0" },
];

const mockCountryData = [
  { country: "한국", visitors: 9876, percentage: 76.9 },
  { country: "베트남", visitors: 1234, percentage: 9.6 },
  { country: "일본", visitors: 567, percentage: 4.4 },
  { country: "미국", visitors: 432, percentage: 3.4 },
  { country: "기타", visitors: 738, percentage: 5.7 },
];

const mockHourlyData = [
  { hour: "00", visitors: 120 },
  { hour: "02", visitors: 45 },
  { hour: "04", visitors: 23 },
  { hour: "06", visitors: 67 },
  { hour: "08", visitors: 234 },
  { hour: "10", visitors: 456 },
  { hour: "12", visitors: 567 },
  { hour: "14", visitors: 489 },
  { hour: "16", visitors: 523 },
  { hour: "18", visitors: 678 },
  { hour: "20", visitors: 589 },
  { hour: "22", visitors: 345 },
];

const mockUserTypeData = [
  { name: "신규 사용자", value: mockAnalytics.newUsers, color: "#1E3A5F" },
  { name: "재방문 사용자", value: mockAnalytics.returningUsers, color: "#3B6D8F" },
];

function StatCard({ 
  title, 
  value, 
  subtitle,
  icon: Icon, 
  iconBg,
  trend,
  trendValue
}: { 
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  iconBg: string;
  trend?: "up" | "down";
  trendValue?: string;
}) {
  return (
    <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{value}</p>
          {(trend || subtitle) && (
            <div className="flex items-center gap-1 mt-1">
              {trend && (
                <>
                  {trend === "up" ? (
                    <TrendingUp className="w-4 h-4 text-[#1E3A5F]" strokeWidth={2.5} />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" strokeWidth={2.5} />
                  )}
                  <span className={`text-sm ${trend === "up" ? "text-[#1E3A5F]" : "text-red-500"}`}>
                    {trendValue}
                  </span>
                </>
              )}
              {subtitle && (
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{subtitle}</span>
              )}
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
    };
    return countryMap[country.toLowerCase()] || country;
  };

  const userCountry = getUserCountryDisplayName(user?.lastLoginCountry);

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
          <Button variant="outline" className="gap-2" data-testid="button-export">
            <Download className="w-4 h-4" />
            내보내기
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="총 방문자"
            value={mockAnalytics.totalVisitors.toLocaleString()}
            icon={Users}
            iconBg="bg-[#1E3A5F]"
            trend="up"
            trendValue="+12.5%"
          />
          <StatCard
            title="페이지뷰"
            value={mockAnalytics.pageViews.toLocaleString()}
            icon={Eye}
            iconBg="bg-[#1E3A5F]"
            trend="up"
            trendValue="+18.3%"
          />
          <StatCard
            title="평균 체류시간"
            value={mockAnalytics.avgSessionDuration}
            icon={Clock}
            iconBg="bg-[#1E3A5F]"
            trend="up"
            trendValue="+8.2%"
          />
          <StatCard
            title="이탈률"
            value={`${mockAnalytics.bounceRate}%`}
            icon={TrendingDown}
            iconBg="bg-[#1E3A5F]"
            trend="down"
            trendValue="-2.1%"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="col-span-1 lg:col-span-2 p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">방문자 추이</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockTrafficData}>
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
            </div>
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">사용자 유형</h3>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockUserTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {mockUserTypeData.map((entry, index) => (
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
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-2">
              {mockUserTypeData.map((item) => (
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
            <div className="space-y-3">
              {mockPopularPages.map((page, index) => (
                <div key={page.page} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#F1F5F9] dark:bg-[#334155] flex items-center justify-center text-xs font-medium text-[#64748B]">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#0F172A] dark:text-white truncate">
                        {page.page}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-[#64748B]">{page.views.toLocaleString()}</span>
                        {page.trend === "up" ? (
                          <TrendingUp className="w-3 h-3 text-[#1E3A5F]" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-red-500" />
                        )}
                      </div>
                    </div>
                    <div className="mt-1 h-1.5 bg-[#E2E8F0] dark:bg-[#334155] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#1E3A5F] rounded-full"
                        style={{ width: `${page.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">시간대별 방문</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockHourlyData}>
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
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">기기별 분포</h3>
            <div className="flex items-center gap-6">
              <div className="h-[160px] w-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mockDeviceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {mockDeviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {mockDeviceData.map((device) => (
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
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">국가별 방문자</h3>
            <div className="space-y-3">
              {mockCountryData.map((country) => {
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
                          className={`h-full rounded-full ${isUserCountry ? 'bg-[#1E3A5F]' : 'bg-[#1E3A5F]'}`}
                          style={{ width: `${country.percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
