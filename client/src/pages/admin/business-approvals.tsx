import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  CheckCircle, XCircle, Clock, Eye, Store, Search, ArrowUpDown,
  MapPin, Phone, Globe, MessageCircle, AlertCircle, Star, Plus, Pencil, 
  Power, PowerOff, Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart,
  Building, Hotel, Flag, Gift, Car, Briefcase, DollarSign, Coins, Trash2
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
  isPremium?: boolean;
  isPaid?: boolean;
  businessOrigin?: "korean" | "vietnamese" | "other";
  order: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

// Categories will be fetched from API instead of hardcoded data

const categoryIcons: Record<string, any> = {
  massage: Sparkles,
  restaurant: Utensils,
  barbershop: Scissors,
  cafe: Coffee,
  sauna: Flame,
  mart: ShoppingCart,
  realestate: Building,
  hotel: Hotel,
  golf: Flag,
  souvenir: Gift,
  taxi: Car,
  business: Briefcase,
  exchange: Coins,
};

interface BusinessFormData {
  name: string;
  categoryId: string;
  subcategoryId: string;
  description: string;
  businessOrigin: "korean" | "vietnamese" | "other";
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
  businessOrigin: "korean",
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
  
  const [mainTab, setMainTab] = useState("businesses");
  const [businessTab, setBusinessTab] = useState("all");
  const [businessOriginFilter, setBusinessOriginFilter] = useState<"korean" | "vietnamese">("korean");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessRegistration | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessRegistration | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [formData, setFormData] = useState<BusinessFormData>(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [businessToDelete, setBusinessToDelete] = useState<BusinessRegistration | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [categoryOriginTab, setCategoryOriginTab] = useState<"korean" | "vietnamese">("korean");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryId, setNewCategoryId] = useState("");
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [addingSubcategoryTo, setAddingSubcategoryTo] = useState<string | null>(null);
  const [newSubcategoryId, setNewSubcategoryId] = useState("");
  const [newSubcategoryName, setNewSubcategoryName] = useState("");

  // Fetch all businesses from database only
  const { data, isLoading, refetch } = useQuery<{ registrations: BusinessRegistration[]; total: number }>({
    queryKey: ["/api/admin/business-registrations"],
  });

  const { data: pendingCount } = useQuery<{ count: number }>({
    queryKey: ["/api/admin/business-registrations/pending-count"],
  });

  // Fetch categories for management and display (filtered by origin for category management)
  const { data: categoriesData, refetch: refetchCategories } = useQuery<{ categories: any[] }>({
    queryKey: ["/api/admin/categories", categoryOriginTab],
    queryFn: () => fetch(`/api/admin/categories?origin=${categoryOriginTab}`, { credentials: 'include' }).then(res => res.json()),
  });
  
  // Fetch all categories for business form (not filtered by origin)
  const { data: allCategoriesData } = useQuery<{ categories: any[] }>({
    queryKey: ["/api/admin/categories", "all"],
    queryFn: () => fetch(`/api/admin/categories`, { credentials: 'include' }).then(res => res.json()),
  });

