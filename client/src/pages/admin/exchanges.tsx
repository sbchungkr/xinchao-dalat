import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  MoreVertical,
  Coins,
  CheckCircle2,
  XCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface ExchangeProfile {
  id: string;
  userId: string;
  shopName: string;
  exchangeRateId: string | null;
  verified: boolean;
  createdAt: string;
  user?: {
    displayName: string | null;
    email: string | null;
  };
}

interface ExchangesResponse {
  exchanges: ExchangeProfile[];
  total: number;
  page: number;
  limit: number;
}

function formatDate(dateString: string | null) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminExchanges() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedExchange, setSelectedExchange] = useState<ExchangeProfile | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data, isLoading } = useQuery<ExchangesResponse>({
    queryKey: ["/api/admin/exchanges", { search, verified: verifiedFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (verifiedFilter !== "all") params.set("verified", verifiedFilter);
      params.set("page", String(page));
      params.set("limit", "10");
      
      const response = await fetch(`/api/admin/exchanges?${params}`, { credentials: "include" });
      if (!response.ok) {
        return { exchanges: [], total: 0, page: 1, limit: 10 };
      }
      return response.json();
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, verified }: { id: string; verified: boolean }) => {
      const response = await fetch(`/api/admin/exchanges/${id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ verified }),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/exchanges"] });
      toast({ title: "인증 상태가 변경되었습니다." });
    },
    onError: () => {
      toast({ title: "변경 실패", variant: "destructive" });
    },
  });

  const handleViewDetail = (exchange: ExchangeProfile) => {
    setSelectedExchange(exchange);
    setDetailDialogOpen(true);
  };

  const exchanges = data?.exchanges || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">환전소 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              총 {total}개의 환전소
            </p>
          </div>
        </div>

        <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <Input
                placeholder="환전소명으로 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                data-testid="input-exchange-search"
              />
            </div>
            <Select value={verifiedFilter} onValueChange={setVerifiedFilter}>
              <SelectTrigger className="w-[140px] bg-[#F8FAFC] dark:bg-[#0F172A]" data-testid="select-verified-filter">
                <SelectValue placeholder="인증 상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="true">인증됨</SelectItem>
                <SelectItem value="false">미인증</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        <Card className="bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : exchanges.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
              <Coins className="w-12 h-12 mb-4 opacity-50" />
              <p>등록된 환전소가 없습니다</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                    <tr>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">환전소</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">소유자</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">환율 ID</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">인증</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">등록일</th>
                      <th className="text-right px-6 py-4 text-sm font-medium text-[#64748B]">작업</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exchanges.map((exchange) => (
                      <tr 
                        key={exchange.id} 
                        className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                        data-testid={`row-exchange-${exchange.id}`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                              <Coins className="w-5 h-5 text-green-600 dark:text-green-400" />
                            </div>
                            <p className="font-medium text-[#0F172A] dark:text-white">
                              {exchange.shopName}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#64748B]">
                          {exchange.user?.displayName || exchange.user?.email || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#64748B]">
                          {exchange.exchangeRateId || "-"}
                        </td>
                        <td className="px-6 py-4">
                          {exchange.verified ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              인증됨
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                              <XCircle className="w-3 h-3 mr-1" />
                              미인증
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#64748B]">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(exchange.createdAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-exchange-menu-${exchange.id}`}>
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>작업</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleViewDetail(exchange)}>
                                <ExternalLink className="w-4 h-4 mr-2" />
                                상세 보기
                              </DropdownMenuItem>
                              {exchange.verified ? (
                                <DropdownMenuItem 
                                  onClick={() => verifyMutation.mutate({ id: exchange.id, verified: false })}
                                  className="text-orange-600"
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  인증 취소
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem 
                                  onClick={() => verifyMutation.mutate({ id: exchange.id, verified: true })}
                                  className="text-green-600"
                                >
                                  <CheckCircle2 className="w-4 h-4 mr-2" />
                                  인증하기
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

              {totalPages > 1 && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8F0] dark:border-[#334155]">
                  <p className="text-sm text-[#64748B]">
                    {((page - 1) * 10) + 1} - {Math.min(page * 10, total)} / {total}개
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={page === 1}
                      onClick={() => setPage(p => p - 1)}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-[#64748B]">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={page === totalPages}
                      onClick={() => setPage(p => p + 1)}
                      data-testid="button-next-page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>

        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>환전소 상세 정보</DialogTitle>
              <DialogDescription>
                {selectedExchange?.shopName}
              </DialogDescription>
            </DialogHeader>
            {selectedExchange && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">환전소명</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{selectedExchange.shopName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">인증 상태</label>
                    <p className="mt-1">
                      {selectedExchange.verified ? (
                        <Badge className="bg-green-100 text-green-700">인증됨</Badge>
                      ) : (
                        <Badge variant="secondary">미인증</Badge>
                      )}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">환율 ID</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{selectedExchange.exchangeRateId || "-"}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">등록일</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{formatDate(selectedExchange.createdAt)}</p>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetailDialogOpen(false)}>
                닫기
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
