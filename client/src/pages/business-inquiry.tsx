import { useState, useMemo } from "react";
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
import { useAuth } from "@/hooks/use-auth";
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
  MessageCircle,
  Plus,
  MessagesSquare,
  Megaphone,
  Camera,
  X,
  Loader2
} from "lucide-react";
import type { BusinessInquiry } from "@shared/schema";
import LoginRequired from "./login-required";

const BUSINESS_TITLE_OPTIONS = [
  { value: "입점문의", label: "입점문의" },
  { value: "광고문의", label: "광고문의" },
  { value: "협업제안", label: "협업제안" },
];

const EMERGENCY_NOTICE_TITLE_OPTIONS = [
  { value: "아이/노인 실종", label: "아이/노인 실종" },
  { value: "여권분실", label: "여권분실" },
];


const INQUIRY_CATEGORIES = [
  { id: "business", title: "비즈니스 문의", icon: Briefcase, description: "입점문의, 광고문의, 협업제안", gradient: "linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)", shadow: "0 10px 22px rgba(10, 132, 255, 0.28)" },
  { id: "suggestion", title: "제안", icon: Lightbulb, description: "서비스 개선 아이디어 및 제안", gradient: "linear-gradient(135deg, #FFD60A 0%, #FF9F0A 100%)", shadow: "0 10px 22px rgba(255, 159, 10, 0.28)" },
  { id: "report", title: "제보", icon: AlertCircle, description: "정보 오류 신고 및 새로운 정보 제보", gradient: "linear-gradient(135deg, #32D74B 0%, #30B0C7 100%)", shadow: "0 10px 22px rgba(48, 176, 199, 0.24)" },
  { id: "emergency_notice", title: "긴급공지 요청", icon: Megaphone, description: "아이/노인 실종, 여권분실 등 긴급 전체공지 요청", gradient: "linear-gradient(135deg, #FF453A 0%, #FF2D55 100%)", shadow: "0 10px 22px rgba(255, 45, 85, 0.28)" },
];

const INQUIRY_HISTORY_ICON = {
  gradient: "linear-gradient(135deg, #BF5AF2 0%, #64D2FF 100%)",
  shadow: "0 10px 22px rgba(191, 90, 242, 0.24)",
};

interface InquiryThread {
  threadKey: string;
  category: string;
  inquiries: BusinessInquiry[];
  latestInquiry: BusinessInquiry;
  pendingCount: number;
  totalCount: number;
}

