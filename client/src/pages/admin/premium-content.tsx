import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Search, 
  Plus,
  Pencil,
  Trash2,
  Eye,
  Map,
  ShoppingBag,
  Home,
  ThumbsUp,
  Dumbbell,
  HeartPulse,
  BookOpen,
  PartyPopper,
  Banknote,
  Scale,
  Building,
  Users,
  Wine,
  Grid,
  ArrowLeft,
  Save,
  X,
  ImagePlus,
  Link,
  Pin,
  Upload,
  Loader2,
  FolderOpen,
  Type,
  FileText,
  MessageSquare,
  Palmtree,
  Store,
  Heart,
  GraduationCap,
  Wallet,
  UsersRound
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useTheme } from "@/components/theme-provider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { TipTapEditor } from "@/components/tiptap-editor";

interface PremiumGuide {
  id: string;
  categoryId: string | null;
  guideType: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  summary: string | null;
  coverImage: string | null;
  images: string[] | null;
  videos: string[] | null;
  duration: string | null;
  difficulty: string | null;
  highlights: string[] | null;
  locations: any[] | null;
  tags: string[] | null;
  viewCount: number;
  order: number;
  isActive: boolean;
  isPremiumOnly: boolean;
  createdAt: string;
  updatedAt: string;
}

const categoryTabs = [
  { id: "all", name: "전체", icon: Grid },
  { id: "travel", name: "여행정보", icon: Map },
  { id: "shopping", name: "쇼핑정보", icon: ShoppingBag },
  { id: "living", name: "생활정보", icon: Home },
  { id: "recommend", name: "추천업소", icon: ThumbsUp },
  { id: "sports", name: "스포츠/취미", icon: Dumbbell },
  { id: "health", name: "건강", icon: HeartPulse },
  { id: "learning", name: "학습", icon: BookOpen },
  { id: "festival", name: "축제/이벤트", icon: PartyPopper },
  { id: "finance", name: "금융/보험", icon: Banknote },
  { id: "legal", name: "법률/행정", icon: Scale },
  { id: "realestate", name: "부동산", icon: Building },
  { id: "community", name: "커뮤니티", icon: Users },
  { id: "nightlife", name: "유흥정보", icon: Wine },
];

const communityTabs = [
  { id: "all", name: "전체", icon: Grid },
  { id: "free", name: "자유게시판", icon: MessageSquare },
  { id: "travel", name: "여행정보", icon: Palmtree },
  { id: "shopping", name: "쇼핑정보", icon: ShoppingBag },
  { id: "living", name: "생활정보", icon: Store },
  { id: "recommend", name: "추천업소", icon: Heart },
  { id: "sports", name: "스포츠/취미", icon: Dumbbell },
  { id: "health", name: "건강", icon: HeartPulse },
  { id: "learning", name: "학습", icon: GraduationCap },
  { id: "festival", name: "축제/이벤트", icon: PartyPopper },
  { id: "finance", name: "금융/보험", icon: Wallet },
  { id: "legal", name: "법률/행정", icon: Scale },
  { id: "realestate", name: "부동산", icon: Building },
  { id: "community", name: "커뮤니티", icon: UsersRound },
  { id: "nightlife", name: "유흥정보", icon: Wine },
];

interface CommunityPost {
  id: number;
  category: string;
  title: string;
  content: string | null;
  authorId: number | null;
  authorName: string;
  authorRole: string;
  isPinned: boolean;
  viewCount: number;
  coverImage: string | null;
  images: string[] | null;
  createdAt: string;
  updatedAt: string;
}

type ViewMode = "list" | "edit" | "create";

