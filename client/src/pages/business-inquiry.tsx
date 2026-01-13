import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/theme-provider";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Briefcase, 
  Lightbulb, 
  AlertCircle, 
  HelpCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Send,
  Clock,
  CheckCircle,
  ArrowLeft,
  Search
} from "lucide-react";
import type { BusinessInquiry } from "@shared/schema";

const BUSINESS_TITLE_OPTIONS = [
  { value: "업체등록 신청", label: "업체등록 신청" },
  { value: "광고문의", label: "광고문의" },
  { value: "제휴문의", label: "제휴문의" },
  { value: "기타문의", label: "기타문의" },
  { value: "샵 관리 프로그램(앱) 제작문의", label: "샵 관리 프로그램(앱) 제작문의" },
];

const INFO_REQUEST_TITLE_OPTIONS = [
  { value: "맛집 정보 요청", label: "맛집 정보 요청" },
  { value: "관광지 정보 요청", label: "관광지 정보 요청" },
  { value: "숙소 정보 요청", label: "숙소 정보 요청" },
  { value: "교통 정보 요청", label: "교통 정보 요청" },
  { value: "현지 서비스 정보 요청", label: "현지 서비스 정보 요청" },
  { value: "기타 정보 요청", label: "기타 정보 요청" },
];

const INQUIRY_CATEGORIES = [
  { id: "business", title: "비즈니스 문의", icon: Briefcase, description: "홈페이지 제작, 관리프로그램, 광고, 협업, 파트너십 관련 문의" },
  { id: "suggestion", title: "제안", icon: Lightbulb, description: "서비스 개선 아이디어 및 제안" },
  { id: "report", title: "제보", icon: AlertCircle, description: "정보 오류 신고 및 새로운 정보 제보" },
  { id: "infoRequest", title: "정보요청", icon: Search, description: "맛집, 관광지, 숙소, 교통 등 정보 요청" },
  { id: "other", title: "기타 문의", icon: HelpCircle, description: "기타 문의사항" },
];

