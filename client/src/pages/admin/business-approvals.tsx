import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  CheckCircle, XCircle, Clock, Eye, Store, ChevronDown, ChevronUp,
  MapPin, Phone, Globe, MessageCircle, AlertCircle, Star, Plus, Pencil, Trash2
} from "lucide-react";
import AdminLayout from "./admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import placesData from "@/data/places.json";
import { BusinessDetailEditor } from "@/components/business-detail-editor";

interface BusinessRegistration {
  id: string;
  userId: string;
  name: string;
  categoryId: string;
  subcategoryId?: string;
  description?: string;
  mainImage?: string;
  galleryImages?: string[];
  services?: string[];
  menuTitle?: string;
  menuItems?: { name: string; price: string }[];
  phone?: string;
  kakaoUrl?: string;
  website?: string;
  address?: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  businessHours?: {
    weekday?: string;
    weekend?: string;
    breakTime?: string;
    holiday?: string;
  };
  alerts?: any[];
  status: string;
  rejectionReason?: string;
  isActive: boolean;
  isFeatured: boolean;
  order: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  source?: "json" | "database";
}

const categories = placesData.categories;

interface BusinessFormData {
  name: string;
  categoryId: string;
  subcategoryId: string;
  description: string;
  mainImage: string;
  galleryImages: string[];
  services: string[];
  menuTitle: string;
  menuItems: { name: string; price: string }[];
  phone: string;
  kakaoUrl: string;
  website: string;
  address: string;
  mapUrl: string;
  latitude?: number;
  longitude?: number;
  businessHours: {
    weekday: string;
    weekend: string;
    breakTime: string;
    holiday: string;
  };
  alerts: any[];
}

const initialFormData: BusinessFormData = {
  name: "",
  categoryId: "",
  subcategoryId: "",
  description: "",
  mainImage: "",
  galleryImages: [],
  services: [],
  menuTitle: "메뉴",
  menuItems: [{ name: "", price: "" }],
  phone: "",
  kakaoUrl: "",
  website: "",
  address: "",
  mapUrl: "",
  businessHours: { weekday: "", weekend: "", breakTime: "", holiday: "" },
  alerts: [],
};

