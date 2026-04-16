import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { PageHeader } from "@/components/page-header";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Store, Plus, Pencil, Trash2, Search, Loader2, CheckCircle, X } from "lucide-react";

interface Affiliate {
  id: string;
  businessId: string;
  discountRate: string | null;
  note: string | null;
  raw: boolean;
  badges: { label: string; rate: string }[] | null;
  _rowId?: number;
}

interface BusinessSearchResult {
  id: string;
  name: string;
  category: string;
  shortId?: number;
}

export default function PartnerAffiliatesManager() {
  const { partnerId } = useParams<{ partnerId: string }>();
  const { user } = useAuth();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [, navigate] = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editTarget, setEditTarget] = useState<Affiliate | null>(null);
  const [editDiscount, setEditDiscount] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editRaw, setEditRaw] = useState(false);

  const isAdmin = user?.role === "admin" || user?.role === "subadmin";

  const { data: myManagement = [] } = useQuery<{ partnerId: string }[]>({
    queryKey: ["/api/partner-managers/me"],
    enabled: !!user,
  });
  const isAuthorized = isAdmin || myManagement.some(m => m.partnerId === partnerId);

  const { data, isLoading } = useQuery<{ profile: any; affiliates: Affiliate[] }>({
    queryKey: ["/api/partner-affiliates", partnerId],
    enabled: isAuthorized,
  });
  const profile = data?.profile;
  const affiliates: Affiliate[] = data?.affiliates ?? [];

  const { data: bizSearchData } = useQuery<{ businesses: BusinessSearchResult[] }>({
    queryKey: ["/api/businesses/search", searchQuery],
    queryFn: () =>
      fetch(`/api/businesses/search?freeTextSearch=${encodeURIComponent(searchQuery)}&limit=20`).then(r => r.json()),
    enabled: searchQuery.length >= 1 && showAddDialog,
    staleTime: 10000,
  });
  const bizResults = bizSearchData?.businesses ?? [];

  const addAffiliate = useMutation({
    mutationFn: (data: { businessId: string; discountRate?: string; note?: string }) =>
      apiRequest("POST", `/api/partner-affiliates/${partnerId}/businesses`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates", partnerId] });
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates"] });
      toast({ description: "제휴업소가 추가되었습니다." });
    },
    onError: () => toast({ description: "추가 실패", variant: "destructive" }),
  });

  const updateAffiliate = useMutation({
    mutationFn: ({ rowId, data }: { rowId: number; data: any }) =>
      apiRequest("PATCH", `/api/partner-affiliates/${partnerId}/businesses/${rowId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates", partnerId] });
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates"] });
      setEditTarget(null);
      toast({ description: "수정되었습니다." });
    },
    onError: () => toast({ description: "수정 실패", variant: "destructive" }),
  });

  const removeAffiliate = useMutation({
    mutationFn: (rowId: number) =>
      apiRequest("DELETE", `/api/partner-affiliates/${partnerId}/businesses/${rowId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates", partnerId] });
      qc.invalidateQueries({ queryKey: ["/api/partner-affiliates"] });
      toast({ description: "제휴 해제되었습니다." });
    },
    onError: () => toast({ description: "해제 실패", variant: "destructive" }),
  });

  if (!user) return <div className="p-8 text-center text-[#999]">로그인이 필요합니다.</div>;
  if (!isAuthorized) return <div className="p-8 text-center text-[#999]">접근 권한이 없습니다.</div>;

  const affiliateIds = new Set(affiliates.map(a => a.businessId));

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A] pb-24">
      <PageHeader
        title={profile ? `${profile.name} 제휴업소 관리` : "제휴업소 관리"}
        subtitle={`총 ${affiliates.length}개 제휴업소`}
        onBack={() => navigate("/partner-board")}
      />

      <div className="px-4 max-w-lg mx-auto mt-4">
        {/* 파트너 프로필 배너 */}
        {profile && (
          <>
            <div
              className="rounded-2xl p-4 mb-2 flex items-center gap-3"
              style={{ backgroundColor: `${profile.color}15`, border: `1.5px solid ${profile.color}30` }}
            >
              {profile.image && (
                <img src={profile.image} alt={profile.name} className="w-10 h-10 rounded-full object-cover" />
              )}
              <div>
                <p className="font-bold text-base text-[#1A1A1A] dark:text-white">{profile.name}</p>
                <p className="text-xs text-[#666] dark:text-[#AAA]">{profile.discountNote}</p>
              </div>
              <Button
                size="sm"
                className="ml-auto text-white border-0 text-xs"
                style={{ backgroundColor: profile.color }}
                onClick={() => setShowAddDialog(true)}
                data-testid="button-add-affiliate"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                업소 추가
              </Button>
            </div>
            {partnerId === "youtuber-seodori" && (
              <a
                href="https://open.kakao.com/o/suhIP45g"
                target="_blank"
                rel="noopener noreferrer"
                className="mb-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold text-sm"
                style={{ backgroundColor: "#FEE500", color: "#3C1E1E" }}
                data-testid="button-kakao-openchat"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#3C1E1E">
                  <path d="M12 3C6.477 3 2 6.582 2 11c0 2.9 1.742 5.45 4.38 7.02L5.5 21l3.26-1.87C9.7 19.35 10.84 19.5 12 19.5c5.523 0 10-3.582 10-8s-4.477-8-10-8z"/>
                </svg>
                서도리 제휴업체 예약문의 카카오톡
              </a>
            )}
          </>
        )}

        {/* 제휴업소 목록 */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#999]" />
          </div>
        ) : affiliates.length === 0 ? (
          <div className="text-center py-12 text-[#999] text-sm">
            아직 등록된 제휴업소가 없습니다.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {affiliates.map((aff) => (
              <div
                key={aff._rowId ?? aff.businessId}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-sm border border-[#F0F0F0] dark:border-[#3A3C3E]"
                data-testid={`affiliate-card-${aff.businessId}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Store className="w-4 h-4 shrink-0 text-[#999]" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1A1A] dark:text-white truncate">
                        {aff.businessId}
                      </p>
                      {aff.note && (
                        <p className="text-xs text-[#666] dark:text-[#AAA] mt-0.5">{aff.note}</p>
                      )}
                      {aff.badges && aff.badges.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {aff.badges.map((b, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                              {b.label} {b.rate}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {aff.discountRate && (
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: profile?.color ?? primaryColor }}
                      >
                        {aff.discountRate}
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setEditTarget(aff);
                        setEditDiscount(aff.discountRate ?? "");
                        setEditNote(aff.note ?? "");
                        setEditRaw(aff.raw ?? false);
                      }}
                      className="p-1.5 rounded-lg hover:bg-[#F0F0F0] dark:hover:bg-[#3A3C3E]"
                      data-testid={`button-edit-affiliate-${aff.businessId}`}
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#666]" />
                    </button>
                    <button
                      onClick={() => {
                        if (aff._rowId && confirm("제휴를 해제하시겠습니까?")) {
                          removeAffiliate.mutate(aff._rowId);
                        }
                      }}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                      data-testid={`button-remove-affiliate-${aff.businessId}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 업소 추가 Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>제휴업소 추가</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999]" />
              <Input
                placeholder="업소명 검색..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-business"
              />
            </div>
            <div className="max-h-60 overflow-y-auto flex flex-col gap-1.5">
              {bizResults.map(biz => {
                const alreadyAdded = affiliateIds.has(biz.id);
                return (
                  <button
                    key={biz.id}
                    disabled={alreadyAdded || addAffiliate.isPending}
                    onClick={() => {
                      addAffiliate.mutate({ businessId: biz.id, discountRate: "", note: biz.name });
                      setShowAddDialog(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-[#F5F5F5] dark:hover:bg-[#333] disabled:opacity-50 transition-colors"
                    data-testid={`biz-result-${biz.id}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Store className="w-3.5 h-3.5 shrink-0 text-[#999]" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1A1A1A] dark:text-white truncate">{biz.name}</p>
                        <p className="text-xs text-[#999]">{biz.category} {biz.shortId ? `· #${biz.shortId}` : ""}</p>
                      </div>
                    </div>
                    {alreadyAdded ? (
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-[#999] shrink-0" />
                    )}
                  </button>
                );
              })}
              {searchQuery.length >= 1 && bizResults.length === 0 && (
                <p className="text-center text-sm text-[#999] py-4">검색 결과가 없습니다.</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 수정 Dialog */}
      <Dialog open={!!editTarget} onOpenChange={open => !open && setEditTarget(null)}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>제휴 정보 수정</DialogTitle>
          </DialogHeader>
          {editTarget && (
            <div className="flex flex-col gap-3 mt-2">
              <p className="text-sm text-[#666] dark:text-[#AAA]">
                업소: <span className="font-medium text-[#1A1A1A] dark:text-white">{editTarget.businessId}</span>
              </p>
              <div>
                <label className="text-xs font-medium text-[#666] dark:text-[#AAA] mb-1 block">할인율</label>
                <Input
                  placeholder="예: 10%, 90분 45만동 균일가"
                  value={editDiscount}
                  onChange={e => setEditDiscount(e.target.value)}
                  data-testid="input-edit-discount"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#666] dark:text-[#AAA] mb-1 block">메모</label>
                <Input
                  placeholder="예: 마사지30%"
                  value={editNote}
                  onChange={e => setEditNote(e.target.value)}
                  data-testid="input-edit-note"
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editRaw}
                  onChange={e => setEditRaw(e.target.checked)}
                  data-testid="checkbox-edit-raw"
                />
                할인율을 그대로 표시 (raw)
              </label>
              <div className="flex gap-2 mt-1">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setEditTarget(null)}
                  data-testid="button-cancel-edit"
                >
                  취소
                </Button>
                <Button
                  className="flex-1 text-white border-0"
                  style={{ backgroundColor: primaryColor }}
                  disabled={updateAffiliate.isPending}
                  onClick={() => {
                    if (editTarget._rowId) {
                      updateAffiliate.mutate({
                        rowId: editTarget._rowId,
                        data: { discountRate: editDiscount, note: editNote, raw: editRaw },
                      });
                    }
                  }}
                  data-testid="button-save-edit"
                >
                  {updateAffiliate.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "저장"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <BottomTabNav />
    </div>
  );
}
