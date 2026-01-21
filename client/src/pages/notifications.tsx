import { ArrowLeft, Bell, Calendar, CheckCircle, Clock, Info, XCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  relatedId: string | null;
  relatedType: string | null;
  isRead: boolean;
  createdAt: string;
}

const TYPE_ICONS: Record<string, { icon: typeof Bell; color: string }> = {
  reservation_new: { icon: Calendar, color: "text-blue-600" },
  reservation_confirmed: { icon: CheckCircle, color: "text-green-600" },
  reservation_cancelled: { icon: XCircle, color: "text-red-600" },
  reservation_reminder: { icon: Clock, color: "text-amber-600" },
  info: { icon: Info, color: "text-gray-600" },
};

export default function Notifications() {
  const { user } = useAuth();
  const { primaryColor } = useTheme();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      return apiRequest("PATCH", `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllAsRead = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center p-6">
          <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
          <Button onClick={() => setLocation("/login")}>로그인</Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "방금 전";
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    return date.toLocaleDateString("ko-KR");
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead.mutate(notification.id);
    }
    
    if (notification.relatedType === "reservation" && notification.relatedId) {
      if (notification.type === "reservation_new" || 
          (notification.type === "reservation_reminder" && user?.role === "business")) {
        setLocation("/business-reservations");
      } else {
        setLocation("/my-reservations");
      }
    }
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
            <Bell className="w-5 h-5" />
            알림
          </span>
          <div className="w-10" />
        </div>
      </div>

      <div className="p-4">
        {unreadCount > 0 && (
          <div className="flex justify-end mb-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllAsRead.mutate()}
              disabled={markAllAsRead.isPending}
              data-testid="button-mark-all-read"
            >
              모두 읽음
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">알림이 없습니다</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => {
              const typeInfo = TYPE_ICONS[notification.type] || TYPE_ICONS.info;
              const Icon = typeInfo.icon;
              
              return (
                <button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`w-full text-left bg-white dark:bg-[#1A1A1A] rounded-xl p-4 shadow-sm transition-colors ${
                    !notification.isRead ? "border-l-4" : ""
                  }`}
                  style={!notification.isRead ? { borderLeftColor: primaryColor } : {}}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 ${typeInfo.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`font-medium truncate ${!notification.isRead ? "text-foreground" : "text-muted-foreground"}`}>
                          {notification.title}
                        </h3>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="w-2 h-2 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: primaryColor }} />
                    )}
                  </div>
                </button>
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
