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
  Bell, Check, CheckCheck,
  Briefcase, Lightbulb, MessageSquare, AlertCircle,
  CalendarCheck, CalendarX, Calendar, CreditCard, Settings,
} from "lucide-react";
import type { Notification } from "@shared/schema";

// Icon + color mapping per notification type
const TYPE_META: Record<string, {
  icon: React.ElementType;
  color: string;
  bg: string;
  adminPath?: string;
  userPath?: string;
}> = {
  business_inquiry:          { icon: Briefcase,      color: "#4F7AFF", bg: "#EEF2FF", adminPath: "/admin/inquiries" },
  suggestion:                { icon: Lightbulb,      color: "#F59E0B", bg: "#FFFBEB", adminPath: "/admin/inquiries" },
  report:                    { icon: MessageSquare,  color: "#10B981", bg: "#ECFDF5", adminPath: "/admin/inquiries" },
  emergency_notice:          { icon: AlertCircle,    color: "#EF4444", bg: "#FEF2F2", adminPath: "/admin/inquiries" },
  inquiry:                   { icon: MessageSquare,  color: "#6B7280", bg: "#F9FAFB", adminPath: "/admin/inquiries" },
  reservation_new:           { icon: CalendarCheck,  color: "#4F7AFF", bg: "#EEF2FF", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_confirmed:     { icon: CalendarCheck,  color: "#10B981", bg: "#ECFDF5", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_cancelled:     { icon: CalendarX,      color: "#EF4444", bg: "#FEF2F2", adminPath: "/business-reservations", userPath: "/my-reservations" },
  reservation_customer_action: { icon: Calendar,     color: "#F59E0B", bg: "#FFFBEB", adminPath: "/business-reservations", userPath: "/my-reservations" },
  payment:                   { icon: CreditCard,     color: "#10B981", bg: "#ECFDF5", adminPath: "/admin/payments" },
  system:                    { icon: Settings,       color: "#6B7280", bg: "#F3F4F6" },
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

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markReadMutation.mutate(notification.id);
    }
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
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "방금 전";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}분 전`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}시간 전`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}일 전`;
    return d.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
  };

  const unread = unreadCount?.count || 0;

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
              {unread > 0 && (
                <Badge variant="secondary">{unread}개 안읽음</Badge>
              )}
            </SheetTitle>
            {unread > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="border-0"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
              >
                <CheckCheck className="w-4 h-4 mr-1" />
                모두 읽음
              </Button>
            )}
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
                    className={`p-4 transition-colors ${
                      isClickable ? "cursor-pointer hover:bg-muted/50" : ""
                    } ${!notification.isRead ? "bg-primary/5" : ""}`}
                    onClick={() => handleNotificationClick(notification)}
                    data-testid={`notification-item-${notification.id}`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Colored icon instead of dot */}
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: notification.isRead ? "#F3F4F6" : meta.bg }}
                      >
                        <Icon
                          className="w-4 h-4"
                          style={{ color: notification.isRead ? "#9CA3AF" : meta.color }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className={`font-medium text-sm ${
                            notification.isRead
                              ? "text-muted-foreground"
                              : "text-[#1A1A1A] dark:text-[#ECEDEE]"
                          }`}>
                            {notification.title}
                          </h4>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {formatDate(notification.createdAt)}
                          </span>
                        </div>
                        <p className={`text-sm line-clamp-2 whitespace-pre-wrap ${
                          notification.isRead
                            ? "text-muted-foreground"
                            : "text-[#666666] dark:text-[#999999]"
                        }`}>
                          {notification.message}
                        </p>
                        {/* Navigation hint */}
                        {isClickable && !notification.isRead && (
                          <p className="text-xs mt-1" style={{ color: meta.color }}>
                            탭하여 관리화면으로 이동 →
                          </p>
                        )}
                      </div>

                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 flex-shrink-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            markReadMutation.mutate(notification.id);
                          }}
                          data-testid={`button-mark-read-${notification.id}`}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                      )}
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
