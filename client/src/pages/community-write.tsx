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
import { Save, Loader2, X, MessageSquare } from "lucide-react";

const communityLabels: Record<string, string> = {
  free: "자유게시판",
  travel: "여행정보",
  shopping: "쇼핑정보",
  living: "생활정보",
  recommend: "추천업소",
  sports: "스포츠/취미",
  learning: "어학/학습",
  festival: "축제/이벤트",
  realestate: "부동산",
  community: "SNS",
  nightlife: "유흥정보",
  companion: "동행/모임",
  fleamarket: "다낭 당근마트",
  qna: "묻고답하기",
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
  const { category, postNumber } = useParams<{ category: string; postNumber?: string }>();
  const [location, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  // URL 경로로 편집 모드인지 확인 (더 정확함)
  const isEditMode = location.includes('/edit/') && !!postNumber;
  const categoryLabel = communityLabels[category || ""] || "게시판";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [selectedFleamarketType, setSelectedFleamarketType] = useState<string>("");
  
  // Subcategory labels for recommend category
  const recommendSubcategories = [
    { id: "restaurant", name: "맛집" },
    { id: "cafe", name: "카페" },
    { id: "massage", name: "마사지샵" },
    { id: "barbershop", name: "이발관/미용실" },
  ];
  
  // Fleamarket type labels
  const fleamarketTypes = [
    { id: "free_share", name: "무료나눔" },
    { id: "sell", name: "판매" },
    { id: "buy", name: "구매" },
  ];

  const { data: existingPost } = useQuery<CommunityPost>({
    queryKey: ["/api/community", category, postNumber],
    queryFn: async () => {
      const res = await fetch(`/api/community/${category}/${postNumber}`);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: isEditMode && !!postNumber && !!category,
  });

  useEffect(() => {
    if (isEditMode && existingPost) {
      setTitle(existingPost.title);
      setContent(existingPost.content || "");
    } else if (!isEditMode) {
      // 새 글 작성 모드일 때 폼 초기화
      setTitle("");
      setContent("");
      setSelectedSubcategory("");
      setSelectedFleamarketType("");
    }
  }, [existingPost, isEditMode, location]);

  const createMutation = useMutation({
    mutationFn: async (data: { category: string; subcategory?: string; fleamarketType?: string; title: string; content: string; coverImage?: string }) => {
      const res = await apiRequest("POST", "/api/community/posts", data);
      if (!res.ok) throw new Error("Failed to create");
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "게시글이 작성되었습니다" });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      navigate(`/community/${data.category}/${data.postNumber}`);
    },
    onError: () => {
      toast({ title: "작성 실패", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; coverImage?: string }) => {
      const postId = existingPost?.id;
      if (!postId) throw new Error("Post ID not found");
      const res = await apiRequest("PATCH", `/api/community/posts/${postId}`, data);
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "게시글이 수정되었습니다" });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      // 개별 게시글 캐시도 무효화
      queryClient.invalidateQueries({ queryKey: ["/api/community", data.category, data.postNumber] });
      queryClient.invalidateQueries({ queryKey: ["/api/community", data.category, String(data.postNumber)] });
      navigate(`/community/${data.category}/${data.postNumber}`);
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  // 콘텐츠에서 첫 번째 이미지를 추출하는 함수
  const extractFirstImage = (htmlContent: string): string | undefined => {
    // 큰따옴표와 작은따옴표 모두 처리
    const imgMatch = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/);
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
      subcategory: category === "recommend" ? selectedSubcategory || undefined : undefined,
      fleamarketType: category === "fleamarket" ? selectedFleamarketType || undefined : undefined,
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
      
      <main className="container mx-auto px-2 py-4 pb-24 max-w-4xl">
        <form onSubmit={handleSubmit}>
          <Card className="px-1.5 py-4 md:py-6 space-y-4">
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

            {/* Subcategory selection for recommend category */}
            {category === "recommend" && !isEditMode && (
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  카테고리
                </Label>
                <div className="flex flex-wrap gap-2">
                  {recommendSubcategories.map((subcat) => {
                    const isSelected = selectedSubcategory === subcat.id;
                    return (
                      <button
                        key={subcat.id}
                        type="button"
                        onClick={() => setSelectedSubcategory(subcat.id)}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors border-0 ${
                          isSelected 
                            ? "bg-[#00BCD4] text-white" 
                            : "bg-[#F5F5F5] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                        }`}
                        data-testid={`button-subcategory-${subcat.id}`}
                      >
                        {subcat.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Fleamarket type selection for fleamarket category (콩마켓) */}
            {category === "fleamarket" && !isEditMode && (
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  거래 유형
                </Label>
                <div className="flex flex-wrap gap-2">
                  {fleamarketTypes.map((ftype) => {
                    const isSelected = selectedFleamarketType === ftype.id;
                    return (
                      <button
                        key={ftype.id}
                        type="button"
                        onClick={() => setSelectedFleamarketType(ftype.id)}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors border-0 ${
                          isSelected 
                            ? ftype.id === "free_share" 
                              ? "bg-green-500 text-white"
                              : ftype.id === "sell"
                              ? "bg-blue-500 text-white"
                              : "bg-orange-500 text-white"
                            : "bg-[#F5F5F5] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                        }`}
                        data-testid={`button-fleamarket-${ftype.id}`}
                      >
                        {ftype.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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
