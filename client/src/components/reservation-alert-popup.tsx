import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CalendarCheck, CalendarX, CheckCircle, X } from "lucide-react";
import type { Notification } from "@shared/schema";

const RESERVATION_TYPES = new Set([
  "reservation_confirmed",
  "reservation_cancelled",
  "reservation_customer_action",
]);

const TYPE_META: Record<string, { icon: typeof CalendarCheck; color: string; bg: string }> = {
  reservation_confirmed:       { icon: CalendarCheck, color: "#10B981", bg: "#DCFCE7" },
  reservation_cancelled:       { icon: CalendarX,     color: "#EF4444", bg: "#FEE2E2" },
  reservation_customer_action: { icon: CheckCircle,   color: "#F59E0B", bg: "#FEF3C7" },
};

export function ReservationAlertPopup() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Notification[]>([]);
  const hasShownRef = useRef(false);

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  /* 로그아웃 시 플래그 초기화 */
  useEffect(() => {
    if (!user) {
      hasShownRef.current = false;
    }
  }, [user]);

  /* 로그인 후 / 앱 재접속 시 미열람 예약 알림 팝업 */
  useEffect(() => {
    if (!user || !notifications) return;
    if (hasShownRef.current) return;

    const unread = notifications.filter(
      n => !n.isRead && RESERVATION_TYPES.has(n.type)
    );
    if (unread.length === 0) return;

    setPending(unread);
    setOpen(true);
    hasShownRef.current = true;
  }, [user, notifications]);

  const markAll = () => {
    pending.forEach(n => {
      if (!n.isRead) markReadMutation.mutate(n.id);
    });
  };

  const handleClose = () => {
    setOpen(false);
    markAll();
  };

  const handleView = () => {
    setOpen(false);
    markAll();
    navigate("/my-reservations");
  };

  if (!user || pending.length === 0) return null;

  const latest = pending[0];
  const meta = TYPE_META[latest.type] ?? { icon: CalendarCheck, color: "#6B7280", bg: "#F3F4F6" };
  const Icon = meta.icon;
  const extra = pending.length - 1;

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) handleClose(); }}>
      <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[88%] sm:max-w-sm gap-0">
        {/* 아이콘 헤더 */}
        <div
          className="flex items-center justify-center py-6"
          style={{ backgroundColor: meta.bg }}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ backgroundColor: meta.color + "33" }}
          >
            <Icon className="w-7 h-7" style={{ color: meta.color }} />
          </div>
        </div>

        {/* 내용 */}
        <div className="px-6 py-5 text-center">
          <h3 className="font-bold text-lg mb-2 text-[#1A1A1A] dark:text-white">
            {latest.title}
          </h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
            {latest.message}
          </p>
          {extra > 0 && (
            <p className="text-xs text-muted-foreground mt-3 font-medium">
              + {extra}건의 예약 알림이 더 있습니다
            </p>
          )}
        </div>

        {/* 버튼 */}
        <div className="flex gap-2 px-6 pb-6">
          <Button
            variant="outline"
            className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
            onClick={handleClose}
            data-testid="button-rsv-popup-close"
          >
            <X className="w-4 h-4 mr-1" />닫기
          </Button>
          <Button
            className="flex-1 border-0 text-white"
            style={{ backgroundColor: meta.color }}
            onClick={handleView}
            data-testid="button-rsv-popup-view"
          >
            <CalendarCheck className="w-4 h-4 mr-1" />내 예약 보기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
