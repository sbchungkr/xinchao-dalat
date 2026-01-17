import { useState } from "react";
import AdminLayout from "./admin-layout";
import { 
  CreditCard, 
  Users, 
  Crown,
  TrendingUp,
  Calendar,
  Search,
  Filter,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  Download,
  Eye
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface PaymentStats {
  totalRevenue: number;
  monthlyRevenue: number;
  activeSubscriptions: number;
  freeUsers: number;
  premiumUsers: number;
  churnRate: number;
}

interface Payment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  plan: "free" | "premium_monthly" | "premium_yearly";
  amount: number;
  status: "completed" | "pending" | "failed" | "refunded";
  method: "card" | "kakao" | "toss";
  createdAt: string;
  expiresAt?: string;
}

interface Subscription {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  plan: "free" | "premium_monthly" | "premium_yearly";
  status: "active" | "cancelled" | "expired" | "pending";
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  paymentMethod?: string;
}

const mockStats: PaymentStats = {
  totalRevenue: 15680000,
  monthlyRevenue: 2580000,
  activeSubscriptions: 89,
  freeUsers: 1158,
  premiumUsers: 89,
  churnRate: 3.2
};

const mockRevenueData = [
  { month: "2월", revenue: 980000 },
  { month: "3월", revenue: 1120000 },
  { month: "4월", revenue: 1350000 },
  { month: "5월", revenue: 1480000 },
  { month: "6월", revenue: 1620000 },
  { month: "7월", revenue: 1750000 },
  { month: "8월", revenue: 1680000 },
  { month: "9월", revenue: 1850000 },
  { month: "10월", revenue: 2100000 },
  { month: "11월", revenue: 2350000 },
  { month: "12월", revenue: 2800000 },
  { month: "1월", revenue: 2580000 },
];

const mockPlanDistribution = [
  { name: "무료", value: 1158, color: "#94A3B8" },
  { name: "프리미엄 월간", value: 62, color: "#3B82F6" },
  { name: "프리미엄 연간", value: 27, color: "#8B5CF6" },
];

const mockPayments: Payment[] = [
  {
    id: "PAY-001",
    userId: "user-001",
    userName: "김민수",
    userEmail: "minsu@example.com",
    plan: "premium_monthly",
    amount: 9900,
    status: "completed",
    method: "card",
    createdAt: "2026-01-14T10:30:00",
  },
  {
    id: "PAY-002",
    userId: "user-002",
    userName: "이영희",
    userEmail: "younghee@example.com",
    plan: "premium_yearly",
    amount: 99000,
    status: "completed",
    method: "kakao",
    createdAt: "2026-01-14T09:15:00",
    expiresAt: "2027-01-14T09:15:00",
  },
  {
    id: "PAY-003",
    userId: "user-003",
    userName: "박철수",
    userEmail: "chulsoo@example.com",
    plan: "premium_monthly",
    amount: 9900,
    status: "pending",
    method: "toss",
    createdAt: "2026-01-14T08:45:00",
  },
  {
    id: "PAY-004",
    userId: "user-004",
    userName: "정수진",
    userEmail: "sujin@example.com",
    plan: "premium_monthly",
    amount: 9900,
    status: "failed",
    method: "card",
    createdAt: "2026-01-13T16:20:00",
  },
  {
    id: "PAY-005",
    userId: "user-005",
    userName: "최동현",
    userEmail: "donghyun@example.com",
    plan: "premium_yearly",
    amount: 99000,
    status: "refunded",
    method: "kakao",
    createdAt: "2026-01-12T14:00:00",
  },
];

const mockSubscriptions: Subscription[] = [
  {
    id: "SUB-001",
    userId: "user-001",
    userName: "김민수",
    userEmail: "minsu@example.com",
    plan: "premium_monthly",
    status: "active",
    startDate: "2026-01-14",
    endDate: "2026-02-14",
    autoRenew: true,
    paymentMethod: "카드 ****1234"
  },
  {
    id: "SUB-002",
    userId: "user-002",
    userName: "이영희",
    userEmail: "younghee@example.com",
    plan: "premium_yearly",
    status: "active",
    startDate: "2026-01-14",
    endDate: "2027-01-14",
    autoRenew: true,
    paymentMethod: "카카오페이"
  },
  {
    id: "SUB-003",
    userId: "user-006",
    userName: "홍길동",
    userEmail: "gildong@example.com",
    plan: "premium_monthly",
    status: "cancelled",
    startDate: "2025-12-01",
    endDate: "2026-01-01",
    autoRenew: false,
  },
  {
    id: "SUB-004",
    userId: "user-007",
    userName: "강미영",
    userEmail: "miyoung@example.com",
    plan: "premium_monthly",
    status: "expired",
    startDate: "2025-11-15",
    endDate: "2025-12-15",
    autoRenew: false,
  },
];

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  iconBg,
  subtitle
}: { 
  title: string;
  value: string;
  icon: React.ElementType;
  iconBg: string;
  subtitle?: string;
}) {
  return (
    <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{value}</p>
          {subtitle && (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">{subtitle}</p>
          )}
        </div>
        <Icon className="w-6 h-6 text-[#1E3A5F]" strokeWidth={2.5} />
      </div>
    </Card>
  );
}

