import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Plus, Edit2, Trash2, Eye, Clock, CheckCircle, XCircle, 
  ChevronRight, Store, AlertCircle, Upload, X, MapPin,
  Phone, Globe, MessageCircle, Image as ImageIcon, Loader2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/page-header";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import placesData from "@/data/places.json";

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
  alerts?: {
    id: string;
    type: string;
    title: string;
    message?: string;
    details?: string;
    discountRate?: string;
    isActive: boolean;
  }[];
  status: string;
  rejectionReason?: string;
  isActive: boolean;
  isFeatured: boolean;
  order: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

interface MenuItem {
  name: string;
  price: string;
}

interface Alert {
  id: string;
  type: "notice" | "event" | "discount" | "coupon";
  title: string;
  message?: string;
  details?: string;
  discountRate?: string;
  isActive: boolean;
}

interface BusinessFormData {
  name: string;
  categoryId: string;
  subcategoryId: string;
  description: string;
  mainImage: string;
  galleryImages: string[];
  services: string[];
  menuTitle: string;
  menuItems: MenuItem[];
  phone: string;
  kakaoUrl: string;
  website: string;
  address: string;
  mapUrl: string;
  businessHours: {
    weekday: string;
    weekend: string;
    breakTime: string;
    holiday: string;
  };
  alerts: Alert[];
}

const categories = placesData.categories;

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
  businessHours: {
    weekday: "",
    weekend: "",
    breakTime: "",
    holiday: "",
  },
  alerts: [],
};

