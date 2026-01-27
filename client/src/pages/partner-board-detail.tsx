import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Clock, Eye, Shield, Pin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface PartnerBoardPost {
  id: string;
  title: string;
  content?: string;
  coverImage?: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  isPinned: boolean;
  isActive: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function PartnerBoardDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: post, isLoading, error } = useQuery<PartnerBoardPost>({
    queryKey: [`/api/partner-board/posts/${id}`],
    enabled: !!id && !!user && (user.role === 'business' || user.role === 'admin' || user.role === 'subadmin'),
  });

  const handleBack = () => {
    setLocation('/partner-board');
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'yyyy.MM.dd HH:mm', { locale: ko });
  };

  if (!user || (user.role !== 'business' && user.role !== 'admin' && user.role !== 'subadmin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">접근 권한이 없습니다.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-[#1E3A5F] text-white">
          <div className="flex items-center h-14 px-4">
            <button onClick={handleBack} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="flex-1 text-center text-lg font-bold">로딩 중...</h1>
            <div className="w-9" />
          </div>
        </header>
        <div className="p-4">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/2" />
            <div className="h-40 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 bg-[#1E3A5F] text-white">
          <div className="flex items-center h-14 px-4">
            <button onClick={handleBack} className="p-2 -ml-2">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="flex-1 text-center text-lg font-bold">오류</h1>
            <div className="w-9" />
          </div>
        </header>
        <div className="p-4 text-center">
          <p className="text-destructive">게시글을 불러오는데 실패했습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-[#1E3A5F] text-white">
        <div className="flex items-center h-14 px-4">
          <button
            onClick={handleBack}
            className="p-2 -ml-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="flex-1 text-center text-lg font-bold truncate px-2">
            파트너 공지
          </h1>
          <div className="w-9" />
        </div>
      </header>

      <main className="p-4 pb-20">
        <article>
          <div className="flex items-center gap-2 mb-3">
            {post.isPinned && (
              <Badge variant="outline" className="text-xs px-1.5 py-0.5 text-[#1E3A5F] border-[#1E3A5F]">
                <Pin className="w-3 h-3 mr-0.5" />
                고정
              </Badge>
            )}
            <Badge className="text-xs px-1.5 py-0.5 bg-red-500/10 text-red-600 dark:text-red-400 border-0">
              <Shield className="w-3 h-3 mr-0.5" />
              관리자
            </Badge>
          </div>

          <h1 className="text-xl font-bold text-foreground mb-3" data-testid="text-post-title">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6 pb-4 border-b">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatDate(post.createdAt)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              조회 {post.viewCount}
            </span>
          </div>

          {post.coverImage && (
            <div className="mb-6">
              <img
                src={post.coverImage}
                alt=""
                className="w-full rounded-lg"
              />
            </div>
          )}

          <div 
            className="prose prose-sm dark:prose-invert max-w-none"
            style={{ fontFamily: "'Noto Sans KR', sans-serif" }}
            dangerouslySetInnerHTML={{ __html: post.content || "" }}
          />
        </article>
      </main>
    </div>
  );
}
