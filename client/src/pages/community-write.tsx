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
  Save, Loader2, X,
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

const communityDescriptions: Record<string, string> = {
  free: "다낭에서의 일상, 생각, 이야기를 자유롭게 나눠보세요",
  travel: "다낭 여행 팁, 추천 코스, 숨은 명소를 공유해주세요",
  shopping: "쇼핑 정보, 할인 소식, 구매 후기를 나눠주세요",
  living: "다낭 생활에 필요한 정보를 공유해주세요",
  recommend: "믿을 수 있는 업소를 추천해주세요",
  sports: "스포츠, 취미 활동 정보를 공유해주세요",
  health: "건강 관리, 의료 정보를 나눠주세요",
  learning: "학습, 교육 관련 정보를 공유해주세요",
  festival: "축제, 이벤트 소식을 알려주세요",
  finance: "금융, 보험 관련 정보를 공유해주세요",
  legal: "법률, 행정 관련 정보를 나눠주세요",
  realestate: "부동산 정보, 매물을 공유해주세요",
  community: "커뮤니티 소식을 나눠주세요",
  nightlife: "유흥 정보를 공유해주세요",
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

  // 콘텐츠에서 첫 번째 이미지를 추출하는 함수
  const extractFirstImage = (htmlContent: string): string | undefined => {
    const imgMatch = htmlContent.match(/<img[^>]+src="([^"]+)"/);
    return imgMatch ? imgMatch[1] : undefined;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "제목을 입력해주세요", variant: "destructive" });
      return;
    }

    // 콘텐츠에서 첫 번째 이미지를 대표 이미지로 사용
    const firstImage = extractFirstImage(content);

    const data = {
      category: category || "free",
      title: title.trim(),
      content,
      coverImage: firstImage,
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
      
      <main className="container mx-auto px-4 py-4 pb-24 max-w-4xl">
        <form onSubmit={handleSubmit}>
          <Card className="p-4 md:p-6 space-y-4">
            <div className="-mt-1">
              <div className="flex items-center gap-2">
                <CategoryIcon className="w-5 h-5 text-[#10B981]" />
                <span className="text-lg font-bold text-foreground">{categoryLabel}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1 ml-7">
                {communityDescriptions[category || ""] || "자유롭게 글을 작성해주세요"}
              </p>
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
                className="border-0 gap-1"
                onClick={() => navigate(`/community/${category}`)}
                data-testid="button-cancel"
              >
                <X className="w-4 h-4" />
                취소
              </Button>
              <Button
                type="submit"
                disabled={isPending || !title.trim()}
                className="border-0 gap-1 bg-[#1E3A5F] hover:bg-[#2C4A6F] text-white disabled:bg-gray-400 disabled:opacity-100"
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
