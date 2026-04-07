import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Bell, Check, CheckCheck, Trash2,
  Briefcase, Lightbulb, MessageSquare, AlertCircle,
  CalendarCheck, CalendarX, Calendar, CreditCard, Settings,
} from "lucide-react";
import type { Notification } from "@shared/schema";

const TYPE_META: Record<string, {
  icon: React.ElementType;
  color: string;
  bg: string;
  adminPath?: string;
  userPath?: string;
}> = {
  business_inquiry:            { icon: Briefcase,     color: "#4F7AFF", bg: "#EEF2FF", adminPath: "/admin/inquiries" },
  suggestion:                  { icon: Lightbulb,     color: "#F59E0B", bg: "#FFFBEB", adminPath: "/admin/inquiries" },
  report:                      { icon: MessageSquare, color: "#10B981", bg: "#ECFDF5", adminPath: "/admin/inquiries" },
  emergency_notice:            { icon: AlertCircle,   color: "#EF4444", bg: "#FEF2F2", adminPath: "/admin/inquiries" },
  inquiry:                     { icon: MessageSquare, color: "#6B7280", bg: "#F9FAFB", adminPath: "/admin/inquiries" },
  reservation_new:             { icon: CalendarCheck, color: "#4F7AFF", bg: "#EEF2FF", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_confirmed:       { icon: CalendarCheck, color: "#10B981", bg: "#ECFDF5", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_cancelled:       { icon: CalendarX,     color: "#EF4444", bg: "#FEF2F2", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_customer_action: { icon: Calendar,      color: "#F59E0B", bg: "#FFFBEB", adminPath: "/business-reservations", userPath: "/my-reservations" },
  payment:                     { icon: CreditCard,    color: "#10B981", bg: "#ECFDF5", adminPath: "/admin/payments" },
  system:                      { icon: Settings,      color: "#6B7280", bg: "#F3F4F6" },
};
const DEFAULT_META = { icon: Bell, color: "#6B7280", bg: "#F3F4F6" };

function getTypeMeta(type: string) {
  return TYPE_META[type] || DEFAULT_META;
}

export function NotificationInbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const isAdmin = !!user && (user.role === "admin" || user.role === "subadmin");

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const { data: unreadCount } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
  };

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/notifications/${id}/read`),
    onSuccess: invalidate,
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/notifications/read-all"),
    onSuccess: invalidate,
  });

  const deleteOneMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/notifications/${id}`),
    onSuccess: invalidate,
  });

  const deleteAllMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/notifications/all"),
    onSuccess: invalidate,
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) markReadMutation.mutate(notification.id);
    const meta = getTypeMeta(notification.type);
    const target = isAdmin ? meta.adminPath : meta.userPath;
    if (target) {
      setIsOpen(false);
      navigate(target);
    }
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    const diff = Date.now() - d.getTime();
    if (diff < 60000) return "방금 전";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}시간 전`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}일 전`;
    return d.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
  };

  const unread = unreadCount?.count || 0;
  const total = notifications?.length || 0;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative border-0" data-testid="button-notification-inbox">
          <Bell className="w-5 h-5" />
          {unread > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-red-500 text-white">
              {unread > 99 ? "99+" : unread}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md p-0">
        <SheetHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              알림함
              {unread > 0 && <Badge variant="secondary">{unread}개 안읽음</Badge>}
            </SheetTitle>

            <div className="flex items-center gap-1">
              {/* 모두 읽음 */}
              {unread > 0 && (
                <Button
                  variant="ghost" size="sm" className="border-0 text-xs h-8 px-2"
                  onClick={() => markAllReadMutation.mutate()}
                  disabled={markAllReadMutation.isPending}
                  data-testid="button-mark-all-read"
                >
                  <CheckCheck className="w-3.5 h-3.5 mr-1" />
                  모두 읽음
                </Button>
              )}

              {/* 전체 삭제 */}
              {total > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost" size="sm" className="border-0 text-xs h-8 px-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                      data-testid="button-delete-all-notifications"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      전체 삭제
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>알림 전체 삭제</AlertDialogTitle>
                      <AlertDialogDescription>
                        알림함의 모든 알림({total}개)을 삭제합니다. 이 작업은 되돌릴 수 없습니다.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>취소</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-red-500 hover:bg-red-600"
                        onClick={() => deleteAllMutation.mutate()}
                        data-testid="button-confirm-delete-all"
                      >
                        전체 삭제
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-80px)]">
          {notifications && notifications.length > 0 ? (
            <div className="divide-y">
              {notifications.map((notification) => {
                const meta = getTypeMeta(notification.type);
                const Icon = meta.icon;
                const isClickable = !!(isAdmin ? meta.adminPath : meta.userPath);
                return (
                  <div
                    key={notification.id}
                    className={`group p-4 transition-colors relative ${
                      isClickable ? "cursor-pointer hover:bg-muted/50" : ""
                    } ${!notification.isRead ? "bg-primary/5" : ""}`}
                    onClick={() => handleNotificationClick(notification)}
                    data-testid={`notification-item-${notification.id}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Colored icon */}
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: notification.isRead ? "#F3F4F6" : meta.bg }}
                      >
                        <Icon
                          className="w-4 h-4"
                          style={{ color: notification.isRead ? "#9CA3AF" : meta.color }}
                        />
                      </div>

                      <div className="flex-1 min-w-0 pr-8">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className={`font-medium text-sm ${
                            notification.isRead ? "text-muted-foreground" : "text-[#1A1A1A] dark:text-[#ECEDEE]"
                          }`}>
                            {notification.title}
                          </h4>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <p className={`text-sm line-clamp-2 whitespace-pre-wrap ${
                          notification.isRead ? "text-muted-foreground" : "text-[#666666] dark:text-[#999999]"
                        }`}>
                          {notification.message}
                        </p>
                        {isClickable && !notification.isRead && (
                          <p className="text-xs mt-1" style={{ color: meta.color }}>
                            탭하여 관리화면으로 이동 →
                          </p>
                        )}
                      </div>

                      {/* Action buttons (always visible on right) */}
                      <div className="absolute right-3 top-3 flex flex-col gap-1">
                        {!notification.isRead && (
                          <Button
                            variant="ghost" size="icon" className="w-7 h-7 border-0"
                            onClick={(e) => { e.stopPropagation(); markReadMutation.mutate(notification.id); }}
                            data-testid={`button-mark-read-${notification.id}`}
                            title="읽음 처리"
                          >
                            <Check className="w-3.5 h-3.5 text-[#999]" />
                          </Button>
                        )}
                        <Button
                          variant="ghost" size="icon"
                          className="w-7 h-7 border-0 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500"
                          onClick={(e) => { e.stopPropagation(); deleteOneMutation.mutate(notification.id); }}
                          data-testid={`button-delete-notification-${notification.id}`}
                          title="알림 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>알림이 없습니다</p>
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
