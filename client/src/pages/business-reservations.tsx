import { useState, useMemo } from "react";
import { ArrowLeft, Calendar, Clock, Users, Phone, User, CheckCircle, XCircle, Clock3, MessageSquare, UserCog, Store } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import partnerAffiliatesData from "@/data/partner-affiliates.json";

interface Reservation {
  id: string;
  userId: string;
  businessId: string;
  businessOwnerId: string;
  businessName?: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  requestNote: string | null;
  status: string;
  customerAction: string | null;
  partnerId?: string | null;
  createdAt: string;
}

interface PartnerManagerEntry {
  id: string;
  userId: string;
  partnerId: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: "대기중", color: "text-amber-600 bg-amber-100", icon: Clock3 },
  confirmed: { label: "확정", color: "text-green-600 bg-green-100", icon: CheckCircle },
  completed: { label: "완료", color: "text-blue-600 bg-blue-100", icon: CheckCircle },
  cancelled: { label: "취소됨", color: "text-red-600 bg-red-100", icon: XCircle },
};

export default function BusinessReservations() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<"business" | "partner">("business");
  const [selectedPartnerIdx, setSelectedPartnerIdx] = useState(0);
  const [bizTab, setBizTab] = useState<"pending" | "confirmed" | "all">("pending");
  const [ptTab, setPtTab] = useState<"pending" | "confirmed" | "all">("pending");
  const [actionDialog, setActionDialog] = useState<{
    isOpen: boolean;
    reservation: Reservation | null;
    action: "confirm" | "cancel" | "complete" | null;
    source: "business" | "partner";
  }>({ isOpen: false, reservation: null, action: null, source: "business" });

  /* ── 내 업소 예약 ── */
  const { data: bizReservations = [], isLoading: bizLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/business"],
  });

  /* ── 내 업소 목록 (파트너 전용 여부 판단) ── */
  const { data: myBusinesses = [], isLoading: bizListLoading } = useQuery<any[]>({
    queryKey: ["/api/my-businesses"],
  });

  /* ── 파트너 관리 목록 ── */
  const { data: partnerManagerEntries = [] } = useQuery<PartnerManagerEntry[]>({
    queryKey: ["/api/partner-managers/me"],
  });

  /* ── 현재 선택된 파트너 예약 ── */
  const activePartnerId = partnerManagerEntries[selectedPartnerIdx]?.partnerId ?? null;
  const { data: ptReservations = [], isLoading: ptLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/partner", activePartnerId],
    queryFn: () => fetch(`/api/reservations/partner/${activePartnerId}`).then(r => r.json()),
    enabled: !!activePartnerId,
  });

  /* ── 파트너 전용 여부 ── */
  const isPartnerOnly = !bizListLoading && myBusinesses.length === 0 && partnerManagerEntries.length > 0;
  const hasPartner = partnerManagerEntries.length > 0;

  /* ── 상태 변경 ── */
  const updateStatus = useMutation({
    mutationFn: async ({ reservationId, status }: { reservationId: string; status: string }) => {
      return apiRequest("PATCH", `/api/reservations/${reservationId}/status`, { status });
    },
    onSuccess: () => {
      const labels = { confirm: "예약이 확정되었습니다", cancel: "예약이 취소되었습니다", complete: "완료 처리되었습니다" };
      toast({ title: "상태 변경 완료", description: labels[actionDialog.action || "confirm"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/business"] });
      if (activePartnerId) queryClient.invalidateQueries({ queryKey: ["/api/reservations/partner", activePartnerId] });
      setActionDialog({ isOpen: false, reservation: null, action: null, source: "business" });
    },
    onError: () => {
      toast({ title: "상태 변경 실패", variant: "destructive" });
    },
  });

  const handleAction = (reservation: Reservation, action: "confirm" | "cancel" | "complete", source: "business" | "partner") => {
    setActionDialog({ isOpen: true, reservation, action, source });
  };

  const confirmAction = () => {
    if (!actionDialog.reservation || !actionDialog.action) return;
    const statusMap = { confirm: "confirmed", cancel: "cancelled", complete: "completed" };
    updateStatus.mutate({ reservationId: actionDialog.reservation.id, status: statusMap[actionDialog.action] });
  };

  const today = new Date().toISOString().split("T")[0];

  const filteredBiz = bizReservations.filter(r => {
    if (bizTab === "pending") return r.status === "pending";
    if (bizTab === "confirmed") return r.status === "confirmed" && r.reservationDate >= today;
    return true;
  });
  const filteredPt = ptReservations.filter(r => {
    if (ptTab === "pending") return r.status === "pending";
    if (ptTab === "confirmed") return r.status === "confirmed" && r.reservationDate >= today;
    return true;
  });

  const bizPendingCount = bizReservations.filter(r => r.status === "pending").length;
  const bizConfirmedCount = bizReservations.filter(r => r.status === "confirmed" && r.reservationDate >= today).length;
  const ptPendingCount = ptReservations.filter(r => r.status === "pending").length;
  const ptConfirmedCount = ptReservations.filter(r => r.status === "confirmed" && r.reservationDate >= today).length;

  const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "short",
  });

  const activePartner = partnerAffiliatesData.partners.find((p: any) => p.id === activePartnerId);

  /* ── 예약 카드 렌더 ── */
  const renderCard = (reservation: Reservation, source: "business" | "partner") => {
    const statusInfo = STATUS_LABELS[reservation.status] || STATUS_LABELS.pending;
    const StatusIcon = statusInfo.icon;
    return (
      <div key={reservation.id} className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-sm" data-testid={`reservation-card-${reservation.id}`}>
        <div className="flex items-start justify-between mb-3">
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
            <StatusIcon className="w-3 h-3" />
            {statusInfo.label}
          </span>
          <span className="text-xs text-muted-foreground">
            {new Date(reservation.createdAt).toLocaleDateString("ko-KR")} {new Date(reservation.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 요청
          </span>
        </div>

        {reservation.businessName && (
          <div className="flex items-center gap-2 mb-2">
            <Store className="w-4 h-4" style={{ color: primaryColor }} />
            <span className="font-semibold text-sm">{reservation.businessName}</span>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" style={{ color: primaryColor }} />
            <span className="font-medium">{reservation.customerName}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
            <span>{formatDate(reservation.reservationDate)}</span>
            <span className="text-muted-foreground">|</span>
            <span>{reservation.reservationTime}</span>
            <span className="text-muted-foreground">|</span>
            <span>{reservation.partySize}명</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4" style={{ color: primaryColor }} />
            <a href={`tel:${reservation.customerPhone}`} className="text-blue-600">{reservation.customerPhone}</a>
          </div>
          {reservation.requestNote && (
            <div className="mt-2 p-2 bg-muted/50 rounded-lg">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 mt-0.5" style={{ color: primaryColor }} />
                <p className="text-sm text-muted-foreground">{reservation.requestNote}</p>
              </div>
            </div>
          )}
        </div>

        {reservation.status === "pending" && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-border">
            <Button variant="outline" className="flex-1 border-0 bg-gray-100 dark:bg-gray-800" onClick={() => handleAction(reservation, "cancel", source)} data-testid={`button-cancel-${reservation.id}`}>
              <XCircle className="w-4 h-4 mr-1" />거절
            </Button>
            <Button className="flex-1 border-0" style={{ backgroundColor: primaryColor }} onClick={() => handleAction(reservation, "confirm", source)} data-testid={`button-confirm-${reservation.id}`}>
              <CheckCircle className="w-4 h-4 mr-1" />확정
            </Button>
          </div>
        )}
        {reservation.status === "confirmed" && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-border">
            <Button variant="outline" className="flex-1 border-0 bg-gray-100 dark:bg-gray-800" onClick={() => handleAction(reservation, "cancel", source)} data-testid={`button-cancel-${reservation.id}`}>취소</Button>
            <Button className="flex-1 border-0" style={{ backgroundColor: primaryColor }} onClick={() => handleAction(reservation, "complete", source)} data-testid={`button-complete-${reservation.id}`}>완료 처리</Button>
          </div>
        )}
        {reservation.customerAction && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              고객 액션: {reservation.customerAction === "confirm" ? "예약 실행 확인됨" : "고객이 취소함"}
            </p>
          </div>
        )}
      </div>
    );
  };

  /* ── 파트너 예약 탭 UI (공용) ── */
  const renderPartnerContent = () => (
    <>
      {/* 다중 파트너인 경우 선택 탭 */}
      {partnerManagerEntries.length > 1 && (
        <div className="flex gap-2 mb-3">
          {partnerManagerEntries.map((entry, idx) => {
            const p = partnerAffiliatesData.partners.find((pp: any) => pp.id === entry.partnerId);
            return (
              <Button
                key={entry.id}
                variant={selectedPartnerIdx === idx ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPartnerIdx(idx)}
                style={selectedPartnerIdx === idx ? { backgroundColor: primaryColor } : {}}
              >
                {p ? (p as any).name : entry.partnerId}
              </Button>
            );
          })}
        </div>
      )}

      {/* 파트너 헤더 */}
      {activePartner && (
        <div className="flex items-center gap-2 mb-3 px-1">
          <img src={(activePartner as any).image} alt={(activePartner as any).name} className="w-7 h-7 rounded-full object-cover" />
          <span className="font-semibold text-sm text-[#0F172A] dark:text-white">{(activePartner as any).name} 파트너 예약</span>
        </div>
      )}

      {/* 상태 탭 */}
      <div className="flex gap-2 mb-4">
        {(["pending", "confirmed", "all"] as const).map(tab => (
          <Button
            key={tab}
            variant={ptTab === tab ? "default" : "outline"}
            className="flex-1"
            onClick={() => setPtTab(tab)}
            style={ptTab === tab ? { backgroundColor: primaryColor } : {}}
            data-testid={`tab-pt-${tab}`}
          >
            {tab === "pending" ? `대기중 (${ptPendingCount})` : tab === "confirmed" ? `확정됨 (${ptConfirmedCount})` : "전체"}
          </Button>
        ))}
      </div>

      {ptLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
        </div>
      ) : filteredPt.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">
            {ptTab === "pending" ? "대기중인 예약이 없습니다" : ptTab === "confirmed" ? "확정된 예약이 없습니다" : "예약이 없습니다"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">{filteredPt.map(r => renderCard(r, "partner"))}</div>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
      <div className="sticky top-0 z-50 shadow-sm" style={{ backgroundColor: primaryColor }}>
        <div className="flex items-center h-14 px-4">
          <button onClick={() => window.history.back()} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover-elevate" data-testid="button-back">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <span className="flex-1 text-center text-lg font-bold text-white">예약 관리</span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        {/* 파트너 전용 계정: 모드 토글 없이 바로 파트너 예약 표시 */}
        {isPartnerOnly && renderPartnerContent()}

        {/* 업소도 있고 파트너도 있는 계정: 모드 토글 표시 */}
        {!isPartnerOnly && hasPartner && (
          <>
            <div className="flex gap-2 mb-4">
              <Button
                variant={viewMode === "business" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setViewMode("business")}
                style={viewMode === "business" ? { backgroundColor: primaryColor } : {}}
                data-testid="tab-view-business"
              >
                <Users className="w-4 h-4 mr-1.5" />내 업소 예약
              </Button>
              <Button
                variant={viewMode === "partner" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setViewMode("partner")}
                style={viewMode === "partner" ? { backgroundColor: primaryColor } : {}}
                data-testid="tab-view-partner"
              >
                <UserCog className="w-4 h-4 mr-1.5" />파트너업체 예약
              </Button>
            </div>
            {viewMode === "partner" ? renderPartnerContent() : renderBizContent()}
          </>
        )}

        {/* 일반 업소 오너 (파트너 아님): 기존 UI */}
        {!isPartnerOnly && !hasPartner && renderBizContent()}
      </div>

      {/* 액션 다이얼로그 */}
      <Dialog open={actionDialog.isOpen} onOpenChange={open => !open && setActionDialog({ isOpen: false, reservation: null, action: null, source: "business" })}>
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-md">
          <div className="flex items-center justify-center gap-2 py-4 rounded-t-2xl" style={{ backgroundColor: actionDialog.action === "cancel" ? "#ef4444" : primaryColor }}>
            {actionDialog.action === "confirm" && <CheckCircle className="w-6 h-6 text-white" />}
            {actionDialog.action === "cancel" && <XCircle className="w-6 h-6 text-white" />}
            {actionDialog.action === "complete" && <CheckCircle className="w-6 h-6 text-white" />}
            <span className="text-lg font-bold text-white">
              {actionDialog.action === "confirm" && "예약 확정"}
              {actionDialog.action === "cancel" && "예약 취소"}
              {actionDialog.action === "complete" && "예약 완료 처리"}
            </span>
          </div>
          <div className="p-4">
            <p className="text-center text-muted-foreground whitespace-pre-line mb-4">
              {actionDialog.action === "confirm" && "이 예약을 확정하시겠습니까?\n고객에게 확정 알림이 발송됩니다."}
              {actionDialog.action === "cancel" && "이 예약을 취소하시겠습니까?\n고객에게 취소 알림이 발송됩니다."}
              {actionDialog.action === "complete" && "이 예약을 완료 처리하시겠습니까?"}
            </p>
            {actionDialog.reservation && (
              <div className="py-4 space-y-2 border-t border-b border-border">
                <p><strong>고객:</strong> {actionDialog.reservation.customerName}</p>
                <p><strong>날짜:</strong> {formatDate(actionDialog.reservation.reservationDate)}</p>
                <p><strong>시간:</strong> {actionDialog.reservation.reservationTime}</p>
                <p><strong>인원:</strong> {actionDialog.reservation.partySize}명</p>
              </div>
            )}
            <div className="flex gap-2 mt-4">
              <Button variant="outline" className="flex-1 border-0 bg-gray-100 dark:bg-gray-800" onClick={() => setActionDialog({ isOpen: false, reservation: null, action: null, source: "business" })}>취소</Button>
              <Button className="flex-1 border-0" style={{ backgroundColor: actionDialog.action === "cancel" ? "#ef4444" : primaryColor }} onClick={confirmAction} disabled={updateStatus.isPending}>
                {updateStatus.isPending ? "처리중..." : "확인"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="h-20" />
      <BottomTabNav />
    </div>
  );

  /* ── 내 업소 예약 콘텐츠 ── */
  function renderBizContent() {
    return (
      <>
        <div className="flex gap-2 mb-4">
          {(["pending", "confirmed", "all"] as const).map(tab => (
            <Button
              key={tab}
              variant={bizTab === tab ? "default" : "outline"}
              className="flex-1"
              onClick={() => setBizTab(tab)}
              style={bizTab === tab ? { backgroundColor: primaryColor } : {}}
              data-testid={`tab-biz-${tab}`}
            >
              {tab === "pending" ? `대기중 (${bizPendingCount})` : tab === "confirmed" ? `확정됨 (${bizConfirmedCount})` : "전체"}
            </Button>
          ))}
        </div>

        {bizLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
          </div>
        ) : filteredBiz.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {bizTab === "pending" ? "대기중인 예약이 없습니다" : bizTab === "confirmed" ? "확정된 예약이 없습니다" : "예약이 없습니다"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">{filteredBiz.map(r => renderCard(r, "business"))}</div>
        )}
      </>
    );
  }
}
