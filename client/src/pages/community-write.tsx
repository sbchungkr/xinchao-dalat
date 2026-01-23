import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/page-header";
import { TipTapEditor } from "@/components/tiptap-editor";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Save, ImageIcon, Loader2, 
  MessageSquare, Palmtree, ShoppingBag, Home, Store, 
  Dumbbell, HeartPulse, GraduationCap, PartyPopper, 
  Wallet, Scale, Building, UsersRound, Wine
} from "lucide-react";

const communityLabels: Record<string, string> = {
  free: "자유게시판",
  travel: "여행정보",
  shopping: "쇼핑정보",
  living: "생활정보",
  recommend: "추천업소",
  sports: "스포츠/취미",
  health: "건강",
  learning: "학습",
  festival: "축제/이벤트",
  finance: "금융/보험",
  legal: "법률/행정",
  realestate: "부동산",
  community: "커뮤니티",
  nightlife: "유흥정보",
};

const categoryIcons: Record<string, typeof MessageSquare> = {
  free: MessageSquare,
  travel: Palmtree,
  shopping: ShoppingBag,
  living: Home,
  recommend: Store,
  sports: Dumbbell,
  health: HeartPulse,
  learning: GraduationCap,
  festival: PartyPopper,
  finance: Wallet,
  legal: Scale,
  realestate: Building,
  community: UsersRound,
  nightlife: Wine,
};

interface CommunityPost {
  id: string;
  category: string;
  title: string;
  content?: string;
  coverImage?: string;
  images?: string[];
  authorId: string;
  authorName: string;
}

export default function CommunityWrite() {
  const { category, postId } = useParams<{ category: string; postId?: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const isEditMode = !!postId;
  const categoryLabel = communityLabels[category || ""] || "게시판";
  const CategoryIcon = categoryIcons[category || ""] || MessageSquare;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: existingPost } = useQuery<CommunityPost>({
    queryKey: ["/api/community/posts", postId],
    queryFn: async () => {
      const res = await fetch(`/api/community/posts/${postId}`);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: isEditMode && !!postId,
  });

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setContent(existingPost.content || "");
      setCoverImage(existingPost.coverImage || "");
    }
  }, [existingPost]);

  const createMutation = useMutation({
    mutationFn: async (data: { category: string; title: string; content: string; coverImage?: string }) => {
      const res = await apiRequest("POST", "/api/community/posts", data);
      if (!res.ok) throw new Error("Failed to create");
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "게시글이 작성되었습니다" });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      navigate(`/community/post/${data.id}`);
    },
    onError: () => {
      toast({ title: "작성 실패", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; coverImage?: string }) => {
      const res = await apiRequest("PATCH", `/api/community/posts/${postId}`, data);
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "게시글이 수정되었습니다" });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      navigate(`/community/post/${postId}`);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/object-storage/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setCoverImage(data.url);
    } catch (error) {
      toast({ title: "이미지 업로드 실패", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "제목을 입력해주세요", variant: "destructive" });
      return;
    }

    const data = {
      category: category || "free",
      title: title.trim(),
      content,
      coverImage: coverImage || undefined,
    };

    if (isEditMode) {
      updateMutation.mutate({ title: data.title, content: data.content, coverImage: data.coverImage });
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
        <PageHeader title="글쓰기" showBack onBack={() => navigate("/login")} />
        <main className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground mb-4">로그인이 필요합니다</p>
          <Button onClick={() => navigate("/login")}>로그인</Button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
      <PageHeader 
        title={isEditMode ? "글 수정" : `${categoryLabel} 글쓰기`}
        showBack
        onBack={() => navigate(`/community/${category}`)}
      />
      
      <main className="container mx-auto px-4 py-4 max-w-4xl">
        <form onSubmit={handleSubmit}>
          <Card className="p-4 md:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <CategoryIcon className="w-4 h-4 text-[#10B981]" />
              <span>{categoryLabel}</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title" className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                제목
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="제목을 입력하세요"
                required
                data-testid="input-post-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImage" className="flex items-center gap-1">
                <ImageIcon className="w-4 h-4" />
                커버 이미지 (선택)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="coverImage"
                  type="file"
                  accept="image/*"
                  onChange={handleCoverImageUpload}
                  disabled={uploading}
                  className="flex-1"
                  data-testid="input-cover-image"
                />
                {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              </div>
              {coverImage && (
                <div className="relative">
                  <img 
                    src={coverImage} 
                    alt="커버 미리보기"
                    className="w-full max-h-48 object-cover rounded-lg"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2 border-0"
                    onClick={() => setCoverImage("")}
                    data-testid="button-remove-cover"
                  >
                    삭제
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                내용
              </Label>
              <TipTapEditor
                content={content}
                onChange={setContent}
                placeholder="내용을 입력하세요..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                className="border-0"
                onClick={() => navigate(`/community/${category}`)}
                data-testid="button-cancel"
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isPending || !title.trim()}
                className="border-0 gap-1"
                data-testid="button-submit-post"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    저장 중...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {isEditMode ? "수정" : "작성"}
                  </>
                )}
              </Button>
            </div>
          </Card>
        </form>
      </main>
    </div>
  );
}
