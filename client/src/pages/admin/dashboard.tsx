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
  isLoading = false
}: { 
  title: string;
  value: number;
  growth: number;
  icon: React.ElementType;
  iconBg: string;
  prefix?: string;
  suffix?: string;
  isLoading?: boolean;
}) {
  const isPositive = growth >= 0;
  
  return (
    <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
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
          <div className="flex items-center gap-1 mt-2">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
            ) : (
              <TrendingDown className="w-4 h-4 text-[#EF4444]" />
            )}
            <span className={`text-sm font-medium ${isPositive ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
              {isPositive ? '+' : ''}{growth}%
            </span>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">vs Last Week</span>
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">Dashboard</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              View XinChao DaNang statistics at a glance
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
            title="Total Users"
            value={stats?.totalUsers || 0}
            growth={stats?.userGrowth || 0}
            icon={Users}
            iconBg="bg-[#3B82F6]"
            suffix=""
            isLoading={isLoading}
          />
          <StatCard
            title="Today Visitors"
            value={stats?.todayVisitors || 0}
            growth={stats?.visitorGrowth || 0}
            icon={Eye}
            iconBg="bg-[#10B981]"
            suffix=""
            isLoading={isLoading}
          />
          <StatCard
            title="Premium Members"
            value={stats?.premiumUsers || 0}
            growth={stats?.premiumGrowth || 0}
            icon={Crown}
            iconBg="bg-[#F59E0B]"
            suffix=""
            isLoading={isLoading}
          />
          <StatCard
            title="Total Revenue"
            value={stats?.totalRevenue || 0}
            growth={stats?.revenueGrowth || 0}
            icon={DollarSign}
            iconBg="bg-[#8B5CF6]"
            prefix="KRW "
            isLoading={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">Traffic Trends</h3>
                <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Visitors and page views for last 7 days</p>
              </div>
            </div>
            <div className="h-[280px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-pulse text-[#64748B]">Loading...</div>
                </div>
              ) : trafficData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trafficData}>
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
                      name="Page Views"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="visitors" 
                      stroke="#3B82F6" 
                      fillOpacity={1} 
                      fill="url(#colorVisitors)"
                      name="Visitors"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  No traffic data available
                </div>
              )}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#3B82F6]" />
                <span className="text-sm text-[#64748B]">Visitors</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#10B981]" />
                <span className="text-sm text-[#64748B]">Page Views</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">Weekly Visitors</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Visitors by day of week</p>
            </div>
            <div className="h-[200px]">
              {isLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-pulse text-[#64748B]">Loading...</div>
                </div>
              ) : weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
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
                      name="Visitors"
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#64748B]">
                  No data available
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">User Distribution by Country</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Overall user country breakdown</p>
            </div>
            <div className="flex items-center gap-8">
              <div className="w-[180px] h-[180px]">
                {isLoading ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="animate-pulse text-[#64748B]">Loading...</div>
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
                    No data
                  </div>
                )}
              </div>
              <div className="flex-1 space-y-4">
                {distribution.length > 0 && distribution[0].count > 0 ? (
                  distribution.map((item) => (
                    <div key={item.country} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm text-[#0F172A] dark:text-white">{item.country}</span>
                      </div>
                      <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                        {item.count.toLocaleString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-[#64748B]">No user data available</div>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">Recent Activity</h3>
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Recent user activity log</p>
            </div>
            <div className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-pulse text-[#64748B]">Loading...</div>
                </div>
              ) : activities.length > 0 ? (
                activities.map((activity, index) => (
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
                ))
              ) : (
                <div className="text-center py-8 text-[#64748B]">
                  No recent activity
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
