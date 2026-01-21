import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ChevronLeft, 
  Crown, 
  Clock, 
  Eye, 
  Calendar, 
  BookOpen, 
  Car, 
  Home,
  MapPin,
  Tag,
  Star,
  Image as ImageIcon,
  Video,
  Pencil,
  Trash2,
  Save,
  X,
  Upload,
  Plus,
  Newspaper,
  ExternalLink,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useUpload } from "@/hooks/use-upload";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PremiumGuide {
  id: string;
  guideType: string;
  title: string;
  subtitle?: string;
  content?: string;
  summary?: string;
  coverImage?: string;
  images?: string[];
  videos?: string[];
  duration?: string;
  difficulty?: string;
  highlights?: string[];
  tags?: string[];
  viewCount?: number;
  order?: number;
  isActive?: boolean;
  isPremiumOnly?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface NewsArticle {
  id: string;
  rank: number;
  title: string;
  url: string;
  thumbnailUrl?: string;
  source: string;
  fetchedAt?: string;
}

const guideTypeInfo: Record<string, { label: string; icon: typeof BookOpen; color: string }> = {
  monthly: { label: "월간 다낭", icon: Calendar, color: "#8B5CF6" },
  travel_course: { label: "여행 코스", icon: BookOpen, color: "#3B82F6" },
  drive_route: { label: "드라이브 루트", icon: Car, color: "#10B981" },
  living_guide: { label: "생활 가이드", icon: Home, color: "#F59E0B" },
};

export default function PremiumGuideDetail() {
  const [, params] = useRoute("/premium-guide/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const isAdmin = user?.role === "admin" || user?.role === "subadmin";

  const { data: newsArticles = [], isLoading: newsLoading } = useQuery<NewsArticle[]>({
    queryKey: ["/api/news"],
  });

  const refreshNewsMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/news/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to refresh");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "뉴스가 업데이트되었습니다." });
    },
    onError: () => {
      toast({ title: "뉴스 업데이트 실패", variant: "destructive" });
    },
  });

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };
    const handleSelectStart = (e: Event) => {
      e.preventDefault();
      return false;
    };
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
      return false;
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "c" || e.key === "a" || e.key === "p" || e.key === "s")) {
        e.preventDefault();
        return false;
      }
      if (e.key === "PrintScreen") {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const { uploadFile, isUploading } = useUpload({
    onSuccess: () => {
      toast({ title: "파일이 업로드되었습니다." });
    },
    onError: (error) => {
      toast({ title: "업로드 실패", description: error.message, variant: "destructive" });
    },
  });

  const [formData, setFormData] = useState({
    guideType: "",
    title: "",
    subtitle: "",
    content: "",
    summary: "",
    coverImage: "",
    duration: "",
    difficulty: "",
    highlights: "",
    tags: "",
    order: 0,
    isActive: true,
    isPremiumOnly: true,
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadedVideos, setUploadedVideos] = useState<string[]>([]);

  const { data: guide, isLoading } = useQuery<PremiumGuide>({
    queryKey: ["/api/premium-guides", params?.id],
    enabled: !!params?.id,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<PremiumGuide>) => {
      const response = await fetch(`/api/admin/premium-guides/${params?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium-guides"] });
      toast({ title: "가이드가 수정되었습니다." });
      setIsEditing(false);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/admin/premium-guides/${params?.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium-guides"] });
      toast({ title: "가이드가 삭제되었습니다." });
      navigate("/premium");
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const startEditing = () => {
    if (guide) {
      setFormData({
        guideType: guide.guideType || "",
        title: guide.title || "",
        subtitle: guide.subtitle || "",
        content: guide.content || "",
        summary: guide.summary || "",
        coverImage: guide.coverImage || "",
        duration: guide.duration || "",
        difficulty: guide.difficulty || "",
        highlights: guide.highlights?.join(", ") || "",
        tags: guide.tags?.join(", ") || "",
        order: guide.order || 0,
        isActive: guide.isActive ?? true,
        isPremiumOnly: guide.isPremiumOnly ?? true,
      });
      setUploadedImages(guide.images || []);
      setUploadedVideos(guide.videos || []);
      setIsEditing(true);
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleSave = () => {
    const saveData = {
      guideType: formData.guideType,
      title: formData.title,
      subtitle: formData.subtitle || undefined,
      content: formData.content || undefined,
      summary: formData.summary || undefined,
      coverImage: formData.coverImage || undefined,
      images: uploadedImages,
      videos: uploadedVideos,
      duration: formData.duration || undefined,
      difficulty: formData.difficulty || undefined,
      highlights: formData.highlights ? formData.highlights.split(",").map(s => s.trim()).filter(Boolean) : [],
      tags: formData.tags ? formData.tags.split(",").map(s => s.trim()).filter(Boolean) : [],
      order: formData.order,
      isActive: formData.isActive,
      isPremiumOnly: formData.isPremiumOnly,
    };
    updateMutation.mutate(saveData);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "image" | "video" | "cover") => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const result = await uploadFile(file);
      if (result) {
        if (type === "cover") {
          setFormData(prev => ({ ...prev, coverImage: result.objectPath }));
        } else if (type === "image") {
          setUploadedImages(prev => [...prev, result.objectPath]);
        } else {
          setUploadedVideos(prev => [...prev, result.objectPath]);
        }
      }
    }
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setUploadedVideos(prev => prev.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20 protected-content">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20 protected-content">
        <div className="p-4">
          <Button variant="ghost" onClick={() => navigate("/premium")} data-testid="button-back">
            <ChevronLeft className="w-5 h-5 mr-1" />
            뒤로
          </Button>
          <div className="text-center py-20">
            <p className="text-muted-foreground">가이드를 찾을 수 없습니다.</p>
          </div>
        </div>
      </div>
    );
  }

  const typeInfo = guideTypeInfo[guide.guideType] || guideTypeInfo.travel_course;
  const TypeIcon = typeInfo.icon;

  if (isEditing) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20 protected-content">
        <div className="sticky top-0 z-10 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <Button variant="ghost" onClick={cancelEditing} data-testid="button-cancel-edit">
              <X className="w-5 h-5 mr-1" />
              취소
            </Button>
            <h1 className="font-bold">가이드 수정</h1>
            <Button 
              onClick={handleSave} 
              disabled={!formData.title || updateMutation.isPending || isUploading}
              data-testid="button-save-edit"
            >
              <Save className="w-4 h-4 mr-1" />
              {updateMutation.isPending ? "저장 중..." : "저장"}
            </Button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto p-4 space-y-6">
          <Card className="p-4 space-y-4">
            <div className="space-y-2">
              <Label>가이드 유형</Label>
              <Select
                value={formData.guideType}
                onValueChange={(value) => setFormData(prev => ({ ...prev, guideType: value }))}
              >
                <SelectTrigger data-testid="select-guide-type">
                  <SelectValue placeholder="유형 선택" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(guideTypeInfo).map(([key, info]) => (
                    <SelectItem key={key} value={key}>
                      {info.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>제목 *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="가이드 제목"
                  data-testid="input-edit-title"
                />
              </div>
              <div className="space-y-2">
                <Label>부제목</Label>
                <Input
                  value={formData.subtitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="부제목 (선택)"
                  data-testid="input-edit-subtitle"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>요약</Label>
              <Textarea
                value={formData.summary}
                onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                placeholder="카드에 표시될 짧은 요약"
                rows={2}
                data-testid="input-edit-summary"
              />
            </div>

            <div className="space-y-2">
              <Label>본문 내용</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder="상세 내용 (마크다운 지원)"
                rows={10}
                data-testid="input-edit-content"
              />
            </div>
          </Card>

          <Card className="p-4 space-y-4">
            <h3 className="font-semibold">미디어</h3>
            
            <div className="space-y-2">
              <Label>커버 이미지</Label>
              <div className="flex items-center gap-4">
                {formData.coverImage ? (
                  <div className="relative h-24 w-40 rounded-lg overflow-hidden bg-muted">
                    <img 
                      src={formData.coverImage}
                      alt="Cover"
                      className="h-full w-full object-cover"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6"
                      onClick={() => setFormData(prev => ({ ...prev, coverImage: "" }))}
                      data-testid="button-remove-edit-cover"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <label className="flex h-24 w-40 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, "cover")}
                      disabled={isUploading}
                      data-testid="input-edit-cover-upload"
                    />
                    <div className="text-center">
                      <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">업로드</span>
                    </div>
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>추가 이미지</Label>
              <div className="flex flex-wrap gap-2">
                {uploadedImages.map((img, index) => (
                  <div key={index} className="relative h-20 w-20 rounded-lg overflow-hidden bg-muted">
                    <img src={img} alt={`Image ${index + 1}`} className="h-full w-full object-cover" />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-0 right-0 h-5 w-5"
                      onClick={() => removeImage(index)}
                      data-testid={`button-remove-edit-image-${index}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, "image")}
                    disabled={isUploading}
                    data-testid="input-edit-images-upload"
                  />
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>동영상</Label>
              <div className="flex flex-wrap gap-2">
                {uploadedVideos.map((vid, index) => (
                  <div key={index} className="relative flex h-20 w-28 items-center justify-center rounded-lg bg-muted">
                    <Video className="h-6 w-6 text-muted-foreground" />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-0 right-0 h-5 w-5"
                      onClick={() => removeVideo(index)}
                      data-testid={`button-remove-edit-video-${index}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                <label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, "video")}
                    disabled={isUploading}
                    data-testid="input-edit-videos-upload"
                  />
                  <div className="text-center">
                    <Video className="mx-auto h-5 w-5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">추가</span>
                  </div>
                </label>
              </div>
            </div>
          </Card>

          <Card className="p-4 space-y-4">
            <h3 className="font-semibold">상세 정보</h3>
            
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>소요 시간</Label>
                <Input
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="예: 2시간"
                  data-testid="input-edit-duration"
                />
              </div>
              <div className="space-y-2">
                <Label>난이도</Label>
                <Input
                  value={formData.difficulty}
                  onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                  placeholder="예: 쉬움"
                  data-testid="input-edit-difficulty"
                />
              </div>
              <div className="space-y-2">
                <Label>표시 순서</Label>
                <Input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                  data-testid="input-edit-order"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>하이라이트</Label>
              <Input
                value={formData.highlights}
                onChange={(e) => setFormData(prev => ({ ...prev, highlights: e.target.value }))}
                placeholder="콤마로 구분"
                data-testid="input-edit-highlights"
              />
            </div>

            <div className="space-y-2">
              <Label>태그</Label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="콤마로 구분"
                data-testid="input-edit-tags"
              />
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                  data-testid="switch-edit-active"
                />
                <Label>활성화</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.isPremiumOnly}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPremiumOnly: checked }))}
                  data-testid="switch-edit-premium"
                />
                <Label>프리미엄 전용</Label>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <div className="relative">
        {guide.coverImage ? (
          <div className="h-56 sm:h-72">
            <img 
              src={guide.coverImage}
              alt={guide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        ) : (
          <div className="h-56 sm:h-72 flex items-center justify-center" style={{ backgroundColor: `${typeInfo.color}15` }}>
            <TypeIcon className="w-24 h-24" style={{ color: typeInfo.color }} />
          </div>
        )}
        
        <div className="absolute top-4 left-4">
          <Button 
            variant="ghost" 
            className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
            onClick={() => navigate("/premium")}
            data-testid="button-back"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>

        {isAdmin && (
          <div className="absolute top-4 right-4 flex gap-2">
            <Button 
              variant="ghost" 
              className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
              onClick={startEditing}
              data-testid="button-edit"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              className="bg-red-500/80 backdrop-blur-sm hover:bg-red-600 text-white"
              onClick={() => setDeleteDialogOpen(true)}
              data-testid="button-delete"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4">
          <Badge style={{ backgroundColor: typeInfo.color }} className="text-white mb-2">
            <TypeIcon className="w-3 h-3 mr-1" />
            {typeInfo.label}
          </Badge>
          {guide.isPremiumOnly && (
            <Badge className="ml-2 bg-yellow-500 text-white">
              <Crown className="w-3 h-3 mr-1" />
              Premium
            </Badge>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A] dark:text-white mb-2" data-testid="text-guide-title">
            {guide.title}
          </h1>
          {guide.subtitle && (
            <p className="text-muted-foreground">{guide.subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          {guide.duration && (
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {guide.duration}
            </span>
          )}
          {guide.difficulty && (
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4" />
              {guide.difficulty}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            조회 {guide.viewCount || 0}
          </span>
        </div>

        {guide.highlights && guide.highlights.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Star className="w-4 h-4" style={{ color: typeInfo.color }} />
              하이라이트
            </h3>
            <ul className="space-y-2">
              {guide.highlights.map((highlight, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white flex-shrink-0 mt-0.5" style={{ backgroundColor: typeInfo.color }}>
                    {index + 1}
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {guide.content && (
          <Card className="p-4">
            <h3 className="font-semibold mb-3">상세 내용</h3>
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
              {guide.content}
            </div>
          </Card>
        )}

        {guide.images && guide.images.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" style={{ color: typeInfo.color }} />
              갤러리
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {guide.images.map((img, index) => (
                <div 
                  key={index} 
                  className="aspect-square rounded-lg overflow-hidden bg-muted cursor-pointer hover-elevate"
                  onClick={() => setSelectedImage(img)}
                  data-testid={`image-gallery-${index}`}
                >
                  <img src={img} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </Card>
        )}

        {guide.videos && guide.videos.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Video className="w-4 h-4" style={{ color: typeInfo.color }} />
              동영상
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {guide.videos.map((vid, index) => (
                <div key={index} className="rounded-lg overflow-hidden">
                  <video 
                    src={vid} 
                    controls 
                    className="w-full"
                    data-testid={`video-${index}`}
                  />
                </div>
              ))}
            </div>
          </Card>
        )}

        {guide.tags && guide.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {guide.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Vietnam News Section */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-red-500" />
              오늘의 베트남 뉴스
            </h3>
            {isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => refreshNewsMutation.mutate()}
                disabled={refreshNewsMutation.isPending}
                className="h-8 w-8"
                data-testid="button-refresh-news"
              >
                <RefreshCw className={`w-4 h-4 ${refreshNewsMutation.isPending ? 'animate-spin' : ''}`} />
              </Button>
            )}
          </div>
          
          {newsLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : newsArticles.length > 0 ? (
            <div className="space-y-3">
              {newsArticles.map((article) => (
                <a
                  key={article.id}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 p-2 rounded-lg hover-elevate transition-colors group"
                  data-testid={`news-article-${article.rank}`}
                >
                  <span className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {article.rank}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed group-hover:text-primary transition-colors">
                    {article.title}
                  </span>
                  <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4 text-sm">
              뉴스를 불러오는 중입니다...
            </p>
          )}
          
          <div className="mt-4 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              출처: insidevina.com · 매일 오전 6시 자동 업데이트
            </p>
          </div>
        </Card>
      </div>

      {selectedImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 text-white hover:bg-white/20"
            onClick={() => setSelectedImage(null)}
            data-testid="button-close-image"
          >
            <X className="w-6 h-6" />
          </Button>
          <img 
            src={selectedImage} 
            alt="Full size" 
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>가이드 삭제</DialogTitle>
            <DialogDescription>
              "{guide.title}" 가이드를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
              취소
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "삭제 중..." : "삭제"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
