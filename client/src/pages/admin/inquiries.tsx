import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "./admin-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp,
  Send,
  Briefcase,
  Lightbulb,
  AlertCircle,
  HelpCircle,
  LayoutGrid,
  User,
  Calendar,
  MessageCircle,
  MessagesSquare,
  AlertTriangle,
  ImageIcon,
  Megaphone
} from "lucide-react";
import type { BusinessInquiry } from "@shared/schema";

const CATEGORY_INFO: Record<string, { icon: typeof Briefcase; label: string; color: string }> = {
  business: { icon: Briefcase, label: "비즈니스", color: "#3B82F6" },
  suggestion: { icon: Lightbulb, label: "제안", color: "#F59E0B" },
  report: { icon: AlertCircle, label: "제보", color: "#EF4444" },
  other: { icon: HelpCircle, label: "기타", color: "#64748B" },
  emergency_notice: { icon: AlertTriangle, label: "긴급공지", color: "#DC2626" },
};

interface InquiryThread {
  threadKey: string;
  userId: string | null;
  category: string;
  inquiries: BusinessInquiry[];
  latestInquiry: BusinessInquiry;
  pendingCount: number;
  totalCount: number;
}

function parseInquiryContent(content: string): { text: string; imageUrl: string | null } {
  const photoMarker = "\n[첨부사진]\n";
  const idx = content.indexOf(photoMarker);
  if (idx === -1) {
    const marker2 = "\n\n[첨부사진]\n";
    const idx2 = content.indexOf(marker2);
    if (idx2 === -1) return { text: content, imageUrl: null };
    const text = content.slice(0, idx2).trim();
    const imageUrl = content.slice(idx2 + marker2.length).trim();
    return { text, imageUrl: imageUrl || null };
  }
  const text = content.slice(0, idx).trim();
  const imageUrl = content.slice(idx + photoMarker.length).trim();
  return { text, imageUrl: imageUrl || null };
}

