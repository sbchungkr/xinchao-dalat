import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { X, Briefcase, Lightbulb, AlertCircle, MessageSquare, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Notification } from "@shared/schema";

const CATEGORY_META: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  business_inquiry: { icon: Briefcase,     color: "#4F7AFF", bg: "#EEF2FF", label: "비즈니스 문의" },
  suggestion:       { icon: Lightbulb,     color: "#F59E0B", bg: "#FFFBEB", label: "제안" },
  report:           { icon: MessageSquare, color: "#10B981", bg: "#ECFDF5", label: "제보" },
  emergency_notice: { icon: AlertCircle,   color: "#EF4444", bg: "#FEF2F2", label: "긴급공지 요청" },
  inquiry:          { icon: MessageSquare, color: "#6B7280", bg: "#F9FAFB", label: "문의" },
};

const DARK_BG: Record<string, string> = {
  business_inquiry: "#1E2A4A",
  suggestion:       "#2D2500",
  report:           "#0A2A1E",
  emergency_notice: "#2A0A0A",
  inquiry:          "#1A1A1A",
};

interface PopupItem extends Notification {
  dismissAt: number;
}

export function AdminInquiryAlert() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [popups, setPopups] = useState<PopupItem[]>([]);
  const mountedAtRef = useRef<Date>(new Date());
  const shownIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  const isAdmin = !!user && (user.role === "admin" || user.role === "subadmin");

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30 * 1000,
    enabled: isAdmin,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest("PATCH", `/api/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  useEffect(() => {
    if (!notifications) return;

    if (!initializedRef.current) {
      // On first load: mark all existing notifications as "seen" so we don't spam old ones
      notifications.forEach(n => shownIdsRef.current.add(n.id));
      mountedAtRef.current = new Date();
      initializedRef.current = true;
      return;
    }

    // On subsequent polls: find truly new ones (arrived after mount, not yet shown)
    const newOnes = notifications.filter(n => {
      if (shownIdsRef.current.has(n.id)) return false;
      const type = n.type;
      return type === "business_inquiry" || type === "suggestion" || type === "report" || type === "emergency_notice" || type === "inquiry";
    });

    if (newOnes.length > 0) {
      newOnes.forEach(n => shownIdsRef.current.add(n.id));
      const now = Date.now();
      setPopups(prev => [
        ...prev,
        ...newOnes.map(n => ({ ...n, dismissAt: now + 15000 })),
      ]);
    }
  }, [notifications]);

  // Auto-dismiss timer
  useEffect(() => {
    if (popups.length === 0) return;
    const nearest = Math.min(...popups.map(p => p.dismissAt));
    const delay = Math.max(0, nearest - Date.now());
    const timer = setTimeout(() => {
      const now = Date.now();
      setPopups(prev => prev.filter(p => p.dismissAt > now));
    }, delay + 100);
    return () => clearTimeout(timer);
  }, [popups]);

  const dismiss = (id: string) => {
    setPopups(prev => prev.filter(p => p.id !== id));
    markReadMutation.mutate(id);
  };

  const viewInquiry = (popup: PopupItem) => {
    dismiss(popup.id);
    navigate("/admin/inquiries");
  };

  if (!isAdmin || popups.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-3 max-w-[340px] w-full pointer-events-none">
      {popups.map(popup => {
        const meta = CATEGORY_META[popup.type] || CATEGORY_META.inquiry;
        const Icon = meta.icon;
        return (
          <div
            key={popup.id}
            className="pointer-events-auto rounded-2xl shadow-2xl border overflow-hidden animate-in slide-in-from-right-4 fade-in duration-300"
            style={{ background: "var(--popup-bg, white)", borderColor: meta.color + "40" }}
            data-testid={`admin-inquiry-popup-${popup.id}`}
          >
            {/* Color bar top */}
            <div className="h-1 w-full" style={{ background: meta.color }} />

            <div className="p-4 bg-white dark:bg-[#1A1A1A]">
              {/* Header row */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: meta.bg }}>
                    <Icon className="w-4 h-4" style={{ color: meta.color }} />
                  </div>
                  <div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => dismiss(popup.id)}
                  className="text-[#999] hover:text-[#333] dark:hover:text-[#CCC] transition-colors flex-shrink-0 mt-0.5"
                  data-testid={`button-dismiss-inquiry-popup-${popup.id}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title */}
              <p className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-snug mb-1 line-clamp-1">
                {popup.title.replace(/^[📋💡📣🚨📬]\s*[^—]+—\s*/, "")}
              </p>

              {/* Message */}
              {popup.message && (
                <p className="text-xs text-[#666] dark:text-[#999] line-clamp-2 mb-3">
                  {popup.message}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 h-8 text-xs rounded-xl"
                  style={{ background: meta.color }}
                  onClick={() => viewInquiry(popup)}
                  data-testid={`button-view-inquiry-${popup.id}`}
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  문의 보기
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs rounded-xl border-[#E5E5E5] dark:border-[#333]"
                  onClick={() => dismiss(popup.id)}
                  data-testid={`button-confirm-inquiry-popup-${popup.id}`}
                >
                  확인
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
