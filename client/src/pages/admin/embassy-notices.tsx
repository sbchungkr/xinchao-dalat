import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { 
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Pin,
  PinOff,
  Building2,
  Landmark,
  Calendar,
  Eye,
  EyeOff
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EmbassyNotice {
  id: string;
  title: string;
  source: string;
  originalUrl: string;
  publishedAt: string;
  isPinned: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const sourceLabels: Record<string, { label: string; icon: typeof Building2 }> = {
  embassy: { label: "주 베트남 대사관", icon: Landmark },
  consulate: { label: "주다낭총영사관", icon: Building2 },
};

export default function AdminEmbassyNotices() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<EmbassyNotice | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    source: "consulate",
    originalUrl: "",
    publishedAt: "",
    isPinned: false,
  });

  const { data: notices, isLoading } = useQuery<EmbassyNotice[]>({
    queryKey: ["/api/admin/embassy-notices"],
    queryFn: async () => {
      const response = await fetch("/api/admin/embassy-notices", { credentials: "include" });
      if (!response.ok) {
        return [];
      }
      return response.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: { id?: string; data: any }) => {
      const url = data.id 
        ? `/api/admin/embassy-notices/${data.id}` 
        : `/api/admin/embassy-notices`;
      const response = await fetch(url, {
        method: data.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data.data),
      });
      if (!response.ok) throw new Error("Failed to save");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      toast({ title: isCreating ? "공지가 등록되었습니다." : "공지가 수정되었습니다." });
      setEditDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({ title: "저장 실패", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/embassy-notices/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to delete");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      toast({ title: "공지가 삭제되었습니다." });
      setDeleteDialogOpen(false);
      setSelectedItem(null);
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const togglePinMutation = useMutation({
    mutationFn: async ({ id, isPinned }: { id: string; isPinned: boolean }) => {
      const response = await fetch(`/api/admin/embassy-notices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isPinned }),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      toast({ title: "상태가 변경되었습니다." });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await fetch(`/api/admin/embassy-notices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) throw new Error("Failed to update");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      toast({ title: "상태가 변경되었습니다." });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      source: "consulate",
      originalUrl: "",
      publishedAt: "",
      isPinned: false,
    });
    setSelectedItem(null);
    setIsCreating(false);
  };

  const handleCreate = () => {
    resetForm();
    setIsCreating(true);
    setEditDialogOpen(true);
  };

  const handleEdit = (item: EmbassyNotice) => {
    setSelectedItem(item);
    setIsCreating(false);
    setFormData({
      title: item.title,
      source: item.source,
      originalUrl: item.originalUrl,
      publishedAt: item.publishedAt.split("T")[0],
      isPinned: item.isPinned,
    });
    setEditDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.source || !formData.originalUrl || !formData.publishedAt) {
      toast({ title: "모든 필수 항목을 입력해주세요.", variant: "destructive" });
      return;
    }

    saveMutation.mutate({
      id: selectedItem?.id,
      data: formData,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <AdminLayout>
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">대사관/영사관 공지</h1>
            <p className="text-sm text-[#64748B]">외교부 공지사항을 관리합니다</p>
          </div>
          <Button onClick={handleCreate} className="border-0" data-testid="button-create-notice">
            <Plus className="w-4 h-4 mr-2" />
            공지 등록
          </Button>
        </div>

        <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <Landmark className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">외교부 해외안전여행정보</p>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                아래 링크에서 대사관/영사관 공지를 확인하고 필요한 내용을 등록하세요.
              </p>
              <a 
                href="https://overseas.mofa.go.kr/vn-danang-ko/brd/m_27026/list.do" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline mt-2"
              >
                외교부 사이트 열기
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </Card>

        {isLoading ? (
          <div className="text-center py-8 text-[#64748B]">로딩 중...</div>
        ) : notices && notices.length > 0 ? (
          <div className="space-y-3">
            {notices.map((notice) => {
              const SourceIcon = sourceLabels[notice.source]?.icon || Building2;
              return (
                <Card 
                  key={notice.id} 
                  className={`p-4 ${!notice.isActive ? 'opacity-50' : ''} ${notice.isPinned ? 'border-amber-300 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-900/10' : ''}`}
                  data-testid={`card-notice-${notice.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {notice.isPinned && (
                          <Pin className="w-4 h-4 text-amber-500" />
                        )}
                        <Badge 
                          variant="outline" 
                          className={notice.source === "embassy" 
                            ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700" 
                            : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700"
                          }
                        >
                          <SourceIcon className="w-3 h-3 mr-1" />
                          {sourceLabels[notice.source]?.label || notice.source}
                        </Badge>
                        {!notice.isActive && (
                          <Badge variant="secondary" className="text-xs">비활성</Badge>
                        )}
                      </div>
                      <h3 className="font-medium text-[#0F172A] dark:text-white truncate">
                        {notice.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1 text-xs text-[#64748B]">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(notice.publishedAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => togglePinMutation.mutate({ id: notice.id, isPinned: !notice.isPinned })}
                        title={notice.isPinned ? "고정 해제" : "상단 고정"}
                        className="border-0"
                        data-testid={`button-pin-${notice.id}`}
                      >
                        {notice.isPinned ? (
                          <PinOff className="w-4 h-4 text-amber-500" />
                        ) : (
                          <Pin className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => toggleActiveMutation.mutate({ id: notice.id, isActive: !notice.isActive })}
                        title={notice.isActive ? "비활성화" : "활성화"}
                        className="border-0"
                        data-testid={`button-toggle-active-${notice.id}`}
                      >
                        {notice.isActive ? (
                          <Eye className="w-4 h-4 text-green-500" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => window.open(notice.originalUrl, "_blank")}
                        title="원본 보기"
                        className="border-0"
                        data-testid={`button-view-${notice.id}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(notice)}
                        className="border-0"
                        data-testid={`button-edit-${notice.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setSelectedItem(notice);
                          setDeleteDialogOpen(true);
                        }}
                        className="border-0 text-red-500 hover:text-red-600"
                        data-testid={`button-delete-${notice.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Landmark className="w-12 h-12 mx-auto text-[#94A3B8] mb-3" />
            <p className="text-[#64748B]">등록된 공지가 없습니다</p>
            <p className="text-sm text-[#94A3B8] mt-1">위 링크에서 공지를 확인하고 등록해주세요</p>
          </Card>
        )}
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isCreating ? "공지 등록" : "공지 수정"}</DialogTitle>
            <DialogDescription>
              외교부 사이트에서 확인한 공지 정보를 입력하세요
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>출처 *</Label>
              <Select 
                value={formData.source} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, source: value }))}
              >
                <SelectTrigger data-testid="select-source">
                  <SelectValue placeholder="출처 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="embassy">주 베트남 대사관</SelectItem>
                  <SelectItem value="consulate">주다낭총영사관</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>제목 *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="공지 제목"
                data-testid="input-title"
              />
            </div>

            <div className="space-y-2">
              <Label>원본 링크 *</Label>
              <Input
                value={formData.originalUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, originalUrl: e.target.value }))}
                placeholder="https://overseas.mofa.go.kr/..."
                data-testid="input-url"
              />
            </div>

            <div className="space-y-2">
              <Label>게시일 *</Label>
              <Input
                type="date"
                value={formData.publishedAt}
                onChange={(e) => setFormData(prev => ({ ...prev, publishedAt: e.target.value }))}
                data-testid="input-date"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>상단 고정</Label>
              <Switch
                checked={formData.isPinned}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPinned: checked }))}
                data-testid="switch-pinned"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} className="border-0">
              취소
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saveMutation.isPending}
              className="border-0"
              data-testid="button-save"
            >
              {saveMutation.isPending ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>공지 삭제</DialogTitle>
            <DialogDescription>
              이 공지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-0">
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedItem && deleteMutation.mutate(selectedItem.id)}
              disabled={deleteMutation.isPending}
              className="border-0"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "삭제 중..." : "삭제"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
