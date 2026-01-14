import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  MoreVertical,
  Building2,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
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

interface BusinessProfile {
  id: string;
  userId: string;
  businessName: string;
  placeIds: string[] | null;
  contactPhone: string | null;
  contactEmail: string | null;
  verified: boolean;
  createdAt: string;
  user?: {
    displayName: string | null;
    email: string | null;
  };
}

interface BusinessesResponse {
  businesses: BusinessProfile[];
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

export default function AdminBusinesses() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessProfile | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const { data, isLoading } = useQuery<BusinessesResponse>({
    queryKey: ["/api/admin/businesses", { search, verified: verifiedFilter, page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (verifiedFilter !== "all") params.set("verified", verifiedFilter);
      params.set("page", String(page));
      params.set("limit", "10");
      
      const response = await fetch(`/api/admin/businesses?${params}`, { credentials: "include" });
      if (!response.ok) {
        return { businesses: [], total: 0, page: 1, limit: 10 };
      }
      return response.json();
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, verified }: { id: string; verified: boolean }) => {
      const response = await fetch(`/api/admin/businesses/${id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ verified }),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/businesses"] });
      toast({ title: "인증 상태가 변경되었습니다." });
    },
    onError: () => {
      toast({ title: "변경 실패", variant: "destructive" });
    },
  });

  const handleViewDetail = (business: BusinessProfile) => {
    setSelectedBusiness(business);
    setDetailDialogOpen(true);
  };

  const businesses = data?.businesses || [];
  const total = data?.total || 0;
  const totalPages = Math.ceil(total / 10);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">비즈니스 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              총 {total}개의 비즈니스 프로필
            </p>
          </div>
        </div>

        <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <Input
                placeholder="비즈니스명으로 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-[#F8FAFC] dark:bg-[#0F172A] border-[#E2E8F0] dark:border-[#334155]"
                data-testid="input-business-search"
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
          ) : businesses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-[#64748B]">
              <Building2 className="w-12 h-12 mb-4 opacity-50" />
              <p>등록된 비즈니스가 없습니다</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F8FAFC] dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#334155]">
                    <tr>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">비즈니스</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">소유자</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">연락처</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">인증</th>
                      <th className="text-left px-6 py-4 text-sm font-medium text-[#64748B]">등록일</th>
                      <th className="text-right px-6 py-4 text-sm font-medium text-[#64748B]">작업</th>
                    </tr>
                  </thead>
                  <tbody>
                    {businesses.map((business) => (
                      <tr 
                        key={business.id} 
                        className="border-b border-[#E2E8F0] dark:border-[#334155] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A]/50 transition-colors"
                        data-testid={`row-business-${business.id}`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                              <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <p className="font-medium text-[#0F172A] dark:text-white">
                                {business.businessName}
                              </p>
                              <p className="text-sm text-[#64748B]">
                                {business.placeIds?.length || 0}개 장소 연결
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#64748B]">
                          {business.user?.displayName || business.user?.email || "-"}
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {business.contactPhone && (
                              <div className="flex items-center gap-1 text-sm text-[#64748B]">
                                <Phone className="w-3 h-3" />
                                {business.contactPhone}
                              </div>
                            )}
                            {business.contactEmail && (
                              <div className="flex items-center gap-1 text-sm text-[#64748B]">
                                <Mail className="w-3 h-3" />
                                {business.contactEmail}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {business.verified ? (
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
                            {formatDate(business.createdAt)}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-business-menu-${business.id}`}>
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>작업</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleViewDetail(business)}>
                                <ExternalLink className="w-4 h-4 mr-2" />
                                상세 보기
                              </DropdownMenuItem>
                              {business.verified ? (
                                <DropdownMenuItem 
                                  onClick={() => verifyMutation.mutate({ id: business.id, verified: false })}
                                  className="text-orange-600"
                                >
                                  <XCircle className="w-4 h-4 mr-2" />
                                  인증 취소
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem 
                                  onClick={() => verifyMutation.mutate({ id: business.id, verified: true })}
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
              <DialogTitle>비즈니스 상세 정보</DialogTitle>
              <DialogDescription>
                {selectedBusiness?.businessName}
              </DialogDescription>
            </DialogHeader>
            {selectedBusiness && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">비즈니스명</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{selectedBusiness.businessName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">인증 상태</label>
                    <p className="mt-1">
                      {selectedBusiness.verified ? (
                        <Badge className="bg-green-100 text-green-700">인증됨</Badge>
                      ) : (
                        <Badge variant="secondary">미인증</Badge>
                      )}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">연락처</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{selectedBusiness.contactPhone || "-"}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#64748B]">이메일</label>
                    <p className="mt-1 text-[#0F172A] dark:text-white">{selectedBusiness.contactEmail || "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-[#64748B]">연결된 장소</label>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {selectedBusiness.placeIds?.length ? (
                        selectedBusiness.placeIds.map((id, idx) => (
                          <Badge key={idx} variant="outline">{id}</Badge>
                        ))
                      ) : (
                        <p className="text-[#64748B]">연결된 장소 없음</p>
                      )}
                    </div>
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