export default function MyBusiness() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BusinessFormData>(initialFormData);
  const [currentTab, setCurrentTab] = useState("basic");
  const [newService, setNewService] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BusinessRegistration | null>(null);
  const [isUploadingMain, setIsUploadingMain] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const mainImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);

  const uploadImage = async (file: File): Promise<string> => {
    const response = await fetch("/api/uploads/request-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: file.name,
        size: file.size,
        contentType: file.type,
      }),
    });
    
    if (!response.ok) {
      throw new Error("업로드 URL 요청 실패");
    }
    
    const { uploadURL, objectPath } = await response.json();
    
    const uploadResponse = await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    
    if (!uploadResponse.ok) {
      throw new Error("이미지 업로드 실패");
    }
    
    return objectPath;
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "5MB 이하 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    setIsUploadingMain(true);
    try {
      const objectPath = await uploadImage(file);
      setFormData({ ...formData, mainImage: objectPath });
      toast({ title: "대표 이미지 업로드 완료" });
    } catch (error) {
      toast({ title: "업로드 실패", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsUploadingMain(false);
      if (mainImageInputRef.current) {
        mainImageInputRef.current.value = "";
      }
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "5MB 이하 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    if (formData.galleryImages.length >= 4) {
      toast({ title: "갤러리 이미지는 최대 4장까지 가능합니다", variant: "destructive" });
      return;
    }
    
    setIsUploadingGallery(true);
    try {
      const objectPath = await uploadImage(file);
      setFormData({ ...formData, galleryImages: [...formData.galleryImages, objectPath] });
      toast({ title: "갤러리 이미지 업로드 완료" });
    } catch (error) {
      toast({ title: "업로드 실패", description: (error as Error).message, variant: "destructive" });
    } finally {
      setIsUploadingGallery(false);
      if (galleryImageInputRef.current) {
        galleryImageInputRef.current.value = "";
      }
    }
  };

  const { data: businesses, isLoading } = useQuery<BusinessRegistration[]>({
    queryKey: ["/api/my-businesses"],
  });

  const { data: user } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/me"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return apiRequest("POST", "/api/my-businesses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      toast({ title: "업소 등록 요청 완료", description: "관리자 승인 후 노출됩니다." });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "등록 실패", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: BusinessFormData }) => {
      return apiRequest("PATCH", `/api/my-businesses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      toast({ title: "수정 완료", description: "업소 정보가 수정되었습니다." });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "수정 실패", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/my-businesses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      toast({ title: "삭제 완료" });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    },
    onError: (error: Error) => {
      toast({ title: "삭제 실패", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setIsDialogOpen(false);
    setIsEditing(false);
    setEditingId(null);
    setCurrentTab("basic");
  };

  const handleCreate = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData(initialFormData);
    setIsDialogOpen(true);
  };

  const handleEdit = (business: BusinessRegistration) => {
    setIsEditing(true);
    setEditingId(business.id);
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
      businessHours: business.businessHours || { weekday: "", weekend: "", breakTime: "", holiday: "" },
      alerts: business.alerts || [],
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.categoryId) {
      toast({ title: "필수 정보 누락", description: "업소 이름과 카테고리는 필수입니다.", variant: "destructive" });
      return;
    }
    
    const cleanedMenuItems = formData.menuItems.filter(item => item.name.trim() !== "");
    const dataToSave = { ...formData, menuItems: cleanedMenuItems };
    
    if (isEditing && editingId) {
      updateMutation.mutate({ id: editingId, data: dataToSave });
    } else {
      createMutation.mutate(dataToSave);
    }
  };

  const handleDelete = (business: BusinessRegistration) => {
    setDeleteTarget(business);
    setDeleteDialogOpen(true);
  };

  const addMenuItem = () => {
    if (formData.menuItems.length < 5) {
      setFormData({ ...formData, menuItems: [...formData.menuItems, { name: "", price: "" }] });
    }
  };

  const removeMenuItem = (index: number) => {
    const newItems = formData.menuItems.filter((_, i) => i !== index);
    setFormData({ ...formData, menuItems: newItems.length > 0 ? newItems : [{ name: "", price: "" }] });
  };

  const updateMenuItem = (index: number, field: "name" | "price", value: string) => {
    const newItems = [...formData.menuItems];
    newItems[index][field] = value;
    setFormData({ ...formData, menuItems: newItems });
  };

  const addService = () => {
    if (newService.trim() && formData.services.length < 8 && newService.length <= 10) {
      setFormData({ ...formData, services: [...formData.services, newService.trim()] });
      setNewService("");
    }
  };

  const removeService = (index: number) => {
    setFormData({ ...formData, services: formData.services.filter((_, i) => i !== index) });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"><Clock className="w-3 h-3 mr-1" />승인 대기</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"><CheckCircle className="w-3 h-3 mr-1" />승인됨</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"><XCircle className="w-3 h-3 mr-1" />거절됨</Badge>;
      case "suspended":
        return <Badge variant="outline" className="bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"><AlertCircle className="w-3 h-3 mr-1" />일시중지</Badge>;
      default:
        return null;
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || categoryId;
  };

  const selectedCategory = categories.find(c => c.id === formData.categoryId);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A]">
        <Card className="p-6 text-center">
          <Store className="w-12 h-12 mx-auto mb-4 text-[#64748B]" />
          <h2 className="text-lg font-semibold mb-2">로그인이 필요합니다</h2>
          <p className="text-[#64748B] mb-4">내 업소를 관리하려면 로그인해주세요.</p>
          <Button onClick={() => navigate("/login")} data-testid="button-login">로그인</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
      <PageHeader title="내 업소 관리" backUrl="/settings" />
      
      <div className="p-4 pb-24 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">내 업소</h1>
            <p className="text-sm text-[#64748B]">업소 정보를 등록하고 관리하세요</p>
          </div>
          <Button onClick={handleCreate} data-testid="button-create-business">
            <Plus className="w-4 h-4 mr-2" />
            업소 등록
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </Card>
            ))}
          </div>
        ) : businesses && businesses.length > 0 ? (
          <div className="space-y-4">
            {businesses.map(business => (
              <Card key={business.id} className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]" data-testid={`card-business-${business.id}`}>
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
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-[#0F172A] dark:text-white truncate">{business.name}</h3>
                      {getStatusBadge(business.status)}
                    </div>
                    <p className="text-sm text-[#64748B] mb-1">{getCategoryName(business.categoryId)}</p>
                    {business.description && (
                      <p className="text-sm text-[#64748B] line-clamp-2">{business.description}</p>
                    )}
                    {business.status === "rejected" && business.rejectionReason && (
                      <p className="text-sm text-red-500 mt-2">거절 사유: {business.rejectionReason}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-xs text-[#64748B]">
                      <Eye className="w-3 h-3" />
                      <span>조회 {business.viewCount}회</span>
                      <span>•</span>
                      <span>{new Date(business.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      onClick={() => handleEdit(business)}
                      data-testid={`button-edit-${business.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="text-red-500 hover:text-red-600"
                      onClick={() => handleDelete(business)}
                      data-testid={`button-delete-${business.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <Store className="w-16 h-16 mx-auto mb-4 text-[#64748B]" />
            <h3 className="font-semibold text-[#0F172A] dark:text-white mb-2">등록된 업소가 없습니다</h3>
            <p className="text-sm text-[#64748B] mb-4">업소를 등록하여 다낭 여행자들에게 소개해보세요</p>
            <Button onClick={handleCreate} data-testid="button-create-first-business">
              <Plus className="w-4 h-4 mr-2" />
              첫 업소 등록하기
            </Button>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "업소 정보 수정" : "새 업소 등록"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "업소 정보를 수정합니다." : "업소 정보를 입력하면 관리자 승인 후 노출됩니다."}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic" data-testid="tab-basic">기본정보</TabsTrigger>
              <TabsTrigger value="menu" data-testid="tab-menu">메뉴/서비스</TabsTrigger>
              <TabsTrigger value="contact" data-testid="tab-contact">연락처</TabsTrigger>
              <TabsTrigger value="hours" data-testid="tab-hours">영업시간</TabsTrigger>
              <TabsTrigger value="alerts" data-testid="tab-alerts">알림</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 mt-4">
              <div>
                <Label htmlFor="name">업소 이름 *</Label>
                <Input 
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="업소 이름을 입력하세요"
                  data-testid="input-name"
                />
              </div>

              <div>
                <Label htmlFor="category">카테고리 *</Label>
                <Select 
                  value={formData.categoryId} 
                  onValueChange={(value) => setFormData({ ...formData, categoryId: value, subcategoryId: "" })}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="카테고리 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id} data-testid={`option-category-${cat.id}`}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedCategory && selectedCategory.subcategories.length > 0 && (
                <div>
                  <Label htmlFor="subcategory">세부 카테고리</Label>
                  <Select 
                    value={formData.subcategoryId} 
                    onValueChange={(value) => setFormData({ ...formData, subcategoryId: value })}
                  >
                    <SelectTrigger data-testid="select-subcategory">
                      <SelectValue placeholder="세부 카테고리 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedCategory.subcategories.map(sub => (
                        <SelectItem key={sub.id} value={sub.id} data-testid={`option-subcategory-${sub.id}`}>
                          {sub.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="description">업소 설명 (최대 200자)</Label>
                <Textarea 
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value.slice(0, 200) })}
                  placeholder="업소를 소개해주세요"
                  rows={3}
                  data-testid="input-description"
                />
                <p className="text-xs text-[#64748B] mt-1">{formData.description.length}/200자</p>
              </div>

              <div>
                <Label>대표 이미지</Label>
                <p className="text-xs text-[#64748B] mb-2">업소의 메인 이미지를 업로드하세요 (최대 5MB)</p>
                <input
                  ref={mainImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageUpload}
                  className="hidden"
                  data-testid="input-main-image-file"
                />
                {formData.mainImage ? (
                  <div className="relative aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden max-w-xs">
                    <img 
                      src={formData.mainImage} 
                      alt="대표 이미지" 
                      className="w-full h-full object-cover" 
                    />
                    <button 
                      type="button"
                      onClick={() => setFormData({ ...formData, mainImage: "" })}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                      data-testid="button-remove-main-image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => mainImageInputRef.current?.click()}
                    disabled={isUploadingMain}
                    className="w-full h-24 border-dashed"
                    data-testid="button-upload-main-image"
                  >
                    {isUploadingMain ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>업로드 중...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <Upload className="w-6 h-6" />
                        <span className="text-sm">이미지 업로드</span>
                      </div>
                    )}
                  </Button>
                )}
              </div>

              <div>
                <Label>갤러리 이미지 (최대 4장)</Label>
                <p className="text-xs text-[#64748B] mb-2">업소 상세페이지에 표시될 추가 이미지입니다 (각 5MB 이하)</p>
                <input
                  ref={galleryImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleGalleryImageUpload}
                  className="hidden"
                  data-testid="input-gallery-image-file"
                />
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {formData.galleryImages.map((url, index) => (
                    <div key={index} className="relative aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <img src={url} alt={`갤러리 ${index + 1}`} className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => {
                          const newImages = formData.galleryImages.filter((_, i) => i !== index);
                          setFormData({ ...formData, galleryImages: newImages });
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
                        data-testid={`button-remove-gallery-${index}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {formData.galleryImages.length < 4 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => galleryImageInputRef.current?.click()}
                      disabled={isUploadingGallery}
                      className="aspect-video border-dashed"
                      data-testid="button-upload-gallery-image"
                    >
                      {isUploadingGallery ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <Plus className="w-5 h-5" />
                          <span className="text-xs">이미지 추가</span>
                        </div>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="menu" className="space-y-4 mt-4">
              <div>
                <Label>서비스 배지 (최대 8개, 각 10자 이내)</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.services.map((service, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {service}
                      <button onClick={() => removeService(index)} className="ml-1">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                {formData.services.length < 8 && (
                  <div className="flex gap-2">
                    <Input 
                      value={newService}
                      onChange={(e) => setNewService(e.target.value.slice(0, 10))}
                      placeholder="서비스 입력 (예: 한국어 상담)"
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addService())}
                      data-testid="input-new-service"
                    />
                    <Button type="button" variant="outline" onClick={addService} data-testid="button-add-service">추가</Button>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="menuTitle">메뉴 타이틀</Label>
                <Input 
                  id="menuTitle"
                  value={formData.menuTitle}
                  onChange={(e) => setFormData({ ...formData, menuTitle: e.target.value })}
                  placeholder="예: 추천메뉴, 서비스 가격"
                  data-testid="input-menu-title"
                />
              </div>

              <div>
                <Label>메뉴 항목 (최대 5개)</Label>
                <div className="space-y-2">
                  {formData.menuItems.map((item, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <Input 
                        value={item.name}
                        onChange={(e) => updateMenuItem(index, "name", e.target.value)}
                        placeholder="메뉴명"
                        className="flex-1"
                        data-testid={`input-menu-name-${index}`}
                      />
                      <div className="flex items-center gap-1">
                        <Input 
                          value={item.price ? Number(item.price.replace(/,/g, '')).toLocaleString('ko-KR') : ''}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/[^0-9]/g, '');
                            updateMenuItem(index, "price", rawValue);
                          }}
                          placeholder="가격"
                          className="w-32"
                          type="text"
                          inputMode="numeric"
                          data-testid={`input-menu-price-${index}`}
                        />
                        <span className="text-sm text-[#64748B] font-medium whitespace-nowrap">VND</span>
                      </div>
                      {formData.menuItems.length > 1 && (
                        <Button 
                          type="button" 
                          size="icon" 
                          variant="ghost" 
                          onClick={() => removeMenuItem(index)}
                          data-testid={`button-remove-menu-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  {formData.menuItems.length < 5 && (
                    <Button type="button" variant="outline" size="sm" onClick={addMenuItem} data-testid="button-add-menu">
                      <Plus className="w-4 h-4 mr-1" /> 메뉴 추가
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="space-y-4 mt-4">
              <div>
                <Label htmlFor="phone">전화번호</Label>
                <Input 
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="예: +84-123-456-7890"
                  data-testid="input-phone"
                />
              </div>

              <div>
                <Label htmlFor="kakaoUrl">카카오톡 문의 링크</Label>
                <Input 
                  id="kakaoUrl"
                  value={formData.kakaoUrl}
                  onChange={(e) => setFormData({ ...formData, kakaoUrl: e.target.value })}
                  placeholder="카카오톡 오픈채팅 또는 채널 링크"
                  data-testid="input-kakao"
                />
              </div>

              <div>
                <Label htmlFor="website">홈페이지</Label>
                <Input 
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://"
                  data-testid="input-website"
                />
              </div>

              <div>
                <Label htmlFor="address">주소</Label>
                <Input 
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="구글맵 주소를 입력하세요"
                  data-testid="input-address"
                />
              </div>

              <div>
                <Label htmlFor="mapUrl">구글맵 URL</Label>
                <Input 
                  id="mapUrl"
                  value={formData.mapUrl}
                  onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                  placeholder="구글맵 공유 링크"
                  data-testid="input-map-url"
                />
              </div>
            </TabsContent>

            <TabsContent value="hours" className="space-y-4 mt-4">
              <div>
                <Label htmlFor="weekday">평일 영업시간</Label>
                <Input 
                  id="weekday"
                  value={formData.businessHours.weekday}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    businessHours: { ...formData.businessHours, weekday: e.target.value }
                  })}
                  placeholder="예: 오전 9:00 - 오후 10:00"
                  data-testid="input-weekday-hours"
                />
              </div>

              <div>
                <Label htmlFor="weekend">주말 영업시간</Label>
                <Input 
                  id="weekend"
                  value={formData.businessHours.weekend}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    businessHours: { ...formData.businessHours, weekend: e.target.value }
                  })}
                  placeholder="예: 오전 10:00 - 오후 9:00"
                  data-testid="input-weekend-hours"
                />
              </div>

              <div>
                <Label htmlFor="breakTime">브레이크타임</Label>
                <Input 
                  id="breakTime"
                  value={formData.businessHours.breakTime}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    businessHours: { ...formData.businessHours, breakTime: e.target.value }
                  })}
                  placeholder="예: 오후 3:00 - 오후 5:00"
                  data-testid="input-break-time"
                />
              </div>

              <div>
                <Label htmlFor="holiday">휴무일</Label>
                <Input 
                  id="holiday"
                  value={formData.businessHours.holiday}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    businessHours: { ...formData.businessHours, holiday: e.target.value }
                  })}
                  placeholder="예: 매주 월요일"
                  data-testid="input-holiday"
                />
              </div>
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4 mt-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <Label>업소 알림</Label>
                  <p className="text-xs text-[#64748B]">공지, 이벤트, 할인쿠폰 등을 등록하세요</p>
                </div>
                {formData.alerts.length < 5 && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const newAlert: Alert = {
                        id: `alert_${Date.now()}`,
                        type: "notice",
                        title: "",
                        message: "",
                        isActive: true,
                      };
                      setFormData({ ...formData, alerts: [...formData.alerts, newAlert] });
                    }}
                    data-testid="button-add-alert"
                  >
                    <Plus className="w-4 h-4 mr-1" /> 알림 추가
                  </Button>
                )}
              </div>

              {formData.alerts.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed rounded-lg">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-[#64748B]" />
                  <p className="text-sm text-[#64748B]">등록된 알림이 없습니다</p>
                  <p className="text-xs text-[#64748B] mt-1">위의 "알림 추가" 버튼을 클릭하여 추가하세요</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.alerts.map((alert, index) => (
                    <Card key={alert.id} className="p-4 bg-gray-50 dark:bg-gray-800">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Select 
                            value={alert.type} 
                            onValueChange={(value) => {
                              const newAlerts = [...formData.alerts];
                              newAlerts[index] = { ...alert, type: value as Alert["type"] };
                              setFormData({ ...formData, alerts: newAlerts });
                            }}
                          >
                            <SelectTrigger className="w-28" data-testid={`select-alert-type-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="notice">공지</SelectItem>
                              <SelectItem value="event">이벤트</SelectItem>
                              <SelectItem value="discount">할인</SelectItem>
                              <SelectItem value="coupon">쿠폰</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-2">
                            <Switch 
                              checked={alert.isActive}
                              onCheckedChange={(checked) => {
                                const newAlerts = [...formData.alerts];
                                newAlerts[index] = { ...alert, isActive: checked };
                                setFormData({ ...formData, alerts: newAlerts });
                              }}
                              data-testid={`switch-alert-active-${index}`}
                            />
                            <span className="text-xs text-[#64748B]">{alert.isActive ? "활성" : "비활성"}</span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            const newAlerts = formData.alerts.filter((_, i) => i !== index);
                            setFormData({ ...formData, alerts: newAlerts });
                          }}
                          data-testid={`button-remove-alert-${index}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <div className="space-y-2">
                        <Input 
                          value={alert.title}
                          onChange={(e) => {
                            const newAlerts = [...formData.alerts];
                            newAlerts[index] = { ...alert, title: e.target.value };
                            setFormData({ ...formData, alerts: newAlerts });
                          }}
                          placeholder="알림 제목 (예: 오픈 기념 할인 이벤트)"
                          data-testid={`input-alert-title-${index}`}
                        />
                        <Textarea 
                          value={alert.message || ""}
                          onChange={(e) => {
                            const newAlerts = [...formData.alerts];
                            newAlerts[index] = { ...alert, message: e.target.value };
                            setFormData({ ...formData, alerts: newAlerts });
                          }}
                          placeholder="알림 내용을 입력하세요"
                          rows={2}
                          data-testid={`input-alert-message-${index}`}
                        />
                        {(alert.type === "discount" || alert.type === "coupon") && (
                          <Input 
                            value={alert.discountRate || ""}
                            onChange={(e) => {
                              const newAlerts = [...formData.alerts];
                              newAlerts[index] = { ...alert, discountRate: e.target.value };
                              setFormData({ ...formData, alerts: newAlerts });
                            }}
                            placeholder="할인율 (예: 20%)"
                            data-testid={`input-alert-discount-${index}`}
                          />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={resetForm} data-testid="button-cancel">
              취소
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-save-business"
            >
              {createMutation.isPending || updateMutation.isPending ? "저장 중..." : isEditing ? "수정" : "등록 요청"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>업소 삭제</DialogTitle>
            <DialogDescription>
              "{deleteTarget?.name}"을(를) 정말 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} data-testid="button-cancel-delete">
              취소
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