const statusConfig = {
  completed: { label: "완료", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  pending: { label: "대기중", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  failed: { label: "실패", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  refunded: { label: "환불", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
};

const subscriptionStatusConfig = {
  active: { label: "활성", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  cancelled: { label: "취소됨", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  expired: { label: "만료", color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400" },
  pending: { label: "대기중", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
};

const planLabels = {
  free: "무료",
  premium_monthly: "프리미엄 월간",
  premium_yearly: "프리미엄 연간"
};

export default function PaymentsPage() {
  const [activeTab, setActiveTab] = useState<"payments" | "subscriptions">("payments");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

  const filteredPayments = mockPayments.filter(payment => {
    const matchesSearch = payment.userName.includes(searchQuery) || 
                          payment.userEmail.includes(searchQuery) ||
                          payment.id.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredSubscriptions = mockSubscriptions.filter(sub => {
    const matchesSearch = sub.userName.includes(searchQuery) || 
                          sub.userEmail.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatShortDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">결제 및 구독 관리</h1>
          <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
            멤버십 결제 내역과 구독 상태를 관리합니다
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="총 매출"
            value={`₩${(mockStats.totalRevenue / 10000).toLocaleString()}만`}
            icon={TrendingUp}
            iconBg="bg-[#1E3A5F]"
            subtitle="누적 매출"
          />
          <StatCard
            title="이번 달 매출"
            value={`₩${(mockStats.monthlyRevenue / 10000).toLocaleString()}만`}
            icon={CreditCard}
            iconBg="bg-[#1E3A5F]"
            subtitle="1월 기준"
          />
          <StatCard
            title="프리미엄 구독자"
            value={mockStats.premiumUsers.toString()}
            icon={Crown}
            iconBg="bg-[#1E3A5F]"
            subtitle={`전체의 ${((mockStats.premiumUsers / (mockStats.freeUsers + mockStats.premiumUsers)) * 100).toFixed(1)}%`}
          />
          <StatCard
            title="무료 사용자"
            value={mockStats.freeUsers.toLocaleString()}
            icon={Users}
            iconBg="bg-[#1E3A5F]"
            subtitle={`이탈률 ${mockStats.churnRate}%`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="col-span-1 lg:col-span-2 p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">월별 매출 추이</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockRevenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={12}
                    width={35}
                    tickFormatter={(value) => `${(value / 10000).toFixed(0)}만`}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`₩${value.toLocaleString()}`, "매출"]}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)', 
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">플랜 분포</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockPlanDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {mockPlanDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number, name: string) => [value.toLocaleString() + "명", name]}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)', 
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {mockPlanDistribution.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{item.name}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div className="flex gap-2">
              <Button
                onClick={() => setActiveTab("payments")}
                className="gap-2 border-0 text-white"
                style={{ backgroundColor: activeTab === "payments" ? "#1E3A5F" : "#94A3B8" }}
                data-testid="tab-payments"
              >
                <CreditCard className="w-4 h-4" />
                결제 내역
              </Button>
              <Button
                onClick={() => setActiveTab("subscriptions")}
                className="gap-2 border-0 text-white"
                style={{ backgroundColor: activeTab === "subscriptions" ? "#1E3A5F" : "#94A3B8" }}
                data-testid="tab-subscriptions"
              >
                <Crown className="w-4 h-4" />
                구독 관리
              </Button>
            </div>
            <Button variant="outline" className="gap-2" data-testid="button-export">
              <Download className="w-4 h-4" />
              내보내기
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#94A3B8] w-4 h-4" />
              <Input
                placeholder="이름, 이메일 검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[150px]" data-testid="select-status">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="상태 필터" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 상태</SelectItem>
                {activeTab === "payments" ? (
                  <>
                    <SelectItem value="completed">완료</SelectItem>
                    <SelectItem value="pending">대기중</SelectItem>
                    <SelectItem value="failed">실패</SelectItem>
                    <SelectItem value="refunded">환불</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="active">활성</SelectItem>
                    <SelectItem value="cancelled">취소됨</SelectItem>
                    <SelectItem value="expired">만료</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {activeTab === "payments" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#334155]">
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">결제 ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">사용자</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">플랜</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">금액</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">상태</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">결제일</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr 
                      key={payment.id} 
                      className="border-b border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#334155]/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm font-mono text-[#0F172A] dark:text-white">{payment.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-white">{payment.userName}</p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{payment.userEmail}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-[#0F172A] dark:text-white">{planLabels[payment.plan]}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                          ₩{payment.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={statusConfig[payment.status].color}>
                          {statusConfig[payment.status].label}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                          {formatDate(payment.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${payment.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedPayment(payment)}>
                              <Eye className="w-4 h-4 mr-2" />
                              상세 보기
                            </DropdownMenuItem>
                            {payment.status === "completed" && (
                              <DropdownMenuItem className="text-orange-600">
                                <RefreshCw className="w-4 h-4 mr-2" />
                                환불 처리
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#334155]">
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">사용자</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">플랜</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">상태</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">시작일</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">만료일</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">자동 갱신</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscriptions.map((sub) => (
                    <tr 
                      key={sub.id} 
                      className="border-b border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#334155]/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-white">{sub.userName}</p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{sub.userEmail}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-[#0F172A] dark:text-white">{planLabels[sub.plan]}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={subscriptionStatusConfig[sub.status].color}>
                          {subscriptionStatusConfig[sub.status].label}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                          {formatShortDate(sub.startDate)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                          {formatShortDate(sub.endDate)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {sub.autoRenew ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-gray-400" />
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" data-testid={`button-actions-${sub.id}`}>
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedSubscription(sub)}>
                              <Eye className="w-4 h-4 mr-2" />
                              상세 보기
                            </DropdownMenuItem>
                            {sub.status === "active" && (
                              <DropdownMenuItem className="text-orange-600">
                                <XCircle className="w-4 h-4 mr-2" />
                                구독 취소
                              </DropdownMenuItem>
                            )}
                            {sub.status === "cancelled" && (
                              <DropdownMenuItem className="text-green-600">
                                <RefreshCw className="w-4 h-4 mr-2" />
                                구독 재활성화
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>결제 상세 정보</DialogTitle>
            </DialogHeader>
            {selectedPayment && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-[#64748B]">결제 ID</p>
                    <p className="font-mono font-medium">{selectedPayment.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">상태</p>
                    <Badge className={statusConfig[selectedPayment.status].color}>
                      {statusConfig[selectedPayment.status].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">사용자</p>
                    <p className="font-medium">{selectedPayment.userName}</p>
                    <p className="text-sm text-[#64748B]">{selectedPayment.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">금액</p>
                    <p className="text-xl font-bold">₩{selectedPayment.amount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">플랜</p>
                    <p className="font-medium">{planLabels[selectedPayment.plan]}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">결제 수단</p>
                    <p className="font-medium capitalize">{selectedPayment.method}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-[#64748B]">결제일시</p>
                    <p className="font-medium">{formatDate(selectedPayment.createdAt)}</p>
                  </div>
                </div>
                {selectedPayment.status === "completed" && (
                  <Button variant="outline" className="w-full text-orange-600 border-orange-200 hover:bg-orange-50">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    환불 처리
                  </Button>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={!!selectedSubscription} onOpenChange={() => setSelectedSubscription(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>구독 상세 정보</DialogTitle>
            </DialogHeader>
            {selectedSubscription && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-[#64748B]">사용자</p>
                    <p className="font-medium">{selectedSubscription.userName}</p>
                    <p className="text-sm text-[#64748B]">{selectedSubscription.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">상태</p>
                    <Badge className={subscriptionStatusConfig[selectedSubscription.status].color}>
                      {subscriptionStatusConfig[selectedSubscription.status].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">플랜</p>
                    <p className="font-medium">{planLabels[selectedSubscription.plan]}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">자동 갱신</p>
                    <p className="font-medium">{selectedSubscription.autoRenew ? "활성화" : "비활성화"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">시작일</p>
                    <p className="font-medium">{formatShortDate(selectedSubscription.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-[#64748B]">만료일</p>
                    <p className="font-medium">{formatShortDate(selectedSubscription.endDate)}</p>
                  </div>
                  {selectedSubscription.paymentMethod && (
                    <div className="col-span-2">
                      <p className="text-sm text-[#64748B]">결제 수단</p>
                      <p className="font-medium">{selectedSubscription.paymentMethod}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {selectedSubscription.status === "active" && (
                    <Button variant="outline" className="flex-1 text-orange-600 border-orange-200 hover:bg-orange-50">
                      <XCircle className="w-4 h-4 mr-2" />
                      구독 취소
                    </Button>
                  )}
                  {selectedSubscription.status === "cancelled" && (
                    <Button variant="outline" className="flex-1 text-green-600 border-green-200 hover:bg-green-50">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      재활성화
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