export default function BusinessInquiryPage() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showMyInquiries, setShowMyInquiries] = useState(false);
  const [expandedThread, setExpandedThread] = useState<string | null>(null);
  const [replyToThread, setReplyToThread] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    contactEmail: "",
    contactPhone: "",
  });
  const [replyContent, setReplyContent] = useState("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const compressImage = (file: File, maxSizeBytes: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        const maxDim = 1920;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("Canvas not supported")); return; }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.85;
        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) { reject(new Error("Compression failed")); return; }
              if (blob.size <= maxSizeBytes || quality <= 0.3) {
                resolve(blob);
              } else {
                quality -= 0.1;
                tryCompress();
              }
            },
            "image/jpeg",
            quality
          );
        };
        tryCompress();
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image load failed")); };
      img.src = url;
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) {
          toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive" });
          continue;
        }
        let uploadFile: File | Blob = file;
        if (file.size > 3 * 1024 * 1024) {
          try {
            uploadFile = await compressImage(file, 3 * 1024 * 1024);
          } catch {
            toast({ title: "이미지 압축에 실패했습니다", variant: "destructive" });
            continue;
          }
        }
        const formDataUpload = new FormData();
        formDataUpload.append("file", uploadFile, file.name);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formDataUpload,
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setUploadedPhotos(prev => [...prev, data.url]);
        } else {
          toast({ title: "사진 업로드에 실패했습니다", variant: "destructive" });
        }
      }
    } catch {
      toast({ title: "사진 업로드 중 오류가 발생했습니다", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const { data: inquiries = [], isLoading } = useQuery<BusinessInquiry[]>({
    queryKey: ["/api/business-inquiries"],
    enabled: isAuthenticated,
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
      setUploadedPhotos([]);
      setReplyContent("");
      setShowForm(false);
      setSelectedCategory(null);
      setReplyToThread(null);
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
      const threadKey = inquiry.category;
      
      if (!threadMap.has(threadKey)) {
        threadMap.set(threadKey, {
          threadKey,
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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginRequired 
        title="로그인이 필요합니다"
        message={`비즈니스 문의 기능을 이용하려면
로그인이 필요합니다.`}
      />
    );
  }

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
    let finalContent = formData.content;
    if (uploadedPhotos.length > 0) {
      finalContent += "\n\n[첨부사진]\n" + uploadedPhotos.map(url => url).join("\n");
    }
    createMutation.mutate({
      category: selectedCategory,
      title: formData.title,
      content: finalContent,
      contactEmail: formData.contactEmail || undefined,
      contactPhone: formData.contactPhone || undefined,
    });
  };

  const handleReplySubmit = (thread: InquiryThread) => {
    if (!replyContent.trim()) {
      toast({
        title: "내용을 입력해주세요",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      category: thread.category,
      title: `[재문의] ${thread.latestInquiry.title}`,
      content: replyContent,
    });
  };

  const getCategoryInfo = (categoryId: string) => {
    return INQUIRY_CATEGORIES.find(cat => cat.id === categoryId);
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

  if (showForm && selectedCategory) {
    const category = getCategoryInfo(selectedCategory);
    const CategoryIcon = category?.icon || HelpCircle;

    return (
      <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] pb-20">
        <PageHeader 
          title={category?.title || "문의하기"}
          subtitle="새 문의 작성"
          showBack
          onBack={() => {
            setShowForm(false);
            setSelectedCategory(null);
          }}
        />
        
        <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto">
          <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] border border-white/70 dark:border-white/5 p-5 shadow-[0_12px_34px_rgba(0,0,0,0.06)]">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[#E5E5EA] dark:border-white/10">
              <div 
                className="w-12 h-12 rounded-[17px] flex items-center justify-center ring-1 ring-white/45"
                style={{ background: category?.gradient || `linear-gradient(135deg, ${primaryColor} 0%, #64D2FF 100%)`, boxShadow: category?.shadow || "0 10px 22px rgba(0, 0, 0, 0.12)" }}
              >
                <CategoryIcon className="w-6 h-6 text-white drop-shadow-sm" strokeWidth={2.35} />
              </div>
              <div>
                <h2 className="text-[20px] font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7]">{category?.title}</h2>
                <p className="text-[13px] text-[#86868B] dark:text-[#A1A1A6]">{category?.description}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-2">
                  제목 <span className="text-red-500">*</span>
                </label>
                {selectedCategory === "business" ? (
                  <Select
                    value={formData.title}
                    onValueChange={(value) => setFormData({ ...formData, title: value, content: "" })}
                  >
                    <SelectTrigger 
                      className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[14px] h-12"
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
                ) : selectedCategory === "emergency_notice" ? (
                  <Select
                    value={formData.title}
                    onValueChange={(value) => setFormData({ ...formData, title: value })}
                  >
                    <SelectTrigger 
                      className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[14px] h-12"
                      data-testid="select-emergency-title"
                    >
                      <SelectValue placeholder="긴급공지 유형을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#2A2C2E]">
                      {EMERGENCY_NOTICE_TITLE_OPTIONS.map((option) => (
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
                    className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[14px] h-12"
                    data-testid="input-title"
                  />
                )}
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-2">
                  내용 <span className="text-red-500">*</span>
                </label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  onFocus={() => {
                    if (formData.title === "입점문의" && !formData.content) {
                      setFormData(prev => ({
                        ...prev,
                        content: "1. 회원아이디: \n2. 입점요망 카테고리(예: 마사지, 식당, 카페 등등): "
                      }));
                    }
                  }}
                  placeholder={
                    formData.title === "입점문의"
                      ? "입점문의의 경우 먼저 회원가입 후에 회원아이디를 기입한 다음 입점문의를 진행해 주세요."
                      : selectedCategory === "emergency_notice"
                        ? "실종/분실 상황을 자세히 작성해주세요\n(인상착의, 장소, 시간, 연락처 등)"
                        : "문의 내용을 자세히 입력해주세요"
                  }
                  className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[16px] min-h-[160px]"
                  data-testid="input-content"
                />
              </div>

              {(selectedCategory === "emergency_notice" || selectedCategory === "suggestion" || selectedCategory === "report") && (
                <div>
                  <label className="block text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-2">
                    사진 첨부 (선택)
                  </label>
                  <div className="space-y-3">
                    {uploadedPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {uploadedPhotos.map((url, index) => (
                          <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden border border-[#E0E0E0] dark:border-[#404244]">
                            <img src={url} alt={`첨부사진 ${index + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removePhoto(index)}
                              className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center"
                              data-testid={`button-remove-photo-${index}`}
                            >
                              <X className="w-3 h-3 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <label
                      className={`flex items-center justify-center gap-2 h-12 rounded-[16px] border border-dashed border-[#D1D1D6] dark:border-white/15 cursor-pointer transition-colors ${isUploading ? "opacity-50 pointer-events-none" : "hover:border-[#5B7AA2] hover:bg-[#F5F5F7] dark:hover:bg-white/5"}`}
                      data-testid="button-upload-photo"
                    >
                      {isUploading ? (
                        <Loader2 className="w-5 h-5 text-[#666666] animate-spin" />
                      ) : (
                        <Camera className="w-5 h-5 text-[#666666]" />
                      )}
                      <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                        {isUploading ? "업로드 중..." : "사진 추가 (최대 10MB)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handlePhotoUpload}
                        disabled={isUploading}
                      />
                    </label>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-2">
                  이메일 (선택)
                </label>
                <Input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  placeholder="답변 받으실 이메일"
                  className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[14px] h-12"
                  data-testid="input-email"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-2">
                  연락처 (선택)
                </label>
                <Input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="답변 받으실 연락처"
                  className="bg-[#F5F5F7] dark:bg-[#2C2C2E] border-0 rounded-[14px] h-12"
                  data-testid="input-phone"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 rounded-[14px] text-white border-0 text-[15px] font-semibold"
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
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] pb-20">
      <PageHeader 
        title="비즈니스 문의"
        subtitle="비즈니스 문의, 제안, 제보"
        icon={Briefcase}
        showBack
      />
      
      <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto space-y-4">
        <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] border border-white/70 dark:border-white/5 shadow-[0_12px_34px_rgba(0,0,0,0.06)] overflow-hidden">
          <div className="p-5 border-b border-[#E5E5EA] dark:border-white/10">
            <h2 className="text-[20px] font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7]">문의 유형 선택</h2>
            <p className="text-[13px] text-[#86868B] dark:text-[#A1A1A6] mt-1">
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
                className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-[#F5F5F7] dark:hover:bg-white/5 transition-colors border-b border-[#E5E5EA] dark:border-white/10 last:border-b-0"
                data-testid={`category-${category.id}`}
              >
                <div 
                  className="w-12 h-12 rounded-[17px] flex items-center justify-center ring-1 ring-white/45"
                  style={{ background: category.gradient, boxShadow: category.shadow }}
                >
                  <Icon className="w-6 h-6 text-white drop-shadow-sm" strokeWidth={2.35} />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                    {category.title}
                  </p>
                  <p className="text-[13px] text-[#86868B] dark:text-[#A1A1A6]">
                    {category.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#999999]" />
              </button>
            );
          })}
        </div>

        <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] border border-white/70 dark:border-white/5 shadow-[0_12px_34px_rgba(0,0,0,0.06)] overflow-hidden">
          <button
            onClick={() => setShowMyInquiries(!showMyInquiries)}
            className="w-full flex items-center justify-between px-4 py-3.5"
            data-testid="button-my-inquiries"
          >
            <div className="flex items-center gap-2">
              <div 
                className="w-12 h-12 rounded-[17px] flex items-center justify-center ring-1 ring-white/45"
                style={{ background: INQUIRY_HISTORY_ICON.gradient, boxShadow: INQUIRY_HISTORY_ICON.shadow }}
              >
                <MessagesSquare className="w-6 h-6 text-white drop-shadow-sm" strokeWidth={2.35} />
              </div>
              <span className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                내 문의 내역
              </span>
              <Badge variant="secondary" className="text-[10px]">{inquiries.length}개 문의</Badge>
            </div>
            {showMyInquiries ? (
              <ChevronUp className="w-4 h-4 text-[#999999]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#999999]" />
            )}
          </button>

          {showMyInquiries && (
            <div className="border-t border-[#E5E5EA] dark:border-white/10">
              {isLoading ? (
                <div className="p-4 text-center text-sm text-[#666666] dark:text-[#BBBBBB]">
                  로딩 중...
                </div>
              ) : threads.length === 0 ? (
                <div className="p-4 text-center text-sm text-[#666666] dark:text-[#BBBBBB]">
                  등록된 문의가 없습니다
                </div>
              ) : (
                threads.map((thread) => {
                  const category = getCategoryInfo(thread.category);
                  const CategoryIcon = category?.icon || HelpCircle;
                  const isExpanded = expandedThread === thread.threadKey;
                  const canReply = thread.pendingCount === 0;
                  
                  return (
                    <div 
                      key={thread.threadKey}
                      className="border-b border-[#E5E5EA] dark:border-white/10 last:border-b-0"
                    >
                      <button
                        onClick={() => setExpandedThread(isExpanded ? null : thread.threadKey)}
                        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-[#F5F5F7] dark:hover:bg-white/5"
                        data-testid={`thread-${thread.threadKey}`}
                      >
                        <div 
                          className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0 ring-1 ring-white/40"
                          style={{ background: category?.gradient || `linear-gradient(135deg, ${primaryColor} 0%, #64D2FF 100%)`, boxShadow: "0 6px 14px rgba(0, 0, 0, 0.10)" }}
                        >
                          <CategoryIcon className="w-[18px] h-[18px] text-white drop-shadow-sm" strokeWidth={2.35} />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                              {category?.title}
                            </p>
                            {thread.totalCount > 1 && (
                              <Badge variant="outline" className="text-[10px]">
                                {thread.totalCount}건
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                            최근: {formatDateTime(thread.latestInquiry.createdAt)}
                          </p>
                        </div>
                        {thread.pendingCount > 0 ? (
                          <Badge variant="secondary" className="text-[10px]">
                            <Clock className="w-3 h-3 mr-1" />
                            답변대기
                          </Badge>
                        ) : (
                          <Badge className="bg-green-500 text-white text-[10px]">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            답변완료
                          </Badge>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#999999] flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#999999] flex-shrink-0" />
                        )}
                      </button>
                      
                      {isExpanded && (
                        <div className="px-4 pb-4">
                          <div className="bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-[18px] p-3.5 space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-[#E5E5EA] dark:border-white/10">
                              <MessagesSquare className="w-4 h-4 text-[#666666]" />
                              <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                                문의 이력 ({thread.totalCount}건)
                              </span>
                            </div>
                            
                            {thread.inquiries.map((inquiry, index) => (
                              <div key={inquiry.id} className="space-y-2">
                                <div className="flex items-start gap-2">
                                  <div className="w-6 h-6 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <MessageCircle className="w-3 h-3 text-[#1E3A5F]" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-xs font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                                        {inquiry.title}
                                      </span>
                                      <Badge 
                                        variant={inquiry.status === "answered" ? "default" : "secondary"}
                                        className={`text-[10px] ${inquiry.status === "answered" ? "bg-green-500" : ""}`}
                                      >
                                        {inquiry.status === "answered" ? "답변완료" : "대기중"}
                                      </Badge>
                                    </div>
                                    <p className="text-[10px] text-[#666666] dark:text-[#BBBBBB] mb-1">
                                      {formatDateTime(inquiry.createdAt)}
                                    </p>
                                    <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[14px] p-3">
                                      <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-wrap">
                                        {inquiry.content}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                
                                {inquiry.adminFeedback && (
                                  <div className="flex items-start gap-2 ml-8">
                                    <div 
                                      className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                                      style={{ backgroundColor: `${primaryColor}15` }}
                                    >
                                      <CheckCircle className="w-3 h-3" style={{ color: primaryColor }} />
                                    </div>
                                    <div className="flex-1">
                                      <p className="text-xs font-medium mb-1" style={{ color: primaryColor }}>
                                        관리자 답변
                                      </p>
                                      <div 
                                        className="rounded-lg p-2"
                                        style={{ backgroundColor: `${primaryColor}10` }}
                                      >
                                        <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-wrap">
                                          {inquiry.adminFeedback}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                {index < thread.inquiries.length - 1 && (
                                  <div className="border-b border-dashed border-[#E0E0E0] dark:border-[#404244] my-2" />
                                )}
                              </div>
                            ))}

                            {canReply && (
                              <div className="pt-3 border-t border-[#E5E5EA] dark:border-white/10">
                                {replyToThread === thread.threadKey ? (
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 mb-2">
                                      <Plus className="w-4 h-4" style={{ color: primaryColor }} />
                                      <span className="text-xs font-medium" style={{ color: primaryColor }}>
                                        재문의 작성
                                      </span>
                                    </div>
                                    <Textarea
                                      value={replyContent}
                                      onChange={(e) => setReplyContent(e.target.value)}
                                      placeholder="추가로 문의하실 내용을 입력하세요..."
                                      className="bg-white/95 dark:bg-[#1C1C1E] border-0 rounded-[14px] min-h-[88px] text-sm"
                                      data-testid={`textarea-reply-${thread.threadKey}`}
                                    />
                                    <div className="flex gap-2 justify-end">
                                      <Button
                                        onClick={() => handleReplySubmit(thread)}
                                        disabled={createMutation.isPending}
                                        size="sm"
                                        className="text-white border-0"
                                        style={{ backgroundColor: "#1E3A5F" }}
                                        data-testid={`button-reply-submit-${thread.threadKey}`}
                                      >
                                        <Send className="w-3 h-3 mr-1" />
                                        {createMutation.isPending ? "등록 중..." : "재문의 등록"}
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                          setReplyToThread(null);
                                          setReplyContent("");
                                        }}
                                      >
                                        취소
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setReplyToThread(thread.threadKey)}
                                    className="w-full"
                                    style={{ borderColor: primaryColor, color: primaryColor }}
                                    data-testid={`button-reply-${thread.threadKey}`}
                                  >
                                    <Plus className="w-4 h-4 mr-1" />
                                    추가 문의하기
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>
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
