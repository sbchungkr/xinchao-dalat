import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/hooks/use-auth";
import { PremiumInlineGate } from "@/components/premium-member-gate";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { 
  ArrowLeft, Pin, Eye, Clock, Edit, Trash2, User,
  MessageSquare, ShoppingBag, Home, Store, 
  GraduationCap, PartyPopper, 
  UsersRound, Users2, HelpCircle,
  Reply, Send, CornerDownRight, Loader2, Shield, X,
  Plane, Carrot
} from "lucide-react";
import { GoogleMapLinkCard, extractGoogleMapUrls } from "@/components/google-map-link-card";

const communityLabels: Record<string, string> = {
  free: "자유게시판",
  travel: "여행정보",
  shopping: "쇼핑정보",
  living: "생활정보",
  learning: "어학/학습",
  festival: "축제/이벤트",
  companion: "동행/모임",
  fleamarket: "당근마트",
  qna: "묻고답하기",
};

const categoryIcons: Record<string, typeof MessageSquare> = {
  free: MessageSquare,
  travel: Plane,
  shopping: ShoppingBag,
  living: Home,
  learning: GraduationCap,
  festival: PartyPopper,
  companion: Users2,
  fleamarket: Carrot,
  qna: HelpCircle,
};

interface CommunityPost {
  id: string;
  postNumber?: number;
  category: string;
  title: string;
  content?: string;
  coverImage?: string;
  images?: string[];
  authorId: string;
  authorName: string;
  authorRole?: string;
  isPinned: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  fleamarketType?: string;
  isCompleted?: boolean;
}

interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  authorId: string;
  authorName: string;
  authorRole?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

function PostContentWithMaps({ content, contentRef }: { content: string; contentRef: React.RefObject<HTMLDivElement> }) {
  const { sanitizedContent, googleMapUrls } = useMemo(() => {
    const sanitized = content
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/on\w+="[^"]*"/gi, '')
      .replace(/javascript:/gi, '');
    
    const urls = extractGoogleMapUrls(sanitized);
    
    let processedContent = sanitized;
    urls.forEach((url, index) => {
      const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // 구글맵 링크가 포함된 <p> 태그 전체를 플레이스홀더로 교체
      const pWithLinkPattern = new RegExp(`<p[^>]*>\\s*<a[^>]*href=["']${escapedUrl}["'][^>]*>[^<]*</a>\\s*</p>`, 'gi');
      processedContent = processedContent.replace(pWithLinkPattern, `<!--GOOGLE_MAP_${index}-->`);
      // 남은 링크 태그도 교체
      const linkPattern = new RegExp(`<a[^>]*href=["']${escapedUrl}["'][^>]*>.*?</a>`, 'gi');
      processedContent = processedContent.replace(linkPattern, `<!--GOOGLE_MAP_${index}-->`);
      // 순수 URL도 교체
      processedContent = processedContent.replace(new RegExp(escapedUrl, 'g'), `<!--GOOGLE_MAP_${index}-->`);
    });
    
    // 구글맵 플레이스홀더만 있는 빈 <p> 태그 정리
    processedContent = processedContent.replace(/<p[^>]*>\s*(<!--GOOGLE_MAP_\d+-->)\s*<\/p>/gi, '$1');
    
    return { sanitizedContent: processedContent, googleMapUrls: urls };
  }, [content]);

  const contentParts = useMemo(() => {
    const parts: { type: 'html' | 'map'; content: string; mapIndex?: number }[] = [];
    let remaining = sanitizedContent;
    let match;
    const mapPattern = /<!--GOOGLE_MAP_(\d+)-->/g;
    let lastIndex = 0;

    while ((match = mapPattern.exec(sanitizedContent)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: 'html', content: sanitizedContent.slice(lastIndex, match.index) });
      }
      parts.push({ type: 'map', content: '', mapIndex: parseInt(match[1]) });
      lastIndex = mapPattern.lastIndex;
    }

    if (lastIndex < sanitizedContent.length) {
      parts.push({ type: 'html', content: sanitizedContent.slice(lastIndex) });
    }

    return parts;
  }, [sanitizedContent]);

  // 구글맵 플레이스홀더만 있거나 완전히 비어있는 경우만 true 반환
  // 사용자가 의도적으로 넣은 빈 줄(<p><br></p> 등)은 유지
  const isEmptyHtml = (html: string) => {
    const trimmed = html.trim();
    // 완전히 빈 문자열
    if (trimmed === '') return true;
    // 구글맵 플레이스홀더만 있는 경우
    if (/^<!--GOOGLE_MAP_\d+-->$/.test(trimmed)) return true;
    return false;
  };

  return (
    <div ref={contentRef} className="text-[#1D1D1F] dark:text-[#F5F5F7]">
      {contentParts.map((part, index) => {
        if (part.type === 'map' && part.mapIndex !== undefined && googleMapUrls[part.mapIndex]) {
          return <GoogleMapLinkCard key={`map-${index}`} url={googleMapUrls[part.mapIndex]} />;
        }
        if (isEmptyHtml(part.content)) {
          return null;
        }
        return (
          <div
            key={`html-${index}`}
            className="prose prose-base dark:prose-invert max-w-none text-[16px] leading-7"
            style={{ fontFamily: "'Noto Sans KR', sans-serif" }}
            dangerouslySetInnerHTML={{ __html: part.content }}
          />
        );
      })}
    </div>
  );
}

