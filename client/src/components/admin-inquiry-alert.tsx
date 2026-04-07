import { useEffect, useRef, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { X, Briefcase, Lightbulb, AlertCircle, MessageSquare, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Notification } from "@shared/schema";

const CATEGORY_META: Record<string, {
  icon: React.ElementType;
  color: string;
  bg: string;
  label: string;
}> = {
  business_inquiry: { icon: Briefcase,     color: "#4F7AFF", bg: "#EEF2FF", label: "비즈니스 문의" },
  suggestion:       { icon: Lightbulb,     color: "#F59E0B", bg: "#FFFBEB", label: "제안" },
  report:           { icon: MessageSquare, color: "#10B981", bg: "#ECFDF5", label: "제보" },
  emergency_notice: { icon: AlertCircle,   color: "#EF4444", bg: "#FEF2F2", label: "긴급공지 요청" },
  inquiry:          { icon: MessageSquare, color: "#6B7280", bg: "#F9FAFB", label: "문의" },
};

const SESSION_KEY = "admin_seen_notif_ids";
const POPUP_WINDOW_MS = 10 * 60 * 1000; // Show popups for notifications within last 10 minutes

function loadSeenIds(): Set<string> {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<string>) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify([...ids]));
  } catch {}
}

interface GroupedPopup {
  type: string;
  items: Notification[];
  dismissAt: number;
}

export function AdminInquiryAlert() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [groups, setGroups] = useState<GroupedPopup[]>([]);
  const seenIdsRef = useRef<Set<string>>(loadSeenIds());

  const isAdmin = !!user && (user.role === "admin" || user.role === "subadmin");

  const { data: notifications } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30 * 1000,
    enabled: isAdmin,
  });

  const markAllReadMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map(id => apiRequest("PATCH", `/api/notifications/${id}/read`)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  useEffect(() => {
    if (!notifications) return;

    const relevantTypes = new Set(["business_inquiry", "suggestion", "report", "emergency_notice", "inquiry"]);
    const now = Date.now();

    // Only consider notifications from the last 10 minutes (POPUP_WINDOW_MS)
    const recent = notifications.filter(n =>
      relevantTypes.has(n.type) &&
      (now - new Date(n.createdAt as string).getTime()) < POPUP_WINDOW_MS
    );

    // Filter to ones we haven't shown yet
    const toShow = recent.filter(n => !seenIdsRef.current.has(n.id));

    // Mark ALL notifications as seen (old ones won't re-appear even after they're old)
    notifications.forEach(n => seenIdsRef.current.add(n.id));
    saveSeenIds(seenIdsRef.current);

    if (toShow.length === 0) return;

    setGroups(prev => {
      const map = new Map<string, GroupedPopup>();
      prev.forEach(g => map.set(g.type, g));
      toShow.forEach(n => {
        const existing = map.get(n.type);
        if (existing) {
          map.set(n.type, {
            ...existing,
            items: [n, ...existing.items],
            dismissAt: now + 15000,
          });
        } else {
          map.set(n.type, { type: n.type, items: [n], dismissAt: now + 15000 });
        }
      });
      return [...map.values()];
    });
  }, [notifications]);

  // Auto-dismiss expired groups
  useEffect(() => {
    if (groups.length === 0) return;
    const nearest = Math.min(...groups.map(g => g.dismissAt));
    const delay = Math.max(100, nearest - Date.now());
    const timer = setTimeout(() => {
      const now = Date.now();
      setGroups(prev => prev.filter(g => g.dismissAt > now));
    }, delay + 50);
    return () => clearTimeout(timer);
  }, [groups]);

  const dismissGroup = (type: string) => {
    const group = groups.find(g => g.type === type);
    if (group) markAllReadMutation.mutate(group.items.map(n => n.id));
    setGroups(prev => prev.filter(g => g.type !== type));
  };

  const viewInquiry = (type: string) => {
    dismissGroup(type);
    navigate("/admin/inquiries");
  };

  if (!isAdmin || groups.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col-reverse gap-3 max-w-[340px] w-full pointer-events-none">
      {groups.map(group => {
        const meta = CATEGORY_META[group.type] || CATEGORY_META.inquiry;
        const Icon = meta.icon;
        const count = group.items.length;
        const latest = group.items[0];
        const titleText = latest.title.replace(/^[📋💡📣🚨📬]\s*[^—]+—\s*/, "");

        return (
          <div
            key={group.type}
            className="pointer-events-auto rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-right-4 fade-in duration-300"
            style={{ border: `1px solid ${meta.color}40` }}
            data-testid={`admin-inquiry-popup-${group.type}`}
          >
            {/* Top color bar */}
            <div className="h-1 w-full" style={{ background: meta.color }} />

            <div className="p-4 bg-white dark:bg-[#1A1A1A]">
              {/* Header row */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: meta.bg }}
                  >
                    <Icon className="w-4 h-4" style={{ color: meta.color }} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    {count > 1 && (
                      <span
                        className="text-xs font-bold px-1.5 py-0.5 rounded-full text-white"
                        style={{ background: meta.color }}
                        data-testid={`count-badge-${group.type}`}
                      >
                        {count}건
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => dismissGroup(group.type)}
                  className="text-[#999] hover:text-[#333] dark:hover:text-[#CCC] transition-colors flex-shrink-0 mt-0.5"
                  data-testid={`button-dismiss-popup-${group.type}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title */}
              <p className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-snug mb-1 line-clamp-1">
                {count > 1 ? `외 ${count - 1}건 포함 총 ${count}건 접수` : titleText}
              </p>

              {/* Message preview */}
              <p className="text-xs text-[#666] dark:text-[#999] line-clamp-2 mb-3">
                {count > 1 ? titleText : (latest.message || "")}
              </p>

              {/* Action buttons */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 h-8 text-xs rounded-xl text-white"
                  style={{ background: meta.color, borderColor: meta.color }}
                  onClick={() => viewInquiry(group.type)}
                  data-testid={`button-view-inquiry-${group.type}`}
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  문의 보기
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs rounded-xl border-[#E5E5E5] dark:border-[#333]"
                  onClick={() => dismissGroup(group.type)}
                  data-testid={`button-confirm-popup-${group.type}`}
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