  // Transform DB categories to the format needed for CategoryIconFilter (use allCategoriesData for business form)
  const categories = useMemo(() => {
    const data = allCategoriesData?.categories || [];
    return data
      .filter(cat => cat.level === 1)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon || "Store",
        businessOrigin: cat.businessOrigin,
        subcategories: data
          .filter(sub => sub.level === 2 && sub.parentId === cat.id)
          .map(sub => ({ id: sub.id, name: sub.name }))
      }));
  }, [allCategoriesData]);

  const createCategoryMutation = useMutation({
    mutationFn: async (data: { id: string; name: string; parentId?: string; level: number; businessOrigin: string }) => {
      return apiRequest("POST", "/api/admin/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "카테고리 생성 완료", duration: 2000 });
      setNewCategoryName("");
      setNewCategoryId("");
    },
    onError: (error: Error) => {
      toast({ title: "카테고리 생성 실패", description: error.message, variant: "destructive" });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      return apiRequest("PATCH", `/api/admin/categories/${id}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "카테고리 수정 완료", duration: 2000 });
      setEditingCategory(null);
    },
    onError: (error: Error) => {
      toast({ title: "카테고리 수정 실패", description: error.message, variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "카테고리 삭제 완료", duration: 2000 });
    },
    onError: (error: Error) => {
      toast({ title: "카테고리 삭제 실패", description: error.message, variant: "destructive" });
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations/pending-count"] });
      toast({ title: "승인 완료", description: "업소가 승인되었습니다." });
      setDetailDialogOpen(false);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations/pending-count"] });
      toast({ title: "거절 완료", description: "업소 등록이 거절되었습니다." });
      setRejectDialogOpen(false);
      setRejectReason("");
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, { isFeatured });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "업데이트 완료", duration: 2000 });
    },
  });

  const togglePremiumMutation = useMutation({
    mutationFn: async ({ id, isPremium }: { id: string; isPremium: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, { isPremium });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "업데이트 완료", duration: 2000 });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "상태 변경 완료", duration: 2000 });
    },
  });

  const togglePaidMutation = useMutation({
    mutationFn: async ({ id, isPaid }: { id: string; isPaid: boolean }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, { isPaid });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "입점 유형 변경 완료", duration: 2000 });
    },
  });

  const updateBusinessMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest("PATCH", `/api/admin/business-registrations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "수정 완료", description: "업소 정보가 수정되었습니다.", duration: 3000 });
      setEditMode(false);
      setEditingBusiness(null);
    },
    onError: (error: Error) => {
      toast({ title: "수정 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const createBusinessMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/admin/business-registrations", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "등록 완료", description: "새 업소가 등록되었습니다.", duration: 3000 });
      setEditMode(false);
      setIsCreatingNew(false);
      setFormData(initialFormData);
    },
    onError: (error: Error) => {
      toast({ title: "등록 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/business-registrations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      toast({ title: "삭제 완료", description: "업소가 삭제되었습니다.", duration: 3000 });
      setDeleteDialogOpen(false);
      setBusinessToDelete(null);
    },
    onError: (error: Error) => {
      toast({ title: "삭제 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const getCategoryName = (categoryId: string) => {
    const cat = categories.find(c => c.id === categoryId);
    return cat?.name || categoryId;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"><Clock className="w-3 h-3 mr-1" />대기중</Badge>;
      case "approved":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"><CheckCircle className="w-3 h-3 mr-1" />승인됨</Badge>;
      case "rejected":
        return <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"><XCircle className="w-3 h-3 mr-1" />거절됨</Badge>;
      case "suspended":
        return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"><AlertCircle className="w-3 h-3 mr-1" />중지됨</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setEditingBusiness(null);
    setFormData(initialFormData);
    setEditMode(true);
  };

  const handleDeleteClick = (business: BusinessRegistration) => {
    setBusinessToDelete(business);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (businessToDelete) {
      deleteBusinessMutation.mutate(businessToDelete.id);
    }
  };

  const handleEdit = (business: BusinessRegistration) => {
    setEditingBusiness(business);
    setIsCreatingNew(false);
    setFormData({
      name: business.name || "",
      categoryId: business.categoryId || "",
      subcategoryId: business.subcategoryId || "",
      description: business.description || "",
      businessOrigin: (business as any).businessOrigin || "korean",
      mainImage: business.mainImage || "",
      galleryImages: business.galleryImages || [],
      services: business.services || [],
      menuTitle: business.menuTitle || "메뉴",
      menuItems: business.menuItems && business.menuItems.length > 0 
        ? business.menuItems 
        : [{ name: "", price: "" }],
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
        holiday: business.businessHours?.holiday || "" 
      },
      alerts: business.alerts || [],
    });
    setEditMode(true);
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

  // Filter and sort businesses
  const allBusinesses = data?.registrations || [];
  
  // First filter by business origin (한인업소/베트남업소)
  const originFilteredBusinesses = allBusinesses.filter(b => b.businessOrigin === businessOriginFilter);
  
  // Filter by status for different tabs
  // Include businesses with status "approved" or null/undefined (legacy data)
  const pendingBusinesses = originFilteredBusinesses.filter(b => b.status === "pending");
  const approvedBusinesses = originFilteredBusinesses.filter(b => b.status !== "pending" && b.status !== "rejected");
  // 메인화면 노출업소: 환전소를 제외한 모든 업소
  const featuredBusinesses = approvedBusinesses.filter(b => b.categoryId !== "exchange");
  const premiumBusinesses = approvedBusinesses.filter(b => b.isPremium);
  const freeBusinesses = approvedBusinesses.filter(b => !b.isPaid);
  const paidBusinesses = approvedBusinesses.filter(b => b.isPaid);
  const exchangeBusinesses = approvedBusinesses.filter(b => b.categoryId === "exchange");

  // Apply search and category filter
  const filterBusinesses = (businesses: BusinessRegistration[]) => {
    let filtered = businesses;
    
    if (selectedCategory) {
      filtered = filtered.filter(b => b.categoryId === selectedCategory);
    }
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(b => 
        b.name.toLowerCase().includes(query) ||
        b.description?.toLowerCase().includes(query)
      );
    }
    
    // Sort
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name, "ko");
        case "date":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "views":
          return (b.viewCount || 0) - (a.viewCount || 0);
        case "order":
          return (a.order || 0) - (b.order || 0);
        default:
          return 0;
      }
    });
  };

  // Business Card Component
  const BusinessCard = ({ business }: { business: BusinessRegistration }) => {
    const CategoryIcon = categoryIcons[business.categoryId] || Store;
    
    return (
      <Card 
        className="overflow-hidden bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]"
        data-testid={`card-business-${business.id}`}
      >
        <div 
          className="aspect-[16/10] relative cursor-pointer hover:opacity-90 transition-opacity"
          onClick={() => handleEdit(business)}
          data-testid={`image-edit-${business.id}`}
        >
          {business.mainImage ? (
            <img 
              src={business.mainImage} 
              alt={business.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              <CategoryIcon className="w-12 h-12 text-[#64748B]" />
            </div>
          )}
          {!business.isActive && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
              <Badge className="bg-red-600">비활성화</Badge>
            </div>
          )}
          <div className="absolute top-2 left-2 flex gap-1 pointer-events-none">
            {business.isPremium && (
              <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </div>
          <div className="absolute top-2 right-2 flex gap-1 pointer-events-none">
            {business.isPaid && (
              <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                <span className="text-white text-xs font-bold">유</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-3">
          <h3 className="font-semibold text-sm text-[#0F172A] dark:text-white truncate">{business.name}</h3>
          <p className="text-xs text-[#64748B] truncate">{getCategoryName(business.categoryId)}</p>
          
          <div className="flex items-center gap-1.5 mt-2">
            <Button
              size="sm"
              variant="ghost"
              className={`h-6 w-6 p-0 border-0 toggle-elevate ${business.isPremium ? "toggle-elevated bg-amber-500 text-white" : ""}`}
              onClick={() => togglePremiumMutation.mutate({ id: business.id, isPremium: !business.isPremium })}
              title={business.isPremium ? "프리미엄 해제" : "프리미엄 설정"}
              data-testid={`button-premium-${business.id}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className={`px-2 h-6 text-xs border-0 ${business.isPaid ? "bg-red-500 hover:bg-red-600 text-white" : ""}`}
              onClick={() => togglePaidMutation.mutate({ id: business.id, isPaid: !business.isPaid })}
              data-testid={`button-paid-${business.id}`}
            >
              {business.isPaid ? "유료" : "무료"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 border-0 text-red-500 hover:text-red-700 hover:bg-red-100"
              onClick={() => handleDeleteClick(business)}
              title="업소 삭제"
              data-testid={`button-delete-${business.id}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
            <div className="flex-1" />
            <Switch
              checked={business.isActive}
              onCheckedChange={(checked) => toggleActiveMutation.mutate({ id: business.id, isActive: checked })}
              className={`${business.isActive ? "data-[state=checked]:bg-green-500" : "data-[state=unchecked]:bg-red-500"}`}
              data-testid={`switch-active-${business.id}`}
            />
          </div>
        </div>
      </Card>
    );
  };

  // Pending Business Card (for 입점관리)
  const PendingBusinessCard = ({ business }: { business: BusinessRegistration }) => {
    const CategoryIcon = categoryIcons[business.categoryId] || Store;
    
    return (
      <Card 
        className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]"
        data-testid={`card-pending-${business.id}`}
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
              <CategoryIcon className="w-8 h-8 text-[#64748B]" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-semibold text-[#0F172A] dark:text-white">{business.name}</h3>
              {getStatusBadge(business.status)}
            </div>
            <p className="text-sm text-[#64748B]">{getCategoryName(business.categoryId)}</p>
            {business.description && (
              <p className="text-sm text-[#64748B] line-clamp-2 mt-1">{business.description}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-xs text-[#64748B]">
              <span>{new Date(business.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <Button 
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              onClick={() => approveMutation.mutate(business.id)}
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
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => handleEdit(business)}
              data-testid={`button-edit-pending-${business.id}`}
            >
              <Pencil className="w-4 h-4 mr-1" />
              수정
            </Button>
          </div>
        </div>
      </Card>
    );
  };

  // Category Icon Filter - filter by businessOriginFilter
  const filteredCategories = useMemo(() => {
    return categories.filter(cat => cat.businessOrigin === businessOriginFilter);
  }, [categories, businessOriginFilter]);

  const CategoryIconFilter = () => (
    <div className="w-full flex flex-wrap gap-2 p-2 bg-gray-50 dark:bg-[#0F172A] rounded-lg">
      <Button
        size="sm"
        variant={selectedCategory === null ? "default" : "outline"}
        onClick={() => setSelectedCategory(null)}
        className="h-9"
        data-testid="button-category-all"
      >
        전체
      </Button>
      {filteredCategories.map(cat => {
        const Icon = categoryIcons[cat.id] || categoryIcons[cat.id.replace("vn-", "")] || Store;
        return (
          <Button
            key={cat.id}
            size="sm"
            variant={selectedCategory === cat.id ? "default" : "outline"}
            onClick={() => setSelectedCategory(cat.id)}
            className="h-9"
            title={cat.name}
            data-testid={`button-category-${cat.id}`}
          >
            <Icon className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">{cat.name}</span>
          </Button>
        );
      })}
    </div>
  );


  // Business Grid
  const BusinessGrid = ({ businesses }: { businesses: BusinessRegistration[] }) => {
    const filtered = filterBusinesses(businesses);
    
    if (filtered.length === 0) {
      return (
        <Card className="p-8 text-center bg-white dark:bg-[#1E293B]">
          <Store className="w-12 h-12 mx-auto mb-4 text-[#64748B]" />
          <p className="text-[#64748B]">업소가 없습니다</p>
        </Card>
      );
    }
    
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {filtered.map(business => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] dark:text-white">업소 관리</h1>
            <p className="text-[#64748B] dark:text-[#94A3B8] mt-1">
              총 {allBusinesses.length}개 업소
              {pendingCount && pendingCount.count > 0 && (
                <Badge className="ml-2 bg-yellow-500">{pendingCount.count}개 승인 대기</Badge>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCreateNew} data-testid="button-create-business">
              <Plus className="w-4 h-4 mr-2" />
              새 업소 등록
            </Button>
            <Button variant="outline" onClick={() => setCategoryDialogOpen(true)} data-testid="button-manage-categories">
              <Pencil className="w-4 h-4 mr-2" />
              카테고리 관리
            </Button>
          </div>
        </div>

        <Tabs value={mainTab} onValueChange={setMainTab}>
          <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-flex">
            <TabsTrigger value="businesses" data-testid="tab-businesses">
              업소정보관리
            </TabsTrigger>
            <TabsTrigger value="registrations" data-testid="tab-registrations">
              입점관리
              {pendingCount && pendingCount.count > 0 && (
                <Badge className="ml-2 bg-yellow-500 text-xs">{pendingCount.count}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="businesses" className="space-y-4">
            <div className="flex bg-[#E8E8E8] dark:bg-[#1E293B] rounded-xl p-1 mb-4">
              <button
                onClick={() => setBusinessOriginFilter("korean")}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                  businessOriginFilter === "korean" 
                    ? "bg-[#3B82F6] text-white" 
                    : "text-[#64748B]"
                }`}
                data-testid="tab-korean-admin"
              >
                한인업소
              </button>
              <button
                onClick={() => setBusinessOriginFilter("vietnamese")}
                className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                  businessOriginFilter === "vietnamese" 
                    ? "bg-[#3B82F6] text-white" 
                    : "text-[#64748B]"
                }`}
                data-testid="tab-vietnamese-admin"
              >
                베트남업소
              </button>
            </div>

            <Tabs value={businessTab} onValueChange={setBusinessTab}>
              <TabsList className="flex-wrap">
                <TabsTrigger value="all" data-testid="tab-all-businesses">
                  전체 ({approvedBusinesses.length})
                </TabsTrigger>
                <TabsTrigger value="featured" data-testid="tab-featured">
                  메인화면 노출업소 ({featuredBusinesses.length})
                </TabsTrigger>
                <TabsTrigger value="premium" data-testid="tab-premium">
                  프리미엄화면 노출업소 ({premiumBusinesses.length})
                </TabsTrigger>
                <TabsTrigger value="free" data-testid="tab-free">
                  무료입점업소 ({freeBusinesses.length})
                </TabsTrigger>
                <TabsTrigger value="paid" data-testid="tab-paid">
                  유료입점업소 ({paidBusinesses.length})
                </TabsTrigger>
                <TabsTrigger value="exchange" data-testid="tab-exchange">
                  환전소 ({exchangeBusinesses.length})
                </TabsTrigger>
              </TabsList>

              <div className="space-y-4 mt-4">
                <CategoryIconFilter />
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                    <Input
                      placeholder="업소 이름 검색..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-search"
                    />
                  </div>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-40" data-testid="select-sort">
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="정렬" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">이름순</SelectItem>
                      <SelectItem value="date">최신순</SelectItem>
                      <SelectItem value="views">조회수순</SelectItem>
                      <SelectItem value="order">순서</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <TabsContent value="all" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={approvedBusinesses} />
                  )}
                </TabsContent>

                <TabsContent value="featured" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={featuredBusinesses} />
                  )}
                </TabsContent>

                <TabsContent value="premium" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={premiumBusinesses} />
                  )}
                </TabsContent>

                <TabsContent value="free" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={freeBusinesses} />
                  )}
                </TabsContent>

                <TabsContent value="paid" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={paidBusinesses} />
                  )}
                </TabsContent>

                <TabsContent value="exchange" className="mt-0">
                  {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                      ))}
                    </div>
                  ) : (
                    <BusinessGrid businesses={exchangeBusinesses} />
                  )}
                </TabsContent>
              </div>
            </Tabs>
          </TabsContent>

          <TabsContent value="registrations" className="space-y-4">
            <Card className="p-4 bg-white dark:bg-[#1E293B]">
              <h2 className="font-semibold mb-4">입점 신청 대기 ({pendingBusinesses.length}건)</h2>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <Card key={i} className="p-4 animate-pulse">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    </Card>
                  ))}
                </div>
              ) : pendingBusinesses.length > 0 ? (
                <div className="space-y-4">
                  {pendingBusinesses.map(business => (
                    <PendingBusinessCard key={business.id} business={business} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-[#64748B]">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                  <p>대기 중인 입점 신청이 없습니다</p>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>입점 거절</DialogTitle>
            <DialogDescription>
              거절 사유를 입력해주세요. 신청자에게 전달됩니다.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="거절 사유를 입력하세요..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            data-testid="textarea-reject-reason"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedBusiness && rejectMutation.mutate({ id: selectedBusiness.id, reason: rejectReason })}
              disabled={!rejectReason.trim() || rejectMutation.isPending}
              data-testid="button-confirm-reject"
            >
              거절
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>업소 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              "{businessToDelete?.name}" 업소를 삭제하시겠습니까?
              <br />
              삭제된 업소는 복구할 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600"
              data-testid="button-confirm-delete"
            >
              {deleteBusinessMutation.isPending ? "삭제 중..." : "삭제"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Category Management Dialog */}
      <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>카테고리 관리</DialogTitle>
            <DialogDescription>
              업소 카테고리를 등록하고 편집할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          
          {/* Origin Tabs */}
          <Tabs value={categoryOriginTab} onValueChange={(v) => setCategoryOriginTab(v as "korean" | "vietnamese")} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="korean" data-testid="tab-korean-categories">한인업소 카테고리</TabsTrigger>
              <TabsTrigger value="vietnamese" data-testid="tab-vietnamese-categories">베트남업소 카테고리</TabsTrigger>
            </TabsList>
          </Tabs>
          
          {/* Add New Category */}
          <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
            <h3 className="font-semibold mb-3">새 카테고리 추가 ({categoryOriginTab === "korean" ? "한인업소" : "베트남업소"})</h3>
            <div className="flex gap-2">
              <Input
                placeholder="카테고리 ID (영문)"
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(e.target.value)}
                className="flex-1"
                data-testid="input-category-id"
              />
              <Input
                placeholder="카테고리 이름 (한글)"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1"
                data-testid="input-category-name"
              />
              <Button
                onClick={() => {
                  if (newCategoryId && newCategoryName) {
                    const idPrefix = categoryOriginTab === "vietnamese" ? "vn-" : "";
                    createCategoryMutation.mutate({ 
                      id: idPrefix + newCategoryId, 
                      name: newCategoryName, 
                      level: 1,
                      businessOrigin: categoryOriginTab 
                    });
                  }
                }}
                disabled={!newCategoryId || !newCategoryName || createCategoryMutation.isPending}
                data-testid="button-add-category"
              >
                <Plus className="w-4 h-4 mr-1" />
                추가
              </Button>
            </div>
          </div>

          {/* Category List - Hierarchical */}
          <div className="space-y-2 mt-4">
            <h3 className="font-semibold">카테고리 목록</h3>
            {categoriesData?.categories?.filter(c => c.level === 1).map((parentCat) => (
              <div key={parentCat.id} className="border rounded-lg overflow-hidden">
                {/* Level 1 Category */}
                <div className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-700">
                  {editingCategory?.id === parentCat.id ? (
                    <>
                      <Input
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        className="flex-1"
                        data-testid={`input-edit-category-${parentCat.id}`}
                      />
                      <Button
                        size="sm"
                        onClick={() => updateCategoryMutation.mutate({ id: parentCat.id, name: editingCategory.name })}
                        disabled={updateCategoryMutation.isPending}
                        data-testid={`button-save-category-${parentCat.id}`}
                      >
                        저장
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingCategory(null)}
                        data-testid={`button-cancel-edit-${parentCat.id}`}
                      >
                        취소
                      </Button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-gray-500 w-28 truncate">{parentCat.id}</span>
                      <span className="flex-1 font-semibold">{parentCat.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setAddingSubcategoryTo(parentCat.id);
                          setNewSubcategoryId("");
                          setNewSubcategoryName("");
                        }}
                        title="서브카테고리 추가"
                        data-testid={`button-add-subcategory-${parentCat.id}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingCategory({ id: parentCat.id, name: parentCat.name })}
                        data-testid={`button-edit-category-${parentCat.id}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          if (confirm(`"${parentCat.name}" 카테고리를 삭제하시겠습니까?`)) {
                            deleteCategoryMutation.mutate(parentCat.id);
                          }
                        }}
                        data-testid={`button-delete-category-${parentCat.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  )}
                </div>
                {/* Add Subcategory Input */}
                {addingSubcategoryTo === parentCat.id && (
                  <div className="flex items-center gap-2 p-2 pl-6 border-t bg-blue-50 dark:bg-blue-900/20">
                    <Input
                      placeholder="서브카테고리 ID (영문)"
                      value={newSubcategoryId}
                      onChange={(e) => setNewSubcategoryId(e.target.value)}
                      className="flex-1"
                      data-testid="input-subcategory-id"
                    />
                    <Input
                      placeholder="서브카테고리 이름 (한글)"
                      value={newSubcategoryName}
                      onChange={(e) => setNewSubcategoryName(e.target.value)}
                      className="flex-1"
                      data-testid="input-subcategory-name"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (newSubcategoryId && newSubcategoryName) {
                          const idPrefix = categoryOriginTab === "vietnamese" ? "vn-" : "";
                          createCategoryMutation.mutate({
                            id: idPrefix + newSubcategoryId,
                            name: newSubcategoryName,
                            parentId: parentCat.id,
                            level: 2,
                            businessOrigin: categoryOriginTab
                          });
                          setAddingSubcategoryTo(null);
                          setNewSubcategoryId("");
                          setNewSubcategoryName("");
                        }
                      }}
                      disabled={!newSubcategoryId || !newSubcategoryName || createCategoryMutation.isPending}
                      data-testid="button-save-subcategory"
                    >
                      추가
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAddingSubcategoryTo(null)}
                      data-testid="button-cancel-subcategory"
                    >
                      취소
                    </Button>
                  </div>
                )}
                {/* Level 2 Subcategories */}
                {categoriesData?.categories?.filter(c => c.level === 2 && c.parentId === parentCat.id).map((subCat) => (
                  <div key={subCat.id} className="flex items-center gap-2 p-2 pl-6 border-t bg-white dark:bg-gray-800">
                    {editingCategory?.id === subCat.id ? (
                      <>
                        <Input
                          value={editingCategory.name}
                          onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                          className="flex-1"
                          data-testid={`input-edit-category-${subCat.id}`}
                        />
                        <Button
                          size="sm"
                          onClick={() => updateCategoryMutation.mutate({ id: subCat.id, name: editingCategory.name })}
                          disabled={updateCategoryMutation.isPending}
                          data-testid={`button-save-category-${subCat.id}`}
                        >
                          저장
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingCategory(null)}
                          data-testid={`button-cancel-edit-${subCat.id}`}
                        >
                          취소
                        </Button>
                      </>
                    ) : (
                      <>
                        <span className="text-xs text-gray-400 w-28 truncate">{subCat.id}</span>
                        <span className="flex-1 text-gray-700 dark:text-gray-300">{subCat.name}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingCategory({ id: subCat.id, name: subCat.name })}
                          data-testid={`button-edit-category-${subCat.id}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => {
                            if (confirm(`"${subCat.name}" 카테고리를 삭제하시겠습니까?`)) {
                              deleteCategoryMutation.mutate(subCat.id);
                            }
                          }}
                          data-testid={`button-delete-category-${subCat.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Mode */}
      {editMode && (
        <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
          <BusinessDetailEditor
            formData={formData}
            setFormData={setFormData}
            onSave={handleEditorSave}
            onCancel={handleEditorCancel}
            isEditing={!isCreatingNew}
            isSaving={createBusinessMutation.isPending || updateBusinessMutation.isPending}
            categories={categories}
          />
        </div>
      )}
    </AdminLayout>
  );
}
