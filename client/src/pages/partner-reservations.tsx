import { useState, useMemo } from "react";
import { ArrowLeft, Calendar, Clock, Users, Phone, User, CheckCircle, XCircle, Clock3, MessageSquare, Store, Send } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation, useParams } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Reservation {
  id: string;
  userId: string;
  businessId: string;
  businessOwnerId: string;
  businessName: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  requestNote: string | null;
  status: string;
  customerAction: string | null;
  partnerId: string | null;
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

export default function PartnerReservations() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const params = useParams<{ partnerId: string }>();
  const partnerId = params?.partnerId;

  const [selectedTab, setSelectedTab] = useState<"pending" | "confirmed" | "all">("pending");
  const [selectedBusiness, setSelectedBusiness] = useState<string>("all");
  const [actionDialog, setActionDialog] = useState<{
    isOpen: boolean;
    reservation: Reservation | null;
    action: "confirm" | "cancel" | "complete" | null;
  }>({ isOpen: false, reservation: null, action: null });

  const [memoDialog, setMemoDialog] = useState<{
    isOpen: boolean;
    reservation: Reservation | null;
  }>({ isOpen: false, reservation: null });
  const [memoText, setMemoText] = useState("");

  const { data: partnerData } = useQuery<{ partners: any[] }>({ queryKey: ['/api/partner-affiliates'], staleTime: 1000 * 60 * 5 });
  const partner = (partnerData?.partners ?? []).find((p: any) => p.id === partnerId);

  const { data: myManagement = [] } = useQuery<PartnerManagerEntry[]>({
    queryKey: ["/api/partner-managers/me"],
    enabled: !!user,
  });

  const isAuthorized = user?.role === "admin" || user?.role === "subadmin" ||
    myManagement.some((m) => m.partnerId === partnerId);

  const { data: reservations = [], isLoading } = useQuery<Reservation[]>({
    queryKey: ["/api/reservations/partner", partnerId],
    queryFn: () => fetch(`/api/reservations/partner/${partnerId}`).then((r) => r.json()),
    enabled: !!partnerId && isAuthorized,
  });

  const updateReservationStatus = useMutation({
    mutationFn: async ({ reservationId, status }: { reservationId: string; status: string }) => {
      return apiRequest("PATCH", `/api/reservations/${reservationId}/status`, { status });
    },
    onSuccess: () => {
      const labels = { confirm: "예약이 확정되었습니다", cancel: "예약이 취소되었습니다", complete: "완료 처리되었습니다" };
      toast({ title: "상태 변경 완료", description: labels[actionDialog.action || "confirm"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/partner", partnerId] });
      setActionDialog({ isOpen: false, reservation: null, action: null });
    },
    onError: () => {
      toast({ title: "상태 변경 실패", description: "오류가 발생했습니다.", variant: "destructive" });
    },
  });

  const sendMemo = useMutation({
    mutationFn: async ({ reservationId, message }: { reservationId: string; message: string }) => {
      return apiRequest("POST", `/api/reservations/${reservationId}/partner-memo`, { message });
    },
    onSuccess: () => {
      toast({ title: "메모 전송 완료", description: "고객에게 알림이 발송되었습니다." });
      setMemoDialog({ isOpen: false, reservation: null });
      setMemoText("");
    },
    onError: () => {
      toast({ title: "전송 실패", description: "메모 전송 중 오류가 발생했습니다.", variant: "destructive" });
    },
  });

  const handleAction = (reservation: Reservation, action: "confirm" | "cancel" | "complete") => {
    setActionDialog({ isOpen: true, reservation, action });
  };

  const confirmAction = () => {
    if (!actionDialog.reservation || !actionDialog.action) return;
    const statusMap = { confirm: "confirmed", cancel: "cancelled", complete: "completed" };
    updateReservationStatus.mutate({ reservationId: actionDialog.reservation.id, status: statusMap[actionDialog.action] });
  };

  const handleSendMemo = () => {
    if (!memoDialog.reservation || !memoText.trim()) return;
    sendMemo.mutate({ reservationId: memoDialog.reservation.id, message: memoText.trim() });
  };

  const today = new Date().toISOString().split("T")[0];

  // 업소 목록 추출 (중복 제거)
  const businessList = useMemo(() => {
    const names = new Map<string, string>(); // businessId → businessName
    reservations.forEach((r) => {
      if (r.businessId && r.businessName) names.set(r.businessId, r.businessName);
    });
    return Array.from(names.entries());
  }, [reservations]);

  const filteredReservations = reservations.filter((r) => {
    const matchBiz = selectedBusiness === "all" || r.businessId === selectedBusiness;
    if (!matchBiz) return false;
    if (selectedTab === "pending") return r.status === "pending";
    if (selectedTab === "confirmed") return r.status === "confirmed" && r.reservationDate >= today;
    return true;
  });

  const pendingCount = reservations.filter((r) => r.status === "pending" && (selectedBusiness === "all" || r.businessId === selectedBusiness)).length;
  const confirmedCount = reservations.filter((r) => r.status === "confirmed" && r.reservationDate >= today && (selectedBusiness === "all" || r.businessId === selectedBusiness)).length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center p-6">
          <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
          <Button onClick={() => setLocation("/login")}>로그인</Button>
        </div>
      </div>
    );
  }

  if (!isAuthorized && myManagement.length !== undefined) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center p-6">
          <p className="text-muted-foreground">접근 권한이 없습니다</p>
        </div>
      </div>
    );
  }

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
          <span className="flex-1 text-center text-lg font-bold text-white">
            {partner?.name || "파트너"} 예약 관리
          </span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        {partner && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-white dark:bg-[#1A1A1A] rounded-xl shadow-sm">
            <img src={partner.image} alt={partner.name} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <div className="font-semibold">{partner.name}</div>
              <div className="text-xs text-muted-foreground">제휴 할인 {partner.discountRate}</div>
            </div>
          </div>
        )}

        {/* 업소 필터 */}
        {businessList.length > 1 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-muted-foreground mb-2">업소 선택</p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button
                onClick={() => setSelectedBusiness("all")}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  selectedBusiness === "all"
                    ? "text-white border-transparent"
                    : "bg-white dark:bg-[#1A1A1A] border-[#E2E8F0] dark:border-[#334155] text-[#1E293B] dark:text-[#CBD5E1]"
                }`}
                style={selectedBusiness === "all" ? { backgroundColor: primaryColor } : {}}
                data-testid="filter-all-businesses"
              >
                전체
              </button>
              {businessList.map(([bizId, bizName]) => (
                <button
                  key={bizId}
                  onClick={() => setSelectedBusiness(bizId)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
                    selectedBusiness === bizId
                      ? "text-white border-transparent"
                      : "bg-white dark:bg-[#1A1A1A] border-[#E2E8F0] dark:border-[#334155] text-[#1E293B] dark:text-[#CBD5E1]"
                  }`}
                  style={selectedBusiness === bizId ? { backgroundColor: primaryColor } : {}}
                  data-testid={`filter-business-${bizId}`}
                >
                  <Store className="w-3 h-3 inline mr-1" />
                  {bizName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 상태 탭 */}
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

                  {reservation.businessName && (
                    <div className="flex items-center gap-2 mb-2">
                      <Store className="w-4 h-4" style={{ color: primaryColor }} />
                      <span className="font-semibold">{reservation.businessName}</span>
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
                      <Clock className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.reservationTime}</span>
                      <span className="text-muted-foreground">|</span>
                      <Users className="w-4 h-4" style={{ color: primaryColor }} />
                      <span>{reservation.partySize}명</span>
                    </div>
                    {reservation.customerPhone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" style={{ color: primaryColor }} />
                        <a href={`tel:${reservation.customerPhone}`} className="text-blue-600">
                          {reservation.customerPhone}
                        </a>
                      </div>
                    )}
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
                        variant="outline"
                        size="sm"
                        className="px-3 border-0 bg-gray-100 dark:bg-gray-800"
                        onClick={() => { setMemoDialog({ isOpen: true, reservation }); setMemoText(""); }}
                        data-testid={`button-memo-${reservation.id}`}
                      >
                        <Send className="w-4 h-4" />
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
                        data-testid={`button-cancel-confirmed-${reservation.id}`}
                      >
                        취소
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-3 border-0 bg-gray-100 dark:bg-gray-800"
                        onClick={() => { setMemoDialog({ isOpen: true, reservation }); setMemoText(""); }}
                        data-testid={`button-memo-confirmed-${reservation.id}`}
                      >
                        <Send className="w-4 h-4" />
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

                  {reservation.status === "cancelled" || reservation.status === "completed" ? (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-0 bg-gray-100 dark:bg-gray-800 text-sm"
                        onClick={() => { setMemoDialog({ isOpen: true, reservation }); setMemoText(""); }}
                        data-testid={`button-memo-done-${reservation.id}`}
                      >
                        <Send className="w-4 h-4 mr-1" />
                        고객에게 메모 전송
                      </Button>
                    </div>
                  ) : null}

                  {reservation.customerAction && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        고객 액션: {reservation.customerAction === "confirm" ? "예약 실행 확인됨" : "고객이 취소함"}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 상태 변경 다이얼로그 */}
      <Dialog
        open={actionDialog.isOpen}
        onOpenChange={(open) => !open && setActionDialog({ isOpen: false, reservation: null, action: null })}
      >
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
                {actionDialog.reservation.businessName && <p><strong>업소:</strong> {actionDialog.reservation.businessName}</p>}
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

      {/* 메모 전송 다이얼로그 */}
      <Dialog
        open={memoDialog.isOpen}
        onOpenChange={(open) => !open && setMemoDialog({ isOpen: false, reservation: null })}
      >
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-md">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" style={{ color: primaryColor }} />
              고객에게 메모 전송
            </DialogTitle>
          </DialogHeader>
          <div className="px-4 pb-4">
            {memoDialog.reservation && (
              <div className="mb-3 p-2 bg-muted/50 rounded-lg text-sm">
                <strong>{memoDialog.reservation.customerName}</strong>님 ({memoDialog.reservation.businessName})
              </div>
            )}
            <Textarea
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              placeholder="고객에게 전달할 내용을 입력하세요&#10;(예: 방문 전 연락 부탁드립니다, 주차 안내 등)"
              className="min-h-[100px] mb-3"
              data-testid="input-memo"
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                onClick={() => setMemoDialog({ isOpen: false, reservation: null })}
              >
                취소
              </Button>
              <Button
                className="flex-1 border-0"
                style={{ backgroundColor: primaryColor }}
                onClick={handleSendMemo}
                disabled={!memoText.trim() || sendMemo.isPending}
                data-testid="button-send-memo"
              >
                {sendMemo.isPending ? "전송중..." : (
                  <>
                    <Send className="w-4 h-4 mr-1" />
                    전송
                  </>
                )}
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
