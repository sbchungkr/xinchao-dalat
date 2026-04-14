import { useState } from "react";
import { ArrowLeft, Calendar, Clock, Users, Phone, User, CheckCircle, XCircle, Clock3, MessageSquare, UserCog, ExternalLink } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
  const [selectedTab, setSelectedTab] = useState<"pending" | "confirmed" | "all">("pending");
  const [actionDialog, setActionDialog] = useState<{ isOpen: boolean; reservation: Reservation | null; action: "confirm" | "cancel" | "complete" | null }>({
    isOpen: false,
    reservation: null,
    action: null,
  });

  const { data: reservations = [], isLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/business"],
  });

  const { data: partnerManagerEntries = [] } = useQuery<PartnerManagerEntry[]>({
    queryKey: ["/api/partner-managers/me"],
  });

  const updateReservationStatus = useMutation({
    mutationFn: async ({ reservationId, status }: { reservationId: string; status: string }) => {
      return apiRequest("PATCH", `/api/reservations/${reservationId}/status`, { status });
    },
    onSuccess: () => {
      const actionLabels = {
        confirm: "예약이 확정되었습니다",
        cancel: "예약이 취소되었습니다",
        complete: "예약이 완료 처리되었습니다",
      };
      toast({
        title: "상태 변경 완료",
        description: actionLabels[actionDialog.action || "confirm"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/business"] });
      setActionDialog({ isOpen: false, reservation: null, action: null });
    },
    onError: () => {
      toast({
        title: "상태 변경 실패",
        description: "예약 상태 변경 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleAction = (reservation: Reservation, action: "confirm" | "cancel" | "complete") => {
    setActionDialog({ isOpen: true, reservation, action });
  };

  const confirmAction = () => {
    if (!actionDialog.reservation || !actionDialog.action) return;
    const statusMap = {
      confirm: "confirmed",
      cancel: "cancelled",
      complete: "completed",
    };
    updateReservationStatus.mutate({
      reservationId: actionDialog.reservation.id,
      status: statusMap[actionDialog.action],
    });
  };

  const today = new Date().toISOString().split("T")[0];

  const filteredReservations = reservations.filter((r) => {
    if (selectedTab === "pending") return r.status === "pending";
    if (selectedTab === "confirmed") return r.status === "confirmed" && r.reservationDate >= today;
    return true;
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" });
  };

  const pendingCount = reservations.filter(r => r.status === "pending").length;
  const confirmedCount = reservations.filter(r => r.status === "confirmed" && r.reservationDate >= today).length;

  const hasPartnerEntries = partnerManagerEntries.length > 0;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
      <div className="sticky top-0 z-50 shadow-sm" style={{ backgroundColor: primaryColor }}>
        <div className="flex items-center h-14 px-4">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <span className="flex-1 text-center text-lg font-bold text-white">예약 관리</span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        {/* 뷰 모드 선택 — 파트너 관리자인 경우에만 표시 */}
        {hasPartnerEntries && (
          <div className="flex gap-2 mb-4">
            <Button
              variant={viewMode === "business" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setViewMode("business")}
              style={viewMode === "business" ? { backgroundColor: primaryColor } : {}}
              data-testid="tab-view-business"
            >
              <Users className="w-4 h-4 mr-1.5" />
              내 업소 예약
            </Button>
            <Button
              variant={viewMode === "partner" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setViewMode("partner")}
              style={viewMode === "partner" ? { backgroundColor: primaryColor } : {}}
              data-testid="tab-view-partner"
            >
              <UserCog className="w-4 h-4 mr-1.5" />
              파트너업체 예약
            </Button>
          </div>
        )}

        {/* 파트너업체 예약 관리 뷰 */}
        {viewMode === "partner" && hasPartnerEntries && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground mb-2">관리 중인 파트너 채널의 예약을 확인합니다.</p>
            {partnerManagerEntries.map((entry) => {
              const partner = partnerAffiliatesData.partners.find((p: any) => p.id === entry.partnerId);
              if (!partner) return null;
              return (
                <Link key={entry.id} href={`/partner-reservations/${entry.partnerId}`}>
                  <Card
                    className="p-4 flex items-center gap-3 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:shadow-md transition-shadow cursor-pointer"
                    data-testid={`card-partner-${entry.partnerId}`}
                  >
                    <img
                      src={(partner as any).image}
                      alt={(partner as any).name}
                      className="w-12 h-12 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-[#0F172A] dark:text-white">{(partner as any).name}</div>
                      <div className="text-sm text-[#64748B]">파트너업체 예약 관리</div>
                    </div>
                    <ExternalLink className="w-5 h-5 text-[#64748B] shrink-0" />
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {/* 내 업소 예약 관리 뷰 */}
        {viewMode === "business" && (
          <>
            <div className="flex gap-2 mb-4">
              <Button
                variant={selectedTab === "pending" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setSelectedTab("pending")}
                style={selectedTab === "pending" ? { backgroundColor: primaryColor } : {}}
                data-testid="tab-pending"
              >
                대기중 ({pendingCount})
              </Button>
              <Button
                variant={selectedTab === "confirmed" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setSelectedTab("confirmed")}
                style={selectedTab === "confirmed" ? { backgroundColor: primaryColor } : {}}
                data-testid="tab-confirmed"
              >
                확정됨 ({confirmedCount})
              </Button>
              <Button
                variant={selectedTab === "all" ? "default" : "outline"}
                className="flex-1"
                onClick={() => setSelectedTab("all")}
                style={selectedTab === "all" ? { backgroundColor: primaryColor } : {}}
                data-testid="tab-all"
              >
                전체
              </Button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
              </div>
            ) : filteredReservations.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {selectedTab === "pending" ? "대기중인 예약이 없습니다" :
                   selectedTab === "confirmed" ? "확정된 예약이 없습니다" : "예약이 없습니다"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReservations.map((reservation) => {
                  const statusInfo = STATUS_LABELS[reservation.status] || STATUS_LABELS.pending;
                  const StatusIcon = statusInfo.icon;

                  return (
                    <div
                      key={reservation.id}
                      className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-sm"
                      data-testid={`reservation-card-${reservation.id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusInfo.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(reservation.createdAt).toLocaleDateString("ko-KR")} {new Date(reservation.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })} 요청
                        </span>
                      </div>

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
                          <a href={`tel:${reservation.customerPhone}`} className="text-blue-600">
                            {reservation.customerPhone}
                          </a>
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
                          <Button
                            variant="outline"
                            className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                            onClick={() => handleAction(reservation, "cancel")}
                            data-testid={`button-cancel-${reservation.id}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            거절
                          </Button>
                          <Button
                            className="flex-1 border-0"
                            style={{ backgroundColor: primaryColor }}
                            onClick={() => handleAction(reservation, "confirm")}
                            data-testid={`button-confirm-${reservation.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            확정
                          </Button>
                        </div>
                      )}

                      {reservation.status === "confirmed" && (
                        <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                          <Button
                            variant="outline"
                            className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                            onClick={() => handleAction(reservation, "cancel")}
                            data-testid={`button-cancel-${reservation.id}`}
                          >
                            취소
                          </Button>
                          <Button
                            className="flex-1 border-0"
                            style={{ backgroundColor: primaryColor }}
                            onClick={() => handleAction(reservation, "complete")}
                            data-testid={`button-complete-${reservation.id}`}
                          >
                            완료 처리
                          </Button>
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
                })}
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={actionDialog.isOpen} onOpenChange={(open) => !open && setActionDialog({ isOpen: false, reservation: null, action: null })}>
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-md">
          <div
            className="flex items-center justify-center gap-2 py-4 rounded-t-2xl"
            style={{ backgroundColor: actionDialog.action === "cancel" ? "#ef4444" : primaryColor }}
          >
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
              <Button
                variant="outline"
                className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                onClick={() => setActionDialog({ isOpen: false, reservation: null, action: null })}
              >
                취소
              </Button>
              <Button
                className="flex-1 border-0"
                style={{ backgroundColor: actionDialog.action === "cancel" ? "#ef4444" : primaryColor }}
                onClick={confirmAction}
                disabled={updateReservationStatus.isPending}
              >
                {updateReservationStatus.isPending ? "처리중..." : "확인"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="h-20" />
      <BottomTabNav />
    </div>
  );
}