export default function AdminInquiries() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [expandedThreadKey, setExpandedThreadKey] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({});
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const { data: inquiries = [], isLoading } = useQuery<BusinessInquiry[]>({
    queryKey: ["/api/business-inquiries"],
  });

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("emergencyInquiriesViewed"));
  }, []);

  const feedbackMutation = useMutation({
    mutationFn: async ({ id, feedback }: { id: string; feedback: string }) => {
      return apiRequest("PATCH", `/api/business-inquiries/${id}/feedback`, { feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/emergency-notices/pending"] });
      toast({
        title: "답변이 등록되었습니다",
        description: "사용자에게 답변이 전달됩니다.",
      });
      setFeedbackText({});
    },
    onError: () => {
      toast({
        title: "오류가 발생했습니다",
        description: "잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const threads = useMemo(() => {
    const threadMap = new Map<string, InquiryThread>();
    
    inquiries.forEach((inquiry) => {
      const threadKey = `${inquiry.userId || "anonymous"}_${inquiry.category}`;
      
      if (!threadMap.has(threadKey)) {
        threadMap.set(threadKey, {
          threadKey,
          userId: inquiry.userId,
          category: inquiry.category,
          inquiries: [],
          latestInquiry: inquiry,
          pendingCount: 0,
          totalCount: 0,
        });
      }
      
      const thread = threadMap.get(threadKey)!;
      thread.inquiries.push(inquiry);
      thread.totalCount++;
      if (inquiry.status === "pending") {
        thread.pendingCount++;
      }
      
      const currentLatest = new Date(thread.latestInquiry.createdAt || 0);
      const newDate = new Date(inquiry.createdAt || 0);
      if (newDate > currentLatest) {
        thread.latestInquiry = inquiry;
      }
    });

    threadMap.forEach((thread) => {
      thread.inquiries.sort((a, b) => 
        new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
      );
    });

    return Array.from(threadMap.values()).sort((a, b) => 
      new Date(b.latestInquiry.createdAt || 0).getTime() - 
      new Date(a.latestInquiry.createdAt || 0).getTime()
    );
  }, [inquiries]);

  const filteredThreads = useMemo(() => {
    return threads.filter((thread) => {
      return categoryFilter === "all" || thread.category === categoryFilter;
    });
  }, [threads, categoryFilter]);

  const pendingCount = inquiries.filter((i) => i.status === "pending").length;
  const answeredCount = inquiries.filter((i) => i.status === "answered").length;

  const formatDateTime = (dateString: string | Date | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCreateNotice = (inquiry: BusinessInquiry) => {
    const { text, imageUrl } = parseInquiryContent(inquiry.content);
    sessionStorage.setItem("emergencyNoticePreFill", JSON.stringify({
      title: `[긴급공지] ${inquiry.title}`,
      content: text,
      imageUrl: imageUrl || "",
      type: "urgent",
    }));
    setLocation("/admin/announcements");
  };

  const renderInquiryItem = (inquiry: BusinessInquiry, isInThread: boolean = false) => {
    const categoryInfo = CATEGORY_INFO[inquiry.category] || CATEGORY_INFO.business;
    const CategoryIcon = categoryInfo.icon;
    const { text: bodyText, imageUrl } = parseInquiryContent(inquiry.content);
    const isEmergency = inquiry.category === "emergency_notice";

    return (
      <div key={inquiry.id} className={`${isInThread ? "border-l-2 border-[#E2E8F0] dark:border-[#334155] ml-4 pl-4" : ""}`}>
        <div className="py-2">
          <div className="flex items-start gap-3">
            {!isInThread && (
              <div 
                className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ backgroundColor: `${categoryInfo.color}15` }}
              >
                <CategoryIcon className="w-3.5 h-3.5" style={{ color: categoryInfo.color }} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <p className="font-medium text-[#0F172A] dark:text-white text-sm">
                  {inquiry.title}
                </p>
                <Badge 
                  variant={inquiry.status === "answered" ? "default" : "secondary"}
                  className={`text-xs ${inquiry.status === "answered" ? "bg-green-500" : isEmergency ? "bg-red-100 text-red-700" : ""}`}
                >
                  {inquiry.status === "answered" ? "답변완료" : "대기중"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDateTime(inquiry.createdAt)}
                </span>
              </div>
              <div className={`rounded-lg p-3 text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap ${isEmergency ? "bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900" : "bg-[#F8FAFC] dark:bg-[#0F172A]"}`}>
                {bodyText}
              </div>

              {imageUrl && (
                <div className="mt-2">
                  <div className="flex items-center gap-1 text-xs text-[#64748B] mb-1">
                    <ImageIcon className="w-3 h-3" />
                    <span>첨부 사진</span>
                  </div>
                  <img
                    src={imageUrl}
                    alt="첨부 사진"
                    className="rounded-lg max-h-64 object-contain border border-[#E2E8F0] dark:border-[#334155] cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => setLightboxUrl(imageUrl)}
                    data-testid={`img-inquiry-photo-${inquiry.id}`}
                  />
                </div>
              )}

              {isEmergency && inquiry.status === "pending" && (
                <div className="mt-2 flex gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs h-7 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleCreateNotice(inquiry)}
                    data-testid={`button-create-notice-${inquiry.id}`}
                  >
                    <Megaphone className="w-3 h-3 mr-1" />
                    공지 작성하기
                  </Button>
                </div>
              )}
              
              {inquiry.adminFeedback && (
                <div className="mt-2 bg-[#1E3A5F]/5 dark:bg-[#1E3A5F]/20 rounded-lg p-3 border-l-4 border-[#1E3A5F]">
                  <div className="flex items-center gap-2 mb-1">
                    <MessageCircle className="w-3 h-3 text-[#1E3A5F]" />
                    <span className="text-xs font-medium text-[#1E3A5F]">관리자 답변</span>
                  </div>
                  <p className="text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap">
                    {inquiry.adminFeedback}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderThreadReplyForm = (thread: InquiryThread) => {
    const latestPendingInquiry = thread.inquiries.find(i => i.status === "pending");
    const latestInquiry = thread.inquiries[thread.inquiries.length - 1];
    const targetInquiry = latestPendingInquiry || latestInquiry;

    return (
      <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
        <div className="flex items-center gap-2 mb-2">
          <Send className="w-4 h-4 text-[#1E3A5F]" />
          <span className="text-sm font-medium text-[#1E3A5F]">
            {latestPendingInquiry ? "답변 작성" : "추가 답변"}
          </span>
          <span className="text-xs text-[#64748B]">
            (대상: "{targetInquiry.title}")
          </span>
        </div>
        <Textarea
          value={feedbackText[thread.threadKey] || ""}
          onChange={(e) => setFeedbackText({ ...feedbackText, [thread.threadKey]: e.target.value })}
          placeholder="답변 내용을 입력하세요..."
          className="min-h-[80px] text-sm"
          data-testid={`textarea-thread-feedback-${thread.threadKey}`}
        />
        <Button
          onClick={() => {
            const feedback = feedbackText[thread.threadKey];
            if (!feedback?.trim()) {
              toast({
                title: "답변을 입력해주세요",
                variant: "destructive",
              });
              return;
            }
            feedbackMutation.mutate({ id: targetInquiry.id, feedback });
            setFeedbackText({ ...feedbackText, [thread.threadKey]: "" });
          }}
          disabled={feedbackMutation.isPending}
          className="mt-2 bg-[#1E3A5F] hover:bg-[#1E3A5F]/90 text-white"
          data-testid={`button-thread-submit-${thread.threadKey}`}
        >
          <Send className="w-4 h-4 mr-2" />
          {feedbackMutation.isPending ? "등록 중..." : latestPendingInquiry ? "답변 등록" : "추가 답변"}
        </Button>
      </div>
    );
  };

  return (
    <AdminLayout>
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <img
            src={lightboxUrl}
            alt="첨부 사진 크게 보기"
            className="max-w-full max-h-full rounded-xl object-contain"
          />
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            onClick={() => setLightboxUrl(null)}
          >
            <span className="text-2xl leading-none">×</span>
          </button>
        </div>
      )}

      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-xl p-5 shadow-sm border border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#1E3A5F]/10 flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-[#1E3A5F]" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm text-[#64748B]">총 문의</p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{inquiries.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-[#1E293B] rounded-xl p-5 shadow-sm border border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                <LayoutGrid className="w-6 h-6 text-purple-500" strokeWidth={2.5} />
              </div>
              <div className="flex-1">
                <p className="text-sm text-[#64748B] mb-2">카테고리별 문의</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {Object.entries(CATEGORY_INFO).map(([key, info]) => {
                    const Icon = info.icon;
                    const count = inquiries.filter(i => i.category === key).length;
                    if (count === 0) return null;
                    return (
                      <div key={key} className="flex items-center gap-1.5">
                        <Icon className="w-3 h-3 flex-shrink-0" style={{ color: info.color }} />
                        <span className="text-xs text-[#64748B]">{info.label}</span>
                        <span className="text-sm font-bold text-[#0F172A] dark:text-white ml-auto">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-[#1E293B] rounded-xl p-5 shadow-sm border border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-500" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm text-[#64748B]">답변 대기중</p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{pendingCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-[#1E293B] rounded-xl p-5 shadow-sm border border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-500" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm text-[#64748B]">답변 완료</p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{answeredCount}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={categoryFilter === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setCategoryFilter("all")}
            className={`border-0 shadow-none ${categoryFilter === "all" ? "bg-[#1E3A5F] hover:bg-[#1E3A5F]/90" : ""}`}
            data-testid="filter-category-all"
          >
            <LayoutGrid className="w-4 h-4 mr-1" />
            전체
          </Button>
          {Object.entries(CATEGORY_INFO).map(([key, info]) => {
            const Icon = info.icon;
            const count = inquiries.filter(i => i.category === key).length;
            if (count === 0) return null;
            return (
              <Button
                key={key}
                variant={categoryFilter === key ? "default" : "ghost"}
                size="sm"
                onClick={() => setCategoryFilter(key)}
                className={`border-0 shadow-none ${
                  categoryFilter === key 
                    ? key === "emergency_notice" 
                      ? "bg-red-600 hover:bg-red-700" 
                      : "bg-[#1E3A5F] hover:bg-[#1E3A5F]/90"
                    : ""
                }`}
                data-testid={`filter-category-${key}`}
              >
                <Icon className="w-4 h-4 mr-1" />
                {info.label}
                {key === "emergency_notice" && count > 0 && (
                  <span className="ml-1 bg-red-100 text-red-600 text-[10px] font-bold px-1.5 rounded-full">
                    {count}
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#1E293B] rounded-xl shadow-sm border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-[#64748B]">로딩 중...</div>
          ) : filteredThreads.length === 0 ? (
            <div className="p-8 text-center text-[#64748B]">등록된 문의가 없습니다</div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
              {filteredThreads.map((thread) => {
                const isExpanded = expandedThreadKey === thread.threadKey;
                const categoryInfo = CATEGORY_INFO[thread.category] || CATEGORY_INFO.business;
                const CategoryIcon = categoryInfo.icon;
                const isEmergency = thread.category === "emergency_notice";
                
                return (
                  <div key={thread.threadKey} className={`${isEmergency ? "bg-red-50 dark:bg-red-950/10" : "bg-white dark:bg-[#1E293B]"}`}>
                    <button
                      onClick={() => setExpandedThreadKey(isExpanded ? null : thread.threadKey)}
                      className={`w-full flex items-center gap-3 py-3 px-4 hover:bg-[#F8FAFC] dark:hover:bg-[#334155] transition-colors text-left ${isEmergency ? "hover:bg-red-100/50" : ""}`}
                      data-testid={`thread-row-${thread.threadKey}`}
                    >
                      <div 
                        className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${categoryInfo.color}15` }}
                      >
                        <CategoryIcon className="w-4 h-4" style={{ color: categoryInfo.color }} />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col lg:flex-row lg:items-center">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 w-full">
                            <p className="font-medium text-[#0F172A] dark:text-white truncate">
                              {isEmergency && "🚨 "}{thread.latestInquiry.title}
                            </p>
                            {thread.totalCount > 1 && (
                              <Badge variant="outline" className="text-xs flex-shrink-0">
                                {thread.totalCount}건
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-col lg:flex-row lg:items-center lg:gap-2 mt-0.5 text-xs text-[#64748B]">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span className="truncate">{thread.userId || "비회원"}</span>
                            </span>
                            <span className="hidden lg:inline text-[#CBD5E1]">|</span>
                            <span className="flex items-center gap-1 mt-0.5 lg:mt-0">
                              <Calendar className="w-3 h-3" />
                              {formatDateTime(thread.latestInquiry.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center mt-1 lg:mt-0 lg:ml-2">
                          {thread.pendingCount > 0 ? (
                            <Badge variant="secondary" className={`px-1.5 flex-shrink-0 ${isEmergency ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                              <Clock className="w-3 h-3 mr-0.5" />
                              {thread.pendingCount}건 대기
                            </Badge>
                          ) : (
                            <Badge className="bg-green-500 px-1.5 flex-shrink-0">
                              <CheckCircle className="w-3 h-3 mr-0.5" />
                              답변완료
                            </Badge>
                          )}
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-[#64748B]" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-[#64748B]" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4">
                        <div className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E8F0] dark:border-[#334155]">
                            <MessagesSquare className="w-4 h-4 text-[#64748B]" />
                            <span className="text-sm font-medium text-[#64748B]">
                              대화 이력 ({thread.totalCount}건)
                            </span>
                            {thread.userId && (
                              <>
                                <span className="text-[#CBD5E1]">|</span>
                                <span className="text-sm text-[#64748B]">
                                  {thread.userId}
                                </span>
                              </>
                            )}
                          </div>
                          
                          <div className="space-y-4">
                            {thread.inquiries.map((inquiry, index) => (
                              <div key={inquiry.id}>
                                {renderInquiryItem(inquiry, index > 0)}
                                {index < thread.inquiries.length - 1 && (
                                  <div className="border-b border-dashed border-[#E2E8F0] dark:border-[#334155] my-3" />
                                )}
                              </div>
                            ))}
                          </div>
                          
                          {renderThreadReplyForm(thread)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
