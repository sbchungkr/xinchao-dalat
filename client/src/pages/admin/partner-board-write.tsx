import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Save, Pin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AdminLayout from "./admin-layout";
import { TipTapEditor } from "@/components/tiptap-editor";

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

export default function PartnerBoardWrite() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditMode = !!id;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  const { data: existingPost, isLoading: isLoadingPost } = useQuery<PartnerBoardPost>({
    queryKey: ['/api/partner-board/posts', id],
    enabled: isEditMode,
  });

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setContent(existingPost.content || "");
      setIsPinned(existingPost.isPinned);
    }
  }, [existingPost]);

  const extractFirstImage = (htmlContent: string): string | undefined => {
    const imgMatch = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/);
    return imgMatch ? imgMatch[1] : undefined;
  };

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; coverImage?: string; isPinned: boolean }) => {
      return apiRequest("POST", "/api/admin/partner-board/posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partner-board/posts"] });
      toast({ title: "작성 완료", description: "파트너 공지가 등록되었습니다." });
      setLocation("/admin/business-registrations");
    },
    onError: () => {
      toast({ title: "작성 실패", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; coverImage?: string; isPinned: boolean }) => {
      return apiRequest("PATCH", `/api/admin/partner-board/posts/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/partner-board/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-board/posts", id] });
      toast({ title: "수정 완료", description: "파트너 공지가 수정되었습니다." });
      setLocation("/admin/business-registrations");
    },
    onError: () => {
      toast({ title: "수정 실패", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "제목을 입력해주세요", variant: "destructive" });
      return;
    }

    const coverImage = extractFirstImage(content);
    const data = { title: title.trim(), content, coverImage, isPinned };

    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleBack = () => {
    setLocation("/admin/business-registrations");
  };

  if (isEditMode && isLoadingPost) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="p-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">
            {isEditMode ? "파트너 공지 수정" : "파트너 공지 작성"}
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="p-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">제목</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="공지 제목을 입력하세요"
                data-testid="input-title"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">내용</label>
              <TipTapEditor
                content={content}
                onChange={setContent}
                placeholder="공지 내용을 입력하세요..."
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="isPinned"
                checked={isPinned}
                onCheckedChange={(checked) => setIsPinned(checked === true)}
              />
              <label htmlFor="isPinned" className="text-sm flex items-center gap-1 cursor-pointer">
                <Pin className="w-4 h-4" />
                상단 고정
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
              >
                취소
              </Button>
              <Button
                type="submit"
                className="bg-[#1E3A5F] hover:bg-[#2A4A6F] text-white border-0"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-submit"
              >
                <Save className="w-4 h-4 mr-1" />
                {isEditMode ? "수정" : "작성"}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </AdminLayout>
  );
}
