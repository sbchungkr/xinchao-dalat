import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import AdminLayout from "./admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  AlertTriangle,
  AlertCircle,
  Info,
  PartyPopper,
  Eye,
  EyeOff
} from "lucide-react";
import type { Announcement } from "@shared/schema";

const typeOptions = [
  { value: "urgent", label: "긴급", icon: AlertTriangle, color: "bg-red-500" },
  { value: "warning", label: "주의", icon: AlertCircle, color: "bg-orange-500" },
  { value: "info", label: "안내", icon: Info, color: "bg-blue-500" },
  { value: "event", label: "이벤트", icon: PartyPopper, color: "bg-purple-500" },
];

const targetOptions = [
  { value: "all", label: "전체" },
  { value: "guest", label: "비회원" },
  { value: "general", label: "일반회원" },
  { value: "premium", label: "프리미엄회원" },
  { value: "business", label: "사업자회원" },
];

export default function AdminAnnouncements() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    imageUrl: "",
    linkUrl: "",
    linkText: "",
    type: "info",
    target: "all",
    startAt: "",
    endAt: "",
    priority: 0,
    isActive: true,
  });

  const { data: announcements, isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("/api/admin/announcements", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "공지가 생성되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 생성에 실패했습니다.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      return apiRequest(`/api/admin/announcements/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "공지가 수정되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 수정에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/admin/announcements/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      toast({ title: "공지가 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest(`/api/admin/announcements/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      imageUrl: "",
      linkUrl: "",
      linkText: "",
      type: "info",
      target: "all",
      startAt: "",
      endAt: "",
      priority: 0,
      isActive: true,
    });
    setEditingAnnouncement(null);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (announcement: Announcement) => {
    setEditingAnnouncement(announcement);
    setFormData({
      title: announcement.title,
      content: announcement.content || "",
      imageUrl: announcement.imageUrl || "",
      linkUrl: announcement.linkUrl || "",
      linkText: announcement.linkText || "",
      type: announcement.type,
      target: announcement.target,
      startAt: announcement.startAt ? new Date(announcement.startAt).toISOString().slice(0, 16) : "",
      endAt: announcement.endAt ? new Date(announcement.endAt).toISOString().slice(0, 16) : "",
      priority: announcement.priority,
      isActive: announcement.isActive,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast({ title: "제목을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (editingAnnouncement) {
      updateMutation.mutate({ id: editingAnnouncement.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("정말 삭제하시겠습니까?")) {
      deleteMutation.mutate(id);
    }
  };

  const getTypeInfo = (type: string) => {
    return typeOptions.find(t => t.value === type) || typeOptions[2];
  };

  const getTargetLabel = (target: string) => {
    return targetOptions.find(t => t.value === target)?.label || target;
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <AdminLayout>
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">공지 관리</h1>
            <p className="text-sm text-[#666666] dark:text-[#999999]">긴급공지 및 알림을 관리합니다</p>
          </div>
          <Button onClick={openCreateDialog} data-testid="button-create-announcement">
            <Plus className="w-4 h-4 mr-2" />
            새 공지
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-10">로딩 중...</div>
        ) : (
          <div className="space-y-3">
            {announcements?.map((announcement) => {
              const typeInfo = getTypeInfo(announcement.type);
              const TypeIcon = typeInfo.icon;
              
              return (
                <Card key={announcement.id} className={`${!announcement.isActive ? 'opacity-50' : ''}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      {announcement.imageUrl && (
                        <img 
                          src={announcement.imageUrl} 
                          alt={announcement.title}
                          className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge className={`${typeInfo.color} text-white`}>
                            <TypeIcon className="w-3 h-3 mr-1" />
                            {typeInfo.label}
                          </Badge>
                          <Badge variant="outline">{getTargetLabel(announcement.target)}</Badge>
                          {announcement.priority > 0 && (
                            <Badge variant="secondary">우선순위 {announcement.priority}</Badge>
                          )}
                        </div>
                        <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                          {announcement.title}
                        </h3>
                        {announcement.content && (
                          <p className="text-sm text-[#666666] dark:text-[#999999] line-clamp-2 mt-1">
                            {announcement.content}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-[#999999]">
                          <span>시작: {formatDate(announcement.startAt)}</span>
                          <span>종료: {formatDate(announcement.endAt)}</span>
                          <span>조회: {announcement.viewCount}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Switch
                          checked={announcement.isActive}
                          onCheckedChange={(checked) => 
                            toggleActiveMutation.mutate({ id: announcement.id, isActive: checked })
                          }
                          data-testid={`switch-active-${announcement.id}`}
                        />
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => openEditDialog(announcement)}
                          data-testid={`button-edit-${announcement.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleDelete(announcement.id)}
                          data-testid={`button-delete-${announcement.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            
            {(!announcements || announcements.length === 0) && (
              <Card>
                <CardContent className="py-10 text-center text-[#999999]">
                  등록된 공지가 없습니다.
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAnnouncement ? "공지 수정" : "새 공지 작성"}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>제목 *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="공지 제목"
                  data-testid="input-title"
                />
              </div>
              
              <div>
                <Label>내용</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="공지 내용"
                  rows={3}
                  data-testid="input-content"
                />
              </div>
              
              <div>
                <Label>이미지 URL</Label>
                <Input
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="https://..."
                  data-testid="input-image-url"
                />
                {formData.imageUrl && (
                  <img 
                    src={formData.imageUrl} 
                    alt="Preview" 
                    className="w-full h-32 object-cover rounded-lg mt-2"
                  />
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>유형</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger data-testid="select-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>대상</Label>
                  <Select
                    value={formData.target}
                    onValueChange={(value) => setFormData({ ...formData, target: value })}
                  >
                    <SelectTrigger data-testid="select-target">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {targetOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>시작일시</Label>
                  <Input
                    type="datetime-local"
                    value={formData.startAt}
                    onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
                    data-testid="input-start-at"
                  />
                </div>
                
                <div>
                  <Label>종료일시</Label>
                  <Input
                    type="datetime-local"
                    value={formData.endAt}
                    onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                    data-testid="input-end-at"
                  />
                </div>
              </div>
              
              <div>
                <Label>링크 URL</Label>
                <Input
                  value={formData.linkUrl}
                  onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                  placeholder="https://..."
                  data-testid="input-link-url"
                />
              </div>
              
              <div>
                <Label>링크 텍스트</Label>
                <Input
                  value={formData.linkText}
                  onChange={(e) => setFormData({ ...formData, linkText: e.target.value })}
                  placeholder="자세히 보기"
                  data-testid="input-link-text"
                />
              </div>
              
              <div>
                <Label>우선순위 (높을수록 먼저 표시)</Label>
                <Input
                  type="number"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  data-testid="input-priority"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-is-active"
                />
                <Label>활성화</Label>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                취소
              </Button>
              <Button 
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-submit"
              >
                {editingAnnouncement ? "수정" : "생성"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
