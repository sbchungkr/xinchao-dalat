import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { 
  Eye, 
  Heart, 
  MapPin, 
  CalendarPlus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DailyStat {
  date: string;
  cardClicks: number;
  detailViews: number;
  kakaoClicks: number;
  mapClicks: number;
  grabClicks: number;
  couponUses: number;
  reservationClicks: number;
}

interface AnalyticsData {
  totalViews: number;
  totalDetailViews: number;
  totalKakaoClicks: number;
  totalMapClicks: number;
  totalGrabClicks: number;
  totalCouponClicks: number;
  totalReservationClicks: number;
  totalSavedCount: number;
  dailyStats: DailyStat[];
}

interface BusinessRegistration {
  id: string;
  name: string;
  viewCount: number;
}

type PeriodType = "daily" | "weekly" | "monthly";

function getDateRange(period: PeriodType) {
  const end = new Date();
  const start = new Date();
  
  switch (period) {
    case "daily":
      start.setDate(end.getDate() - 7);
      break;
    case "weekly":
      start.setDate(end.getDate() - 30);
      break;
    case "monthly":
      start.setMonth(end.getMonth() - 6);
      break;
  }
  
  return {
    startDate: start.toISOString().split("T")[0],
    endDate: end.toISOString().split("T")[0],
  };
}

function aggregateByPeriod(data: DailyStat[], period: PeriodType): DailyStat[] {
  if (period === "daily") return data;
  
  const grouped: Record<string, DailyStat> = {};
  
  data.forEach((stat) => {
    const date = new Date(stat.date);
    let key: string;
    
    if (period === "weekly") {
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      key = weekStart.toISOString().split("T")[0];
    } else {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    }
    
    if (!grouped[key]) {
      grouped[key] = {
        date: key,
        cardClicks: 0,
        detailViews: 0,
        kakaoClicks: 0,
        mapClicks: 0,
        grabClicks: 0,
        couponUses: 0,
        reservationClicks: 0,
      };
    }
    
    grouped[key].cardClicks += (stat.cardClicks || 0);
    grouped[key].detailViews += (stat.detailViews || 0);
    grouped[key].kakaoClicks += (stat.kakaoClicks || 0);
    grouped[key].mapClicks += (stat.mapClicks || 0);
    grouped[key].grabClicks += (stat.grabClicks || 0);
    grouped[key].couponUses += (stat.couponUses || 0);
    grouped[key].reservationClicks += (stat.reservationClicks || 0);
  });
  
  return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
}

function formatDateLabel(date: string, period: PeriodType): string {
  if (period === "monthly") {
    const [, month] = date.split("-");
    return `${month}월`;
  }
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function StatSummaryCard({ 
  title, 
  value, 
  icon: Icon, 
  color,
  bgColor,
  testId
}: { 
  title: string; 
  value: number; 
  icon: React.ElementType;
  color: string;
  bgColor: string;
  testId?: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-[#1E293B]" data-testid={testId}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bgColor}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{title}</p>
        <p className="text-lg font-bold text-[#0F172A] dark:text-white" data-testid={testId ? `${testId}-value` : undefined}>
          {value.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function MiniAreaChart({
  title,
  icon: Icon,
  color,
  data,
  dataKey,
  total,
  period,
  testId,
}: {
  title: string;
  icon: React.ElementType;
  color: string;
  data: any[];
  dataKey: string;
  total: number;
  period: PeriodType;
  testId?: string;
}) {
  const gradientId = `gradient-${dataKey}`;
  
  return (
    <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]" data-testid={testId}>
      <CardHeader className="pb-1 pt-4 px-4 flex flex-row items-center justify-between gap-1">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" style={{ color }} />
          <CardTitle className="text-sm font-semibold text-[#0F172A] dark:text-white">{title}</CardTitle>
        </div>
        <span className="text-lg font-bold" style={{ color }}>{total.toLocaleString()}</span>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="h-[140px]" data-testid={testId ? `${testId}-chart` : undefined}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0.02}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                allowDecimals={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "white",
                  border: "1px solid #E2E8F0",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [value.toLocaleString(), title]}
                labelFormatter={(label) => label}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                dot={{ r: 3, fill: color, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: color, strokeWidth: 2, stroke: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

function MiniBarChart({
  title,
  icon: Icon,
  color,
  data,
  dataKey,
  total,
  testId,
}: {
  title: string;
  icon: React.ElementType;
  color: string;
  data: any[];
  dataKey: string;
  total: number;
  testId?: string;
}) {
  return (
    <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]" data-testid={testId}>
      <CardHeader className="pb-1 pt-4 px-4 flex flex-row items-center justify-between gap-1">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" style={{ color }} />
          <CardTitle className="text-sm font-semibold text-[#0F172A] dark:text-white">{title}</CardTitle>
        </div>
        <span className="text-lg font-bold" style={{ color }}>{total.toLocaleString()}</span>
      </CardHeader>
      <CardContent className="px-0 pb-2">
        <div className="h-[140px]" data-testid={testId ? `${testId}-chart` : undefined}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94A3B8' }}
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                allowDecimals={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "white",
                  border: "1px solid #E2E8F0",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [value.toLocaleString(), title]}
                labelFormatter={(label) => label}
              />
              <Bar
                dataKey={dataKey}
                fill={color}
                radius={[4, 4, 0, 0]}
                fillOpacity={0.8}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export default function BusinessDashboard() {
  const { id } = useParams<{ id: string }>();
  const [period, setPeriod] = useState<PeriodType>("daily");
  
  const { startDate, endDate } = getDateRange(period);
  
  const { data: business } = useQuery<BusinessRegistration>({
    queryKey: ["/api/my-businesses", id],
  });
  
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: [`/api/my-businesses/${id}/analytics?startDate=${startDate}&endDate=${endDate}`],
    enabled: !!id,
  });
  
  const chartData = analytics?.dailyStats 
    ? aggregateByPeriod(analytics.dailyStats, period).map((stat) => ({
        ...stat,
        label: formatDateLabel(stat.date, period),
        totalViews: (stat.cardClicks || 0) + (stat.detailViews || 0),
      }))
    : [];
  
  const periodLabels = {
    daily: "일별 (최근 1주)",
    weekly: "주별 (최근 1개월)",
    monthly: "월별 (최근 6개월)",
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-[#0F172A]">
      <PageHeader title={business?.name ? `${business.name} 통계` : "통계 대시보드"} showBack />
      
      <div className="p-4 space-y-4 max-w-2xl mx-auto">
        
        <div className="flex gap-2 bg-white dark:bg-[#1E293B] p-1 rounded-xl">
          {(["daily", "weekly", "monthly"] as PeriodType[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${
                period === p
                  ? "bg-[#1E3A5F] text-white"
                  : "text-[#64748B] dark:text-[#94A3B8]"
              }`}
              data-testid={`tab-${p}`}
            >
              {p === "daily" ? "일별" : p === "weekly" ? "주별" : "월별"}
            </button>
          ))}
        </div>
        
        <p className="text-xs text-[#94A3B8] text-center">{periodLabels[period]}</p>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-[#1E3A5F] border-t-transparent rounded-full" />
          </div>
        ) : analytics ? (
          <>
            <div className="grid grid-cols-2 gap-3" data-testid="stats-summary">
              <StatSummaryCard 
                title="페이지 조회수" 
                value={(analytics.totalViews || 0) + (analytics.totalDetailViews || 0)} 
                icon={Eye}
                color="text-blue-500"
                bgColor="bg-blue-50 dark:bg-blue-500/10"
                testId="stat-total-views"
              />
              <StatSummaryCard 
                title="찜(하트)수" 
                value={analytics.totalSavedCount || 0} 
                icon={Heart}
                color="text-red-500"
                bgColor="bg-red-50 dark:bg-red-500/10"
                testId="stat-saved-count"
              />
              <StatSummaryCard 
                title="예약문의 클릭수" 
                value={analytics.totalReservationClicks || 0} 
                icon={CalendarPlus}
                color="text-indigo-500"
                bgColor="bg-indigo-50 dark:bg-indigo-500/10"
                testId="stat-reservation-clicks"
              />
              <StatSummaryCard 
                title="지도 클릭수" 
                value={analytics.totalMapClicks || 0} 
                icon={MapPin}
                color="text-emerald-500"
                bgColor="bg-emerald-50 dark:bg-emerald-500/10"
                testId="stat-map-clicks"
              />
            </div>
            
            <MiniAreaChart
              title="페이지 조회수"
              icon={Eye}
              color="#3B82F6"
              data={chartData}
              dataKey="totalViews"
              total={(analytics.totalViews || 0) + (analytics.totalDetailViews || 0)}
              period={period}
              testId="chart-views"
            />
            
            <div className="grid grid-cols-2 gap-3">
              <MiniBarChart
                title="예약문의 클릭수"
                icon={CalendarPlus}
                color="#6366F1"
                data={chartData}
                dataKey="reservationClicks"
                total={analytics.totalReservationClicks || 0}
                testId="chart-reservation"
              />
              
              <MiniBarChart
                title="지도 클릭수"
                icon={MapPin}
                color="#10B981"
                data={chartData}
                dataKey="mapClicks"
                total={analytics.totalMapClicks || 0}
                testId="chart-map"
              />
            </div>
          </>
        ) : (
          <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <CardContent className="py-12 text-center text-[#64748B]">
              통계 데이터가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