export default function AdminPremiumContent() {
  const { toast } = useToast();
  const { primaryColor } = useTheme();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [mainTab, setMainTab] = useState<"guides" | "community">("guides");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [activeTab, setActiveTab] = useState("all");
  const [communityActiveTab, setCommunityActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [communitySearch, setCommunitySearch] = useState("");
  const [selectedGuide, setSelectedGuide] = useState<PremiumGuide | null>(null);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [isPinned, setIsPinned] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    categoryId: "",
    guideType: "monthly",
    title: "",
    content: "",
    images: [] as string[],
    order: 0,
    isActive: true,
    isPremiumOnly: false,
  });

  const [postFormData, setPostFormData] = useState({
    category: "free",
    title: "",
    content: "",
    isPinned: false,
    coverImage: "",
    images: [] as string[],
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [postDeleteDialogOpen, setPostDeleteDialogOpen] = useState(false);
  const [postDeleteTarget, setPostDeleteTarget] = useState<{ id: number; title: string } | null>(null);

  const { data: guidesData, isLoading } = useQuery<{ guides: PremiumGuide[]; total: number }>({
    queryKey: ["/api/admin/premium-guides"],
    queryFn: async () => {
      const response = await fetch("/api/admin/premium-guides?limit=1000", { credentials: "include" });
      if (!response.ok) return { guides: [], total: 0 };
      return response.json();
    },
  });
  
  const guides = guidesData?.guides || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData & { coverImage?: string }) => {
      const response = await fetch("/api/admin/premium-guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create guide");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-guides"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/guides"] });
      toast({ title: "정보가 추가되었습니다." });
      handleBackToList();
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData & { coverImage?: string } }) => {
      const response = await fetch(`/api/admin/premium-guides/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update guide");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-guides"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/guides"] });
      toast({ title: "정보가 수정되었습니다." });
      handleBackToList();
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/premium-guides/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete guide");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/premium-guides"] });
      queryClient.invalidateQueries({ queryKey: ["/api/premium/guides"] });
      toast({ title: "정보가 삭제되었습니다." });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const { data: postsData, isLoading: isLoadingPosts } = useQuery<{ posts: CommunityPost[]; total: number }>({
    queryKey: ["/api/community/posts", { limit: 1000 }],
    queryFn: async () => {
      const response = await fetch("/api/community/posts?limit=1000", { credentials: "include" });
      if (!response.ok) return { posts: [], total: 0 };
      return response.json();
    },
  });

  const posts = postsData?.posts || [];

  const createPostMutation = useMutation({
    mutationFn: async (data: typeof postFormData) => {
      const response = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: "게시글이 추가되었습니다." });
      handleBackToList();
    },
    onError: () => {
      toast({ title: "추가 실패", variant: "destructive" });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof postFormData }) => {
      const response = await fetch(`/api/community/posts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: "게시글이 수정되었습니다." });
      handleBackToList();
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/community/posts/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete post");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: "게시글이 삭제되었습니다." });
      setPostDeleteDialogOpen(false);
      setPostDeleteTarget(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: async ({ id, isPinned }: { id: number; isPinned: boolean }) => {
      const response = await fetch(`/api/admin/community/posts/${id}/pin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPinned }),
      });
      if (!response.ok) throw new Error("Failed to toggle pin");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: "고정 상태가 변경되었습니다." });
    },
    onError: () => {
      toast({ title: "고정 변경 실패", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      categoryId: "",
      guideType: "monthly",
      title: "",
      content: "",
      images: [],
      order: 0,
      isActive: true,
      isPremiumOnly: false,
    });
    setSelectedGuide(null);
    setIsPinned(false);
    setImageUrl("");
  };

  const handleBackToList = () => {
    resetForm();
    setViewMode("list");
  };

  const handleCreate = () => {
    resetForm();
    setFormData(prev => ({
      ...prev,
      categoryId: activeTab === "all" ? "" : activeTab,
    }));
    setViewMode("create");
  };

  const handleEdit = (guide: PremiumGuide) => {
    setSelectedGuide(guide);
    const isPinnedGuide = (guide.order || 0) >= 1000;
    setIsPinned(isPinnedGuide);
    setFormData({
      categoryId: guide.categoryId || "",
      guideType: guide.guideType || "monthly",
      title: guide.title || "",
      content: guide.content || "",
      images: guide.images || [],
      order: isPinnedGuide ? (guide.order - 1000) : (guide.order || 0),
      isActive: guide.isActive,
      isPremiumOnly: guide.isPremiumOnly,
    });
    setViewMode("edit");
  };

  const handleSave = () => {
    if (!formData.title.trim()) {
      toast({ title: "제목을 입력해주세요.", variant: "destructive" });
      return;
    }
    
    const saveData = {
      ...formData,
      order: isPinned ? 1000 : 0,
      coverImage: formData.images.length > 0 ? formData.images[0] : undefined,
    };
    
    if (viewMode === "create") {
      createMutation.mutate(saveData);
    } else if (selectedGuide) {
      updateMutation.mutate({ id: selectedGuide.id, data: saveData });
    }
  };

  const handleDelete = (guide: PremiumGuide) => {
    setDeleteTarget({ id: guide.id, title: guide.title });
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteMutation.mutate(deleteTarget.id);
    }
  };

  const resetPostForm = () => {
    setPostFormData({
      category: communityActiveTab === "all" ? "free" : communityActiveTab,
      title: "",
      content: "",
      isPinned: false,
      coverImage: "",
      images: [],
    });
    setSelectedPost(null);
  };

  const handleCreatePost = () => {
    resetPostForm();
    setViewMode("create");
  };

  const handleEditPost = (post: CommunityPost) => {
    setSelectedPost(post);
    setPostFormData({
      category: post.category,
      title: post.title,
      content: post.content || "",
      isPinned: post.isPinned,
      coverImage: post.coverImage || "",
      images: post.images || [],
    });
    setViewMode("edit");
  };

  const handleSavePost = () => {
    if (!postFormData.title.trim()) {
      toast({ title: "제목을 입력해주세요.", variant: "destructive" });
      return;
    }
    
    if (viewMode === "create") {
      createPostMutation.mutate(postFormData);
    } else if (selectedPost) {
      updatePostMutation.mutate({ id: selectedPost.id, data: postFormData });
    }
  };

  const handleDeletePost = (post: CommunityPost) => {
    setPostDeleteTarget({ id: post.id, title: post.title });
    setPostDeleteDialogOpen(true);
  };

  const confirmDeletePost = () => {
    if (postDeleteTarget) {
      deletePostMutation.mutate(postDeleteTarget.id);
    }
  };

  const getCommunityCategory = (categoryId: string) => {
    const tab = communityTabs.find(t => t.id === categoryId);
    return tab?.name || categoryId;
  };

  const filteredPosts = posts.filter((post) => {
    const matchesCategory = communityActiveTab === "all" || post.category === communityActiveTab;
    const matchesSearch = !communitySearch || 
      post.title?.toLowerCase().includes(communitySearch.toLowerCase()) ||
      post.content?.toLowerCase().includes(communitySearch.toLowerCase()) ||
      post.authorName?.toLowerCase().includes(communitySearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddImageUrl = () => {
    if (imageUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, imageUrl.trim()],
      }));
      setImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    try {
      for (const file of Array.from(files)) {
        const requestRes = await fetch("/api/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: file.name,
            size: file.size,
            contentType: file.type,
          }),
        });

        if (!requestRes.ok) {
          throw new Error("Failed to get upload URL");
        }

        const { uploadURL, objectPath } = await requestRes.json();

        const uploadRes = await fetch(uploadURL, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
          },
        });

        if (!uploadRes.ok) {
          throw new Error("Failed to upload file");
        }

        setFormData(prev => ({
          ...prev,
          images: [...prev.images, objectPath],
        }));
      }
      
      toast({ title: "이미지가 업로드되었습니다." });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: "이미지 업로드 실패", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const filteredGuides = guides.filter((guide) => {
    const matchesCategory = activeTab === "all" || guide.categoryId === activeTab;
    const matchesSearch = !search || 
      guide.title?.toLowerCase().includes(search.toLowerCase()) ||
      guide.content?.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return "미분류";
    const category = categoryTabs.find(c => c.id === categoryId);
    return category?.name || categoryId;
  };

  if (viewMode === "edit" || viewMode === "create") {
    if (mainTab === "community") {
      return (
        <AdminLayout>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBackToList}
                className="border-0"
                data-testid="button-back"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-white" data-testid="text-page-title">
                  {viewMode === "create" ? "새 게시글 추가" : "게시글 수정"}
                </h1>
              </div>
            </div>

            <Card className="p-3">
              <div className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <FolderOpen className="w-3 h-3" />
                      카테고리
                    </Label>
                    <Select
                      value={postFormData.category}
                      onValueChange={(value) => setPostFormData({ ...postFormData, category: value })}
                    >
                      <SelectTrigger className="h-8" data-testid="select-post-category">
                        <SelectValue placeholder="카테고리 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {communityTabs.filter(t => t.id !== "all").map((tab) => (
                          <SelectItem key={tab.id} value={tab.id}>
                            {tab.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium flex items-center gap-1">
                      <Pin className="w-3 h-3" />
                      표시 옵션
                    </Label>
                    <div className="flex items-center gap-2 h-8 px-2 bg-muted/50 rounded-md">
                      <Checkbox
                        id="postIsPinned"
                        checked={postFormData.isPinned}
                        onCheckedChange={(checked) => setPostFormData({ ...postFormData, isPinned: checked === true })}
                        data-testid="checkbox-post-pinned"
                      />
                      <Label htmlFor="postIsPinned" className="text-xs cursor-pointer">
                        상단고정
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium flex items-center gap-1">
                    <Type className="w-3 h-3" />
                    제목 *
                  </Label>
                  <Input
                    value={postFormData.title}
                    onChange={(e) => setPostFormData({ ...postFormData, title: e.target.value })}
                    placeholder="제목을 입력하세요"
                    className="h-8"
                    data-testid="input-post-title"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    내용
                  </Label>
                  <TipTapEditor
                    content={postFormData.content}
                    onChange={(value) => setPostFormData({ ...postFormData, content: value })}
                    placeholder="내용을 입력하세요..."
                  />
                </div>
              </div>
            </Card>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="lg"
                onClick={handleBackToList}
                className="border-0 px-6"
                data-testid="button-cancel-post"
              >
                <X className="w-5 h-5 mr-2" />
                취소
              </Button>
              <Button
                size="lg"
                onClick={handleSavePost}
                disabled={createPostMutation.isPending || updatePostMutation.isPending}
                className="border-0 px-6"
                style={{ backgroundColor: primaryColor }}
                data-testid="button-save-post"
              >
                <Save className="w-5 h-5 mr-2" />
                {createPostMutation.isPending || updatePostMutation.isPending ? "저장중..." : "저장"}
              </Button>
            </div>
          </div>
        </AdminLayout>
      );
    }

    return (
      <AdminLayout>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBackToList}
              className="border-0"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-white" data-testid="text-page-title">
                {viewMode === "create" ? "새 정보 추가" : "정보 수정"}
              </h1>
            </div>
          </div>

          <Card className="p-3">
            <div className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs font-medium flex items-center gap-1">
                    <FolderOpen className="w-3 h-3" />
                    카테고리
                  </Label>
                  <Select
                    value={formData.categoryId || ""}
                    onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                  >
                    <SelectTrigger className="h-8" data-testid="select-category">
                      <SelectValue placeholder="카테고리 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryTabs.filter(t => t.id !== "all").map((tab) => (
                        <SelectItem key={tab.id} value={tab.id}>
                          {tab.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium flex items-center gap-1">
                    <Pin className="w-3 h-3" />
                    표시 옵션
                  </Label>
                  <div className="flex items-center gap-2 h-8 px-2 bg-muted/50 rounded-md">
                    <Checkbox
                      id="isPinned"
                      checked={isPinned}
                      onCheckedChange={(checked) => setIsPinned(checked === true)}
                      data-testid="checkbox-pinned"
                    />
                    <Label htmlFor="isPinned" className="text-xs cursor-pointer">
                      상단고정
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium flex items-center gap-1">
                  <Type className="w-3 h-3" />
                  제목 *
                </Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="제목을 입력하세요"
                  className="h-8"
                  data-testid="input-title"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium flex items-center gap-1">
                  <ImagePlus className="w-3 h-3" />
                  이미지
                </Label>
                
                <Tabs defaultValue="upload" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 h-7">
                    <TabsTrigger value="upload" className="text-xs flex items-center gap-1 h-6">
                      <Upload className="w-3 h-3" />
                      직접 업로드
                    </TabsTrigger>
                    <TabsTrigger value="url" className="text-xs flex items-center gap-1 h-6">
                      <Link className="w-3 h-3" />
                      URL 입력
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="upload" className="mt-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      data-testid="input-file-upload"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="w-full border-dashed border-2 h-12"
                      data-testid="button-upload-image"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          업로드 중...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          클릭하여 이미지 선택
                        </>
                      )}
                    </Button>
                  </TabsContent>
                  <TabsContent value="url" className="mt-1">
                    <div className="flex gap-2">
                      <Input
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="이미지 URL을 입력하세요"
                        className="flex-1 h-8"
                        data-testid="input-image-url"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddImageUrl}
                        className="border-0 shrink-0 h-8"
                        data-testid="button-add-image"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        추가
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>

                {formData.images.length > 0 && (
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-1.5 mt-1">
                    {formData.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img 
                          src={img} 
                          alt={`이미지 ${index + 1}`}
                          className="w-full h-14 object-cover rounded"
                          onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/150?text=Error')}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                        {index === 0 && (
                          <span className="absolute bottom-0.5 left-0.5 bg-black/60 text-white text-[9px] px-1 rounded">
                            대표
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  내용
                </Label>
                <TipTapEditor
                  content={formData.content}
                  onChange={(value) => setFormData({ ...formData, content: value })}
                  placeholder="상세 내용을 입력하세요..."
                />
              </div>
            </div>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="lg"
              onClick={handleBackToList}
              className="border-0 px-6"
              data-testid="button-cancel-bottom"
            >
              <X className="w-5 h-5 mr-2" />
              취소
            </Button>
            <Button
              size="lg"
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="border-0 px-6"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-save-bottom"
            >
              <Save className="w-5 h-5 mr-2" />
              {createMutation.isPending || updateMutation.isPending ? "저장중..." : "저장"}
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A] dark:text-white" data-testid="text-page-title">
              프리미엄정보 관리
            </h1>
            <p className="text-muted-foreground">카테고리별 정보 및 커뮤니티 게시판을 관리합니다.</p>
          </div>
          <Button
            onClick={mainTab === "guides" ? handleCreate : handleCreatePost}
            className="border-0"
            style={{ backgroundColor: primaryColor }}
            data-testid="button-create"
          >
            <Plus className="w-4 h-4 mr-2" />
            {mainTab === "guides" ? "새 정보 추가" : "새 게시글 추가"}
          </Button>
        </div>

        <div className="flex gap-2 border-b pb-2">
          <button
            onClick={() => setMainTab("guides")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t transition-colors border-0 ${
              mainTab === "guides" 
                ? "text-white" 
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
            style={mainTab === "guides" ? { backgroundColor: primaryColor } : {}}
            data-testid="main-tab-guides"
          >
            <BookOpen className="w-4 h-4" />
            프리미엄 가이드
          </button>
          <button
            onClick={() => setMainTab("community")}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t transition-colors border-0 ${
              mainTab === "community" 
                ? "text-white" 
                : "bg-transparent text-muted-foreground hover:text-foreground"
            }`}
            style={mainTab === "community" ? { backgroundColor: primaryColor } : {}}
            data-testid="main-tab-community"
          >
            <MessageSquare className="w-4 h-4" />
            자유게시판
          </button>
        </div>

        {mainTab === "guides" ? (
          <>
            <div className="overflow-x-auto">
              <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-hidden pb-2">
                {categoryTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  const count = guides?.filter(g => tab.id === "all" || g.categoryId === tab.id).length || 0;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border-0 ${
                        isActive 
                          ? "text-white" 
                          : "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                      }`}
                      style={isActive ? { backgroundColor: primaryColor } : {}}
                      data-testid={`tab-${tab.id}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.name}
                      <span className={`text-[10px] ${isActive ? "text-white/70" : "text-muted-foreground"}`}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <Input
                type="text"
                placeholder="제목, 내용으로 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10 rounded-full"
                data-testid="input-search"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </>
        ) : (
          <>
            <div className="overflow-x-auto">
              <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-hidden pb-2">
                {communityTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = communityActiveTab === tab.id;
                  const count = posts?.filter(p => tab.id === "all" || p.category === tab.id).length || 0;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setCommunityActiveTab(tab.id)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border-0 ${
                        isActive 
                          ? "text-white" 
                          : "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                      }`}
                      style={isActive ? { backgroundColor: primaryColor } : {}}
                      data-testid={`community-tab-${tab.id}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.name}
                      <span className={`text-[10px] ${isActive ? "text-white/70" : "text-muted-foreground"}`}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <Input
                type="text"
                placeholder="제목, 작성자, 내용으로 검색..."
                value={communitySearch}
                onChange={(e) => setCommunitySearch(e.target.value)}
                className="pr-10 rounded-full"
                data-testid="input-community-search"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
          </>
        )}

        {mainTab === "guides" ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">번호</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">카테고리</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">제목</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">조회수</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">고정</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">등록일</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        로딩중...
                      </td>
                    </tr>
                  ) : filteredGuides.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        등록된 정보가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredGuides.map((guide, index) => {
                      const isPinnedGuide = (guide.order || 0) >= 1000;
                      return (
                        <tr 
                          key={guide.id} 
                          className="hover:bg-muted/30 transition-colors cursor-pointer" 
                          onClick={() => handleEdit(guide)}
                          data-testid={`row-guide-${guide.id}`}
                        >
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {filteredGuides.length - index}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="secondary" className="text-xs">
                              {getCategoryName(guide.categoryId)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              {guide.coverImage && (
                                <img 
                                  src={guide.coverImage} 
                                  alt={guide.title}
                                  className="w-10 h-10 rounded object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="font-medium text-sm text-[#1A1A1A] dark:text-white truncate max-w-[300px]">
                                  {guide.title}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                              <Eye className="w-3 h-3" />
                              {guide.viewCount || 0}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {isPinnedGuide && (
                              <Pin className="w-4 h-4 mx-auto" style={{ color: primaryColor }} />
                            )}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-muted-foreground">
                            {guide.createdAt ? new Date(guide.createdAt).toLocaleDateString("ko-KR") : "-"}
                          </td>
                          <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(guide);
                                }}
                                data-testid={`button-edit-${guide.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(guide);
                                }}
                                className="text-destructive hover:text-destructive"
                                data-testid={`button-delete-${guide.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">번호</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">카테고리</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">제목</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">작성자</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">조회수</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">고정</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">등록일</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-muted-foreground">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoadingPosts ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        로딩중...
                      </td>
                    </tr>
                  ) : filteredPosts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                        등록된 게시글이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredPosts.map((post, index) => (
                      <tr 
                        key={post.id} 
                        className="hover:bg-muted/30 transition-colors cursor-pointer" 
                        onClick={() => handleEditPost(post)}
                        data-testid={`row-post-${post.id}`}
                      >
                        <td className="px-4 py-3 text-sm text-muted-foreground">
                          {filteredPosts.length - index}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="text-xs">
                            {getCommunityCategory(post.category)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {post.coverImage && (
                              <img 
                                src={post.coverImage} 
                                alt={post.title}
                                className="w-10 h-10 rounded object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-medium text-sm text-[#1A1A1A] dark:text-white truncate max-w-[300px]">
                                {post.title}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <span className="text-sm text-[#1A1A1A] dark:text-white">{post.authorName}</span>
                            {post.authorRole === "admin" && (
                              <Badge variant="outline" className="text-[10px] px-1 py-0">관리자</Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                            <Eye className="w-3 h-3" />
                            {post.viewCount || 0}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinMutation.mutate({ id: post.id, isPinned: !post.isPinned });
                            }}
                            className="border-0 bg-transparent"
                            data-testid={`button-pin-${post.id}`}
                          >
                            <Pin 
                              className={`w-4 h-4 mx-auto ${post.isPinned ? "" : "opacity-30"}`} 
                              style={{ color: post.isPinned ? primaryColor : undefined }} 
                            />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-muted-foreground">
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString("ko-KR") : "-"}
                        </td>
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditPost(post);
                              }}
                              data-testid={`button-edit-post-${post.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePost(post);
                              }}
                              className="text-destructive hover:text-destructive"
                              data-testid={`button-delete-post-${post.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>삭제 확인</DialogTitle>
              <DialogDescription>
                "{deleteTarget?.title}" 정보를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-0">
                취소
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={deleteMutation.isPending}
                className="border-0"
                data-testid="button-confirm-delete"
              >
                {deleteMutation.isPending ? "삭제중..." : "삭제"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={postDeleteDialogOpen} onOpenChange={setPostDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>게시글 삭제 확인</DialogTitle>
              <DialogDescription>
                "{postDeleteTarget?.title}" 게시글을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setPostDeleteDialogOpen(false)} className="border-0">
                취소
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeletePost}
                disabled={deletePostMutation.isPending}
                className="border-0"
                data-testid="button-confirm-delete-post"
              >
                {deletePostMutation.isPending ? "삭제중..." : "삭제"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
