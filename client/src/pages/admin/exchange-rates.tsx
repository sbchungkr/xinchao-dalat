import { useState } from "react";
import AdminLayout from "./admin-layout";
import { 
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Save,
  Clock,
  DollarSign,
  Percent,
  AlertCircle,
  CheckCircle,
  Edit2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { useToast } from "@/hooks/use-toast";

interface ExchangeRate {
  currency: string;
  code: string;
  flag: string;
  buyRate: number;
  sellRate: number;
  baseRate: number;
  margin: number;
  lastUpdated: string;
  isActive: boolean;
}

interface RateHistory {
  date: string;
  rate: number;
}

const mockRates: ExchangeRate[] = [
  {
    currency: "한국 원",
    code: "KRW",
    flag: "KR",
    buyRate: 18.2,
    sellRate: 18.8,
    baseRate: 18.5,
    margin: 1.6,
    lastUpdated: "2026-01-14T17:00:00",
    isActive: true
  },
  {
    currency: "미국 달러",
    code: "USD",
    flag: "US",
    buyRate: 24850,
    sellRate: 25150,
    baseRate: 25000,
    margin: 0.6,
    lastUpdated: "2026-01-14T17:00:00",
    isActive: true
  },
  {
    currency: "일본 엔",
    code: "JPY",
    flag: "JP",
    buyRate: 162,
    sellRate: 168,
    baseRate: 165,
    margin: 1.8,
    lastUpdated: "2026-01-14T17:00:00",
    isActive: true
  },
  {
    currency: "중국 위안",
    code: "CNY",
    flag: "CN",
    buyRate: 3420,
    sellRate: 3480,
    baseRate: 3450,
    margin: 0.9,
    lastUpdated: "2026-01-14T17:00:00",
    isActive: false
  },
];

const mockKRWHistory: RateHistory[] = [
  { date: "1/8", rate: 18.3 },
  { date: "1/9", rate: 18.4 },
  { date: "1/10", rate: 18.2 },
  { date: "1/11", rate: 18.5 },
  { date: "1/12", rate: 18.6 },
  { date: "1/13", rate: 18.4 },
  { date: "1/14", rate: 18.5 },
];

const mockUSDHistory: RateHistory[] = [
  { date: "1/8", rate: 24800 },
  { date: "1/9", rate: 24900 },
  { date: "1/10", rate: 25100 },
  { date: "1/11", rate: 25050 },
  { date: "1/12", rate: 24950 },
  { date: "1/13", rate: 25000 },
  { date: "1/14", rate: 25000 },
];

function StatCard({ 
  title, 
  value, 
  subtitle,
  icon: Icon, 
  iconBg,
  trend
}: { 
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  iconBg: string;
  trend?: "up" | "down" | null;
}) {
  return (
    <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-1">{title}</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{value}</p>
            {trend && (
              trend === "up" ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500" />
              )
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </Card>
  );
}

export default function ExchangeRatesPage() {
  const [rates, setRates] = useState<ExchangeRate[]>(mockRates);
  const [editingRate, setEditingRate] = useState<ExchangeRate | null>(null);
  const [editForm, setEditForm] = useState({
    buyRate: 0,
    sellRate: 0,
    margin: 0
  });
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [updateInterval, setUpdateInterval] = useState("30");
  const { toast } = useToast();

  const handleEditRate = (rate: ExchangeRate) => {
    setEditingRate(rate);
    setEditForm({
      buyRate: rate.buyRate,
      sellRate: rate.sellRate,
      margin: rate.margin
    });
  };

  const handleSaveRate = () => {
    if (!editingRate) return;
    
    setRates(prev => prev.map(r => 
      r.code === editingRate.code 
        ? { 
            ...r, 
            buyRate: editForm.buyRate, 
            sellRate: editForm.sellRate,
            margin: editForm.margin,
            lastUpdated: new Date().toISOString()
          }
        : r
    ));
    
    toast({
      title: "환율이 업데이트되었습니다",
      description: `${editingRate.currency} 환율이 성공적으로 변경되었습니다.`,
    });
    
    setEditingRate(null);
  };

  const toggleRateActive = (code: string) => {
    setRates(prev => prev.map(r => 
      r.code === code ? { ...r, isActive: !r.isActive } : r
    ));
  };

  const handleRefreshRates = () => {
    toast({
      title: "환율 업데이트 중...",
      description: "최신 환율 정보를 가져오고 있습니다.",
    });
    
    setTimeout(() => {
      toast({
        title: "환율이 업데이트되었습니다",
        description: "모든 환율이 최신 상태입니다.",
      });
    }, 1500);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">환율 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              실시간 환율 설정 및 수수료를 관리합니다
            </p>
          </div>
          <Button onClick={handleRefreshRates} className="gap-2" data-testid="button-refresh">
            <RefreshCw className="w-4 h-4" />
            환율 새로고침
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="KRW/VND"
            value="18.5"
            subtitle="1원 = 18.5동"
            icon={DollarSign}
            iconBg="bg-[#3B82F6]"
            trend="up"
          />
          <StatCard
            title="USD/VND"
            value="25,000"
            subtitle="1달러 = 25,000동"
            icon={DollarSign}
            iconBg="bg-[#10B981]"
            trend={null}
          />
          <StatCard
            title="평균 마진"
            value="1.2%"
            subtitle="매수/매도 스프레드"
            icon={Percent}
            iconBg="bg-[#F59E0B]"
          />
          <StatCard
            title="마지막 업데이트"
            value="17:00"
            subtitle="2026년 1월 14일"
            icon={Clock}
            iconBg="bg-[#8B5CF6]"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">KRW/VND 추이 (7일)</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockKRWHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip 
                    formatter={(value: number) => [`${value} VND`, "환율"]}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)', 
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#3B82F6" 
                    strokeWidth={2}
                    dot={{ fill: '#3B82F6', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">USD/VND 추이 (7일)</h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockUSDHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toLocaleString()} VND`, "환율"]}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255,255,255,0.95)', 
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    dot={{ fill: '#10B981', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white">환율 설정</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="auto-update"
                  checked={autoUpdate}
                  onCheckedChange={setAutoUpdate}
                  data-testid="switch-auto-update"
                />
                <Label htmlFor="auto-update" className="text-sm text-[#64748B]">자동 업데이트</Label>
              </div>
              {autoUpdate && (
                <div className="flex items-center gap-2">
                  <Label className="text-sm text-[#64748B]">간격:</Label>
                  <select
                    value={updateInterval}
                    onChange={(e) => setUpdateInterval(e.target.value)}
                    className="px-2 py-1 rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm"
                  >
                    <option value="15">15분</option>
                    <option value="30">30분</option>
                    <option value="60">1시간</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#334155]">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">통화</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">매수율</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">매도율</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">마진</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">업데이트</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">상태</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-[#64748B] dark:text-[#94A3B8]">작업</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((rate) => (
                  <tr 
                    key={rate.code} 
                    className="border-b border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#334155]/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-[#334155] flex items-center justify-center text-xs font-bold text-[#64748B]">
                          {rate.flag}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-white">{rate.currency}</p>
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{rate.code}/VND</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                        {rate.buyRate.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-medium text-[#0F172A] dark:text-white">
                        {rate.sellRate.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {rate.margin}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                        {formatDate(rate.lastUpdated)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={rate.isActive}
                          onCheckedChange={() => toggleRateActive(rate.code)}
                          data-testid={`switch-active-${rate.code}`}
                        />
                        <span className={`text-sm ${rate.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                          {rate.isActive ? '활성' : '비활성'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditRate(rate)}
                        data-testid={`button-edit-${rate.code}`}
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        수정
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <h3 className="text-lg font-semibold text-[#0F172A] dark:text-white mb-4">수수료 설정</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-[#F59E0B]" />
                <span className="text-sm font-medium text-[#0F172A] dark:text-white">소액 거래 수수료</span>
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">2.0%</p>
              <p className="text-xs text-[#64748B] mt-1">100만동 미만 거래</p>
            </div>
            <div className="p-4 bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-[#10B981]" />
                <span className="text-sm font-medium text-[#0F172A] dark:text-white">일반 거래 수수료</span>
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">1.0%</p>
              <p className="text-xs text-[#64748B] mt-1">100만동 ~ 500만동</p>
            </div>
            <div className="p-4 bg-[#F8FAFC] dark:bg-[#0F172A] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-[#3B82F6]" />
                <span className="text-sm font-medium text-[#0F172A] dark:text-white">대량 거래 수수료</span>
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">0.5%</p>
              <p className="text-xs text-[#64748B] mt-1">500만동 이상</p>
            </div>
          </div>
        </Card>

        <Dialog open={!!editingRate} onOpenChange={() => setEditingRate(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>환율 수정 - {editingRate?.currency}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>매수율 (Buy Rate)</Label>
                <Input
                  type="number"
                  value={editForm.buyRate}
                  onChange={(e) => setEditForm(prev => ({ ...prev, buyRate: parseFloat(e.target.value) }))}
                  className="mt-1"
                />
                <p className="text-xs text-[#64748B] mt-1">고객이 VND를 사고 외화를 팔 때</p>
              </div>
              <div>
                <Label>매도율 (Sell Rate)</Label>
                <Input
                  type="number"
                  value={editForm.sellRate}
                  onChange={(e) => setEditForm(prev => ({ ...prev, sellRate: parseFloat(e.target.value) }))}
                  className="mt-1"
                />
                <p className="text-xs text-[#64748B] mt-1">고객이 외화를 사고 VND를 팔 때</p>
              </div>
              <div>
                <Label>마진 (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={editForm.margin}
                  onChange={(e) => setEditForm(prev => ({ ...prev, margin: parseFloat(e.target.value) }))}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingRate(null)}>취소</Button>
              <Button onClick={handleSaveRate} className="gap-2">
                <Save className="w-4 h-4" />
                저장
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
