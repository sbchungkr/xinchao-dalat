import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import AdminLayout from "./admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
  Send,
  Bell,
  Trash2,
  Users,
  X
} from "lucide-react";
import type { Notification } from "@shared/schema";

const targetOptions = [
  { value: "all", label: "전체 회원", icon: Users },
  { value: "general", label: "일반회원" },
  { value: "premium", label: "프리미엄회원" },
  { value: "business", label: "사업자회원" },
];

export default function AdminNotifications() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    target: "all",
  });

  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/admin/notifications"],
  });

  const sendMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/admin/notifications", data);
    },
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      setIsDialogOpen(false);
      resetForm();
      const result = await response.json();
      toast({ title: result.message || "알림이 전송되었습니다." });
    },
    onError: () => {
      toast({ title: "알림 전송에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      toast({ title: "알림이 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "알림 삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      message: "",
      target: "all",
    });
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({ title: "제목과 내용을 입력해주세요.", variant: "destructive" });
      return;
    }
    sendMutation.mutate(formData);
  };

  const handleDelete = (id: string) => {
    if (confirm("정말 삭제하시겠습니까?")) {
      deleteMutation.mutate(id);
    }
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

  const getTargetLabel = (target: string) => {
    return targetOptions.find(t => t.value === target)?.label || target;
  };

  return (
    <AdminLayout>
      <div className="p-4 lg:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">알림 관리</h1>
            <p className="text-sm text-[#666666] dark:text-[#999999]">사용자에게 알림을 전송합니다</p>
          </div>
          <Button className="border-0" onClick={() => setIsDialogOpen(true)} data-testid="button-send-notification">
            <Plus className="w-4 h-4 mr-2" />
            새 알림
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-10">로딩 중...</div>
        ) : (
          <div className="space-y-3">
            {notifications?.map((notification) => (
              <Card key={notification.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Bell className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={notification.isRead ? "secondary" : "default"}>
                          {notification.isRead ? "읽음" : "안읽음"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(notification.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                        {notification.title}
                      </h3>
                      <p className="text-sm text-[#666666] dark:text-[#999999] line-clamp-2 mt-1">
                        {notification.message}
                      </p>
                    </div>
                    <Button 
                      size="sm"
                      className="border-0 bg-red-500 hover:bg-red-600 text-white flex-shrink-0"
                      onClick={() => handleDelete(notification.id)}
                      data-testid={`button-delete-${notification.id}`}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      삭제
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {(!notifications || notifications.length === 0) && (
              <Card>
                <CardContent className="py-10 text-center text-[#999999]">
                  전송된 알림이 없습니다.
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>새 알림 전송</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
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
              
              <div>
                <Label>제목 *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="알림 제목"
                  data-testid="input-title"
                />
              </div>
              
              <div>
                <Label>내용 *</Label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="알림 내용"
                  rows={4}
                  data-testid="input-message"
                />
              </div>
            </div>
            
            <DialogFooter className="flex-row justify-end gap-2 mt-4">
              <Button variant="outline" className="border-0 min-h-10 px-4" onClick={() => setIsDialogOpen(false)}>
                <X className="w-4 h-4 mr-2" />
                취소
              </Button>
              <Button 
                className="border-0 min-h-10 px-4"
                onClick={handleSubmit}
                disabled={sendMutation.isPending}
                data-testid="button-submit"
              >
                <Send className="w-4 h-4 mr-2" />
                전송
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
