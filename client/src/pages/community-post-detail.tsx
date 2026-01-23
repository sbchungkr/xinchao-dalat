import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, Pin, Eye, Clock, Edit, Trash2, User,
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
  isPinned: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function CommunityPostDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: post, isLoading } = useQuery<CommunityPost>({
    queryKey: ["/api/community/posts", id],
    queryFn: async () => {
      const res = await fetch(`/api/community/posts/${id}`);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/community/posts/${id}`);
      if (!res.ok) throw new Error("Failed to delete");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "게시글이 삭제되었습니다" });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      navigate(`/community/${post?.category || "free"}`);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const handleDelete = () => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      deleteMutation.mutate();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const categoryLabel = communityLabels[post?.category || ""] || "게시판";
  const CategoryIcon = categoryIcons[post?.category || ""] || MessageSquare;
  const isOwner = user?.id === post?.authorId;
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  const canEdit = isOwner || isAdmin;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
        <PageHeader title="게시글" showBack onBack={() => navigate("/premium")} />
        <main className="container mx-auto px-4 py-8 text-center">
          <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">게시글을 찾을 수 없습니다</p>
          <Link href="/premium">
            <Button variant="outline" className="border-0 mt-4">돌아가기</Button>
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
      <PageHeader 
        title={categoryLabel}
        showBack
        onBack={() => navigate(`/community/${post.category}`)}
      />
      
      <main className="container mx-auto px-4 py-4 max-w-4xl">
        <Card className="p-4 md:p-6">
          <div className="flex items-center gap-2 mb-3">
            <Link href={`/community/${post.category}`}>
              <Badge variant="secondary" className="cursor-pointer hover-elevate">
                <CategoryIcon className="w-3 h-3 mr-1" />
                {categoryLabel}
              </Badge>
            </Link>
            {post.isPinned && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                <Pin className="w-3 h-3 mr-1" />
                고정
              </Badge>
            )}
          </div>

          <h1 className="text-xl md:text-2xl font-bold text-[#1A1A1A] dark:text-white mb-3">
            {post.title}
          </h1>

          <div className="flex items-center justify-between border-b pb-3 mb-4">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {post.authorName}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {formatDate(post.createdAt)}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {post.viewCount}
              </span>
            </div>
            {canEdit && (
              <div className="flex items-center gap-2">
                <Link href={`/community/${post.category}/edit/${post.id}`}>
                  <Button variant="ghost" size="sm" className="border-0 gap-1" data-testid="button-edit-post">
                    <Edit className="w-4 h-4" />
                    수정
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="border-0 gap-1 text-red-500 hover:text-red-600"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-post"
                >
                  <Trash2 className="w-4 h-4" />
                  삭제
                </Button>
              </div>
            )}
          </div>

          {post.coverImage && (
            <img 
              src={post.coverImage} 
              alt={post.title}
              className="w-full max-h-96 object-cover rounded-lg mb-4"
            />
          )}

          {post.content && (
            <div 
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: post.content
                  .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                  .replace(/on\w+="[^"]*"/gi, '')
                  .replace(/javascript:/gi, '')
              }}
            />
          )}

          {post.images && post.images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4">
              {post.images.map((img, idx) => (
                <img 
                  key={idx}
                  src={img}
                  alt={`이미지 ${idx + 1}`}
                  className="w-full h-32 object-cover rounded-lg"
                />
              ))}
            </div>
          )}
        </Card>

        <div className="flex justify-center mt-6">
          <Link href={`/community/${post.category}`}>
            <Button variant="outline" className="border-0" data-testid="button-back-to-list">
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
