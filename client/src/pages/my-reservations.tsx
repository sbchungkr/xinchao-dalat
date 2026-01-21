import { useState } from "react";
import { ArrowLeft, Calendar, Clock, Users, Phone, MapPin, CheckCircle, XCircle, Clock3, AlertCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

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

  const { data: reservations = [], isLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/my"],
    enabled: !!user,
  });

  const cancelReservation = useMutation({
    mutationFn: async (reservationId: string) => {
      return apiRequest(`/api/reservations/${reservationId}/customer-action`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel" }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      toast({
        title: "예약 취소됨",
        description: "예약이 취소되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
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
      return apiRequest(`/api/reservations/${reservationId}/customer-action`, {
        method: "PATCH",
        body: JSON.stringify({ action: "confirm" }),
        headers: { "Content-Type": "application/json" },
      });
    },
    onSuccess: () => {
      toast({
        title: "예약 확인됨",
        description: "예약 실행을 확인했습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
    },
    onError: () => {
      toast({
        title: "확인 실패",
        description: "예약 확인 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
      <div className="sticky top-0 z-50 bg-white dark:bg-[#1A1A1A] shadow-sm">
        <div className="flex items-center h-14 px-4">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6 text-[#1A1A1A] dark:text-white" />
          </button>
          <span className="flex-1 text-center font-semibold text-[#1A1A1A] dark:text-white">내 예약</span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <Button
            variant={selectedTab === "upcoming" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setSelectedTab("upcoming")}
            style={selectedTab === "upcoming" ? { backgroundColor: primaryColor } : {}}
            data-testid="tab-upcoming"
          >
            예정된 예약 ({upcomingReservations.length})
          </Button>
          <Button
            variant={selectedTab === "past" ? "default" : "outline"}
            className="flex-1"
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
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusInfo.label}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(reservation.createdAt).toLocaleDateString("ko-KR")}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                      <span className="font-medium">{formatDate(reservation.reservationDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.reservationTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.partySize}명</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.customerPhone}</span>
                    </div>
                    {reservation.requestNote && (
                      <div className="mt-2 p-2 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground">{reservation.requestNote}</p>
                      </div>
                    )}
                  </div>

                  {reservation.status === "confirmed" && !reservation.customerAction && selectedTab === "upcoming" && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => cancelReservation.mutate(reservation.id)}
                        disabled={cancelReservation.isPending}
                        data-testid={`button-cancel-${reservation.id}`}
                      >
                        예약 취소
                      </Button>
                      <Button
                        className="flex-1"
                        style={{ backgroundColor: primaryColor }}
                        onClick={() => confirmReservation.mutate(reservation.id)}
                        disabled={confirmReservation.isPending}
                        data-testid={`button-confirm-${reservation.id}`}
                      >
                        예약 실행
                      </Button>
                    </div>
                  )}

                  {reservation.status === "pending" && selectedTab === "upcoming" && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => cancelReservation.mutate(reservation.id)}
                        disabled={cancelReservation.isPending}
                        data-testid={`button-cancel-${reservation.id}`}
                      >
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
    </div>
  );
}
