import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Clock, Users, CheckCircle, XCircle, Clock3, AlertCircle, CalendarCheck, Store, FileText, Edit, Bell, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { ReservationEditModal } from "@/components/reservation-edit-modal";

interface Reservation {
  id: string;
  userId: string;
  businessId: string;
  businessOwnerId: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  requestNote: string | null;
  status: string;
  customerAction: string | null;
  createdAt: string;
  businessName?: string;
  partnerId?: string | null;
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  pending: { label: "대기중", color: "text-amber-600 bg-amber-100", icon: Clock3 },
  confirmed: { label: "확정", color: "text-green-600 bg-green-100", icon: CheckCircle },
  completed: { label: "완료", color: "text-blue-600 bg-blue-100", icon: CheckCircle },
  cancelled: { label: "취소됨", color: "text-red-600 bg-red-100", icon: XCircle },
};

export default function MyReservations() {
  const { user } = useAuth();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState<"upcoming" | "past">("upcoming");
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [upcomingAlertReservation, setUpcomingAlertReservation] = useState<Reservation | null>(null);
  const [cancelConfirmReservation, setCancelConfirmReservation] = useState<Reservation | null>(null);

  const { data: reservations = [], isLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/my"],
    enabled: !!user,
  });

  const { data: partnerAffiliatesResp } = useQuery<{ partners: any[] }>({ queryKey: ['/api/partner-affiliates'], staleTime: 1000 * 60 * 5 });
  const allPartners = partnerAffiliatesResp?.partners ?? [];

  const cancelReservation = useMutation({
    mutationFn: async (reservationId: string) => {
      return apiRequest("PATCH", `/api/reservations/${reservationId}/customer-action`, { action: "cancel" });
    },
    onSuccess: () => {
      toast({
        title: "예약 취소됨",
        description: "예약이 취소되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
      setUpcomingAlertReservation(null);
    },
    onError: () => {
      toast({
        title: "취소 실패",
        description: "예약 취소 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const confirmReservation = useMutation({
    mutationFn: async (reservationId: string) => {
      return apiRequest("PATCH", `/api/reservations/${reservationId}/customer-action`, { action: "confirm" });
    },
    onSuccess: () => {
      toast({
        title: "예약 실행 확인",
        description: "예약 실행을 확인했습니다. 즐거운 시간 되세요!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
      setUpcomingAlertReservation(null);
    },
    onError: () => {
      toast({
        title: "확인 실패",
        description: "예약 확인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  // Check for reservations within 1 hour
  useEffect(() => {
    if (!reservations.length) return;

    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const upcomingSoon = reservations.find((r) => {
      if (r.status !== "confirmed" || r.customerAction) return false;
      
      const reservationDateTime = new Date(`${r.reservationDate}T${r.reservationTime}`);
      return reservationDateTime >= now && reservationDateTime <= oneHourLater;
    });

    if (upcomingSoon) {
      setUpcomingAlertReservation(upcomingSoon);
    }
  }, [reservations]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center p-6">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
          <Button onClick={() => setLocation("/login")}>로그인</Button>
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];
  const upcomingReservations = reservations.filter(
    (r) => r.reservationDate >= today && r.status !== "cancelled" && r.status !== "completed"
  );
  const pastReservations = reservations.filter(
    (r) => r.reservationDate < today || r.status === "cancelled" || r.status === "completed"
  );

  const displayReservations = selectedTab === "upcoming" ? upcomingReservations : pastReservations;

  const formatDateWithWeekday = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
      <div className="sticky top-0 z-50 shadow-sm" style={{ backgroundColor: primaryColor }}>
        <div className="flex items-center h-14 px-4">
          <button
            onClick={() => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                setLocation("/");
              }
            }}
            className="w-10 h-10 flex items-center justify-center rounded-full hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <span className="flex-1 text-center text-lg font-semibold text-white flex items-center justify-center gap-2">
            <CalendarCheck className="w-5 h-5" />
            내 예약
          </span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <Button
            variant={selectedTab === "upcoming" ? "default" : "outline"}
            className={`flex-1 border-0`}
            onClick={() => setSelectedTab("upcoming")}
            style={selectedTab === "upcoming" ? { backgroundColor: primaryColor } : {}}
            data-testid="tab-upcoming"
          >
            예정된 예약 ({upcomingReservations.length})
          </Button>
          <Button
            variant={selectedTab === "past" ? "default" : "outline"}
            className={`flex-1 border-0`}
            onClick={() => setSelectedTab("past")}
            style={selectedTab === "past" ? { backgroundColor: primaryColor } : {}}
            data-testid="tab-past"
          >
            지난 예약 ({pastReservations.length})
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
          </div>
        ) : displayReservations.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {selectedTab === "upcoming" ? "예정된 예약이 없습니다" : "지난 예약이 없습니다"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayReservations.map((reservation) => {
              const statusInfo = STATUS_LABELS[reservation.status] || STATUS_LABELS.pending;
              const StatusIcon = statusInfo.icon;
              
              return (
                <div
                  key={reservation.id}
                  className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-sm"
                  data-testid={`reservation-card-${reservation.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {statusInfo.label}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(reservation.createdAt).toLocaleDateString("ko-KR")} {new Date(reservation.createdAt).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>

                  {reservation.businessName && (
                    <div className="flex items-center gap-2 mb-2">
                      <Store className="w-4 h-4" style={{ color: primaryColor }} />
                      <span className="font-semibold text-base">{reservation.businessName}</span>
                    </div>
                  )}
                  {reservation.partnerId && (() => {
                    const partner = allPartners.find((p: any) => p.id === reservation.partnerId);
                    if (!partner) return null;
                    return (
                      <div className="mb-3">
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
                          style={{ backgroundColor: (partner as any).color || "#6C63FF" }}
                          data-testid={`badge-partner-${reservation.id}`}
                        >
                          <img src={(partner as any).image} alt={(partner as any).name} className="w-3.5 h-3.5 rounded-full object-cover" />
                          {(partner as any).name} 제휴 예약
                        </span>
                      </div>
                    );
                  })()}

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                      <span className="font-medium">{formatDateWithWeekday(reservation.reservationDate)}</span>
                      <span className="text-muted-foreground">|</span>
                      <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.reservationTime}</span>
                      <span className="text-muted-foreground">|</span>
                      <Users className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.partySize}명</span>
                    </div>
                    {reservation.requestNote && (
                      <div className="flex items-start gap-2 mt-2 p-2 bg-muted/50 rounded-lg">
                        <FileText className="w-4 h-4 mt-0.5" style={{ color: primaryColor }} />
                        <p className="text-sm text-muted-foreground">{reservation.requestNote}</p>
                      </div>
                    )}
                  </div>

                  {(reservation.status === "pending" || reservation.status === "confirmed") && selectedTab === "upcoming" && !reservation.customerAction && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        className="flex-1 border-0 bg-muted/50"
                        onClick={() => setEditingReservation(reservation)}
                        data-testid={`button-edit-${reservation.id}`}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        예약 변경
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 border-0 bg-red-50 text-red-600 hover:bg-red-100"
                        onClick={() => setCancelConfirmReservation(reservation)}
                        disabled={cancelReservation.isPending}
                        data-testid={`button-cancel-${reservation.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        예약 취소
                      </Button>
                    </div>
                  )}

                  {reservation.customerAction && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm text-muted-foreground">
                        {reservation.customerAction === "confirm" ? "예약 실행을 확인했습니다" : "예약을 취소했습니다"}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="h-20" />
      <BottomTabNav />

      {editingReservation && (
        <ReservationEditModal
          isOpen={!!editingReservation}
          onClose={() => setEditingReservation(null)}
          reservation={editingReservation}
        />
      )}

      {/* 예약 1시간 전 알림 모달 */}
      {upcomingAlertReservation && (
        <>
          <div 
            className="fixed inset-0 z-[100] bg-black/50" 
            onClick={() => setUpcomingAlertReservation(null)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-background rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-primary text-primary-foreground p-4 flex items-center gap-3">
              <Bell className="w-6 h-6" />
              <h2 className="text-lg font-bold">예약 알림</h2>
            </div>
            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-lg font-semibold mb-2">
                  곧 예약 시간입니다!
                </p>
                <p className="text-muted-foreground">
                  예약을 실행하시겠습니까?
                </p>
              </div>

              <div className="bg-muted/50 rounded-xl p-4 mb-6 space-y-2">
                {upcomingAlertReservation.businessName && (
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4" style={{ color: primaryColor }} />
                    <span className="font-semibold">{upcomingAlertReservation.businessName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{formatDateWithWeekday(upcomingAlertReservation.reservationDate)}</span>
                  <span className="text-muted-foreground">|</span>
                  <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{upcomingAlertReservation.reservationTime}</span>
                  <span className="text-muted-foreground">|</span>
                  <Users className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{upcomingAlertReservation.partySize}명</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-0 bg-red-50 text-red-600 hover:bg-red-100"
                  onClick={() => cancelReservation.mutate(upcomingAlertReservation.id)}
                  disabled={cancelReservation.isPending}
                >
                  예약 취소
                </Button>
                <Button
                  className="flex-1 border-0"
                  style={{ backgroundColor: primaryColor }}
                  onClick={() => confirmReservation.mutate(upcomingAlertReservation.id)}
                  disabled={confirmReservation.isPending}
                >
                  예약 실행
                </Button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* 예약 취소 확인 모달 */}
      {cancelConfirmReservation && (
        <>
          <div 
            className="fixed inset-0 z-[100] bg-black/50" 
            onClick={() => setCancelConfirmReservation(null)}
          />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-background rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-red-500 text-white p-4 flex items-center gap-3">
              <Trash2 className="w-6 h-6" />
              <h2 className="text-lg font-bold">예약 취소</h2>
            </div>
            <div className="p-6">
              <div className="text-center mb-6">
                <p className="text-lg font-semibold mb-2">
                  예약을 취소하시겠습니까?
                </p>
                <p className="text-sm text-muted-foreground">
                  취소된 예약은 복구할 수 없습니다.
                </p>
              </div>

              <div className="bg-muted/50 rounded-xl p-4 mb-6 space-y-2">
                {cancelConfirmReservation.businessName && (
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4" style={{ color: primaryColor }} />
                    <span className="font-semibold">{cancelConfirmReservation.businessName}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{formatDateWithWeekday(cancelConfirmReservation.reservationDate)}</span>
                  <span className="text-muted-foreground">|</span>
                  <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{cancelConfirmReservation.reservationTime}</span>
                  <span className="text-muted-foreground">|</span>
                  <Users className="w-4 h-4" style={{ color: primaryColor }} />
                  <span>{cancelConfirmReservation.partySize}명</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 border-0 bg-muted/50"
                  onClick={() => setCancelConfirmReservation(null)}
                >
                  돌아가기
                </Button>
                <Button
                  className="flex-1 border-0 bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => {
                    cancelReservation.mutate(cancelConfirmReservation.id);
                    setCancelConfirmReservation(null);
                  }}
                  disabled={cancelReservation.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  예약 취소
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
