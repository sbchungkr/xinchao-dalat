import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Clock, Eye, Pin, Shield, ChevronRight, Megaphone } from "lucide-react";
import { Card } from "@/components/ui/card";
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

function getThumbnailUrl(imageUrl: string | undefined): string {
  if (!imageUrl) return "";
  if (!imageUrl.includes("/objects/uploads/")) return imageUrl;
  const hasExtension = /\.[^./]+$/.test(imageUrl);
  if (hasExtension) {
    return imageUrl.replace(/(\.[^.]+)$/, "_thumb$1");
  } else {
    return `${imageUrl}_thumb`;
  }
}

export default function PartnerBoard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [offset, setOffset] = useState(0);
  const limit = 20;

  const { data, isLoading, error } = useQuery<{ posts: PartnerBoardPost[], total: number }>({
    queryKey: [`/api/partner-board/posts?limit=${limit}&offset=${offset}`],
    enabled: !!user && (user.role === 'business' || user.role === 'admin' || user.role === 'subadmin'),
  });

  const posts = data?.posts || [];
  const total = data?.total || 0;

  const handleBack = () => {
    setLocation('/');
  };

  const handlePostClick = (postId: string) => {
    setLocation(`/partner-board/${postId}`);
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'yyyy.MM.dd HH:mm', { locale: ko });
  };

  const extractTextPreview = (content: string | undefined) => {
    if (!content) return "";
    const text = content.replace(/<[^>]*>/g, '');
    return text.length > 100 ? text.substring(0, 100) + "..." : text;
  };

  if (!user || (user.role !== 'business' && user.role !== 'admin' && user.role !== 'subadmin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Megaphone className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">접근 권한이 없습니다</h2>
          <p className="text-muted-foreground">사업자 회원만 이용 가능한 게시판입니다.</p>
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
          <h1 className="flex-1 text-center text-lg font-bold">파트너 공지</h1>
          <div className="w-9" />
        </div>
      </header>

      <main className="p-4 pb-20">
        <div className="mb-4 p-3 bg-[#1E3A5F]/10 dark:bg-[#1E3A5F]/20 rounded-lg">
          <p className="text-sm text-[#1E3A5F] dark:text-[#5B7AA2]">
            사업자 회원을 위한 공지사항 및 소식을 확인하세요.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </Card>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-destructive">게시글을 불러오는데 실패했습니다.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-10">
            <Megaphone className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">아직 등록된 공지가 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <Card
                key={post.id}
                onClick={() => handlePostClick(post.id)}
                className="p-4 cursor-pointer hover-elevate transition-all"
                data-testid={`card-post-${post.id}`}
              >
                <div className="flex gap-3">
                  {post.coverImage && (
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={getThumbnailUrl(post.coverImage)}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = post.coverImage!;
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {post.isPinned && (
                        <Badge variant="outline" className="text-xs px-1.5 py-0 text-[#1E3A5F] border-[#1E3A5F]">
                          <Pin className="w-3 h-3 mr-0.5" />
                          고정
                        </Badge>
                      )}
                      <Badge className="text-xs px-1.5 py-0 bg-red-500/10 text-red-600 dark:text-red-400 border-0">
                        <Shield className="w-3 h-3 mr-0.5" />
                        관리자
                      </Badge>
                    </div>
                    <h3 className="font-medium text-foreground line-clamp-2 mb-1">
                      {post.title}
                    </h3>
                    {!post.coverImage && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {extractTextPreview(post.content)}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(post.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.viewCount}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground self-center flex-shrink-0" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {total > limit && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setOffset(Math.max(0, offset - limit))}
              disabled={offset === 0}
              className="px-4 py-2 text-sm border-0 rounded-lg bg-muted disabled:opacity-50"
            >
              이전
            </button>
            <span className="px-4 py-2 text-sm text-muted-foreground">
              {Math.floor(offset / limit) + 1} / {Math.ceil(total / limit)}
            </span>
            <button
              onClick={() => setOffset(offset + limit)}
              disabled={offset + limit >= total}
              className="px-4 py-2 text-sm border-0 rounded-lg bg-muted disabled:opacity-50"
            >
              다음
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
