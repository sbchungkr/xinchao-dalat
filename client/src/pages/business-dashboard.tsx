import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { 
  ArrowLeft, 
  Eye, 
  Heart, 
  MessageCircle, 
  MapPin, 
  Phone,
  TrendingUp,
  TrendingDown,
  Calendar,
  BarChart3
} from "lucide-react";
import { SiKakaotalk, SiGrab } from "react-icons/si";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from "recharts";

interface DailyStat {
  date: string;
  views: number;
  detailViews: number;
  kakaoClicks: number;
  mapClicks: number;
  grabClicks: number;
  couponDownloads: number;
}

interface AnalyticsData {
  totalViews: number;
  totalDetailViews: number;
  totalKakaoClicks: number;
  totalMapClicks: number;
  totalGrabClicks: number;
  totalCouponClicks: number;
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
      start.setDate(end.getDate() - 30);
      break;
    case "weekly":
      start.setDate(end.getDate() - 90);
      break;
    case "monthly":
      start.setMonth(end.getMonth() - 12);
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
        views: 0,
        detailViews: 0,
        kakaoClicks: 0,
        mapClicks: 0,
        grabClicks: 0,
        couponDownloads: 0,
      };
    }
    
    grouped[key].views += stat.views;
    grouped[key].detailViews += stat.detailViews;
    grouped[key].kakaoClicks += stat.kakaoClicks;
    grouped[key].mapClicks += stat.mapClicks;
    grouped[key].grabClicks += stat.grabClicks;
    grouped[key].couponDownloads += stat.couponDownloads;
  });
  
  return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
}

function formatDateLabel(date: string, period: PeriodType): string {
  if (period === "monthly") {
    const [year, month] = date.split("-");
    return `${month}월`;
  }
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  color = "text-blue-500",
  testId
}: { 
  title: string; 
  value: number; 
  icon: React.ElementType;
  trend?: number;
  color?: string;
  testId?: string;
}) {
  return (
    <Card data-testid={testId}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1" data-testid={testId ? `${testId}-value` : undefined}>{value.toLocaleString()}</p>
            {trend !== undefined && (
              <div className={`flex items-center gap-1 text-xs mt-1 ${trend >= 0 ? "text-green-500" : "text-red-500"}`}>
                {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{trend >= 0 ? "+" : ""}{trend}%</span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-full bg-muted ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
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
      }))
    : [];
  
  return (
    <div className="min-h-screen bg-background">
      <PageHeader title={business?.name || "통계 대시보드"} showBack />
      
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Link href="/my-business">
            <Button variant="ghost" size="sm" className="gap-1 border-0" data-testid="button-back-list">
              <ArrowLeft className="w-4 h-4" />
              내 업소 목록
            </Button>
          </Link>
        </div>
        
        <Tabs value={period} onValueChange={(v) => setPeriod(v as PeriodType)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily" data-testid="tab-daily">일별</TabsTrigger>
            <TabsTrigger value="weekly" data-testid="tab-weekly">주별</TabsTrigger>
            <TabsTrigger value="monthly" data-testid="tab-monthly">월별</TabsTrigger>
          </TabsList>
        </Tabs>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : analytics ? (
          <>
            <div className="grid grid-cols-2 gap-3" data-testid="stats-grid">
              <StatCard 
                title="총 조회수" 
                value={analytics.totalViews + analytics.totalDetailViews} 
                icon={Eye}
                testId="stat-total-views"
              />
              <StatCard 
                title="저장(찜)" 
                value={analytics.totalSavedCount} 
                icon={Heart}
                color="text-red-500"
                testId="stat-saved-count"
              />
              <StatCard 
                title="카카오톡 클릭" 
                value={analytics.totalKakaoClicks} 
                icon={SiKakaotalk}
                color="text-yellow-500"
                testId="stat-kakao-clicks"
              />
              <StatCard 
                title="위치보기 클릭" 
                value={analytics.totalMapClicks} 
                icon={MapPin}
                color="text-blue-500"
                testId="stat-map-clicks"
              />
              <StatCard 
                title="Grab 클릭" 
                value={analytics.totalGrabClicks} 
                icon={SiGrab}
                color="text-green-500"
                testId="stat-grab-clicks"
              />
              <StatCard 
                title="쿠폰 다운로드" 
                value={analytics.totalCouponClicks} 
                icon={BarChart3}
                color="text-purple-500"
                testId="stat-coupon-downloads"
              />
            </div>
            
            <Card data-testid="card-views-chart">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  조회수 추이
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64" data-testid="chart-views">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="label" 
                        tick={{ fontSize: 11 }}
                        className="text-muted-foreground"
                      />
                      <YAxis 
                        tick={{ fontSize: 11 }}
                        className="text-muted-foreground"
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="views" 
                        name="목록 조회"
                        stroke="hsl(var(--primary))" 
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="detailViews" 
                        name="상세 조회"
                        stroke="hsl(var(--chart-2))" 
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <Card data-testid="card-clicks-chart">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  클릭 통계
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64" data-testid="chart-clicks">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="label" 
                        tick={{ fontSize: 11 }}
                        className="text-muted-foreground"
                      />
                      <YAxis 
                        tick={{ fontSize: 11 }}
                        className="text-muted-foreground"
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                      <Bar dataKey="kakaoClicks" name="카카오톡" fill="#FEE500" />
                      <Bar dataKey="mapClicks" name="위치보기" fill="#3B82F6" />
                      <Bar dataKey="grabClicks" name="Grab" fill="#22C55E" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              통계 데이터가 없습니다.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