export default function BusinessApprovals() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [sourceFilter, setSourceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessRegistration | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessRegistration | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BusinessRegistration | null>(null);
  const [formData, setFormData] = useState<BusinessFormData>(initialFormData);

  const { data, isLoading, refetch } = useQuery<{ places: BusinessRegistration[]; total: number; jsonCount: number; dbCount: number }>({
    queryKey: ["/api/admin/all-places", sourceFilter, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (sourceFilter !== "all") params.append("source", sourceFilter);
      if (categoryFilter !== "all") params.append("categoryId", categoryFilter);
      const response = await fetch(`/api/admin/all-places?${params}`);
      if (!response.ok) throw new Error("Failed to fetch");
      return response.json();
    },
  });

  const { data: pendingCount } = useQuery<{ count: number }>({
    queryKey: ["/api/admin/business-registrations/pending-count"],
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations/pending-count"] });
      toast({ title: "승인 완료", description: "업소가 승인되었습니다." });
      setDetailDialogOpen(false);
      setSelectedBusiness(null);
    },
    onError: (error: Error) => {
      toast({ title: "승인 실패", description: error.message, variant: "destructive" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations/pending-count"] });
      toast({ title: "거절 완료" });
      setRejectDialogOpen(false);
      setDetailDialogOpen(false);
      setSelectedBusiness(null);
      setRejectReason("");
    },
    onError: (error: Error) => {
      toast({ title: "거절 실패", description: error.message, variant: "destructive" });
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}/featured`, { isFeatured });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "업데이트 완료" });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}/active`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "업데이트 완료", duration: 3000 });
    },
  });

  const createBusinessMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/admin/business-registrations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "업소 등록 완료", description: "새 업소가 등록되었습니다.", duration: 3000 });
      setEditMode(false);
      setIsCreatingNew(false);
      setEditingBusiness(null);
    },
    onError: (error: Error) => {
      toast({ title: "등록 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const importJsonMutation = useMutation({
    mutationFn: async (jsonId: string) => {
      return apiRequest("POST", `/api/admin/import-json-place/${jsonId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "가져오기 완료", description: "JSON 업소를 데이터베이스로 가져왔습니다.", duration: 3000 });
    },
    onError: (error: Error) => {
      toast({ title: "가져오기 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "수정 완료", description: "업소 정보가 수정되었습니다.", duration: 3000 });
      setEditMode(false);
      setEditingBusiness(null);
    },
    onError: (error: Error) => {
      toast({ title: "수정 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/business-registrations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/all-places"] });
      toast({ title: "삭제 완료", duration: 3000 });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    },
    onError: (error: Error) => {
      toast({ title: "삭제 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || categoryId;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"><Clock className="w-3 h-3 mr-1" />대기중</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"><CheckCircle className="w-3 h-3 mr-1" />승인됨</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"><XCircle className="w-3 h-3 mr-1" />거절됨</Badge>;
      case "suspended":
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"><AlertCircle className="w-3 h-3 mr-1" />중지됨</Badge>;
      default:
        return null;
    }
  };

  const handleViewDetail = (business: BusinessRegistration) => {
    setSelectedBusiness(business);
    setDetailDialogOpen(true);
  };

  const handleReject = () => {
    if (!selectedBusiness || !rejectReason.trim()) {
      toast({ title: "거절 사유를 입력해주세요", variant: "destructive", duration: 3000 });
      return;
    }
    rejectMutation.mutate({ id: selectedBusiness.id, reason: rejectReason });
  };

  const handleCreateNew = () => {
    setFormData(initialFormData);
    setIsCreatingNew(true);
    setEditingBusiness(null);
    setEditMode(true);
  };

  const handleEdit = (business: BusinessRegistration) => {
    setFormData({
      name: business.name,
      categoryId: business.categoryId,
      subcategoryId: business.subcategoryId || "",
      description: business.description || "",
      mainImage: business.mainImage || "",
      galleryImages: business.galleryImages || [],
      services: business.services || [],
      menuTitle: business.menuTitle || "메뉴",
      menuItems: business.menuItems?.length ? business.menuItems : [{ name: "", price: "" }],
      phone: business.phone || "",
      kakaoUrl: business.kakaoUrl || "",
      website: business.website || "",
      address: business.address || "",
      mapUrl: business.mapUrl || "",
      latitude: business.latitude,
      longitude: business.longitude,
      businessHours: {
        weekday: business.businessHours?.weekday || "",
        weekend: business.businessHours?.weekend || "",
        breakTime: business.businessHours?.breakTime || "",
        holiday: business.businessHours?.holiday || "",
      },
      alerts: business.alerts || [],
    });
    setIsCreatingNew(false);
    setEditingBusiness(business);
    setEditMode(true);
  };

  const handleDelete = (business: BusinessRegistration) => {
    setDeleteTarget(business);
    setDeleteDialogOpen(true);
  };

  const handleEditorSave = () => {
    if (!formData.name || !formData.categoryId) {
      toast({ title: "필수 정보 누락", description: "업소 이름과 카테고리는 필수입니다.", variant: "destructive", duration: 3000 });
      return;
    }
    
    const cleanedMenuItems = formData.menuItems.filter(item => item.name.trim() !== "");
    const dataToSave = { ...formData, menuItems: cleanedMenuItems };
    
    if (isCreatingNew) {
      createBusinessMutation.mutate(dataToSave);
    } else if (editingBusiness) {
      updateBusinessMutation.mutate({ id: editingBusiness.id, data: dataToSave });
    }
  };

  const handleEditorCancel = () => {
    setEditMode(false);
    setEditingBusiness(null);
    setIsCreatingNew(false);
    setFormData(initialFormData);
  };

  // Filter places by status if needed (JSON places are always "approved")
  let allPlaces = data?.places || [];
  if (statusFilter !== "all") {
    allPlaces = allPlaces.filter(p => p.status === statusFilter);
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">업소 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              모든 업소를 관리합니다
              {data && (
                <span className="ml-2 text-xs">
                  (JSON: {data.jsonCount}개 / DB: {data.dbCount}개)
                </span>
              )}
              {pendingCount && pendingCount.count > 0 && (
                <Badge className="ml-2 bg-yellow-500">{pendingCount.count}개 승인 대기</Badge>
              )}
            </p>
          </div>
          <Button onClick={handleCreateNew} data-testid="button-create-business">
            <Plus className="w-4 h-4 mr-2" />
            새 업소 등록
          </Button>
        </div>

        <Card className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label>데이터 소스</Label>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger data-testid="select-source-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="json">JSON (추천업소)</SelectItem>
                  <SelectItem value="database">DB (입점업소)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>상태 필터</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="pending">대기중</SelectItem>
                  <SelectItem value="approved">승인됨</SelectItem>
                  <SelectItem value="rejected">거절됨</SelectItem>
                  <SelectItem value="suspended">중지됨</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label>카테고리 필터</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger data-testid="select-category-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 카테고리</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </Card>
            ))}
          </div>
        ) : allPlaces.length > 0 ? (
          <div className="space-y-4">
            {allPlaces.map(business => (
              <Card 
                key={business.id} 
                className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]"
                data-testid={`card-registration-${business.id}`}
              >
                <div className="flex items-start gap-4">
                  {business.mainImage ? (
                    <img 
                      src={business.mainImage} 
                      alt={business.name}
                      className="w-20 h-20 rounded-lg object-cover bg-gray-100 dark:bg-gray-700"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      <Store className="w-8 h-8 text-[#64748B]" />
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-[#0F172A] dark:text-white">{business.name}</h3>
                      {business.source === "json" ? (
                        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">JSON</Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">DB</Badge>
                      )}
                      {getStatusBadge(business.status)}
                      {business.isFeatured && (
                        <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                          <Star className="w-3 h-3 mr-1" />추천
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-[#64748B]">{getCategoryName(business.categoryId)}</p>
                    {business.description && (
                      <p className="text-sm text-[#64748B] line-clamp-2 mt-1">{business.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-[#64748B]">
                      <span><Eye className="w-3 h-3 inline mr-1" />{business.viewCount || 0}회</span>
                      <span>{new Date(business.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleViewDetail(business)}
                      data-testid={`button-view-${business.id}`}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      상세
                    </Button>
                    {business.source === "json" ? (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-blue-600 border-blue-300"
                        onClick={() => {
                          const jsonId = business.id.replace("json-", "");
                          importJsonMutation.mutate(jsonId);
                        }}
                        disabled={importJsonMutation.isPending}
                        data-testid={`button-import-${business.id}`}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        DB로 가져오기
                      </Button>
                    ) : (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleEdit(business)}
                          data-testid={`button-edit-${business.id}`}
                        >
                          <Pencil className="w-4 h-4 mr-1" />
                          편집
                        </Button>
                        {business.status === "pending" && (
                          <>
                            <Button 
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => { setSelectedBusiness(business); approveMutation.mutate(business.id); }}
                              disabled={approveMutation.isPending}
                              data-testid={`button-approve-${business.id}`}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              승인
                            </Button>
                            <Button 
                              size="sm"
                              variant="destructive"
                              onClick={() => { setSelectedBusiness(business); setRejectDialogOpen(true); }}
                              data-testid={`button-reject-${business.id}`}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              거절
                            </Button>
                          </>
                        )}
                        {business.status === "approved" && (
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={business.isFeatured}
                              onCheckedChange={(checked) => toggleFeaturedMutation.mutate({ id: business.id, isFeatured: checked })}
                              data-testid={`switch-featured-${business.id}`}
                            />
                            <span className="text-xs">추천</span>
                          </div>
                        )}
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(business)}
                          data-testid={`button-delete-${business.id}`}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          삭제
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {business.status === "rejected" && business.rejectionReason && (
                  <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 rounded text-sm text-red-600 dark:text-red-400">
                    <strong>거절 사유:</strong> {business.rejectionReason}
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center bg-white dark:bg-[#1E293B]">
            <Store className="w-12 h-12 mx-auto mb-4 text-[#64748B]" />
            <p className="text-[#64748B]">등록된 업소가 없습니다</p>
          </Card>
        )}
      </div>

      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>업소 상세 정보</DialogTitle>
          </DialogHeader>
          
          {selectedBusiness && (
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                {selectedBusiness.mainImage ? (
                  <img 
                    src={selectedBusiness.mainImage} 
                    alt={selectedBusiness.name}
                    className="w-32 h-32 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <Store className="w-12 h-12 text-[#64748B]" />
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold">{selectedBusiness.name}</h2>
                  <p className="text-[#64748B]">{getCategoryName(selectedBusiness.categoryId)}</p>
                  <div className="mt-2">{getStatusBadge(selectedBusiness.status)}</div>
                </div>
              </div>

              {selectedBusiness.description && (
                <div>
                  <Label>업소 설명</Label>
                  <p className="mt-1 text-[#64748B]">{selectedBusiness.description}</p>
                </div>
              )}

              {selectedBusiness.services && selectedBusiness.services.length > 0 && (
                <div>
                  <Label>서비스 배지</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedBusiness.services.map((service, i) => (
                      <Badge key={i} variant="secondary">{service}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {selectedBusiness.menuItems && selectedBusiness.menuItems.length > 0 && (
                <div>
                  <Label>{selectedBusiness.menuTitle || "메뉴"}</Label>
                  <div className="mt-1 space-y-1">
                    {selectedBusiness.menuItems.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span className="text-[#64748B]">{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {selectedBusiness.phone && (
                  <div>
                    <Label>전화번호</Label>
                    <p className="mt-1 flex items-center gap-1 text-sm">
                      <Phone className="w-4 h-4" />{selectedBusiness.phone}
                    </p>
                  </div>
                )}
                {selectedBusiness.kakaoUrl && (
                  <div>
                    <Label>카카오톡</Label>
                    <p className="mt-1 flex items-center gap-1 text-sm">
                      <MessageCircle className="w-4 h-4" />설정됨
                    </p>
                  </div>
                )}
                {selectedBusiness.website && (
                  <div>
                    <Label>홈페이지</Label>
                    <p className="mt-1 flex items-center gap-1 text-sm">
                      <Globe className="w-4 h-4" />
                      <a href={selectedBusiness.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                        링크
                      </a>
                    </p>
                  </div>
                )}
                {selectedBusiness.address && (
                  <div>
                    <Label>주소</Label>
                    <p className="mt-1 flex items-center gap-1 text-sm">
                      <MapPin className="w-4 h-4" />{selectedBusiness.address}
                    </p>
                  </div>
                )}
              </div>

              {selectedBusiness.businessHours && (
                <div>
                  <Label>영업시간</Label>
                  <div className="mt-1 space-y-1 text-sm text-[#64748B]">
                    {selectedBusiness.businessHours.weekday && <p>평일: {selectedBusiness.businessHours.weekday}</p>}
                    {selectedBusiness.businessHours.weekend && <p>주말: {selectedBusiness.businessHours.weekend}</p>}
                    {selectedBusiness.businessHours.breakTime && <p>브레이크타임: {selectedBusiness.businessHours.breakTime}</p>}
                    {selectedBusiness.businessHours.holiday && <p>휴무: {selectedBusiness.businessHours.holiday}</p>}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailDialogOpen(false)} data-testid="button-close-detail">
              닫기
            </Button>
            {selectedBusiness?.status === "pending" && (
              <>
                <Button 
                  variant="destructive"
                  onClick={() => setRejectDialogOpen(true)}
                  data-testid="button-reject-detail"
                >
                  거절
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => approveMutation.mutate(selectedBusiness.id)}
                  disabled={approveMutation.isPending}
                  data-testid="button-approve-detail"
                >
                  승인
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>업소 등록 거절</DialogTitle>
            <DialogDescription>
              거절 사유를 입력해주세요. 업소 소유자에게 표시됩니다.
            </DialogDescription>
          </DialogHeader>
          
          <div>
            <Label htmlFor="rejectReason">거절 사유</Label>
            <Textarea
              id="rejectReason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="예: 정보가 불충분합니다. 업소 사진과 연락처를 추가해주세요."
              rows={4}
              data-testid="input-reject-reason"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)} data-testid="button-cancel-reject">
              취소
            </Button>
            <Button 
              variant="destructive"
              onClick={handleReject}
              disabled={rejectMutation.isPending || !rejectReason.trim()}
              data-testid="button-confirm-reject"
            >
              거절
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>업소 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteTarget?.name}" 업소를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteBusinessMutation.mutate(deleteTarget.id)}
              className="bg-red-600 hover:bg-red-700"
              data-testid="button-confirm-delete"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editMode && (
        <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
          <BusinessDetailEditor
            formData={formData}
            setFormData={setFormData}
            onSave={handleEditorSave}
            onCancel={handleEditorCancel}
            isEditing={!isCreatingNew}
            isSaving={createBusinessMutation.isPending || updateBusinessMutation.isPending}
          />
        </div>
      )}
    </AdminLayout>
  );
}
