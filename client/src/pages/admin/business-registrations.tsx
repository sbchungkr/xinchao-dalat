import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  CheckCircle, XCircle, Clock, Store, Search,
  Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart,
  Building, Hotel, Flag, Gift, Car, Briefcase, Coins, Pencil
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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

export default function BusinessRegistrations() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessRegistration | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessRegistration | null>(null);
  const [formData, setFormData] = useState<BusinessFormData>(initialFormData);

  const { data, isLoading } = useQuery<{ registrations: BusinessRegistration[]; total: number }>({
    queryKey: ["/api/admin/business-registrations"],
  });

  const { data: allCategoriesData } = useQuery<{ categories: any[] }>({
    queryKey: ["/api/admin/categories", "all"],
    queryFn: () => fetch(`/api/admin/categories`, { credentials: 'include' }).then(res => res.json()),
  });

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

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/admin/business-registrations/${id}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/business-registrations/pending-count"] });
      toast({ title: "승인 완료", description: "업소가 승인되었습니다." });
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
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleEdit = (business: BusinessRegistration) => {
    setEditingBusiness(business);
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
    
    if (editingBusiness) {
      updateBusinessMutation.mutate({ id: editingBusiness.id, data: dataToSave });
    }
  };

  const handleEditorCancel = () => {
    setEditMode(false);
    setEditingBusiness(null);
    setFormData(initialFormData);
  };

  const allBusinesses = data?.registrations || [];
  const pendingBusinesses = allBusinesses.filter(b => b.status === "pending");
  
  const filteredBusinesses = pendingBusinesses.filter(b => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return b.name.toLowerCase().includes(query) || b.description?.toLowerCase().includes(query);
  });

  const PendingBusinessCard = ({ business }: { business: BusinessRegistration }) => {
    const CategoryIcon = categoryIcons[business.categoryId] || categoryIcons[business.categoryId?.replace("vn-", "")] || Store;
    const originLabel = business.businessOrigin === "vietnamese" ? "베트남업소" : "한인업소";
    
    return (
      <Card 
        className="p-4 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]"
        data-testid={`card-pending-${business.id}`}
      >
        <div className="flex items-start gap-4">
          {business.mainImage ? (
            <img 
              src={getThumbnailUrl(business.mainImage)} 
              alt={business.name}
              className="w-20 h-20 rounded-lg object-cover bg-gray-100 dark:bg-gray-700"
              onError={(e) => {
                const target = e.currentTarget;
                if (business.mainImage && target.src !== business.mainImage) {
                  target.src = business.mainImage;
                }
              }}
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
              <Badge variant="outline" className="text-xs">
                {originLabel}
              </Badge>
            </div>
            <p className="text-sm text-[#64748B]">{getCategoryName(business.categoryId)}</p>
            {business.description && (
              <p className="text-sm text-[#64748B] line-clamp-2 mt-1">{business.description}</p>
            )}
            <div className="flex items-center gap-4 mt-2 text-xs text-[#64748B]">
              <span>신청일: {new Date(business.createdAt).toLocaleDateString()}</span>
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

  if (editMode && editingBusiness) {
    return (
      <AdminLayout>
        <BusinessDetailEditor
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          onSave={handleEditorSave}
          onCancel={handleEditorCancel}
          isSaving={updateBusinessMutation.isPending}
          isEditing={true}
        />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <Input
            placeholder="업소 이름으로 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-registrations"
          />
        </div>

        <Card className="p-4 bg-white dark:bg-[#1E293B]">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-500" />
            입점 신청 대기 ({filteredBusinesses.length}건)
          </h2>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i} className="p-4 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </Card>
              ))}
            </div>
          ) : filteredBusinesses.length > 0 ? (
            <div className="space-y-4">
              {filteredBusinesses.map(business => (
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
      </div>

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
    </AdminLayout>
  );
}