export default function CommunityPostDetail() {
  const { category, postNumber } = useParams<{ category: string; postNumber: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  const { data: post, isLoading } = useQuery<CommunityPost>({
    queryKey: ["/api/community", category, postNumber],
    queryFn: async () => {
      const res = await fetch(`/api/community/${category}/${postNumber}`);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    },
    enabled: !!category && !!postNumber,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/community/posts/${post?.id}`);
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

  // Comments query
  const { data: comments = [], isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["/api/community/posts", post?.id, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/community/posts/${post?.id}/comments`);
      if (!res.ok) throw new Error("Failed to load comments");
      return res.json();
    },
    enabled: !!post?.id,
  });

  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const res = await apiRequest("POST", `/api/community/posts/${post?.id}/comments`, { content, parentId });
      if (!res.ok) throw new Error("Failed to create comment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", post?.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/comments/counts"] });
      setCommentText("");
      setReplyingTo(null);
      setReplyText("");
      toast({ title: "댓글이 등록되었습니다" });
    },
    onError: () => {
      toast({ title: "댓글 등록 실패", variant: "destructive" });
    },
  });

  // Update comment mutation
  const updateCommentMutation = useMutation({
    mutationFn: async ({ commentId, content }: { commentId: string; content: string }) => {
      const res = await apiRequest("PATCH", `/api/community/comments/${commentId}`, { content });
      if (!res.ok) throw new Error("Failed to update comment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", post?.id, "comments"] });
      setEditingCommentId(null);
      setEditingText("");
      toast({ title: "댓글이 수정되었습니다" });
    },
    onError: () => {
      toast({ title: "댓글 수정 실패", variant: "destructive" });
    },
  });

  // Delete comment mutation
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      const res = await apiRequest("DELETE", `/api/community/comments/${commentId}`);
      if (!res.ok) throw new Error("Failed to delete comment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", post?.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts/summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/comments/counts"] });
      toast({ title: "댓글이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "댓글 삭제 실패", variant: "destructive" });
    },
  });

  // Toggle completion status mutation (for fleamarket posts)
  const toggleCompletionMutation = useMutation({
    mutationFn: async (isCompleted: boolean) => {
      const res = await apiRequest("PATCH", `/api/community/posts/${post?.id}/complete`, { isCompleted });
      if (!res.ok) throw new Error("Failed to toggle completion");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community", category, postNumber] });
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      toast({ title: post?.isCompleted ? "거래완료 취소되었습니다" : "거래완료로 표시되었습니다" });
    },
    onError: () => {
      toast({ title: "상태 변경 실패", variant: "destructive" });
    },
  });

  const handleDelete = () => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      deleteMutation.mutate();
    }
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    createCommentMutation.mutate({ content: commentText.trim() });
  };

  const handleSubmitReply = (parentId: string) => {
    if (!replyText.trim()) return;
    createCommentMutation.mutate({ content: replyText.trim(), parentId });
  };

  const handleEditComment = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.content);
  };

  const handleSaveEdit = (commentId: string) => {
    if (!editingText.trim()) return;
    updateCommentMutation.mutate({ commentId, content: editingText.trim() });
  };

  const handleDeleteComment = (commentId: string) => {
    if (window.confirm("댓글을 삭제하시겠습니까?")) {
      deleteCommentMutation.mutate(commentId);
    }
  };

  useEffect(() => {
    if (contentRef.current) {
      const images = contentRef.current.querySelectorAll('img');
      images.forEach((img) => {
        img.style.cursor = 'pointer';
        img.onclick = () => {
          setSelectedImage(img.src);
          setZoomLevel(1);
        };
      });
    }
  }, [post?.content]);

  useEffect(() => {
    if (selectedImage) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedImage]);

  const closeImageModal = () => {
    setSelectedImage(null);
    setZoomLevel(1);
  };

  const initialPinchDistance = useRef<number | null>(null);
  const initialZoom = useRef<number>(1);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      initialPinchDistance.current = distance;
      initialZoom.current = zoomLevel;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && initialPinchDistance.current !== null) {
      const distance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scale = distance / initialPinchDistance.current;
      const newZoom = Math.min(Math.max(initialZoom.current * scale, 1), 4);
      setZoomLevel(newZoom);
    }
  };

  const handleTouchEnd = () => {
    initialPinchDistance.current = null;
  };

  // Organize comments into tree structure
  const topLevelComments = comments.filter(c => !c.parentId);
  const getReplies = (parentId: string) => comments.filter(c => c.parentId === parentId);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}.${month}.${day} ${hour}:${minute}`;
  };

  const getDisplayAuthorName = (authorRole?: string, authorName?: string) => {
    if (authorRole === 'admin' || authorRole === 'subadmin' || authorRole === 'sub_admin') {
      return '관리자';
    }
    return authorName || '';
  };

  const categoryLabel = communityLabels[post?.category || ""] || "게시판";
  const CategoryIcon = categoryIcons[post?.category || ""] || MessageSquare;
  const isOwner = user?.id === post?.authorId;
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  const canEdit = isOwner || isAdmin;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214]">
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
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214]">
      <PageHeader 
        title={categoryLabel}
        showBack
        onBack={() => navigate(`/community/${post.category}`)}
      />
      
      <main className="container mx-auto px-4 py-5 max-w-4xl">
        <Card className="rounded-[24px] border border-white/70 dark:border-white/5 bg-white/95 dark:bg-[#1C1C1E] px-4 py-5 md:px-6 md:py-6 shadow-[0_12px_34px_rgba(0,0,0,0.06)]">
          <div className="flex items-start gap-3 mb-2">
            <h1 className="text-[24px] md:text-[30px] font-semibold leading-tight tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7] flex-1">
              {post.title}
            </h1>
            {post.isPinned && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                <Pin className="w-3 h-3 mr-1" />
                고정
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-[13px] text-[#86868B] dark:text-[#A1A1A6] mb-4">
            <span className="flex items-center gap-1">
              {getDisplayAuthorName(post.authorRole, post.authorName)}
              {' '}{formatDate(post.createdAt)}
            </span>
            <span>조회 {post.viewCount} 댓글 {comments.length}</span>
          </div>

          <div className="border-t border-[#E5E5EA] dark:border-white/10 pt-4 mb-3">
            {/* Fleamarket type badge and completion status */}
            {post.category === "fleamarket" && (
              <div className="flex items-center gap-2 mb-3">
                {post.isCompleted ? (
                  <Badge variant="secondary" className="bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                    거래완료
                  </Badge>
                ) : post.fleamarketType && (
                  <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${
                    post.fleamarketType === "free_share" 
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : post.fleamarketType === "sell"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                  }`}>
                    {post.fleamarketType === "free_share" ? "무료나눔" : post.fleamarketType === "sell" ? "판매" : "구매"}
                  </Badge>
                )}
              </div>
            )}
            
            {canEdit && (
              <div className="flex items-center justify-end gap-0 mb-3 -mr-1">
                {/* 거래완료 버튼 - 콩마켓 카테고리에서만 표시 */}
                {post.category === "fleamarket" && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={`border-0 gap-0.5 h-7 px-1.5 ${
                      post.isCompleted 
                        ? "text-gray-500" 
                        : "text-green-600 hover:text-green-700"
                    }`}
                    onClick={() => toggleCompletionMutation.mutate(!post.isCompleted)}
                    disabled={toggleCompletionMutation.isPending}
                    data-testid="button-toggle-completion"
                  >
                    {toggleCompletionMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : post.isCompleted ? (
                      <>거래완료 취소</>
                    ) : (
                      <>거래완료</>
                    )}
                  </Button>
                )}
                <Link href={`/community/${post.category}/edit/${post.postNumber}`}>
                  <Button variant="ghost" size="sm" className="border-0 gap-0.5 h-7 px-1.5" data-testid="button-edit-post">
                    <Edit className="w-3.5 h-3.5" />
                    수정
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="border-0 gap-0.5 h-7 px-1.5 text-red-500 hover:text-red-600"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  삭제
                </Button>
              </div>
            )}

            {post.content && (
            <PostContentWithMaps content={post.content} contentRef={contentRef} />
          )}
          <style>{`
            .prose p { margin: 0.65em 0; min-height: 1.5em; }
            .prose br { display: block; content: ""; }
            .prose img { max-width: 100%; height: auto; border-radius: 0.875rem; margin: 0.75rem 0; }
          `}</style>

          {post.images && post.images.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4">
                {post.images.map((img, idx) => (
                  <img 
                    key={idx}
                    src={img}
                    alt={`이미지 ${idx + 1}`}
                    className="w-full h-32 object-cover rounded-[14px] cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => { setSelectedImage(img); setZoomLevel(1); }}
                    data-testid={`image-${idx}`}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Comments Section */}
        <Card className="rounded-[24px] border border-white/70 dark:border-white/5 bg-white/95 dark:bg-[#1C1C1E] p-4 md:p-5 mt-4 shadow-[0_12px_34px_rgba(0,0,0,0.05)]">
          <h3 className="text-[20px] font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7] mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            댓글 ({comments.length})
          </h3>

          {/* Comment Input */}
          <PremiumInlineGate label="댓글 작성은 씬짜오 달랏 회원만 가능합니다.">
          {isAuthenticated ? (
            <div className="mb-3">
              <Textarea
                placeholder="댓글을 입력하세요..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mb-2 resize-none rounded-[16px] border-0 bg-[#F5F5F7] dark:bg-[#2C2C2E]"
                rows={3}
                data-testid="input-comment"
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitComment}
                  disabled={!commentText.trim() || createCommentMutation.isPending}
                  className="border-0 gap-1 rounded-[14px] bg-[#1E3A5F] hover:bg-[#2C4A6F] text-white"
                  data-testid="button-submit-comment"
                >
                  {createCommentMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  댓글 작성
                </Button>
              </div>
            </div>
          ) : null}
          </PremiumInlineGate>

          {/* Comments List */}
          {commentsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              첫 번째 댓글을 작성해보세요
            </div>
          ) : (
            <div className="space-y-2">
              {topLevelComments.map((comment) => (
                <div key={comment.id} className="border-b border-[#E5E5EA] dark:border-white/10 pb-3 last:border-0 last:pb-0">
                  {/* Comment */}
                  <div className="flex gap-2">
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-medium text-sm">{getDisplayAuthorName(comment.authorRole, comment.authorName)}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                      {editingCommentId === comment.id ? (
                        <div className="mt-2">
                          <Textarea
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="mb-2 resize-none"
                            rows={2}
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleSaveEdit(comment.id)}
                              disabled={updateCommentMutation.isPending}
                              className="border-0"
                            >
                              저장
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingCommentId(null)}
                              className="border-0"
                            >
                              취소
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {isAuthenticated && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-5 px-1.5 text-xs border-0"
                                onClick={() => {
                                  setReplyingTo(comment.id);
                                  setReplyText("");
                                }}
                                data-testid={`button-reply-${comment.id}`}
                              >
                                <Reply className="w-3 h-3 mr-0.5" />
                                답글
                              </Button>
                            )}
                            {user?.id === comment.authorId && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-1.5 text-xs border-0"
                                  onClick={() => handleEditComment(comment)}
                                >
                                  <Edit className="w-3 h-3 mr-0.5" />
                                  수정
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-1.5 text-xs text-red-500 border-0"
                                  onClick={() => handleDeleteComment(comment.id)}
                                >
                                  <Trash2 className="w-3 h-3 mr-0.5" />
                                  삭제
                                </Button>
                              </>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Reply Form */}
                  {replyingTo === comment.id && (
                    <div className="ml-9 mt-2">
                      <Textarea
                        placeholder="답글을 입력하세요..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="mb-2 resize-none"
                        rows={2}
                        data-testid="input-reply"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSubmitReply(comment.id)}
                          disabled={!replyText.trim() || createCommentMutation.isPending}
                          className="border-0 gap-1 bg-[#1E3A5F] hover:bg-[#2C4A6F] text-white"
                          data-testid="button-submit-reply"
                        >
                          {createCommentMutation.isPending ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                          답글 작성
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setReplyingTo(null)}
                          className="border-0"
                        >
                          취소
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Replies */}
                  {getReplies(comment.id).map((reply) => (
                    <div key={reply.id} className="ml-9 mt-1.5 flex gap-2">
                      <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="w-3 h-3 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium text-sm">{getDisplayAuthorName(reply.authorRole, reply.authorName)}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(reply.createdAt)}
                          </span>
                        </div>
                        {editingCommentId === reply.id ? (
                          <div className="mt-1">
                            <Textarea
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="mb-1.5 resize-none"
                              rows={2}
                            />
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                onClick={() => handleSaveEdit(reply.id)}
                                disabled={updateCommentMutation.isPending}
                                className="border-0"
                              >
                                저장
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingCommentId(null)}
                                className="border-0"
                              >
                                취소
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
                            {user?.id === reply.authorId && (
                              <div className="flex items-center gap-1 mt-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-1.5 text-xs border-0"
                                  onClick={() => handleEditComment(reply)}
                                >
                                  <Edit className="w-3 h-3 mr-0.5" />
                                  수정
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-5 px-1.5 text-xs text-red-500 border-0"
                                  onClick={() => handleDeleteComment(reply.id)}
                                >
                                  <Trash2 className="w-3 h-3 mr-0.5" />
                                  삭제
                                </Button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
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

      {selectedImage && createPortal(
        <div 
          className="fixed inset-0 bg-black flex items-center justify-center"
          style={{ zIndex: 99999, width: '100vw', height: '100vh', position: 'fixed', top: 0, left: 0 }}
          data-testid="image-modal-overlay"
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-white bg-white/20 hover:bg-white/30 rounded-full"
            style={{ zIndex: 100000 }}
            onClick={closeImageModal}
            data-testid="button-close-image-modal"
          >
            <X className="w-6 h-6" />
          </button>
          <div 
            className="w-full h-full overflow-auto touch-pan-x touch-pan-y scrollbar-hide"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            onClick={closeImageModal}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div 
              className="min-w-full min-h-full flex items-center justify-center p-4"
              style={{ 
                width: zoomLevel > 1 ? `${zoomLevel * 100}%` : '100%',
                height: zoomLevel > 1 ? `${zoomLevel * 100}%` : '100%'
              }}
            >
              <img
                src={selectedImage}
                alt="확대 이미지"
                className="max-w-full max-h-full object-contain transition-transform duration-100"
                style={{ 
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center'
                }}
                draggable={false}
                onClick={(e) => e.stopPropagation()}
                data-testid="modal-image"
              />
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

function formatRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "방금 전";
  if (diffMin < 60) return `${diffMin}분 전`;
  if (diffHour < 24) return `${diffHour}시간 전`;
  if (diffDay < 7) return `${diffDay}일 전`;
  
  return date.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}
