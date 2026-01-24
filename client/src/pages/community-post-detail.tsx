import { useParams, Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/hooks/use-auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { 
  ArrowLeft, Pin, Eye, Clock, Edit, Trash2, User,
  MessageSquare, Palmtree, ShoppingBag, Home, Store, 
  Dumbbell, HeartPulse, GraduationCap, PartyPopper, 
  Wallet, Scale, Building, UsersRound, Wine,
  Reply, Send, CornerDownRight, Loader2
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

interface Comment {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  authorId: string;
  authorName: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function CommunityPostDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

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

  // Comments query
  const { data: comments = [], isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["/api/community/posts", id, "comments"],
    queryFn: async () => {
      const res = await fetch(`/api/community/posts/${id}/comments`);
      if (!res.ok) throw new Error("Failed to load comments");
      return res.json();
    },
    enabled: !!id,
  });

  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const res = await apiRequest("POST", `/api/community/posts/${id}/comments`, { content, parentId });
      if (!res.ok) throw new Error("Failed to create comment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id, "comments"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id, "comments"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts", id, "comments"] });
      toast({ title: "댓글이 삭제되었습니다" });
    },
    onError: () => {
      toast({ title: "댓글 삭제 실패", variant: "destructive" });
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

  // Organize comments into tree structure
  const topLevelComments = comments.filter(c => !c.parentId);
  const getReplies = (parentId: string) => comments.filter(c => c.parentId === parentId);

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

        {/* Comments Section */}
        <Card className="p-4 md:p-6 mt-4">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            댓글 ({comments.length})
          </h3>

          {/* Comment Input */}
          {isAuthenticated ? (
            <div className="mb-6">
              <Textarea
                placeholder="댓글을 입력하세요..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mb-2 resize-none"
                rows={3}
                data-testid="input-comment"
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitComment}
                  disabled={!commentText.trim() || createCommentMutation.isPending}
                  className="border-0 gap-1 bg-[#1E3A5F] hover:bg-[#2C4A6F] text-white"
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
          ) : (
            <div className="mb-6 p-4 bg-muted rounded-lg text-center text-sm text-muted-foreground">
              댓글을 작성하려면 로그인이 필요합니다
            </div>
          )}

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
            <div className="space-y-4">
              {topLevelComments.map((comment) => (
                <div key={comment.id} className="border-b pb-4 last:border-0 last:pb-0">
                  {/* Comment */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{comment.authorName}</span>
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
                          <div className="flex items-center gap-2 mt-2">
                            {isAuthenticated && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-xs border-0"
                                onClick={() => {
                                  setReplyingTo(comment.id);
                                  setReplyText("");
                                }}
                                data-testid={`button-reply-${comment.id}`}
                              >
                                <Reply className="w-3 h-3 mr-1" />
                                답글
                              </Button>
                            )}
                            {(user?.id === comment.authorId || user?.role === "admin" || user?.role === "subadmin") && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs border-0"
                                  onClick={() => handleEditComment(comment)}
                                >
                                  <Edit className="w-3 h-3 mr-1" />
                                  수정
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs text-red-500 border-0"
                                  onClick={() => handleDeleteComment(comment.id)}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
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
                    <div className="ml-11 mt-3">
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
                    <div key={reply.id} className="ml-11 mt-3 flex gap-3">
                      <CornerDownRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                      <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="w-3 h-3 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{reply.authorName}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(reply.createdAt)}
                          </span>
                        </div>
                        {editingCommentId === reply.id ? (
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
                            {(user?.id === reply.authorId || user?.role === "admin" || user?.role === "subadmin") && (
                              <div className="flex items-center gap-2 mt-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs border-0"
                                  onClick={() => handleEditComment(reply)}
                                >
                                  <Edit className="w-3 h-3 mr-1" />
                                  수정
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs text-red-500 border-0"
                                  onClick={() => handleDeleteComment(reply.id)}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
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
