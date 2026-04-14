import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  Plus, Edit2, Trash2, Eye, Clock, CheckCircle, XCircle, 
  Store, AlertCircle, BarChart3, Copy, ExternalLink, QrCode, Download, Users
} from "lucide-react";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { PageHeader } from "@/components/page-header";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BusinessDetailEditor } from "@/components/business-detail-editor";
import { clearBusinessHoursCache } from "@/lib/business-hours";
import { usePlacesData } from "@/hooks/use-places-data";
import { convertKakaoEmoticons } from "@/lib/kakao-emoticons";
import partnerAffiliatesData from "@/data/partner-affiliates.json";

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

interface BusinessRegistration {
  id: string;
  userId: string;
  name: string;
  categoryId: string;
  subcategoryId?: string;
  description?: string;
  businessOrigin: string;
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
  gpsLocation?: string;
  latitude?: number;
  longitude?: number;
  businessHours?: {
    weekday?: string;
    weekend?: string;
    breakTime?: string;
    holiday?: string;
    emergencyClosure?: string;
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
  businessOrigin: "korean" | "vietnamese" | "other";
  mainImage: string;
  galleryImages: string[];
  services: string[];
  menuTitle: string;
  menuItems: MenuItem[];
  phone: string;
  kakaoUrl: string;
  kakaoChannelUrl: string;
  kakaoGroupUrl: string;
  zaloUrl: string;
  naverCafeUrl: string;
  youtubeUrl: string;
  website: string;
  deliverykUrl: string;
  address: string;
  mapUrl: string;
  gpsLocation: string;
  businessHours: {
    weekday: string;
    weekend: string;
    breakTime: string;
    holiday: string;
    emergencyClosure: string;
  };
  alerts: Alert[];
  affiliateBusinesses: string[];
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
  menuTitle: "대표메뉴",
  menuItems: [{ name: "", price: "" }],
  phone: "",
  kakaoUrl: "",
  kakaoChannelUrl: "",
  kakaoGroupUrl: "",
  zaloUrl: "",
  naverCafeUrl: "",
  youtubeUrl: "",
  website: "",
  deliverykUrl: "",
  address: "",
  mapUrl: "",
  gpsLocation: "",
  businessHours: {
    weekday: "",
    weekend: "",
    breakTime: "",
    holiday: "",
    emergencyClosure: "",
  },
  alerts: [],
  affiliateBusinesses: [],
};

export default function MyBusiness() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: placesData } = usePlacesData();
  const categories = placesData?.categories || [];
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BusinessFormData>(initialFormData);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BusinessRegistration | null>(null);
  const [qrTarget, setQrTarget] = useState<{ id: string; name: string; shortId?: number } | null>(null);

  const getBusinessUrl = (id: string, shortId?: number) =>
    shortId ? `${window.location.origin}/places/${shortId}` : `${window.location.origin}/places/business-${id}`;

  const copyUrl = (id: string, shortId?: number) => {
    navigator.clipboard.writeText(getBusinessUrl(id, shortId));
    toast({ title: "URL이 복사되었습니다", duration: 2000 });
  };

  const downloadQR = () => {
    const canvas = document.getElementById("qr-download-canvas") as HTMLCanvasElement;
    if (!canvas || !qrTarget) return;
    const link = document.createElement("a");
    link.download = `${qrTarget.name}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const { data: businesses, isLoading } = useQuery<BusinessRegistration[]>({
    queryKey: ["/api/my-businesses"],
  });

  const { data: user, isLoading: isUserLoading } = useQuery<{ id: string; role: string }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: partnerManagerEntries = [] } = useQuery<{ id: string; userId: string; partnerId: string }[]>({
    queryKey: ["/api/partner-managers/me"],
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: async (data: BusinessFormData) => {
      return apiRequest("POST", "/api/my-businesses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      clearBusinessHoursCache();
      toast({ title: "업소 등록 요청 완료", description: "관리자 승인 후 노출됩니다.", duration: 3000 });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "등록 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: BusinessFormData }) => {
      return apiRequest("PATCH", `/api/my-businesses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      clearBusinessHoursCache();
      toast({ title: "수정 완료", description: "업소 정보가 수정되었습니다.", duration: 3000 });
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "수정 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/my-businesses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-businesses"] });
      toast({ title: "삭제 완료", duration: 3000 });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    },
    onError: (error: Error) => {
      toast({ title: "삭제 실패", description: error.message, variant: "destructive", duration: 3000 });
    },
  });

  const resetForm = () => {
    setFormData(initialFormData);
    setIsDialogOpen(false);
    setIsEditing(false);
    setEditingId(null);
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
      businessOrigin: (business.businessOrigin as "korean" | "vietnamese" | "other") || "korean",
      mainImage: business.mainImage || "",
      galleryImages: business.galleryImages || [],
      services: business.services || [],
      menuTitle: business.menuTitle || "메뉴",
      menuItems: business.menuItems?.length ? business.menuItems : [{ name: "", price: "" }],
      phone: business.phone || "",
      kakaoUrl: business.kakaoUrl || "",
      kakaoChannelUrl: (business as any).kakaoChannelUrl || "",
      kakaoGroupUrl: (business as any).kakaoGroupUrl || "",
      zaloUrl: (business as any).zaloUrl || "",
      naverCafeUrl: (business as any).naverCafeUrl || "",
      youtubeUrl: (business as any).youtubeUrl || "",
      website: business.website || "",
      deliverykUrl: (business as any).deliverykUrl || "",
      address: business.address || "",
      mapUrl: business.mapUrl || "",
      gpsLocation: business.gpsLocation || (business.latitude && business.longitude ? `${business.latitude}, ${business.longitude}` : ""),
      businessHours: {
        weekday: business.businessHours?.weekday || "",
        weekend: business.businessHours?.weekend || "",
        breakTime: business.businessHours?.breakTime || "",
        holiday: business.businessHours?.holiday || "",
        emergencyClosure: business.businessHours?.emergencyClosure || "",
      },
      alerts: (business.alerts || []).map(a => ({
        ...a,
        type: a.type as Alert["type"],
      })),
      affiliateBusinesses: (business as any).affiliateBusinesses || [],
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.categoryId) {
      toast({ title: "필수 정보 누락", description: "업소 이름과 카테고리는 필수입니다.", variant: "destructive", duration: 3000 });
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
    const category = categories.find((c: any) => c.id === categoryId);
    return category?.name || categoryId;
  };

  // Show the BusinessDetailEditor when creating or editing
  if (isDialogOpen) {
    return (
      <BusinessDetailEditor
        formData={formData}
        setFormData={setFormData}
        onSave={handleSave}
        onCancel={resetForm}
        isEditing={isEditing}
        isSaving={createMutation.isPending || updateMutation.isPending}
        businessId={isEditing && editingId ? editingId : undefined}
        businessShortId={isEditing && editingId ? (businesses?.find(b => b.id === editingId) as any)?.shortId : undefined}
      />
    );
  }

  // 유저 로딩 중에는 아무것도 표시하지 않음 (깜박임 방지)
  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
        <PageHeader title="내 업소 관리" />
      </div>
    );
  }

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
      <PageHeader title="내 업소 관리" />
      
      <div className="p-4 pb-24 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-white">내 업소</h1>
          <p className="text-sm text-[#64748B]">업소 정보를 등록하고 관리하세요</p>
        </div>

        {partnerManagerEntries.length > 0 && (
          <div className="mb-6">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-white mb-2 flex items-center gap-2">
              <Users className="w-4 h-4" />
              파트너 예약 관리
            </h2>
            <div className="space-y-2">
              {partnerManagerEntries.map((entry) => {
                const partner = partnerAffiliatesData.partners.find((p: any) => p.id === entry.partnerId);
                if (!partner) return null;
                return (
                  <Link key={entry.id} href={`/partner-reservations/${entry.partnerId}`}>
                    <Card className="p-3 flex items-center gap-3 bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155] hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-partner-${entry.partnerId}`}>
                      <img src={(partner as any).image} alt={(partner as any).name} className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1">
                        <div className="font-semibold text-[#0F172A] dark:text-white">{(partner as any).name}</div>
                        <div className="text-xs text-[#64748B]">파트너 예약 관리</div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#64748B]" />
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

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
                      <Store className="w-8 h-8 text-[#64748B]" />
                    </div>
                  )}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-semibold text-[#0F172A] dark:text-white truncate">{business.name}</h3>
                      {getStatusBadge(business.status)}
                    </div>
                    {/* URL 섹션 - 업소이름 바로 아래 */}
                    {business.status === "approved" ? (
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-xs text-[#94A3B8] truncate flex-1 bg-[#F1F5F9] dark:bg-[#0F172A] px-1.5 py-0.5 rounded">
                          {getBusinessUrl(business.id, (business as any).shortId)}
                        </span>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0 border-0 shrink-0" onClick={() => copyUrl(business.id, (business as any).shortId)} title="URL 복사" data-testid={`button-copy-url-${business.id}`}>
                          <Copy className="w-3 h-3" />
                        </Button>
                        <a href={getBusinessUrl(business.id, (business as any).shortId)} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0 border-0 shrink-0" title="새 탭에서 열기" data-testid={`button-open-url-${business.id}`}>
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </a>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0 border-0 shrink-0" onClick={() => setQrTarget({ id: business.id, name: business.name, shortId: (business as any).shortId })} title="QR코드 보기" data-testid={`button-qr-${business.id}`}>
                          <QrCode className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs text-[#94A3B8] mb-1">승인 후 업소 URL이 활성화됩니다</p>
                    )}
                    <p className="text-sm text-[#64748B] mb-1">{getCategoryName(business.categoryId)}</p>
                    {business.description && (
                      <p className="text-sm text-[#64748B] line-clamp-2">{convertKakaoEmoticons(business.description)}</p>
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
                  
                </div>

                <div className="flex items-center justify-end gap-2 mt-3">
                  {business.status === "approved" && (
                    <Link href={`/my-business/${business.id}/dashboard`}>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-primary border-0 gap-1"
                        data-testid={`button-dashboard-${business.id}`}
                      >
                        <BarChart3 className="w-4 h-4" />
                        통계
                      </Button>
                    </Link>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="gap-1 border-0"
                    onClick={() => handleEdit(business)}
                    data-testid={`button-edit-${business.id}`}
                  >
                    <Edit2 className="w-4 h-4" />
                    수정
                  </Button>
                </div>
              </Card>
            ))}
            
            {/* 업소 추가 버튼 */}
            <Button 
              onClick={handleCreate} 
              className="w-full bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white border-0"
              data-testid="button-add-business"
            >
              <Plus className="w-4 h-4 mr-2" />
              업소 추가
            </Button>
          </div>
        ) : (
          <Card className="p-8 text-center bg-white dark:bg-[#1E293B] border-[#E2E8F0] dark:border-[#334155]">
            <Store className="w-16 h-16 mx-auto mb-4 text-[#64748B]" />
            <h3 className="font-semibold text-[#0F172A] dark:text-white mb-2">등록된 업소가 없습니다</h3>
            <p className="text-sm text-[#64748B] mb-4">업소를 등록하여 다낭 여행자들에게 소개해보세요</p>
            <Button 
              onClick={handleCreate} 
              className="bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white border-0"
              data-testid="button-create-first-business"
            >
              <Plus className="w-4 h-4 mr-2" />
              업소 등록하기
            </Button>
          </Card>
        )}
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="p-0 overflow-hidden rounded-2xl max-w-[90%] sm:max-w-md">
          <div className="flex items-center justify-center gap-2 py-4 rounded-t-2xl bg-red-500">
            <Trash2 className="w-6 h-6 text-white" />
            <span className="text-lg font-bold text-white">업소 삭제</span>
          </div>
          <div className="p-4">
            <p className="text-center text-muted-foreground mb-4">
              "{deleteTarget?.name}"을(를) 정말 삭제하시겠습니까?<br />이 작업은 되돌릴 수 없습니다.
            </p>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1 border-0 bg-gray-100 dark:bg-gray-800"
                onClick={() => setDeleteDialogOpen(false)} 
                data-testid="button-cancel-delete"
              >
                취소
              </Button>
              <Button 
                variant="destructive" 
                className="flex-1 border-0"
                onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
                disabled={deleteMutation.isPending}
                data-testid="button-confirm-delete"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                삭제
              </Button>
            </div>
          </div>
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
                  id="qr-download-canvas"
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
                  data-testid="button-modal-copy-url"
                >
                  <Copy className="w-4 h-4" />
                  URL 복사
                </Button>
                <Button
                  className="flex-1 bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white border-0 gap-1.5"
                  onClick={downloadQR}
                  data-testid="button-download-qr"
                >
                  <Download className="w-4 h-4" />
                  이미지 저장
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
