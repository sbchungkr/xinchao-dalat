import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Plus, Edit2, Trash2, Eye, Clock, CheckCircle, XCircle, 
  ChevronRight, Store, AlertCircle, Upload, X, MapPin,
  Phone, Globe, MessageCircle, Image as ImageIcon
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

  const { data: businesses, isLoading } = useQuery<BusinessRegistration[]>({
    queryKey: ["/api/my-businesses"],
  });

  const { data: user } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/me"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return apiRequest("/api/my-businesses", {
        method: "POST",
        body: JSON.stringify(data),
      });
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
      return apiRequest(`/api/my-businesses/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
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
      return apiRequest(`/api/my-businesses/${id}`, { method: "DELETE" });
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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic" data-testid="tab-basic">기본정보</TabsTrigger>
              <TabsTrigger value="menu" data-testid="tab-menu">메뉴/서비스</TabsTrigger>
              <TabsTrigger value="contact" data-testid="tab-contact">연락처</TabsTrigger>
              <TabsTrigger value="hours" data-testid="tab-hours">영업시간</TabsTrigger>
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
                <Label>대표 이미지 URL</Label>
                <Input 
                  value={formData.mainImage}
                  onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                  placeholder="이미지 URL을 입력하세요"
                  data-testid="input-main-image"
                />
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
                    <div key={index} className="flex gap-2">
                      <Input 
                        value={item.name}
                        onChange={(e) => updateMenuItem(index, "name", e.target.value)}
                        placeholder="메뉴명"
                        className="flex-1"
                        data-testid={`input-menu-name-${index}`}
                      />
                      <Input 
                        value={item.price}
                        onChange={(e) => updateMenuItem(index, "price", e.target.value)}
                        placeholder="가격"
                        className="w-32"
                        data-testid={`input-menu-price-${index}`}
                      />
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