export default function BusinessInquiryPage() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showMyInquiries, setShowMyInquiries] = useState(false);
  const [expandedInquiry, setExpandedInquiry] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    contactEmail: "",
    contactPhone: "",
  });

  const { data: inquiries = [], isLoading } = useQuery<BusinessInquiry[]>({
    queryKey: ["/api/business-inquiries"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { category: string; title: string; content: string; contactEmail?: string; contactPhone?: string }) => {
      return apiRequest("POST", "/api/business-inquiries", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/business-inquiries"] });
      toast({
        title: "문의가 등록되었습니다",
        description: "관리자 확인 후 피드백을 드리겠습니다.",
      });
      setFormData({ title: "", content: "", contactEmail: "", contactPhone: "" });
      setShowForm(false);
      setSelectedCategory(null);
    },
    onError: () => {
      toast({
        title: "오류가 발생했습니다",
        description: "잠시 후 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !formData.title || !formData.content) {
      toast({
        title: "필수 항목을 입력해주세요",
        description: "제목과 내용은 필수 입력 항목입니다.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate({
      category: selectedCategory,
      title: formData.title,
      content: formData.content,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: formData.contactPhone || undefined,
    });
  };

  const getCategoryInfo = (categoryId: string) => {
    return INQUIRY_CATEGORIES.find(cat => cat.id === categoryId);
  };

  const getStatusBadge = (status: string) => {
    if (status === "answered") {
      return <Badge className="bg-green-500 text-white text-[10px]">답변완료</Badge>;
    }
    return <Badge variant="secondary" className="text-[10px]">대기중</Badge>;
  };

  if (showForm && selectedCategory) {
    const category = getCategoryInfo(selectedCategory);
    const CategoryIcon = category?.icon || HelpCircle;

    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title={category?.title || "문의하기"}
          subtitle="새 문의 작성"
          showBack
          onBack={() => {
            setShowForm(false);
            setSelectedCategory(null);
          }}
        />
        
        <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto">
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#E0E0E0] dark:border-[#404244]">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <CategoryIcon className="w-5 h-5" style={{ color: primaryColor }} />
              </div>
              <div>
                <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{category?.title}</h2>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{category?.description}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1.5">
                  제목 <span className="text-red-500">*</span>
                </label>
                {selectedCategory === "business" ? (
                  <Select
                    value={formData.title}
                    onValueChange={(value) => setFormData({ ...formData, title: value })}
                  >
                    <SelectTrigger 
                      className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                      data-testid="select-title"
                    >
                      <SelectValue placeholder="문의 유형을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#2A2C2E]">
                      {BUSINESS_TITLE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : selectedCategory === "infoRequest" ? (
                  <Select
                    value={formData.title}
                    onValueChange={(value) => setFormData({ ...formData, title: value })}
                  >
                    <SelectTrigger 
                      className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                      data-testid="select-title-info"
                    >
                      <SelectValue placeholder="정보 요청 유형을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#2A2C2E]">
                      {INFO_REQUEST_TITLE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="문의 제목을 입력하세요"
                    className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                    data-testid="input-title"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1.5">
                  내용 <span className="text-red-500">*</span>
                </label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="문의 내용을 자세히 입력해주세요"
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none min-h-[150px]"
                  data-testid="input-content"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1.5">
                  이메일 (선택)
                </label>
                <Input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  placeholder="답변 받으실 이메일"
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                  data-testid="input-email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1.5">
                  연락처 (선택)
                </label>
                <Input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="답변 받으실 연락처"
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                  data-testid="input-phone"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full text-white border-0"
                style={{ backgroundColor: "#1E3A5F" }}
                disabled={createMutation.isPending}
                data-testid="button-submit"
              >
                <Send className="w-4 h-4 mr-2" />
                {createMutation.isPending ? "등록 중..." : "문의 등록하기"}
              </Button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="비즈니스 문의"
        subtitle="입점문의, 광고 협업, 파트너쉽, 관리프로그램 제작관련 문의"
        showBack
      />
      
      <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto space-y-4">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="p-4 border-b border-[#E0E0E0] dark:border-[#404244]">
            <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">문의 유형 선택</h2>
            <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1">
              문의 유형을 선택하고 내용을 작성해주세요
            </p>
          </div>
          
          {INQUIRY_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setShowForm(true);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F8F9FA] dark:hover:bg-[#353739] transition-colors border-b border-[#E0E0E0] dark:border-[#404244] last:border-b-0"
                data-testid={`category-${category.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <Icon className="w-5 h-5" style={{ color: primaryColor }} />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {category.title}
                  </p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                    {category.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#999999]" />
              </button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <button
            onClick={() => setShowMyInquiries(!showMyInquiries)}
            className="w-full flex items-center justify-between px-4 py-3"
            data-testid="button-my-inquiries"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: primaryColor }} />
              <span className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                내 문의 내역
              </span>
              <Badge variant="secondary" className="text-[10px]">{inquiries.length}</Badge>
            </div>
            {showMyInquiries ? (
              <ChevronUp className="w-4 h-4 text-[#999999]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#999999]" />
            )}
          </button>

          {showMyInquiries && (
            <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
              {isLoading ? (
                <div className="p-4 text-center text-sm text-[#666666] dark:text-[#BBBBBB]">
                  로딩 중...
                </div>
              ) : inquiries.length === 0 ? (
                <div className="p-4 text-center text-sm text-[#666666] dark:text-[#BBBBBB]">
                  등록된 문의가 없습니다
                </div>
              ) : (
                inquiries.map((inquiry) => {
                  const category = getCategoryInfo(inquiry.category);
                  const CategoryIcon = category?.icon || HelpCircle;
                  const isExpanded = expandedInquiry === inquiry.id;
                  
                  return (
                    <div 
                      key={inquiry.id}
                      className="border-b border-[#E0E0E0] dark:border-[#404244] last:border-b-0"
                    >
                      <button
                        onClick={() => setExpandedInquiry(isExpanded ? null : inquiry.id)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F8F9FA] dark:hover:bg-[#353739]"
                        data-testid={`inquiry-${inquiry.id}`}
                      >
                        <CategoryIcon className="w-4 h-4" style={{ color: primaryColor }} />
                        <div className="flex-1 text-left min-w-0">
                          <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                            {inquiry.title}
                          </p>
                          <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                            {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString('ko-KR') : ''}
                          </p>
                        </div>
                        {getStatusBadge(inquiry.status)}
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#999999] flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#999999] flex-shrink-0" />
                        )}
                      </button>
                      
                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-3">
                          <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-lg p-3">
                            <p className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB] mb-1">내 문의</p>
                            <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-wrap">
                              {inquiry.content}
                            </p>
                          </div>
                          
                          {inquiry.adminFeedback && (
                            <div 
                              className="rounded-lg p-3"
                              style={{ backgroundColor: `${primaryColor}10` }}
                            >
                              <div className="flex items-center gap-1 mb-1">
                                <CheckCircle className="w-3 h-3" style={{ color: primaryColor }} />
                                <p className="text-xs font-medium" style={{ color: primaryColor }}>관리자 답변</p>
                              </div>
                              <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-wrap">
                                {inquiry.adminFeedback}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
