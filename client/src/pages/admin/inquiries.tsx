import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  Phone,
  Mail,
  LayoutGrid,
  User,
  Calendar,
  MessageCircle,
  Plus,
  MessagesSquare,
  List
} from "lucide-react";
import type { BusinessInquiry } from "@shared/schema";

const CATEGORY_INFO: Record<string, { icon: typeof Briefcase; label: string; color: string }> = {
  business: { icon: Briefcase, label: "비즈니스", color: "#3B82F6" },
  suggestion: { icon: Lightbulb, label: "제안", color: "#F59E0B" },
  report: { icon: AlertCircle, label: "제보", color: "#EF4444" },
  other: { icon: HelpCircle, label: "기타", color: "#8B5CF6" },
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

export default function AdminInquiries() {
  const { toast } = useToast();
  const [expandedThreadKey, setExpandedThreadKey] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({});
  const [additionalFeedback, setAdditionalFeedback] = useState<Record<string, string>>({});
  const [showAddFeedback, setShowAddFeedback] = useState<Record<string, boolean>>({});
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "answered">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"thread" | "list">("thread");

  const { data: inquiries = [], isLoading } = useQuery<BusinessInquiry[]>({
    queryKey: ["/api/business-inquiries"],
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ id, feedback }: { id: string; feedback: string }) => {
      return apiRequest("PATCH", `/api/business-inquiries/${id}/feedback`, { feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-inquiries"] });
      toast({
        title: "답변이 등록되었습니다",
        description: "사용자에게 답변이 전달됩니다.",
      });
      setFeedbackText({});
      setAdditionalFeedback({});
      setShowAddFeedback({});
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
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    });

    return Array.from(threadMap.values()).sort((a, b) => 
      new Date(b.latestInquiry.createdAt || 0).getTime() - 
      new Date(a.latestInquiry.createdAt || 0).getTime()
    );
  }, [inquiries]);

  const filteredThreads = useMemo(() => {
    return threads.filter((thread) => {
      const categoryMatch = categoryFilter === "all" || thread.category === categoryFilter;
      if (!categoryMatch) return false;
      
      if (statusFilter === "all") return true;
      if (statusFilter === "pending") return thread.pendingCount > 0;
      if (statusFilter === "answered") return thread.pendingCount === 0;
      return true;
    });
  }, [threads, categoryFilter, statusFilter]);

  const filteredInquiries = inquiries.filter((inquiry) => {
    const statusMatch = statusFilter === "all" || inquiry.status === statusFilter;
    const categoryMatch = categoryFilter === "all" || inquiry.category === categoryFilter;
    return statusMatch && categoryMatch;
  });

  const pendingCount = inquiries.filter((i) => i.status === "pending").length;
  const answeredCount = inquiries.filter((i) => i.status === "answered").length;

  const handleSubmitFeedback = (id: string, isAdditional: boolean = false) => {
    const feedback = isAdditional ? additionalFeedback[id] : feedbackText[id];
    if (!feedback?.trim()) {
      toast({
        title: "답변을 입력해주세요",
        variant: "destructive",
      });
      return;
    }
    
    const inquiry = inquiries.find(i => i.id === id);
    const existingFeedback = inquiry?.adminFeedback || "";
    const newFeedback = isAdditional && existingFeedback 
      ? `${existingFeedback}\n\n---\n\n[추가 답변 - ${new Date().toLocaleString('ko-KR')}]\n${feedback}`
      : feedback;
    
    feedbackMutation.mutate({ id, feedback: newFeedback });
  };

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

  const renderInquiryItem = (inquiry: BusinessInquiry, isInThread: boolean = false, showReplyForm: boolean = false) => {
    const categoryInfo = CATEGORY_INFO[inquiry.category] || CATEGORY_INFO.other;
    const CategoryIcon = categoryInfo.icon;

    return (
      <div key={inquiry.id} className={`${isInThread ? "border-l-2 border-[#E2E8F0] dark:border-[#334155] ml-4 pl-4" : ""}`}>
        <div className="py-3">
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
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-[#0F172A] dark:text-white text-sm">
                  {inquiry.title}
                </p>
                <Badge 
                  variant={inquiry.status === "answered" ? "default" : "secondary"}
                  className={`text-xs ${inquiry.status === "answered" ? "bg-green-500" : ""}`}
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
              <div className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-lg p-3 text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap">
                {inquiry.content}
              </div>
              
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
    
    if (!latestPendingInquiry) {
      return null;
    }

    return (
      <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#334155]">
        <div className="flex items-center gap-2 mb-2">
          <Send className="w-4 h-4 text-[#1E3A5F]" />
          <span className="text-sm font-medium text-[#1E3A5F]">답변 작성</span>
          <span className="text-xs text-[#64748B]">
            (대상: "{latestPendingInquiry.title}")
          </span>
        </div>
        <Textarea
          value={feedbackText[thread.threadKey] || ""}
          onChange={(e) => setFeedbackText({ ...feedbackText, [thread.threadKey]: e.target.value })}
          placeholder="답변 내용을 입력하세요..."
          className="min-h-[100px] text-sm"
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
            feedbackMutation.mutate({ id: latestPendingInquiry.id, feedback });
            setFeedbackText({ ...feedbackText, [thread.threadKey]: "" });
          }}
          disabled={feedbackMutation.isPending}
          className="mt-2 bg-[#1E3A5F] hover:bg-[#1E3A5F]/90 text-white"
          data-testid={`button-thread-submit-${thread.threadKey}`}
        >
          <Send className="w-4 h-4 mr-2" />
          {feedbackMutation.isPending ? "등록 중..." : "답변 등록"}
        </Button>
      </div>
    );
  };

  const renderListInquiryItem = (inquiry: BusinessInquiry) => {
    const categoryInfo = CATEGORY_INFO[inquiry.category] || CATEGORY_INFO.other;
    const CategoryIcon = categoryInfo.icon;

    return (
      <div key={inquiry.id}>
        <div className="py-3">
          <div className="flex items-start gap-3">
            <div 
              className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{ backgroundColor: `${categoryInfo.color}15` }}
            >
              <CategoryIcon className="w-3.5 h-3.5" style={{ color: categoryInfo.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-[#0F172A] dark:text-white text-sm">
                  {inquiry.title}
                </p>
                <Badge 
                  variant={inquiry.status === "answered" ? "default" : "secondary"}
                  className={`text-xs ${inquiry.status === "answered" ? "bg-green-500" : ""}`}
                >
                  {inquiry.status === "answered" ? "답변완료" : "대기중"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#64748B] mb-2">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {inquiry.userId || "비회원"}
                </span>
                <span className="text-[#CBD5E1]">|</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDateTime(inquiry.createdAt)}
                </span>
              </div>
              <div className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-lg p-3 text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap">
                {inquiry.content}
              </div>
              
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

              {inquiry.status === "pending" && (
                <div className="mt-3 space-y-2">
                  <Textarea
                    value={feedbackText[inquiry.id] || ""}
                    onChange={(e) => setFeedbackText({ ...feedbackText, [inquiry.id]: e.target.value })}
                    placeholder="답변 내용을 입력하세요..."
                    className="min-h-[80px] text-sm"
                    data-testid={`textarea-feedback-${inquiry.id}`}
                  />
                  <Button
                    onClick={() => handleSubmitFeedback(inquiry.id, false)}
                    disabled={feedbackMutation.isPending}
                    size="sm"
                    className="bg-[#1E3A5F] hover:bg-[#1E3A5F]/90 text-white"
                    data-testid={`button-submit-feedback-${inquiry.id}`}
                  >
                    <Send className="w-3 h-3 mr-1" />
                    {feedbackMutation.isPending ? "등록 중..." : "답변 등록"}
                  </Button>
                </div>
              )}

              {inquiry.status === "answered" && (
                <>
                  {!showAddFeedback[inquiry.id] ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddFeedback({ ...showAddFeedback, [inquiry.id]: true })}
                      className="mt-2 text-[#1E3A5F] text-xs"
                      data-testid={`button-add-feedback-${inquiry.id}`}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      추가 답변
                    </Button>
                  ) : (
                    <div className="mt-3 space-y-2">
                      <Textarea
                        value={additionalFeedback[inquiry.id] || ""}
                        onChange={(e) => setAdditionalFeedback({ ...additionalFeedback, [inquiry.id]: e.target.value })}
                        placeholder="추가 답변 내용을 입력하세요..."
                        className="min-h-[80px] text-sm"
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleSubmitFeedback(inquiry.id, true)}
                          disabled={feedbackMutation.isPending}
                          size="sm"
                          className="bg-[#1E3A5F] hover:bg-[#1E3A5F]/90 text-white"
                        >
                          <Send className="w-3 h-3 mr-1" />
                          추가 답변 등록
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShowAddFeedback({ ...showAddFeedback, [inquiry.id]: false });
                            setAdditionalFeedback({ ...additionalFeedback, [inquiry.id]: "" });
                          }}
                        >
                          취소
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">문의 관리</h1>
          <p className="text-sm text-[#64748B] mt-1">
            사용자 문의를 확인하고 답변을 등록하세요
          </p>
        </div>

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
            <p className="text-sm text-[#64748B] mb-3">카테고리별 문의</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(CATEGORY_INFO).map(([key, info]) => {
                const Icon = info.icon;
                const count = inquiries.filter(i => i.category === key).length;
                return (
                  <div key={key} className="flex items-center gap-1.5">
                    <div 
                      className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${info.color}15` }}
                    >
                      <Icon className="w-3 h-3" style={{ color: info.color }} />
                    </div>
                    <span className="text-xs text-[#64748B]">{info.label}</span>
                    <span className="text-sm font-bold text-[#0F172A] dark:text-white ml-auto">{count}</span>
                  </div>
                );
              })}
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

        <div className="flex flex-wrap items-center justify-between gap-4">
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
              return (
                <Button
                  key={key}
                  variant={categoryFilter === key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCategoryFilter(key)}
                  className={`border-0 shadow-none ${categoryFilter === key ? "bg-[#1E3A5F] hover:bg-[#1E3A5F]/90" : ""}`}
                  data-testid={`filter-category-${key}`}
                >
                  <Icon className="w-4 h-4 mr-1" />
                  {info.label}
                </Button>
              );
            })}
          </div>
          
          <div className="flex items-center gap-1 bg-[#F1F5F9] dark:bg-[#334155] rounded-lg p-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode("thread")}
              className={`border-0 shadow-none px-3 ${viewMode === "thread" ? "bg-white dark:bg-[#1E293B]" : ""}`}
              data-testid="view-mode-thread"
            >
              <MessagesSquare className="w-4 h-4 mr-1" />
              대화별
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode("list")}
              className={`border-0 shadow-none px-3 ${viewMode === "list" ? "bg-white dark:bg-[#1E293B]" : ""}`}
              data-testid="view-mode-list"
            >
              <List className="w-4 h-4 mr-1" />
              목록
            </Button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] rounded-xl shadow-sm border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-[#64748B]">로딩 중...</div>
          ) : viewMode === "thread" ? (
            filteredThreads.length === 0 ? (
              <div className="p-8 text-center text-[#64748B]">등록된 문의가 없습니다</div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                {filteredThreads.map((thread) => {
                  const isExpanded = expandedThreadKey === thread.threadKey;
                  const categoryInfo = CATEGORY_INFO[thread.category] || CATEGORY_INFO.other;
                  const CategoryIcon = categoryInfo.icon;
                  const latestPendingInquiry = thread.inquiries.find(i => i.status === "pending");
                  
                  return (
                    <div key={thread.threadKey} className="bg-white dark:bg-[#1E293B]">
                      <button
                        onClick={() => setExpandedThreadKey(isExpanded ? null : thread.threadKey)}
                        className="w-full flex items-center gap-3 py-3 px-4 hover:bg-[#F8FAFC] dark:hover:bg-[#334155] transition-colors text-left"
                        data-testid={`thread-row-${thread.threadKey}`}
                      >
                        <div 
                          className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `${categoryInfo.color}15` }}
                        >
                          <CategoryIcon className="w-4 h-4" style={{ color: categoryInfo.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-[#0F172A] dark:text-white truncate">
                              {thread.latestInquiry.title}
                            </p>
                            {thread.totalCount > 1 && (
                              <Badge variant="outline" className="text-xs">
                                {thread.totalCount}건
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-[#64748B]">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span className="truncate">{thread.userId || "비회원"}</span>
                            </span>
                            <span className="text-[#CBD5E1]">|</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDateTime(thread.latestInquiry.createdAt)}
                            </span>
                          </div>
                        </div>
                        {thread.pendingCount > 0 ? (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                            <Clock className="w-3 h-3 mr-1" />
                            {thread.pendingCount}건 대기
                          </Badge>
                        ) : (
                          <Badge className="bg-green-500">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            답변완료
                          </Badge>
                        )}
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
            )
          ) : (
            filteredInquiries.length === 0 ? (
              <div className="p-8 text-center text-[#64748B]">
                {statusFilter === "all" ? "등록된 문의가 없습니다" : `${statusFilter === "pending" ? "대기중인" : "답변완료된"} 문의가 없습니다`}
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                {filteredInquiries.map((inquiry) => (
                  <div key={inquiry.id} className="p-4">
                    {renderListInquiryItem(inquiry)}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
