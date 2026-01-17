import { useState } from "react";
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
  ListFilter
} from "lucide-react";
import type { BusinessInquiry } from "@shared/schema";

const CATEGORY_INFO: Record<string, { icon: typeof Briefcase; label: string; color: string }> = {
  business: { icon: Briefcase, label: "비즈니스", color: "#3B82F6" },
  suggestion: { icon: Lightbulb, label: "제안", color: "#F59E0B" },
  report: { icon: AlertCircle, label: "제보", color: "#EF4444" },
  other: { icon: HelpCircle, label: "기타", color: "#8B5CF6" },
};

export default function AdminInquiries() {
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<Record<string, string>>({});
  const [additionalFeedback, setAdditionalFeedback] = useState<Record<string, string>>({});
  const [showAddFeedback, setShowAddFeedback] = useState<Record<string, boolean>>({});
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "answered">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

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

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">문의 관리</h1>
            <p className="text-sm text-[#64748B] mt-1">
              사용자 문의를 확인하고 답변을 등록하세요
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant={statusFilter === "all" ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => setStatusFilter("all")}
            >
              전체 {inquiries.length}
            </Badge>
            <Badge 
              variant={statusFilter === "pending" ? "default" : "secondary"}
              className="cursor-pointer"
              onClick={() => setStatusFilter("pending")}
            >
              <Clock className="w-3 h-3 mr-1" />
              대기중 {pendingCount}
            </Badge>
            <Badge 
              variant={statusFilter === "answered" ? "default" : "secondary"}
              className="cursor-pointer bg-green-500 hover:bg-green-600"
              onClick={() => setStatusFilter("answered")}
            >
              <CheckCircle className="w-3 h-3 mr-1" />
              답변완료 {answeredCount}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#334155]">
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(CATEGORY_INFO).map(([key, info]) => {
                  const Icon = info.icon;
                  const count = inquiries.filter(i => i.category === key).length;
                  return (
                    <div key={key} className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${info.color}15` }}
                      >
                        <Icon className="w-3.5 h-3.5" style={{ color: info.color }} />
                      </div>
                      <span className="text-xs text-[#64748B]">{info.label}</span>
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-white ml-auto">{count}</span>
                    </div>
                  );
                })}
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
            className={categoryFilter === "all" ? "bg-[#1E3A5F] hover:bg-[#1E3A5F]/90" : ""}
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
                className={categoryFilter === key ? "bg-[#1E3A5F] hover:bg-[#1E3A5F]/90" : ""}
                data-testid={`filter-category-${key}`}
              >
                <Icon className="w-4 h-4 mr-1" />
                {info.label}
              </Button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#1E293B] rounded-xl shadow-sm border border-[#E2E8F0] dark:border-[#334155] overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-[#64748B]">로딩 중...</div>
          ) : filteredInquiries.length === 0 ? (
            <div className="p-8 text-center text-[#64748B]">
              {statusFilter === "all" ? "등록된 문의가 없습니다" : `${statusFilter === "pending" ? "대기중인" : "답변완료된"} 문의가 없습니다`}
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#334155]">
              {filteredInquiries.map((inquiry) => {
                const isExpanded = expandedId === inquiry.id;
                const categoryInfo = CATEGORY_INFO[inquiry.category] || CATEGORY_INFO.other;
                const CategoryIcon = categoryInfo.icon;
                
                return (
                  <div key={inquiry.id} className="bg-white dark:bg-[#1E293B]">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : inquiry.id)}
                      className="w-full flex items-center gap-4 p-4 hover:bg-[#F8FAFC] dark:hover:bg-[#334155] transition-colors text-left"
                      data-testid={`inquiry-row-${inquiry.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[#0F172A] dark:text-white truncate">
                          {inquiry.title}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-xs text-[#64748B]">
                          <span className="flex items-center gap-1 w-32 flex-shrink-0">
                            <User className="w-3 h-3" />
                            <span className="truncate">{inquiry.userId || "비회원"}</span>
                          </span>
                          <span className="flex items-center gap-1 w-40 flex-shrink-0">
                            <Calendar className="w-3 h-3" />
                            {formatDateTime(inquiry.createdAt)}
                          </span>
                        </div>
                      </div>
                      <Badge 
                        variant={inquiry.status === "answered" ? "default" : "secondary"}
                        className={inquiry.status === "answered" ? "bg-green-500" : ""}
                      >
                        {inquiry.status === "answered" ? "답변완료" : "대기중"}
                      </Badge>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-[#64748B]" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-[#64748B]" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 space-y-4">
                        <div 
                          className="flex items-center gap-2 px-3 py-2 rounded-lg w-fit"
                          style={{ backgroundColor: `${categoryInfo.color}15` }}
                        >
                          <CategoryIcon className="w-4 h-4" style={{ color: categoryInfo.color }} />
                          <span className="text-sm font-medium" style={{ color: categoryInfo.color }}>
                            {categoryInfo.label}
                          </span>
                        </div>

                        <div className="bg-[#F8FAFC] dark:bg-[#0F172A] rounded-lg p-4 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center gap-2 text-sm">
                              <User className="w-4 h-4 text-[#64748B]" />
                              <span className="text-[#64748B]">작성자:</span>
                              <span className="text-[#0F172A] dark:text-white font-medium">{inquiry.userId || "비회원"}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-4 h-4 text-[#64748B]" />
                              <span className="text-[#64748B]">작성일:</span>
                              <span className="text-[#0F172A] dark:text-white font-medium">{formatDateTime(inquiry.createdAt)}</span>
                            </div>
                            {inquiry.contactPhone && (
                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="w-4 h-4 text-[#64748B]" />
                                <span className="text-[#64748B]">연락처:</span>
                                <span className="text-[#0F172A] dark:text-white font-medium">{inquiry.contactPhone}</span>
                              </div>
                            )}
                            {inquiry.contactEmail && (
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="w-4 h-4 text-[#64748B]" />
                                <span className="text-[#64748B]">이메일:</span>
                                <span className="text-[#0F172A] dark:text-white font-medium">{inquiry.contactEmail}</span>
                              </div>
                            )}
                          </div>
                          <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
                            <p className="text-xs text-[#64748B] mb-1">문의 내용</p>
                            <p className="text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap">
                              {inquiry.content}
                            </p>
                          </div>
                        </div>

                        {inquiry.adminFeedback && (
                          <div className="bg-[#1E3A5F]/5 dark:bg-[#1E3A5F]/20 rounded-lg p-4 border-l-4 border-[#1E3A5F]">
                            <div className="flex items-center gap-2 mb-2">
                              <MessageCircle className="w-4 h-4 text-[#1E3A5F]" />
                              <span className="text-sm font-medium text-[#1E3A5F]">관리자 답변</span>
                            </div>
                            <p className="text-sm text-[#0F172A] dark:text-white whitespace-pre-wrap">
                              {inquiry.adminFeedback}
                            </p>
                          </div>
                        )}

                        {inquiry.status === "answered" && !showAddFeedback[inquiry.id] && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowAddFeedback({ ...showAddFeedback, [inquiry.id]: true })}
                            className="border-[#1E3A5F] text-[#1E3A5F]"
                            data-testid={`button-add-feedback-${inquiry.id}`}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            추가 답변
                          </Button>
                        )}

                        {(inquiry.status !== "answered" || showAddFeedback[inquiry.id]) && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-[#0F172A] dark:text-white">
                              {inquiry.status === "answered" ? "추가 답변 작성" : "답변 작성"}
                            </label>
                            <Textarea
                              value={inquiry.status === "answered" ? (additionalFeedback[inquiry.id] || "") : (feedbackText[inquiry.id] || "")}
                              onChange={(e) => {
                                if (inquiry.status === "answered") {
                                  setAdditionalFeedback({ ...additionalFeedback, [inquiry.id]: e.target.value });
                                } else {
                                  setFeedbackText({ ...feedbackText, [inquiry.id]: e.target.value });
                                }
                              }}
                              placeholder="답변 내용을 입력하세요..."
                              className="min-h-[100px]"
                              data-testid={`textarea-feedback-${inquiry.id}`}
                            />
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleSubmitFeedback(inquiry.id, inquiry.status === "answered")}
                                disabled={feedbackMutation.isPending}
                                className="bg-[#1E3A5F] hover:bg-[#1E3A5F]/90 text-white"
                                data-testid={`button-submit-feedback-${inquiry.id}`}
                              >
                                <Send className="w-4 h-4 mr-2" />
                                {feedbackMutation.isPending ? "등록 중..." : "답변 등록"}
                              </Button>
                              {showAddFeedback[inquiry.id] && (
                                <Button
                                  variant="ghost"
                                  onClick={() => {
                                    setShowAddFeedback({ ...showAddFeedback, [inquiry.id]: false });
                                    setAdditionalFeedback({ ...additionalFeedback, [inquiry.id]: "" });
                                  }}
                                >
                                  취소
                                </Button>
                              )}
                            </div>
                          </div>
                        )}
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
