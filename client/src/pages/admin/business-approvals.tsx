import { useState, useMemo, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Store, Search, ArrowUpDown, Plus, Pencil, CheckCircle, XCircle, Clock, AlertCircle,
  Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart,
  Building, Hotel, Flag, Gift, Car, Briefcase, Coins, Trash2, LayoutGrid, Eye,
  UserRound, Link2, UserCheck, Loader2, Copy, ExternalLink, QrCode, Download, RotateCcw
} from "lucide-react";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { useTheme } from "@/components/theme-provider";
import AdminLayout from "./admin-layout";

// 썸네일 URL 생성 헬퍼 함수
function getThumbnailUrl(imageUrl: string | undefined): string {
  if (!imageUrl) return "";
  if (!imageUrl.includes("/objects/uploads/")) return imageUrl;
  
  const hasExtension = /\.[^./]+$/.test(imageUrl);
  if (hasExtension) {
    return imageUrl.replace(/(\.[^.]+)$/, "_thumb$1");
  } else {
    return `${imageUrl}_thumb`;
  }
}
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { usePlacesData } from "@/hooks/use-places-data";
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

const CATEGORY_DEFAULT_IMAGES: Record<string, string> = {
  "massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "restaurant": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
  "barbershop": "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=300&fit=crop",
  "cafe": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop",
  "sauna": "https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?w=400&h=300&fit=crop",
  "mart": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "realestate": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop",
  "hotel": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "golf": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
  "souvenir": "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop",
  "imitation": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop",
  "bar": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=400&h=300&fit=crop",
  "talkingbar": "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=400&h=300&fit=crop",
  "karaoke": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=300&fit=crop",
  "poolvilla": "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop",
  "rentcar": "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
  "motorbike": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&h=300&fit=crop",
  "exchange": "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop",
  "vn-massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "vn-restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "vn-barbershop": "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&h=300&fit=crop",
  "vn-cafe": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop",
  "vn-sauna": "https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?w=400&h=300&fit=crop",
  "vn-mart": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "vn-realestate": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop",
  "vn-hotel": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "vn-golf": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
  "vn-souvenir": "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=300&fit=crop",
  "vn-imitation": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop",
  "vn-bar": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=400&h=300&fit=crop",
  "vn-talkingbar": "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=400&h=300&fit=crop",
  "vn-karaoke": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=400&h=300&fit=crop",
  "vn-poolvilla": "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop",
  "vn-rentcar": "https://images.unsplash.com/photo-1502877338535-766e1452684a?w=400&h=300&fit=crop",
  "vn-motorbike": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400&h=300&fit=crop",
  "vn-exchange": "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop",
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
  deliverykUrl: string;
  gpsLocation: string;
  address: string;
  mapUrl: string;
  latitude?: number;
  longitude?: number;
  businessHours: {
    weekday: string;
    weekend: string;
    breakTime: string;
    holiday: string;
    emergencyClosure: string;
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
  deliverykUrl: "",
  gpsLocation: "",
  address: "",
  mapUrl: "",
  businessHours: { weekday: "", weekend: "", breakTime: "", holiday: "", emergencyClosure: "" },
  alerts: [],
};

export default function BusinessApprovals() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { primaryColor } = useTheme();
  
  const [businessTab, setBusinessTab] = useState("all");
  const [businessOriginFilter, setBusinessOriginFilter] = useState<"korean" | "vietnamese">("korean");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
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

  const [gridPage, setGridPage] = useState(1);

  // 브라우저 뒤로가기 → 에디터 닫기 (업소관리 화면으로 복귀)
  const editorHistoryPushed = useRef(false);
  useEffect(() => {
    if (editMode && !editorHistoryPushed.current) {
      window.history.pushState(null, '');
      editorHistoryPushed.current = true;
    }
  }, [editMode]);
  useEffect(() => {
    const onPopState = () => {
      if (editorHistoryPushed.current) {
        editorHistoryPushed.current = false;
        setEditMode(false);
        setEditingBusiness(null);
        setIsCreatingNew(false);
        setFormData(initialFormData);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // 소유자 연결 다이얼로그 state
  const [assignOwnerOpen, setAssignOwnerOpen] = useState(false);
  const [assigningBusiness, setAssigningBusiness] = useState<BusinessRegistration | null>(null);
  const [ownerSearchEmail, setOwnerSearchEmail] = useState("");
  const [foundOwnerUser, setFoundOwnerUser] = useState<{ id: string; email: string; displayName: string; role: string } | null>(null);
  const [ownerSearchError, setOwnerSearchError] = useState("");
  const [isSearchingOwner, setIsSearchingOwner] = useState(false);

  // QR 코드 모달
  const [qrTarget, setQrTarget] = useState<{ id: string; name: string; shortId?: number } | null>(null);

  const getBusinessUrl = (id: string, shortId?: number) =>
    shortId ? `${window.location.origin}/places/${shortId}` : `${window.location.origin}/places/business-${id}`;

  const copyUrl = (id: string, shortId?: number) => {
    navigator.clipboard.writeText(getBusinessUrl(id, shortId));
    toast({ title: "URL이 복사되었습니다", duration: 2000 });
  };

  const downloadQR = () => {
    const canvas = document.getElementById("admin-qr-download-canvas") as HTMLCanvasElement;
    if (!canvas || !qrTarget) return;
    const link = document.createElement("a");
    link.download = `${qrTarget.name}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Fetch all businesses from database only
  const { data, isLoading, isError, refetch } = useQuery<{ registrations: BusinessRegistration[]; total: number }>({
    queryKey: ["/api/admin/business-registrations"],
    staleTime: 0,
    retry: 1,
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
      .filter(cat => cat.level === 1 && cat.isActive !== false)
      .map(cat => ({
        id: cat.id,
        name: cat.name,
        icon: cat.icon || "Store",
        businessOrigin: cat.businessOrigin,
        subcategories: data
          .filter(sub => sub.level === 2 && sub.parentId === cat.id && sub.isActive !== false)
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
      toast({ title: "카테고리 비활성화 완료", duration: 2000 });
    },
    onError: (error: Error) => {
      toast({ title: "카테고리 삭제 실패", description: error.message, variant: "destructive" });
    },
  });

  const restoreCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/admin/categories/${id}`, { isActive: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      toast({ title: "카테고리 복구 완료", duration: 2000 });
    },
    onError: (error: Error) => {
      toast({ title: "카테고리 복구 실패", description: error.message, variant: "destructive" });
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
      if (editorHistoryPushed.current) {
        editorHistoryPushed.current = false;
        window.history.back();
      }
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
      if (editorHistoryPushed.current) {
        editorHistoryPushed.current = false;
        window.history.back();
      }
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

  const assignOwnerMutation = useMutation({
    mutationFn: async ({ id, email }: { id: string; email: string }) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/assign-owner`, { email });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      const user = data?.user;
      toast({
        title: "소유자 연결 완료",
        description: `${user?.email || ""} 님이 업소 소유자로 등록되었습니다.`,
        duration: 4000,
      });
      setAssignOwnerOpen(false);
      setAssigningBusiness(null);
      setOwnerSearchEmail("");
      setFoundOwnerUser(null);
      setOwnerSearchError("");
    },
    onError: (error: Error) => {
      toast({ title: "소유자 연결 실패", description: error.message, variant: "destructive" });
    },
  });

  const handleSearchOwner = async () => {
    if (!ownerSearchEmail.trim()) return;
    setIsSearchingOwner(true);
    setFoundOwnerUser(null);
    setOwnerSearchError("");
    try {
      const res = await fetch(`/api/admin/users/by-email?email=${encodeURIComponent(ownerSearchEmail.trim())}`, {
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        setOwnerSearchError(json.error || "유저를 찾을 수 없습니다");
      } else {
        setFoundOwnerUser(json.user);
      }
    } catch {
      setOwnerSearchError("검색 중 오류가 발생했습니다");
    } finally {
      setIsSearchingOwner(false);
    }
  };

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
      deliverykUrl: (business as any).deliverykUrl || "",
      gpsLocation: (business as any).gpsLocation || "",
      address: business.address || "",
      mapUrl: business.mapUrl || "",
      latitude: business.latitude,
      longitude: business.longitude,
      businessHours: { 
        weekday: business.businessHours?.weekday || "", 
        weekend: business.businessHours?.weekend || "", 
        breakTime: business.businessHours?.breakTime || "", 
        holiday: business.businessHours?.holiday || "",
        emergencyClosure: (business.businessHours as any)?.emergencyClosure || ""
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
    if (editorHistoryPushed.current) {
      editorHistoryPushed.current = false;
      window.history.back();
    }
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

  // Helper function to check if image URL is valid
  const isValidImageUrl = (url: string | undefined): boolean => {
    if (!url) return false;
    if (url.startsWith('/')) return true;
    if (url.startsWith('http://') || url.startsWith('https://')) return true;
    return false;
  };

  // Helper function to get display name (filter out path-like names)
  const getDisplayName = (name: string): string => {
    if (name.startsWith('/objects/') || name.startsWith('/uploads/')) {
      return '이름 없음';
    }
    return name;
  };

  // Business Card Component
  const BusinessCard = ({ business }: { business: BusinessRegistration }) => {
    const CategoryIcon = categoryIcons[business.categoryId] || Store;
    const [imageError, setImageError] = useState(false);
    const hasValidImage = isValidImageUrl(business.mainImage) && !imageError;
    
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
          {hasValidImage && business.mainImage ? (
            <img 
              src={getThumbnailUrl(business.mainImage)} 
              alt={getDisplayName(business.name)}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                if (business.mainImage && target.src !== business.mainImage) {
                  target.src = business.mainImage;
                } else {
                  setImageError(true);
                }
              }}
            />
          ) : (
            <img 
              src={CATEGORY_DEFAULT_IMAGES[business.categoryId] || CATEGORY_DEFAULT_IMAGES[business.categoryId.replace("vn-", "")] || "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop"} 
              alt={getDisplayName(business.name)}
              className="w-full h-full object-cover"
            />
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
        
        <div className="px-3 py-1.5">
          <div className="flex items-center justify-between gap-1">
            <h3 className="font-semibold text-sm text-[#0F172A] dark:text-white truncate flex-1">{getDisplayName(business.name)}</h3>
            <div className="flex items-center gap-0.5 shrink-0">
              <Button
                size="sm"
                variant="ghost"
                className="h-6 w-6 p-0 border-0 text-blue-500 hover:text-blue-700 hover:bg-blue-100"
                onClick={() => {
                  setAssigningBusiness(business);
                  setOwnerSearchEmail("");
                  setFoundOwnerUser(null);
                  setOwnerSearchError("");
                  setAssignOwnerOpen(true);
                }}
                title="소유자 연결"
                data-testid={`button-assign-owner-${business.id}`}
              >
                <UserRound className="w-3.5 h-3.5" />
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
            </div>
          </div>

          {/* URL 행 - 업소이름 바로 아래 */}
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-[10px] text-[#94A3B8] truncate flex-1">{getBusinessUrl(business.id, (business as any).shortId)}</span>
            <button
              className="p-0.5 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
              onClick={() => copyUrl(business.id, (business as any).shortId)}
              title="URL 복사"
              data-testid={`button-copy-url-${business.id}`}
            >
              <Copy className="w-3 h-3" />
            </button>
            <a href={getBusinessUrl(business.id, (business as any).shortId)} target="_blank" rel="noopener noreferrer">
              <button
                className="p-0.5 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
                title="새 탭에서 열기"
                data-testid={`button-open-url-${business.id}`}
              >
                <ExternalLink className="w-3 h-3" />
              </button>
            </a>
            <button
              className="p-0.5 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
              onClick={() => setQrTarget({ id: business.id, name: business.name, shortId: (business as any).shortId })}
              title="QR코드"
              data-testid={`button-qr-${business.id}`}
            >
              <QrCode className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-1 -mt-0.5">
            <p className="text-xs text-[#64748B] truncate flex-1">{getCategoryName(business.categoryId)}</p>
            <Badge variant="secondary" className="h-4 px-1 text-[10px] shrink-0 flex items-center gap-0.5">
              <Eye className="w-2.5 h-2.5" />
              {business.viewCount || 0}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 mt-0.5">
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
              className={`px-2 py-0 h-auto text-xs border-0 leading-tight ${business.isPaid ? "bg-red-500 hover:bg-red-600 text-white" : ""}`}
              onClick={() => togglePaidMutation.mutate({ id: business.id, isPaid: !business.isPaid })}
              data-testid={`button-paid-${business.id}`}
            >
              {business.isPaid ? "유료" : "무료"}
            </Button>
            <div className="flex-1" />
            <Switch
              checked={business.isActive}
              onCheckedChange={(checked) => toggleActiveMutation.mutate({ id: business.id, isActive: checked })}
              className={`scale-75 ${business.isActive ? "data-[state=checked]:bg-green-500" : "data-[state=unchecked]:bg-red-500"}`}
              data-testid={`switch-active-${business.id}`}
            />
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
    <div className="w-full flex flex-wrap gap-0.5 px-0 py-1 bg-gray-50 dark:bg-[#0F172A] rounded-lg">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => { setSelectedCategory(null); setGridPage(1); }}
        className="h-6 text-xs border-0 px-1.5"
        style={{ 
          backgroundColor: selectedCategory === null ? "#1E3A5F" : "transparent",
          color: selectedCategory === null ? "white" : undefined
        }}
        data-testid="button-category-all"
      >
        <LayoutGrid className="w-3.5 h-3.5 mr-0.5 shrink-0" />
        전체
      </Button>
      {filteredCategories.map(cat => {
        const Icon = categoryIcons[cat.id] || categoryIcons[cat.id.replace("vn-", "")] || Store;
        return (
          <Button
            key={cat.id}
            size="sm"
            variant="ghost"
            onClick={() => { setSelectedCategory(cat.id); setGridPage(1); }}
            className="h-6 text-xs px-1.5 border-0 whitespace-nowrap"
            style={{ 
              backgroundColor: selectedCategory === cat.id ? "#1E3A5F" : "transparent",
              color: selectedCategory === cat.id ? "white" : undefined
            }}
            title={cat.name}
            data-testid={`button-category-${cat.id}`}
          >
            <Icon className="w-3.5 h-3.5 mr-0.5 shrink-0" />
            <span>{cat.name}</span>
          </Button>
        );
      })}
    </div>
  );


  // Business Grid
  const ITEMS_PER_PAGE = 30;

  const BusinessGrid = ({ businesses, page, onPageChange }: { businesses: BusinessRegistration[]; page: number; onPageChange: (p: number) => void }) => {
    const filtered = filterBusinesses(businesses);
    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const paged = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
    
    if (filtered.length === 0) {
      return (
        <Card className="p-8 text-center bg-white dark:bg-[#1E293B]">
          <Store className="w-12 h-12 mx-auto mb-4 text-[#64748B]" />
          <p className="text-[#64748B]">업소가 없습니다</p>
        </Card>
      );
    }
    
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {paged.map(business => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 py-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="h-7 px-3 text-xs"
            >
              이전
            </Button>
            <span className="text-xs text-[#64748B]">{page} / {totalPages} 페이지 (총 {filtered.length}개)</span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="h-7 px-3 text-xs"
            >
              다음
            </Button>
          </div>
        )}
      </div>
    );
  };

  const FLAG_KOREAN = "https://flagcdn.com/w40/kr.png";
  const FLAG_VIETNAM = "https://flagcdn.com/w40/vn.png";

  return (
    <AdminLayout>
      <div className="space-y-4">
        {/* Origin tabs with flags */}
        <div className="flex bg-[#E8E8E8] dark:bg-[#1E293B] rounded-xl p-1">
          <button
            onClick={() => { setBusinessOriginFilter("korean"); setGridPage(1); }}
            className="flex-1 py-2.5 px-4 rounded-lg text-lg font-semibold transition-all flex items-center justify-center gap-2"
            style={{ 
              backgroundColor: businessOriginFilter === "korean" ? "#1E3A5F" : "transparent",
              color: businessOriginFilter === "korean" ? "white" : "#64748B"
            }}
            data-testid="tab-korean-admin"
          >
            <img src={FLAG_KOREAN} alt="한국" className="w-5 h-4 object-cover rounded-sm" />
            한인업소
          </button>
          <button
            onClick={() => { setBusinessOriginFilter("vietnamese"); setGridPage(1); }}
            className="flex-1 py-2.5 px-4 rounded-lg text-lg font-semibold transition-all flex items-center justify-center gap-2"
            style={{ 
              backgroundColor: businessOriginFilter === "vietnamese" ? "#1E3A5F" : "transparent",
              color: businessOriginFilter === "vietnamese" ? "white" : "#64748B"
            }}
            data-testid="tab-vietnamese-admin"
          >
            <img src={FLAG_VIETNAM} alt="베트남" className="w-5 h-4 object-cover rounded-sm" />
            베트남업소
          </button>
        </div>

        {/* Filter buttons */}
        <div className="flex flex-wrap gap-1 mt-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { setBusinessTab("all"); setGridPage(1); }}
            className="h-6 text-xs border-0 px-2"
            style={{ 
              backgroundColor: businessTab === "all" ? "#1E3A5F" : "transparent",
              color: businessTab === "all" ? "white" : undefined
            }}
            data-testid="tab-all-businesses"
          >
            전체 ({approvedBusinesses.length})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { setBusinessTab("featured"); setGridPage(1); }}
            className="h-6 text-xs border-0 px-2"
            style={{ 
              backgroundColor: businessTab === "featured" ? "#1E3A5F" : "transparent",
              color: businessTab === "featured" ? "white" : undefined
            }}
            data-testid="tab-featured"
          >
            메인 ({featuredBusinesses.length})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { setBusinessTab("premium"); setGridPage(1); }}
            className="h-6 text-xs border-0 px-2"
            style={{ 
              backgroundColor: businessTab === "premium" ? "#1E3A5F" : "transparent",
              color: businessTab === "premium" ? "white" : undefined
            }}
            data-testid="tab-premium"
          >
            프리미엄 ({premiumBusinesses.length})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { setBusinessTab("free"); setGridPage(1); }}
            className="h-6 text-xs border-0 px-2"
            style={{ 
              backgroundColor: businessTab === "free" ? "#1E3A5F" : "transparent",
              color: businessTab === "free" ? "white" : undefined
            }}
            data-testid="tab-free"
          >
            무료 ({freeBusinesses.length})
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => { setBusinessTab("paid"); setGridPage(1); }}
            className="h-6 text-xs border-0 px-2"
            style={{ 
              backgroundColor: businessTab === "paid" ? "#1E3A5F" : "transparent",
              color: businessTab === "paid" ? "white" : undefined
            }}
            data-testid="tab-paid"
          >
            유료 ({paidBusinesses.length})
          </Button>
        </div>

        {/* Divider and Category icon filter */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-1">
          <CategoryIconFilter />
        </div>

        <div className="space-y-3 mt-2">

            {/* Action buttons - moved below category icons, right aligned */}
            <div className="flex gap-2 justify-end">
              <Button 
                onClick={handleCreateNew} 
                className="border-0 text-white text-base flex-1"
                style={{ backgroundColor: "#1E3A5F" }}
                data-testid="button-create-business"
              >
                <Plus className="w-5 h-5 mr-2" />
                새 업소 등록
              </Button>
              <Button 
                className="border-0 text-white text-base flex-1 bg-orange-500 hover:bg-orange-600" 
                onClick={() => setCategoryDialogOpen(true)} 
                data-testid="button-manage-categories"
              >
                <Pencil className="w-5 h-5 mr-2" />
                카테고리 관리
              </Button>
            </div>
            
            {/* Search and filter in one row */}
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                <Input
                  placeholder="업소 이름 검색..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setGridPage(1); }}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setGridPage(1); }}>
                <SelectTrigger className="w-28 shrink-0" data-testid="select-sort">
                  <ArrowUpDown className="w-4 h-4 mr-1" />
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
                
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => (
                  <Card key={i} className="aspect-[4/3] animate-pulse bg-gray-200 dark:bg-gray-700" />
                ))}
              </div>
            ) : isError ? (
              <Card className="p-8 text-center bg-white dark:bg-[#1E293B]">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
                <p className="text-[#64748B] mb-3">업소 데이터를 불러오지 못했습니다.</p>
                <Button size="sm" onClick={() => refetch()} className="text-xs">다시 시도</Button>
              </Card>
            ) : (
              <BusinessGrid
                businesses={
                  businessTab === "all" ? approvedBusinesses :
                  businessTab === "featured" ? featuredBusinesses :
                  businessTab === "premium" ? premiumBusinesses :
                  businessTab === "free" ? freeBusinesses :
                  businessTab === "paid" ? paidBusinesses :
                  businessTab === "exchange" ? exchangeBusinesses :
                  approvedBusinesses
                }
                page={gridPage}
                onPageChange={setGridPage}
              />
            )}
        </div>
      </div>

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
              <div key={parentCat.id} className={`border rounded-lg overflow-hidden ${!parentCat.isActive ? 'opacity-40 border-dashed' : ''}`}>
                {/* Level 1 Category */}
                <div className={`flex items-center gap-2 p-2 ${parentCat.isActive ? 'bg-gray-100 dark:bg-gray-700' : 'bg-red-50 dark:bg-red-950'}`}>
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
                      <span className={`flex-1 font-semibold ${!parentCat.isActive ? 'line-through text-gray-400' : ''}`}>{parentCat.name}</span>
                      {!parentCat.isActive ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-blue-500 hover:text-blue-700"
                          onClick={() => restoreCategoryMutation.mutate(parentCat.id)}
                          title="카테고리 복구"
                          data-testid={`button-restore-category-${parentCat.id}`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <>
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
                              if (confirm(`"${parentCat.name}" 카테고리를 비활성화하시겠습니까?\n(배포 후에도 복구되지 않습니다)`)) {
                                deleteCategoryMutation.mutate(parentCat.id);
                              }
                            }}
                            data-testid={`button-delete-category-${parentCat.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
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
                  <div key={subCat.id} className={`flex items-center gap-2 p-2 pl-6 border-t ${subCat.isActive ? 'bg-white dark:bg-gray-800' : 'bg-red-50 dark:bg-red-950 opacity-40'}`}>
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
                        <span className={`flex-1 text-gray-700 dark:text-gray-300 ${!subCat.isActive ? 'line-through text-gray-400' : ''}`}>{subCat.name}</span>
                        {!subCat.isActive ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-blue-500 hover:text-blue-700"
                            onClick={() => restoreCategoryMutation.mutate(subCat.id)}
                            title="카테고리 복구"
                            data-testid={`button-restore-category-${subCat.id}`}
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <>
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
                                if (confirm(`"${subCat.name}" 카테고리를 비활성화하시겠습니까?\n(배포 후에도 복구되지 않습니다)`)) {
                                  deleteCategoryMutation.mutate(subCat.id);
                                }
                              }}
                              data-testid={`button-delete-category-${subCat.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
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
            businessId={!isCreatingNew && editingBusiness ? editingBusiness.id : undefined}
            businessShortId={!isCreatingNew && editingBusiness ? (editingBusiness as any).shortId : undefined}
          />
        </div>
      )}

      {/* 소유자 연결 다이얼로그 */}
      <Dialog open={assignOwnerOpen} onOpenChange={(open) => {
        setAssignOwnerOpen(open);
        if (!open) {
          setOwnerSearchEmail("");
          setFoundOwnerUser(null);
          setOwnerSearchError("");
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-blue-500" />
              소유자 연결
            </DialogTitle>
            <DialogDescription>
              {assigningBusiness && (
                <span className="font-medium text-foreground">"{assigningBusiness.name}"</span>
              )}
              {" "}업소에 연결할 회원을 이메일로 검색하세요.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* 현재 소유자 정보 */}
            {assigningBusiness?.userId && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>현재 소유자 ID: <span className="font-mono text-xs">{assigningBusiness.userId.slice(0, 12)}…</span></span>
              </div>
            )}

            {/* 이메일 검색 */}
            <div className="flex gap-2">
              <Input
                placeholder="회원 이메일 입력"
                value={ownerSearchEmail}
                onChange={(e) => setOwnerSearchEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchOwner()}
                data-testid="input-owner-search-email"
              />
              <Button
                onClick={handleSearchOwner}
                disabled={isSearchingOwner || !ownerSearchEmail.trim()}
                className="shrink-0"
                data-testid="button-search-owner"
              >
                {isSearchingOwner ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>

            {/* 에러 메시지 */}
            {ownerSearchError && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                <XCircle className="w-4 h-4 shrink-0" />
                {ownerSearchError}
              </div>
            )}

            {/* 검색된 유저 정보 */}
            {foundOwnerUser && (
              <div className="flex items-center gap-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg px-3 py-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center shrink-0">
                  <UserRound className="w-5 h-5 text-blue-600 dark:text-blue-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{foundOwnerUser.displayName || "이름 없음"}</p>
                  <p className="text-xs text-muted-foreground truncate">{foundOwnerUser.email}</p>
                  <Badge variant="outline" className="mt-1 text-[10px] h-4">
                    {foundOwnerUser.role}
                  </Badge>
                </div>
                <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignOwnerOpen(false)}>
              취소
            </Button>
            <Button
              onClick={() => {
                if (assigningBusiness && foundOwnerUser) {
                  assignOwnerMutation.mutate({ id: assigningBusiness.id, email: foundOwnerUser.email });
                }
              }}
              disabled={!foundOwnerUser || assignOwnerMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              data-testid="button-confirm-assign-owner"
            >
              {assignOwnerMutation.isPending ? (
                <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" />연결 중…</>
              ) : (
                <><Link2 className="w-4 h-4 mr-1.5" />소유자 연결</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* QR 코드 모달 */}
      <Dialog open={!!qrTarget} onOpenChange={(open) => !open && setQrTarget(null)}>
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-sm">
          <DialogHeader className="px-5 pt-5 pb-0">
            <DialogTitle className="flex items-center gap-2 text-base">
              <QrCode className="w-4 h-4" />
              QR 코드
            </DialogTitle>
          </DialogHeader>
          {qrTarget && (
            <div className="flex flex-col items-center gap-4 px-5 pb-5 pt-4">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white text-center">{qrTarget.name}</p>
              <div className="p-3 bg-white rounded-xl border border-[#E2E8F0]">
                <QRCodeSVG
                  value={getBusinessUrl(qrTarget.id, qrTarget.shortId)}
                  size={256}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <p className="text-xs text-[#64748B] text-center break-all px-2">{getBusinessUrl(qrTarget.id, qrTarget.shortId)}</p>
              <div className="hidden">
                <QRCodeCanvas
                  id="admin-qr-download-canvas"
                  value={getBusinessUrl(qrTarget.id, qrTarget.shortId)}
                  size={512}
                  level="M"
                  includeMargin={true}
                />
              </div>
              <div className="flex gap-2 w-full">
                <Button
                  variant="outline"
                  className="flex-1 border-0 bg-[#F1F5F9] dark:bg-[#1E293B] gap-1.5"
                  onClick={() => copyUrl(qrTarget.id, qrTarget.shortId)}
                  data-testid="button-admin-modal-copy-url"
                >
                  <Copy className="w-4 h-4" />
                  URL 복사
                </Button>
                <Button
                  className="flex-1 bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white border-0 gap-1.5"
                  onClick={downloadQR}
                  data-testid="button-admin-download-qr"
                >
                  <Download className="w-4 h-4" />
                  이미지 저장
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
