import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Car,
  Calendar,
  Home,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Video,
  Eye,
  Upload,
  X
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useUpload } from "@/hooks/use-upload";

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
  authorId?: string;
  authorName?: string;
}

interface GuidesResponse {
  guides: PremiumGuide[];
  total: number;
}

type GuideType = "monthly" | "travel_course" | "drive_route" | "living_guide";

const guideTypeLabels: Record<GuideType, { label: string; icon: typeof BookOpen }> = {
  monthly: { label: "유용한 정보", icon: Calendar },
  travel_course: { label: "여행 코스", icon: BookOpen },
  drive_route: { label: "드라이브 루트", icon: Car },
  living_guide: { label: "생활 가이드", icon: Home },
};

function extractFirstImageFromContent(content?: string): string | null {
  if (!content) return null;
  const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch ? imgMatch[1] : null;
}

export default function AdminPremiumGuides() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<GuideType>("monthly");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PremiumGuide | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      toast({ title: "파일이 업로드되었습니다." });
    },
    onError: (error) => {
      toast({ title: "업로드 실패", description: error.message, variant: "destructive" });
    },
  });
  
  const [formData, setFormData] = useState({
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

  const { data, isLoading } = useQuery<GuidesResponse>({
    queryKey: ["/api/admin/premium-guides", activeTab, { page }],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("guideType", activeTab);
      params.set("page", String(page));
      params.set("limit", "10");
      
      const response = await fetch(`/api/admin/premium-guides?${params}`, { credentials: "include" });
      if (!response.ok) {
        return { guides: [], total: 0 };
      }
      return response.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: { id?: string; data: any }) => {
      const url = data.id 
        ? `/api/admin/premium-guides/${data.id}` 
        : `/api/admin/premium-guides`;
      const response = await fetch(url, {
        method: data.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.data),
      });
      if (!response.ok) throw new Error("Failed to save");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-guides"] });
      toast({ title: isCreating ? "가이드가 생성되었습니다." : "가이드가 수정되었습니다." });
      setEditDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "저장 실패", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/premium-guides/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-guides"] });
      toast({ title: "가이드가 삭제되었습니다." });
      setDeleteDialogOpen(false);
      setSelectedItem(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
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
    setUploadedImages([]);
    setUploadedVideos([]);
    setSelectedItem(null);
    setIsCreating(false);
  };

  const handleCreate = () => {
    resetForm();
    setIsCreating(true);
    setEditDialogOpen(true);
  };

  const handleEdit = (item: PremiumGuide) => {
    setSelectedItem(item);
    setIsCreating(false);
    setFormData({
      title: item.title || "",
      subtitle: item.subtitle || "",
      content: item.content || "",
      summary: item.summary || "",
      coverImage: item.coverImage || "",
      duration: item.duration || "",
      difficulty: item.difficulty || "",
      highlights: item.highlights?.join(", ") || "",
      tags: item.tags?.join(", ") || "",
      order: item.order || 0,
      isActive: item.isActive ?? true,
      isPremiumOnly: item.isPremiumOnly ?? true,
    });
    setUploadedImages(item.images || []);
    setUploadedVideos(item.videos || []);
    setEditDialogOpen(true);
  };

  const handleDelete = (item: PremiumGuide) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const handleSave = () => {
    const saveData = {
      guideType: activeTab,
      title: formData.title,
      subtitle: formData.subtitle || null,
      content: formData.content || null,
      summary: formData.summary || null,
      coverImage: formData.coverImage || null,
      images: uploadedImages,
      videos: uploadedVideos,
      duration: formData.duration || null,
      difficulty: formData.difficulty || null,
      highlights: formData.highlights ? formData.highlights.split(",").map(s => s.trim()).filter(Boolean) : [],
      tags: formData.tags ? formData.tags.split(",").map(s => s.trim()).filter(Boolean) : [],
      order: formData.order,
      isActive: formData.isActive,
      isPremiumOnly: formData.isPremiumOnly,
    };
    
    saveMutation.mutate({
      id: isCreating ? undefined : selectedItem?.id,
      data: saveData,
    });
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

  const items = data?.guides || [];
  const totalPages = Math.ceil((data?.total || 0) / 10);
  const IconComponent = guideTypeLabels[activeTab]?.icon || BookOpen;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-end">
          <Button onClick={handleCreate} data-testid="button-create-guide">
            <Plus className="mr-2 h-4 w-4" />
            새 가이드 추가
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as GuideType); setPage(1); }}>
          <TabsList className="grid w-full grid-cols-4">
            {Object.entries(guideTypeLabels).map(([key, { label, icon: Icon }]) => (
              <TabsTrigger 
                key={key} 
                value={key}
                data-testid={`tab-${key}`}
              >
                <Icon className="mr-2 h-4 w-4" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : items.length === 0 ? (
              <Card className="flex flex-col items-center justify-center py-12">
                <IconComponent className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">등록된 가이드가 없습니다.</p>
                <Button onClick={handleCreate} data-testid="button-create-first">
                  <Plus className="mr-2 h-4 w-4" />
                  첫 가이드 추가하기
                </Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id} className="p-4" data-testid={`card-guide-${item.id}`}>
                    <div className="flex items-start gap-4">
                      <div className="relative h-24 w-32 flex-shrink-0 rounded-lg bg-muted overflow-hidden">
                        {(() => {
                          const thumbnail = item.coverImage || extractFirstImageFromContent(item.content);
                          return thumbnail ? (
                            <img 
                              src={thumbnail} 
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ImageIcon className="h-8 w-8 text-muted-foreground" />
                            </div>
                          );
                        })()}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold truncate" data-testid={`text-title-${item.id}`}>{item.title}</h3>
                            {item.subtitle && (
                              <p className="text-sm text-muted-foreground truncate">{item.subtitle}</p>
                            )}
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${item.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEdit(item)} data-testid={`menu-edit-${item.id}`}>
                                <Pencil className="mr-2 h-4 w-4" />
                                수정
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDelete(item)}
                                className="text-destructive"
                                data-testid={`menu-delete-${item.id}`}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                삭제
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {item.summary || item.content?.slice(0, 100) || "설명 없음"}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <Badge variant={item.isActive ? "default" : "secondary"}>
                            {item.isActive ? "활성" : "비활성"}
                          </Badge>
                          {item.isPremiumOnly && (
                            <Badge variant="outline" className="border-yellow-500 text-yellow-600">
                              프리미엄 전용
                            </Badge>
                          )}
                          {item.duration && (
                            <Badge variant="outline">{item.duration}</Badge>
                          )}
                          {item.difficulty && (
                            <Badge variant="outline">{item.difficulty}</Badge>
                          )}
                          <span className="flex items-center text-xs text-muted-foreground">
                            <Eye className="mr-1 h-3 w-3" />
                            {item.viewCount || 0}
                          </span>
                          {item.authorName && (
                            <span className="text-xs text-muted-foreground">
                              작성자: {item.authorName}
                            </span>
                          )}
                          {(item.images?.length || 0) > 0 && (
                            <span className="flex items-center text-xs text-muted-foreground">
                              <ImageIcon className="mr-1 h-3 w-3" />
                              {item.images?.length}
                            </span>
                          )}
                          {(item.videos?.length || 0) > 0 && (
                            <span className="flex items-center text-xs text-muted-foreground">
                              <Video className="mr-1 h-3 w-3" />
                              {item.videos?.length}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      data-testid="button-prev-page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      이전
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      data-testid="button-next-page"
                    >
                      다음
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle data-testid="dialog-title">
                {isCreating ? "새 가이드 추가" : "가이드 수정"}
              </DialogTitle>
              <DialogDescription>
                {guideTypeLabels[activeTab]?.label} 가이드 정보를 입력하세요.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">제목 *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="가이드 제목"
                    data-testid="input-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subtitle">부제목</Label>
                  <Input
                    id="subtitle"
                    value={formData.subtitle}
                    onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="부제목 (선택)"
                    data-testid="input-subtitle"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="summary">요약</Label>
                <Textarea
                  id="summary"
                  value={formData.summary}
                  onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                  placeholder="카드에 표시될 짧은 요약"
                  rows={2}
                  data-testid="input-summary"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="content">본문 내용</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="상세 내용을 입력하세요 (마크다운 지원)"
                  rows={6}
                  data-testid="input-content"
                />
              </div>

              <div className="space-y-2">
                <Label>커버 이미지</Label>
                <div className="flex items-center gap-4">
                  {formData.coverImage ? (
                    <div className="relative h-20 w-32 rounded-lg overflow-hidden bg-muted">
                      <img 
                        src={formData.coverImage.startsWith("/objects") ? formData.coverImage : formData.coverImage}
                        alt="Cover"
                        className="h-full w-full object-cover"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => setFormData(prev => ({ ...prev, coverImage: "" }))}
                        data-testid="button-remove-cover"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <label className="flex h-20 w-32 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, "cover")}
                        disabled={isUploading}
                        data-testid="input-cover-upload"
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
                    <div key={index} className="relative h-16 w-16 rounded-lg overflow-hidden bg-muted">
                      <img src={img} alt={`Image ${index + 1}`} className="h-full w-full object-cover" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-0 right-0 h-5 w-5"
                        onClick={() => removeImage(index)}
                        data-testid={`button-remove-image-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, "image")}
                      disabled={isUploading}
                      data-testid="input-images-upload"
                    />
                    <Plus className="h-5 w-5 text-muted-foreground" />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>동영상</Label>
                <div className="flex flex-wrap gap-2">
                  {uploadedVideos.map((vid, index) => (
                    <div key={index} className="relative flex h-16 w-24 items-center justify-center rounded-lg bg-muted">
                      <Video className="h-6 w-6 text-muted-foreground" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-0 right-0 h-5 w-5"
                        onClick={() => removeVideo(index)}
                        data-testid={`button-remove-video-${index}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  <label className="flex h-16 w-24 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed hover:border-primary hover:bg-muted/50 transition-colors">
                    <input
                      type="file"
                      accept="video/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, "video")}
                      disabled={isUploading}
                      data-testid="input-videos-upload"
                    />
                    <div className="text-center">
                      <Video className="mx-auto h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">추가</span>
                    </div>
                  </label>
                </div>
              </div>
              
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="duration">소요 시간</Label>
                  <Input
                    id="duration"
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                    placeholder="예: 2시간, 반나절"
                    data-testid="input-duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="difficulty">난이도</Label>
                  <Input
                    id="difficulty"
                    value={formData.difficulty}
                    onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                    placeholder="예: 쉬움, 보통"
                    data-testid="input-difficulty"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="order">표시 순서</Label>
                  <Input
                    id="order"
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                    data-testid="input-order"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="highlights">하이라이트</Label>
                <Input
                  id="highlights"
                  value={formData.highlights}
                  onChange={(e) => setFormData(prev => ({ ...prev, highlights: e.target.value }))}
                  placeholder="콤마로 구분 (예: 해변 뷰, 일출 포인트, 현지 맛집)"
                  data-testid="input-highlights"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tags">태그</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="콤마로 구분 (예: 가족여행, 커플, 사진맛집)"
                  data-testid="input-tags"
                />
              </div>
              
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={formData.isActive}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                    data-testid="switch-active"
                  />
                  <Label htmlFor="isActive">활성화</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isPremiumOnly"
                    checked={formData.isPremiumOnly}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPremiumOnly: checked }))}
                    data-testid="switch-premium"
                  />
                  <Label htmlFor="isPremiumOnly">프리미엄 전용</Label>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)} data-testid="button-cancel">
                취소
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={!formData.title || saveMutation.isPending || isUploading}
                data-testid="button-save"
              >
                {saveMutation.isPending ? "저장 중..." : isUploading ? "업로드 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle data-testid="delete-dialog-title">가이드 삭제</DialogTitle>
              <DialogDescription>
                "{selectedItem?.title}" 가이드를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
                취소
              </Button>
              <Button 
                variant="destructive" 
                onClick={() => selectedItem && deleteMutation.mutate(selectedItem.id)}
                disabled={deleteMutation.isPending}
                data-testid="button-confirm-delete"
              >
                {deleteMutation.isPending ? "삭제 중..." : "삭제"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
