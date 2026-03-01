import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import AdminLayout from "./admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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
  AlertTriangle,
  AlertCircle,
  Info,
  PartyPopper,
  Eye,
  Upload,
  X,
  Pencil,
  Trash2,
  Megaphone,
  Send,
  Bell,
  Users,
  Undo2,
  Landmark,
  Building2,
  Pin,
  PinOff,
  EyeOff,
  ExternalLink,
  Calendar
} from "lucide-react";
import type { Announcement, Notification } from "@shared/schema";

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

const notificationTargetOptions = [
  { value: "all", label: "전체 회원", icon: Users, color: "bg-blue-500 text-white" },
  { value: "general", label: "일반회원", color: "bg-gray-500 text-white" },
  { value: "premium", label: "프리미엄회원", color: "bg-purple-500 text-white" },
  { value: "business", label: "사업자회원", color: "bg-green-500 text-white" },
];

function getDefaultDateTime() {
  const now = new Date();
  return now.toISOString().slice(0, 16);
}

function getDefaultEndDateTime() {
  const now = new Date();
  now.setDate(now.getDate() + 7);
  return now.toISOString().slice(0, 16);
}

export default function AdminAnnouncements() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("announcements");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    imageUrl: "",
    linkUrl: "",
    linkText: "",
    type: "info",
    target: "all",
    startAt: getDefaultDateTime(),
    endAt: getDefaultEndDateTime(),
    priority: 0,
    isActive: true,
  });
  const [isImmediate, setIsImmediate] = useState(false);

  useEffect(() => {
    const preFill = sessionStorage.getItem("emergencyNoticePreFill");
    if (preFill) {
      try {
        const data = JSON.parse(preFill);
        sessionStorage.removeItem("emergencyNoticePreFill");
        setFormData(prev => ({
          ...prev,
          title: data.title || "",
          content: data.content || "",
          imageUrl: data.imageUrl || "",
          type: data.type || "urgent",
        }));
        setEditingAnnouncement(null);
        setIsDialogOpen(true);
        setActiveTab("announcements");
      } catch {}
    }
  }, []);

  // Notification form
  const [isNotificationDialogOpen, setIsNotificationDialogOpen] = useState(false);
  const [notificationFormData, setNotificationFormData] = useState({
    title: "",
    message: "",
    target: "all",
  });

  const { data: announcements, isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  // Grouped notification type from API
  type GroupedNotification = {
    batchId: string;
    title: string;
    message: string;
    target: string;
    totalCount: number;
    readCount: number;
    isRecalled: boolean;
    createdAt: string;
  };

  const { data: adminNotifications, isLoading: isNotificationsLoading } = useQuery<GroupedNotification[]>({
    queryKey: ["/api/admin/notifications"],
  });

  // Embassy notices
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

  const { data: embassyNotices, isLoading: isEmbassyLoading } = useQuery<EmbassyNotice[]>({
    queryKey: ["/api/admin/embassy-notices"],
  });

  const [isEmbassyDialogOpen, setIsEmbassyDialogOpen] = useState(false);
  const [editingEmbassy, setEditingEmbassy] = useState<EmbassyNotice | null>(null);
  const [embassyFormData, setEmbassyFormData] = useState({
    title: "",
    source: "consulate",
    originalUrl: "",
    publishedAt: "",
    isPinned: false,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/admin/announcements", data);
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
      return apiRequest("PATCH", `/api/admin/announcements/${id}`, data);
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
      return apiRequest("DELETE", `/api/admin/announcements/${id}`);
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
      return apiRequest("PATCH", `/api/admin/announcements/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
    },
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async (data: typeof notificationFormData) => {
      return apiRequest("POST", "/api/admin/notifications", data);
    },
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      setIsNotificationDialogOpen(false);
      resetNotificationForm();
      const result = await response.json();
      toast({ title: result.message || "알림이 전송되었습니다." });
    },
    onError: () => {
      toast({ title: "알림 전송에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteNotificationMutation = useMutation({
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

  const recallNotificationMutation = useMutation({
    mutationFn: async (batchId: string) => {
      return apiRequest("POST", `/api/admin/notifications/${batchId}/recall`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      toast({ title: "알림이 회수되었습니다. 읽지 않은 알림이 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "알림 회수에 실패했습니다.", variant: "destructive" });
    },
  });

  // Embassy mutations
  const createEmbassyMutation = useMutation({
    mutationFn: async (data: typeof embassyFormData) => {
      return apiRequest("POST", "/api/admin/embassy-notices", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      setIsEmbassyDialogOpen(false);
      resetEmbassyForm();
      toast({ title: "공지가 등록되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 등록에 실패했습니다.", variant: "destructive" });
    },
  });

  const updateEmbassyMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof embassyFormData> }) => {
      return apiRequest("PATCH", `/api/admin/embassy-notices/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      setIsEmbassyDialogOpen(false);
      resetEmbassyForm();
      toast({ title: "공지가 수정되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 수정에 실패했습니다.", variant: "destructive" });
    },
  });

  const deleteEmbassyMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/embassy-notices/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
      toast({ title: "공지가 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "공지 삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const toggleEmbassyPinMutation = useMutation({
    mutationFn: async ({ id, isPinned }: { id: string; isPinned: boolean }) => {
      return apiRequest("PATCH", `/api/admin/embassy-notices/${id}`, { isPinned });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
    },
  });

  const toggleEmbassyActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/admin/embassy-notices/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/embassy-notices"] });
    },
  });

  const resetEmbassyForm = () => {
    setEmbassyFormData({
      title: "",
      source: "consulate",
      originalUrl: "",
      publishedAt: "",
      isPinned: false,
    });
    setEditingEmbassy(null);
  };

  const openEmbassyCreate = () => {
    resetEmbassyForm();
    setIsEmbassyDialogOpen(true);
  };

  const openEmbassyEdit = (notice: EmbassyNotice) => {
    setEditingEmbassy(notice);
    setEmbassyFormData({
      title: notice.title,
      source: notice.source,
      originalUrl: notice.originalUrl,
      publishedAt: notice.publishedAt.split("T")[0],
      isPinned: notice.isPinned,
    });
    setIsEmbassyDialogOpen(true);
  };

  const handleEmbassySubmit = () => {
    if (!embassyFormData.title || !embassyFormData.originalUrl || !embassyFormData.publishedAt) {
      toast({ title: "모든 필수 항목을 입력해주세요.", variant: "destructive" });
      return;
    }
    if (editingEmbassy) {
      updateEmbassyMutation.mutate({ id: editingEmbassy.id, data: embassyFormData });
    } else {
      createEmbassyMutation.mutate(embassyFormData);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      imageUrl: "",
      linkUrl: "",
      linkText: "",
      type: "info",
      target: "all",
      startAt: getDefaultDateTime(),
      endAt: getDefaultEndDateTime(),
      priority: 0,
      isActive: true,
    });
    setIsImmediate(false);
    setEditingAnnouncement(null);
  };

  const resetNotificationForm = () => {
    setNotificationFormData({
      title: "",
      message: "",
      target: "all",
    });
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
      startAt: announcement.startAt ? new Date(announcement.startAt).toISOString().slice(0, 16) : getDefaultDateTime(),
      endAt: announcement.endAt ? new Date(announcement.endAt).toISOString().slice(0, 16) : getDefaultEndDateTime(),
      priority: announcement.priority,
      isActive: announcement.isActive,
    });
    setIsImmediate(false);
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

  const handleNotificationSubmit = () => {
    if (!notificationFormData.title.trim() || !notificationFormData.message.trim()) {
      toast({ title: "제목과 내용을 입력해주세요.", variant: "destructive" });
      return;
    }
    sendNotificationMutation.mutate(notificationFormData);
  };

  const handleNotificationDelete = (batchId: string) => {
    if (confirm("이 알림을 삭제하시겠습니까? 모든 수신자의 알림이 삭제됩니다.")) {
      deleteNotificationMutation.mutate(batchId);
    }
  };

  const handleNotificationRecall = (batchId: string) => {
    if (confirm("이 알림을 회수하시겠습니까? 아직 읽지 않은 알림만 삭제됩니다.")) {
      recallNotificationMutation.mutate(batchId);
    }
  };

  const getTargetInfoForNotification = (target: string) => {
    const option = notificationTargetOptions.find(o => o.value === target);
    return {
      label: option?.label || target,
      color: option?.color || "bg-gray-500 text-white"
    };
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "이미지 파일만 업로드 가능합니다.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataUpload,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setFormData({ ...formData, imageUrl: data.url });
      toast({ title: "이미지가 업로드되었습니다." });
    } catch {
      toast({ title: "이미지 업로드에 실패했습니다.", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const getTypeInfo = (type: string) => {
    return typeOptions.find(t => t.value === type) || typeOptions[2];
  };

  const getTargetLabel = (target: string) => {
    return targetOptions.find(t => t.value === target)?.label || target;
  };

  const getNotificationTargetLabel = (target: string) => {
    return notificationTargetOptions.find(t => t.value === target)?.label || target;
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const previewTypeInfo = getTypeInfo(formData.type);
  const PreviewTypeIcon = previewTypeInfo.icon;

  return (
    <AdminLayout>
      <div className="p-4 lg:p-6 space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 gap-0.5 p-0.5">
            <TabsTrigger value="announcements" className="flex items-center gap-1 px-1.5" data-testid="tab-announcements">
              <Megaphone className="w-3.5 h-3.5 flex-shrink-0" />
              <span>공지 관리</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-1 px-1.5" data-testid="tab-notifications">
              <Bell className="w-3.5 h-3.5 flex-shrink-0" />
              <span>알림 관리</span>
            </TabsTrigger>
            <TabsTrigger value="embassy" className="flex items-center gap-1 px-1.5" data-testid="tab-embassy">
              <Landmark className="w-3.5 h-3.5 flex-shrink-0" />
              <span>재외공관 공지</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="announcements" className="mt-2 space-y-4">
            <div className="flex justify-end">
              <Button className="border-0" onClick={openCreateDialog} data-testid="button-create-announcement">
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
                        {/* Desktop Layout */}
                        <div className="hidden md:flex flex-col gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge className={`${typeInfo.color} text-white border-0`}>
                              <TypeIcon className="w-3 h-3 mr-1" />
                              {typeInfo.label}
                            </Badge>
                            <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                              {announcement.title}
                            </h3>
                            <Badge variant="outline" className="border-0">{getTargetLabel(announcement.target)}</Badge>
                            {announcement.priority > 0 && (
                              <Badge variant="secondary" className="border-0">우선순위 {announcement.priority}</Badge>
                            )}
                          </div>
                          <div className="text-xs text-[#999999]">
                            <span>{formatDate(announcement.startAt)} ~ {formatDate(announcement.endAt)}</span>
                            <span className="ml-3">조회: {announcement.viewCount}</span>
                          </div>
                          <div className="flex items-start gap-4">
                            {announcement.imageUrl && (
                              <img 
                                src={announcement.imageUrl} 
                                alt={announcement.title}
                                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                              />
                            )}
                            {announcement.content && (
                              <p className="text-sm text-[#666666] dark:text-[#999999] line-clamp-3 flex-1">
                                {announcement.content}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <Button 
                              size="sm"
                              variant="outline"
                              className="border-0"
                              onClick={() => openEditDialog(announcement)}
                              data-testid={`button-edit-${announcement.id}`}
                            >
                              <Pencil className="w-3 h-3 mr-1" />
                              수정
                            </Button>
                            <Button 
                              size="sm"
                              className="border-0 bg-red-500 hover:bg-red-600 text-white"
                              onClick={() => handleDelete(announcement.id)}
                              data-testid={`button-delete-${announcement.id}`}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              삭제
                            </Button>
                            <Switch
                              checked={announcement.isActive}
                              onCheckedChange={(checked) => 
                                toggleActiveMutation.mutate({ id: announcement.id, isActive: checked })
                              }
                              className="data-[state=checked]:bg-green-500"
                              data-testid={`switch-active-${announcement.id}`}
                            />
                          </div>
                        </div>

                        {/* Mobile Layout */}
                        <div className="md:hidden space-y-2">
                          <div className="flex items-start gap-3">
                            {announcement.imageUrl && (
                              <img 
                                src={announcement.imageUrl} 
                                alt={announcement.title}
                                className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1 flex-wrap">
                                <Badge className={`${typeInfo.color} text-white text-xs border-0`}>
                                  <TypeIcon className="w-3 h-3 mr-1" />
                                  {typeInfo.label}
                                </Badge>
                                <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                                  {announcement.title}
                                </h3>
                              </div>
                              <div className="text-xs text-[#999999] mt-1">
                                {formatDate(announcement.startAt)} ~ {formatDate(announcement.endAt)}
                              </div>
                              {announcement.content && (
                                <p className="text-sm text-[#666666] dark:text-[#999999] line-clamp-1 mt-1">
                                  {announcement.content}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 justify-end">
                            <Button 
                              size="sm"
                              variant="outline"
                              className="border-0 h-7 px-2"
                              onClick={() => openEditDialog(announcement)}
                            >
                              <Pencil className="w-3 h-3 mr-1" />
                              수정
                            </Button>
                            <Button 
                              size="sm"
                              className="border-0 bg-red-500 hover:bg-red-600 text-white h-7 px-2"
                              onClick={() => handleDelete(announcement.id)}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              삭제
                            </Button>
                            <Switch
                              checked={announcement.isActive}
                              onCheckedChange={(checked) => 
                                toggleActiveMutation.mutate({ id: announcement.id, isActive: checked })
                              }
                              className="data-[state=checked]:bg-green-500"
                              data-testid={`switch-active-mobile-${announcement.id}`}
                            />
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
          </TabsContent>

          <TabsContent value="notifications" className="mt-2 space-y-4">
            <div className="flex justify-end">
              <Button className="border-0" onClick={() => setIsNotificationDialogOpen(true)} data-testid="button-send-notification">
                <Plus className="w-4 h-4 mr-2" />
                새 알림
              </Button>
            </div>

            {isNotificationsLoading ? (
              <div className="text-center py-10">로딩 중...</div>
            ) : (
              <div className="space-y-3">
                {adminNotifications?.map((notification) => (
                  <Card key={notification.batchId}>
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <Badge className={`border-0 ${getTargetInfoForNotification(notification.target).color}`}>
                                {getTargetInfoForNotification(notification.target).label}
                              </Badge>
                              <Badge variant="secondary" className="border-0">
                                <Eye className="w-3 h-3 mr-1" />
                                읽음 {notification.readCount}/{notification.totalCount}
                              </Badge>
                              {notification.isRecalled && (
                                <Badge className="border-0 bg-orange-500 text-white">
                                  <Undo2 className="w-3 h-3 mr-1" />
                                  회수됨
                                </Badge>
                              )}
                            </div>
                            <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                              {notification.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(notification.createdAt)}
                            </p>
                            <p className="text-sm text-[#666666] dark:text-[#999999] line-clamp-2 mt-2">
                              {notification.message}
                            </p>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          {!notification.isRecalled && (
                            <Button 
                              size="sm"
                              variant="outline"
                              className="border-0"
                              onClick={() => handleNotificationRecall(notification.batchId)}
                              disabled={recallNotificationMutation.isPending}
                              data-testid={`button-recall-notification-${notification.batchId}`}
                            >
                              <Undo2 className="w-3 h-3 mr-1" />
                              회수
                            </Button>
                          )}
                          <Button 
                            size="sm"
                            className="border-0 bg-red-500 hover:bg-red-600 text-white"
                            onClick={() => handleNotificationDelete(notification.batchId)}
                            data-testid={`button-delete-notification-${notification.batchId}`}
                          >
                            <Trash2 className="w-3 h-3 mr-1" />
                            삭제
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {(!adminNotifications || adminNotifications.length === 0) && (
                  <Card>
                    <CardContent className="py-10 text-center text-[#999999]">
                      전송된 알림이 없습니다.
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="embassy" className="mt-2 space-y-4">
            <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <a 
                href="https://overseas.mofa.go.kr/vn-danang-ko/brd/m_27026/list.do" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <Landmark className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">외교부 해외안전여행정보 사이트 열기</span>
                <ExternalLink className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </a>
            </Card>

            <div className="flex justify-end">
              <Button className="border-0" onClick={openEmbassyCreate} data-testid="button-create-embassy">
                <Plus className="w-4 h-4 mr-2" />
                공지 등록
              </Button>
            </div>

            {isEmbassyLoading ? (
              <div className="text-center py-10">로딩 중...</div>
            ) : (
              <div className="space-y-3">
                {embassyNotices?.map((notice) => (
                  <Card 
                    key={notice.id} 
                    className={`${!notice.isActive ? 'opacity-50' : ''} ${notice.isPinned ? 'border-amber-300 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-900/10' : ''}`}
                    data-testid={`card-embassy-${notice.id}`}
                  >
                    <CardContent className="pt-3 px-3 pb-1">
                      <div className="space-y-1">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {notice.isPinned && (
                              <Pin className="w-3 h-3 text-amber-500" />
                            )}
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${notice.source === "embassy" 
                                ? "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700" 
                                : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700"
                              }`}
                            >
                              {notice.source === "embassy" ? (
                                <><Landmark className="w-3 h-3 mr-1" />대사관</>
                              ) : (
                                <><Building2 className="w-3 h-3 mr-1" />총영사관</>
                              )}
                            </Badge>
                            {!notice.isActive && (
                              <Badge variant="secondary" className="text-xs">비활성</Badge>
                            )}
                          </div>
                          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                            {notice.title}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            <span>{formatDate(notice.publishedAt)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 justify-end">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => toggleEmbassyPinMutation.mutate({ id: notice.id, isPinned: !notice.isPinned })}
                            title={notice.isPinned ? "고정 해제" : "상단 고정"}
                            className="border-0"
                            data-testid={`button-pin-embassy-${notice.id}`}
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
                            onClick={() => window.open(notice.originalUrl, "_blank")}
                            title="원본 보기"
                            className="border-0"
                            data-testid={`button-view-embassy-${notice.id}`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEmbassyEdit(notice)}
                            className="border-0"
                            data-testid={`button-edit-embassy-${notice.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteEmbassyMutation.mutate(notice.id)}
                            className="border-0 text-red-500 hover:text-red-600"
                            data-testid={`button-delete-embassy-${notice.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <Switch
                            checked={notice.isActive}
                            onCheckedChange={(checked) => toggleEmbassyActiveMutation.mutate({ id: notice.id, isActive: checked })}
                            className={notice.isActive ? "data-[state=checked]:bg-green-500" : "data-[state=unchecked]:bg-red-500"}
                            data-testid={`switch-toggle-embassy-${notice.id}`}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {(!embassyNotices || embassyNotices.length === 0) && (
                  <Card>
                    <CardContent className="py-10 text-center text-[#999999]">
                      <Landmark className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>등록된 공지가 없습니다</p>
                      <p className="text-sm mt-1">위 링크에서 공지를 확인하고 등록해주세요</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Embassy Notice Dialog */}
        <Dialog open={isEmbassyDialogOpen} onOpenChange={setIsEmbassyDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingEmbassy ? "공지 수정" : "공지 등록"}</DialogTitle>
              <DialogDescription>
                외교부 사이트에서 확인한 공지 정보를 입력하세요
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>출처 *</Label>
                <Select 
                  value={embassyFormData.source} 
                  onValueChange={(value) => setEmbassyFormData(prev => ({ ...prev, source: value }))}
                >
                  <SelectTrigger data-testid="select-embassy-source">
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
                  value={embassyFormData.title}
                  onChange={(e) => setEmbassyFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="공지 제목"
                  data-testid="input-embassy-title"
                />
              </div>

              <div className="space-y-2">
                <Label>원본 링크 *</Label>
                <Input
                  value={embassyFormData.originalUrl}
                  onChange={(e) => setEmbassyFormData(prev => ({ ...prev, originalUrl: e.target.value }))}
                  placeholder="https://overseas.mofa.go.kr/..."
                  data-testid="input-embassy-url"
                />
              </div>

              <div className="space-y-2">
                <Label>게시일 *</Label>
                <Input
                  type="date"
                  value={embassyFormData.publishedAt}
                  onChange={(e) => setEmbassyFormData(prev => ({ ...prev, publishedAt: e.target.value }))}
                  data-testid="input-embassy-date"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>상단 고정</Label>
                <Switch
                  checked={embassyFormData.isPinned}
                  onCheckedChange={(checked) => setEmbassyFormData(prev => ({ ...prev, isPinned: checked }))}
                  data-testid="switch-embassy-pinned"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEmbassyDialogOpen(false)} className="border-0">
                취소
              </Button>
              <Button 
                onClick={handleEmbassySubmit} 
                disabled={createEmbassyMutation.isPending || updateEmbassyMutation.isPending}
                className="border-0"
                data-testid="button-submit-embassy"
              >
                {createEmbassyMutation.isPending || updateEmbassyMutation.isPending ? "저장 중..." : "저장"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Announcement Dialog */}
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
                <Label>이미지</Label>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                {formData.imageUrl ? (
                  <div className="relative mt-2">
                    <img 
                      src={formData.imageUrl} 
                      alt="Preview" 
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute bottom-2 right-2 w-8 h-8 border-0 bg-black/50 hover:bg-black/70 text-white rounded-full"
                      onClick={() => setFormData({ ...formData, imageUrl: "" })}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div 
                    className="mt-2 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {isUploading ? "업로드 중..." : "클릭하여 이미지 업로드"}
                    </p>
                  </div>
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
              
              <div className="space-y-2">
                <Label className="text-base font-medium">게시 설정</Label>
                
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">즉시 공지</span>
                  </div>
                  <Switch
                    checked={isImmediate}
                    onCheckedChange={(checked) => {
                      setIsImmediate(checked);
                      if (checked) {
                        setFormData({ ...formData, startAt: getDefaultDateTime() });
                      }
                    }}
                    data-testid="switch-immediate"
                  />
                </div>
                {isImmediate && (
                  <p className="text-xs text-muted-foreground">
                    저장 즉시 공지가 시작됩니다.
                  </p>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">시작 일시</Label>
                    <Input
                      type="datetime-local"
                      value={formData.startAt}
                      onChange={(e) => setFormData({ ...formData, startAt: e.target.value })}
                      className="[&::-webkit-calendar-picker-indicator]:opacity-100 md:[&]:block [&]:text-sm"
                      disabled={isImmediate}
                      data-testid="input-start-at"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-sm">종료 일시</Label>
                    <Input
                      type="datetime-local"
                      value={formData.endAt}
                      onChange={(e) => setFormData({ ...formData, endAt: e.target.value })}
                      className="[&::-webkit-calendar-picker-indicator]:opacity-100 md:[&]:block [&]:text-sm"
                      data-testid="input-end-at"
                    />
                  </div>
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
            
            <DialogFooter className="flex-row justify-end gap-2 mt-4">
              <Button 
                variant="outline" 
                className="border-0 min-h-10 px-4"
                onClick={() => setIsPreviewOpen(true)}
                disabled={!formData.title}
              >
                <Eye className="w-4 h-4 mr-2" />
                미리보기
              </Button>
              <Button variant="outline" className="border-0 min-h-10 px-4" onClick={() => setIsDialogOpen(false)}>
                <X className="w-4 h-4 mr-2" />
                취소
              </Button>
              <Button 
                className="border-0 min-h-10 px-4"
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-submit"
              >
                <Plus className="w-4 h-4 mr-2" />
                {editingAnnouncement ? "수정" : "생성"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="p-0 max-w-md overflow-hidden rounded-xl [&>button]:hidden">
            <DialogHeader className="sr-only">
              <DialogTitle>공지 미리보기</DialogTitle>
              <DialogDescription>공지가 사용자에게 어떻게 보이는지 확인합니다.</DialogDescription>
            </DialogHeader>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 pb-2">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`${previewTypeInfo.color} text-white`}>
                    <PreviewTypeIcon className="w-3 h-3 mr-1" />
                    {previewTypeInfo.label}
                  </Badge>
                </div>
                <h3 className="font-bold text-lg text-[#1A1A1A] dark:text-[#ECEDEE]">
                  {formData.title || "제목 없음"}
                </h3>
              </CardContent>
              
              {formData.imageUrl && (
                <div className="px-4">
                  <img 
                    src={formData.imageUrl} 
                    alt={formData.title}
                    className="w-full aspect-video object-cover rounded-lg"
                  />
                </div>
              )}
              
              {formData.content && (
                <CardContent className="p-4 pt-3">
                  <p className="text-sm text-[#666666] dark:text-[#999999] whitespace-pre-wrap">
                    {formData.content}
                  </p>
                </CardContent>
              )}
              
              <div className="p-4 pt-2 space-y-3 border-t bg-muted/30">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded border border-muted-foreground/30" />
                  <span className="text-sm text-muted-foreground">일주일 동안 보지 않기</span>
                </div>
                <Button className="w-full border-0" onClick={() => setIsPreviewOpen(false)}>
                  확인
                </Button>
              </div>
            </Card>
          </DialogContent>
        </Dialog>

        {/* Notification Dialog */}
        <Dialog open={isNotificationDialogOpen} onOpenChange={setIsNotificationDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>새 알림 전송</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>대상</Label>
                <Select
                  value={notificationFormData.target}
                  onValueChange={(value) => setNotificationFormData({ ...notificationFormData, target: value })}
                >
                  <SelectTrigger data-testid="select-notification-target">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {notificationTargetOptions.map((option) => (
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
                  value={notificationFormData.title}
                  onChange={(e) => setNotificationFormData({ ...notificationFormData, title: e.target.value })}
                  placeholder="알림 제목"
                  data-testid="input-notification-title"
                />
              </div>
              
              <div>
                <Label>내용 *</Label>
                <Textarea
                  value={notificationFormData.message}
                  onChange={(e) => setNotificationFormData({ ...notificationFormData, message: e.target.value })}
                  placeholder="알림 내용"
                  rows={4}
                  data-testid="input-notification-message"
                />
              </div>
            </div>
            
            <DialogFooter className="flex-row justify-end gap-2 mt-4">
              <Button variant="outline" className="border-0 min-h-10 px-4" onClick={() => setIsNotificationDialogOpen(false)}>
                <X className="w-4 h-4 mr-2" />
                취소
              </Button>
              <Button 
                className="border-0 min-h-10 px-4"
                onClick={handleNotificationSubmit}
                disabled={sendNotificationMutation.isPending}
                data-testid="button-submit-notification"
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
