import { useState, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, Pin, Eye, Clock, Search, PenSquare, 
  MessageSquare, Palmtree, ShoppingBag, Home, Store, 
  Dumbbell, HeartPulse, GraduationCap, PartyPopper, 
  Wallet, Scale, Building, UsersRound, Wine, ChevronLeft, ChevronRight,
  HelpCircle
} from "lucide-react";

const communityLabels: Record<string, string> = {
  free: "자유게시판",
  travel: "여행정보",
  shopping: "쇼핑정보",
  living: "생활정보",
  recommend: "추천업소",
  sports: "스포츠/취미",
  health: "병원/건강",
  learning: "어학/학습",
  festival: "축제/이벤트",
  finance: "금융/보험",
  legal: "법률/행정",
  realestate: "부동산",
  community: "SNS",
  nightlife: "유흥정보",
  qna: "묻고답하기",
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
  qna: HelpCircle,
};

const communityDescriptions: Record<string, string> = {
  free: "다낭에서의 일상, 생각, 이야기를 자유롭게 나눠보세요",
  travel: "다낭 여행 팁, 추천 코스, 숨은 명소를 공유해주세요",
  shopping: "쇼핑 정보, 할인 소식, 구매 후기를 나눠주세요",
  living: "다낭 생활에 필요한 정보를 공유해주세요",
  recommend: "믿을 수 있는 업소를 추천해주세요",
  sports: "스포츠, 취미 활동 정보를 공유해주세요",
  health: "병원, 건강 관리, 의료 정보를 나눠주세요",
  learning: "어학원, 교육, 학습 관련 정보를 공유해주세요",
  festival: "축제, 이벤트 소식을 알려주세요",
  finance: "금융, 보험 관련 정보를 공유해주세요",
  legal: "법률, 행정 관련 정보를 나눠주세요",
  realestate: "부동산 정보, 매물을 공유해주세요",
  community: "SNS 커뮤니티 소식을 나눠주세요",
  nightlife: "유흥 정보를 공유해주세요",
  qna: "다낭 생활에 대해 궁금한 점을 질문하고 답변해주세요",
};

interface CommunityPost {
  id: string;
  category: string;
  title: string;
  content?: string;
  coverImage?: string;
  authorName: string;
  isPinned: boolean;
  viewCount: number;
  createdAt: string;
}

interface PostsResponse {
  posts: CommunityPost[];
  total: number;
  categories: string[];
}

export default function CommunityBoard() {
  const { category } = useParams<{ category: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 20;

  const categoryLabel = communityLabels[category || ""] || "게시판";
  const CategoryIcon = categoryIcons[category || ""] || MessageSquare;

  const { data: postsData, isLoading } = useQuery<PostsResponse>({
    queryKey: ["/api/community/posts", category, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams({
        category: category || "all",
        limit: postsPerPage.toString(),
        offset: ((currentPage - 1) * postsPerPage).toString(),
      });
      const res = await fetch(`/api/community/posts?${params}`);
      return res.json();
    },
    enabled: !!category,
  });

  // Fetch comment counts for all posts
  const postIds = postsData?.posts.map(p => p.id) || [];
  const { data: commentCounts = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/community/comments/counts", postIds],
    queryFn: async () => {
      if (postIds.length === 0) return {};
      try {
        const res = await fetch("/api/community/comments/counts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postIds }),
        });
        if (!res.ok) return {};
        return res.json();
      } catch {
        return {};
      }
    },
    enabled: postIds.length > 0,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}.${month}.${day} ${hour}:${minute}`;
  };

  const getDisplayAuthorName = (post: any) => {
    if (post.authorRole === 'admin' || post.authorRole === 'sub_admin') {
      return '관리자';
    }
    return post.authorName;
  };

  const filteredPosts = postsData?.posts.filter((post) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return post.title.toLowerCase().includes(query) || 
           post.authorName.toLowerCase().includes(query);
  }) || [];

  const totalPages = Math.ceil((postsData?.total || 0) / postsPerPage);

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
      <PageHeader 
        title={categoryLabel}
        icon={CategoryIcon}
        showBack
        onBack={() => navigate("/premium")}
      />
      
      <main className="container mx-auto px-4 py-2 max-w-4xl">
        <Card className="p-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#00BCD4]/10">
              <CategoryIcon className="w-5 h-5 text-[#00BCD4]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#1A1A1A] dark:text-white">{categoryLabel}</h1>
                <span className="text-sm text-muted-foreground">({postsData?.total || 0})</span>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {communityDescriptions[category || ""] || "자유롭게 글을 작성해주세요"}
              </p>
            </div>
          </div>
        </Card>

        <div className="mb-3">
          <div className="relative">
            <Input
              type="text"
              placeholder="게시글 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 rounded-full"
              data-testid="input-search-posts"
            />
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="p-8 text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">아직 게시글이 없습니다</p>
            {isAuthenticated && (
              <Link href={`/community/${category}/write`}>
                <Button variant="outline" className="border-0 mt-4" data-testid="button-first-post">
                  첫 번째 글 작성하기
                </Button>
              </Link>
            )}
          </Card>
        ) : (
          <div className="space-y-1">
            {filteredPosts.map((post, index) => {
              const postNumber = (postsData?.total || 0) - ((currentPage - 1) * postsPerPage + index);
              return (
                <Link key={post.id} href={`/community/post/${post.id}`}>
                  <Card 
                    className="p-2.5 hover-elevate cursor-pointer"
                    data-testid={`card-post-${post.id}`}
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-8 shrink-0 text-center text-sm text-muted-foreground font-medium flex items-center justify-center">
                        {post.isPinned ? (
                          <Pin className="w-4 h-4 text-yellow-600" />
                        ) : (
                          postNumber
                        )}
                      </div>
                      {post.coverImage && (
                        <img 
                          src={post.coverImage} 
                          alt={post.title}
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {post.isPinned && (
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                              고정
                            </Badge>
                          )}
                          <h3 className="font-semibold text-[#1A1A1A] dark:text-white line-clamp-1 flex-1">
                            {post.title}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{getDisplayAuthorName(post)} {formatDate(post.createdAt)}</span>
                          <span>조회 {post.viewCount} 댓글 {commentCounts[post.id] || 0}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button
              variant="outline"
              size="icon"
              className="border-0"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground px-3">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="border-0"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              data-testid="button-next-page"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </main>

      {/* 플로팅 글쓰기 버튼 */}
      {isAuthenticated && (
        <Link href={`/community/${category}/write`}>
          <button
            className="fixed bottom-20 right-6 w-14 h-14 rounded-full bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg flex items-center justify-center transition-colors z-50"
            data-testid="button-write-post-floating"
          >
            <PenSquare className="w-6 h-6" />
          </button>
        </Link>
      )}
    </div>
  );
}
