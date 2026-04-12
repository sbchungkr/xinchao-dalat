import { useState, useRef } from "react";
import { 
  Pencil, X, Plus, Check, MapPin, Clock, Phone, Globe, 
  MessageCircle, Upload, Loader2, Trash2, Image as ImageIcon,
  ChevronDown, ChevronUp, Gift, Tag, Bell, Camera, UtensilsCrossed, Tags, List,
  Copy, ExternalLink, QrCode
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { usePlacesData } from "@/hooks/use-places-data";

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
  affiliateBusinesses?: string[];
}

interface Category {
  id: string;
  name: string;
  businessOrigin: string;
  subcategories: { id: string; name: string }[];
}

interface BusinessDetailEditorProps {
  formData: BusinessFormData;
  setFormData: (data: BusinessFormData) => void;
  onSave: () => void;
  onCancel: () => void;
  isEditing: boolean;
  isSaving: boolean;
  categories?: Category[];
  businessId?: string;
  businessShortId?: number; // 숫자 단축 ID
}

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  "massage": "마사지",
  "restaurant": "식당",
  "barbershop": "이발관/미용실",
  "cafe": "카페",
  "sauna": "사우나",
  "mart": "마트",
  "realestate": "부동산",
  "hotel": "호텔",
  "golf": "골프",
  "entertainment": "엔터테인먼트",
  "motorbike": "바이크렌탈",
};

const SAMPLE_IMAGES: Record<string, string> = {
  "massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=400&fit=crop",
  "restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=400&fit=crop",
  "hotel": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=400&fit=crop",
  "cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&h=400&fit=crop",
  "motorbike": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop",
};

function formatPrice(price: string): string {
  // 입력 그대로 표시 (자유 형식 지원: 12만동~15만동, 150만동/월 등)
  return price || '';
}

// Lazy loading gallery grid - owners see actual images, users see icons until clicked
function GalleryGrid({ 
  galleryImages, 
  onRemove, 
  onAdd, 
  isUploadingGallery,
  isOwner = true
}: { 
  galleryImages: string[]; 
  onRemove: (idx: number) => void; 
  onAdd: () => void; 
  isUploadingGallery: boolean;
  isOwner?: boolean;
}) {
  const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set());
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const handleImageClick = (idx: number, imageUrl: string) => {
    setLoadedImages(prev => new Set(prev).add(idx));
    setViewingImage(imageUrl);
  };

  return (
    <>
      <div className="grid grid-cols-4 gap-2 mb-2">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
          const imageUrl = galleryImages[idx];
          const isLoaded = loadedImages.has(idx);
          const showActualImage = isOwner || isLoaded;
          
          return imageUrl ? (
            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden">
              {showActualImage ? (
                <img 
                  src={imageUrl} 
                  alt={`갤러리 ${idx + 1}`} 
                  className="w-full h-full object-cover cursor-pointer" 
                  onClick={() => setViewingImage(imageUrl)}
                />
              ) : (
                <div 
                  className="w-full h-full bg-[#E5E5E5] dark:bg-[#333] flex flex-col items-center justify-center cursor-pointer hover:bg-[#D5D5D5] dark:hover:bg-[#444] transition-colors"
                  onClick={() => handleImageClick(idx, imageUrl)}
                >
                  <ImageIcon className="w-6 h-6 text-[#999] dark:text-[#666]" />
                  <span className="text-[10px] text-[#999] dark:text-[#666] mt-1">{idx + 1}</span>
                </div>
              )}
              {isOwner && (
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(idx); }}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white hover:bg-black/80 rounded-full flex items-center justify-center"
                  data-testid={`button-remove-gallery-${idx}`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            isOwner && (
              <div 
                key={idx} 
                className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => galleryImages.length === idx && onAdd()}
              >
                {galleryImages.length === idx ? (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => { e.stopPropagation(); onAdd(); }}
                    disabled={isUploadingGallery}
                    data-testid={`button-add-gallery-${idx}`}
                  >
                    {isUploadingGallery ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-6 h-6 text-[#999]" />}
                  </Button>
                ) : (
                  <Plus className="w-6 h-6 text-[#CCC] dark:text-[#555]" />
                )}
              </div>
            )
          );
        })}
      </div>
      
      {/* Image Viewer Modal */}
      {viewingImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-[70] flex items-center justify-center p-4"
          onClick={() => setViewingImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={viewingImage} alt="갤러리 이미지" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
            <button
              onClick={() => setViewingImage(null)}
              className="absolute top-2 right-2 w-10 h-10 bg-black/60 text-white hover:bg-black/80 rounded-full flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function BusinessDetailEditor({ 
  formData, 
  setFormData, 
  onSave, 
  onCancel,
  isEditing: isEditMode,
  isSaving,
  categories: propCategories,
  businessId,
  businessShortId
}: BusinessDetailEditorProps) {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { data: placesData } = usePlacesData();
  
  // Use API categories filtered by businessOrigin, or fallback to places data
  const categories = propCategories 
    ? propCategories.filter(cat => cat.businessOrigin === formData.businessOrigin)
    : (placesData?.categories || []);
  
  const isYoutuber = formData.categoryId === "youtuber";
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [newService, setNewService] = useState("");
  const [isUploadingMain, setIsUploadingMain] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [newAlertType, setNewAlertType] = useState<Alert["type"]>("notice");
  const [expandedAlerts, setExpandedAlerts] = useState<Set<string>>(new Set());
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showQR, setShowQR] = useState(false);
  
  const mainImageInputRef = useRef<HTMLInputElement>(null);
  const galleryImageInputRef = useRef<HTMLInputElement>(null);

  const compressImage = async (file: File, maxSizeMB: number = 3): Promise<File> => {
    if (file.size <= maxSizeMB * 1024 * 1024) {
      return file;
    }
    
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      img.onload = () => {
        let { width, height } = img;
        const maxDimension = 1920;
        
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);
        
        let quality = 0.8;
        const tryCompress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("이미지 압축 실패"));
                return;
              }
              
              if (blob.size > maxSizeMB * 1024 * 1024 && quality > 0.1) {
                quality -= 0.1;
                tryCompress();
              } else {
                const compressedFile = new File([blob], file.name, { type: 'image/jpeg' });
                resolve(compressedFile);
              }
            },
            'image/jpeg',
            quality
          );
        };
        tryCompress();
      };
      
      img.onerror = () => reject(new Error("이미지 로드 실패"));
      img.src = URL.createObjectURL(file);
    });
  };

  const uploadImage = async (file: File): Promise<string> => {
    const processedFile = await compressImage(file);
    
    const response = await fetch("/api/uploads/request-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: processedFile.name,
        size: processedFile.size,
        contentType: processedFile.type,
      }),
    });
    
    if (!response.ok) throw new Error("업로드 URL 요청 실패");
    
    const { uploadURL, objectPath } = await response.json();
    
    const uploadResponse = await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": processedFile.type },
      body: processedFile,
    });
    
    if (!uploadResponse.ok) throw new Error("이미지 업로드 실패");
    
    return objectPath;
  };

  const deleteImage = async (objectPath: string): Promise<void> => {
    if (!objectPath || !objectPath.startsWith("/objects/")) return;
    
    try {
      await fetch("/api/objects/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectPath }),
      });
    } catch (error) {
      console.error("Failed to delete image from storage:", error);
    }
  };

  const handleMainImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive", duration: 3000 });
      return;
    }
    
    setIsUploadingMain(true);
    try {
      const oldImage = formData.mainImage;
      const objectPath = await uploadImage(file);
      setFormData({ ...formData, mainImage: objectPath });
      if (oldImage && oldImage.startsWith("/objects/")) {
        await deleteImage(oldImage);
      }
      toast({ title: "대표 이미지 업로드 완료", duration: 3000 });
    } catch (error) {
      toast({ title: "업로드 실패", description: (error as Error).message, variant: "destructive", duration: 3000 });
    } finally {
      setIsUploadingMain(false);
      if (mainImageInputRef.current) mainImageInputRef.current.value = "";
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive", duration: 3000 });
      return;
    }
    
    if (formData.galleryImages.length >= 8) {
      toast({ title: "갤러리 이미지는 최대 8장까지 가능합니다", variant: "destructive", duration: 3000 });
      return;
    }
    
    setIsUploadingGallery(true);
    try {
      const objectPath = await uploadImage(file);
      setFormData({ ...formData, galleryImages: [...formData.galleryImages, objectPath] });
      toast({ title: "갤러리 이미지 업로드 완료", duration: 3000 });
    } catch (error) {
      toast({ title: "업로드 실패", description: (error as Error).message, variant: "destructive", duration: 3000 });
    } finally {
      setIsUploadingGallery(false);
      if (galleryImageInputRef.current) galleryImageInputRef.current.value = "";
    }
  };

  const removeGalleryImage = async (index: number) => {
    const imageToRemove = formData.galleryImages[index];
    setFormData({ ...formData, galleryImages: formData.galleryImages.filter((_, i) => i !== index) });
    if (imageToRemove && imageToRemove.startsWith("/objects/")) {
      await deleteImage(imageToRemove);
    }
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

  const addMenuItem = () => {
    setFormData({ ...formData, menuItems: [...formData.menuItems, { name: "", price: "" }] });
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

  const addAlert = () => {
    const newAlert: Alert = {
      id: Date.now().toString(),
      type: newAlertType,
      title: "",
      message: "",
      isActive: true,
    };
    setFormData({ ...formData, alerts: [...formData.alerts, newAlert] });
  };

  const updateAlert = (id: string, updates: Partial<Alert>) => {
    setFormData({
      ...formData,
      alerts: formData.alerts.map(a => a.id === id ? { ...a, ...updates } : a),
    });
  };

  const removeAlert = (id: string) => {
    setFormData({ ...formData, alerts: formData.alerts.filter(a => a.id !== id) });
  };

  const toggleAlertExpand = (id: string) => {
    const newExpanded = new Set(expandedAlerts);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedAlerts(newExpanded);
  };

  const heroImage = formData.mainImage || SAMPLE_IMAGES[formData.categoryId] || SAMPLE_IMAGES["massage"];
  const categoryName = CATEGORY_TRANSLATIONS[formData.categoryId] || formData.categoryId || "카테고리 없음";
  const selectedCategory = categories.find((c: any) => c.id === formData.categoryId);

  const SectionEditButton = ({ section }: { section: string }) => (
    <Button
      size="sm"
      variant={editingSection === section ? "default" : "ghost"}
      onClick={() => setEditingSection(editingSection === section ? null : section)}
      className={editingSection === section ? "bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white border-0" : ""}
      data-testid={`button-edit-section-${section}`}
    >
      {editingSection === section ? (
        <>
          <Check className="w-4 h-4 mr-1" />
          저장
        </>
      ) : (
        <>
          <Pencil className="w-4 h-4 mr-1" />
          수정
        </>
      )}
    </Button>
  );

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-[70px]">
      <div className="max-w-2xl mx-auto">
        <input ref={mainImageInputRef} type="file" accept="image/*" onChange={handleMainImageUpload} className="hidden" />
        <input ref={galleryImageInputRef} type="file" accept="image/*" onChange={handleGalleryImageUpload} className="hidden" />
        
        {/* Hero Image Section */}
        <div className="relative h-[250px] md:h-[300px]">
          <img
            src={heroImage}
            alt={formData.name || "업소 이미지"}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = SAMPLE_IMAGES["massage"]; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          
          <Button
            size="icon"
            variant="outline"
            onClick={onCancel}
            className="absolute top-4 left-4 backdrop-blur-sm bg-background/60"
            data-testid="button-cancel"
          >
            <X className="w-5 h-5" />
          </Button>
          
        </div>

        {/* Main Content Card */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] -mt-5 mx-4 p-5 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] relative z-10">
          
          {/* Hero Image Change Button - inside card, right aligned */}
          <div className="flex justify-end mb-4" style={{ marginTop: '-78px' }}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => mainImageInputRef.current?.click()}
              disabled={isUploadingMain}
              className="backdrop-blur-sm bg-background/80 shadow-sm"
              data-testid="button-change-hero-image"
            >
              {isUploadingMain ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
              <span className="text-xs">대표이미지 변경</span>
            </Button>
          </div>
          
          {/* Basic Info Section */}
          <div className="mb-5" style={{ marginTop: '50px' }}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                {editingSection === "basic" ? (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-[#666] dark:text-[#BBB]">업소 이름 *</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="업소 이름을 입력하세요"
                        className="mt-1"
                        data-testid="input-name"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-[#666] dark:text-[#BBB]">카테고리 *</Label>
                      <Select 
                        value={formData.categoryId} 
                        onValueChange={(value) => setFormData({ ...formData, categoryId: value, subcategoryId: "" })}
                      >
                        <SelectTrigger className="mt-1" data-testid="select-category">
                          <SelectValue placeholder="카테고리 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat: any) => (
                            <SelectItem key={cat.id} value={cat.id} data-testid={`option-category-${cat.id}`}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {selectedCategory && selectedCategory.subcategories.length > 0 && (
                      <div>
                        <Label className="text-xs text-[#666] dark:text-[#BBB]">세부 카테고리</Label>
                        <Select 
                          value={formData.subcategoryId} 
                          onValueChange={(value) => setFormData({ ...formData, subcategoryId: value })}
                        >
                          <SelectTrigger className="mt-1" data-testid="select-subcategory">
                            <SelectValue placeholder="세부 카테고리 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            {selectedCategory.subcategories.map((sub: any) => (
                              <SelectItem key={sub.id} value={sub.id} data-testid={`option-subcategory-${sub.id}`}>{sub.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <div>
                      <Label className="text-xs text-[#666] dark:text-[#BBB]">업소 유형 *</Label>
                      <Select 
                        value={formData.businessOrigin || "korean"} 
                        onValueChange={(value: "korean" | "vietnamese" | "other") => setFormData({ ...formData, businessOrigin: value })}
                      >
                        <SelectTrigger className="mt-1" data-testid="select-business-origin">
                          <SelectValue placeholder="업소 유형 선택" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="korean" data-testid="option-origin-korean">한인업소</SelectItem>
                          <SelectItem value="vietnamese" data-testid="option-origin-vietnamese">베트남업소</SelectItem>
                          <SelectItem value="other" data-testid="option-origin-other">기타</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ) : (
                  <>
                    <h1 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {formData.name || "업소 이름을 입력하세요"}
                    </h1>
                    <span className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-0.5 block">
                      {categoryName}
                    </span>
                  </>
                )}
              </div>
              <SectionEditButton section="basic" />
            </div>
          </div>

          {/* URL 섹션 — 기존 업소 편집 시만 표시, 업소이름 아래 */}
          {isEditMode && businessId && (
            <div className="mb-5 p-3 bg-[#F8FAFC] dark:bg-[#1E293B] rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
              <p className="text-[10px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-1.5 uppercase tracking-wide">업소 URL</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#0F172A] dark:text-white truncate flex-1 font-mono">
                  {businessShortId ? `${window.location.origin}/places/${businessShortId}` : `${window.location.origin}/places/business-${businessId}`}
                </span>
                <button
                  className="shrink-0 p-1 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
                  onClick={() => {
                    const url = businessShortId ? `${window.location.origin}/places/${businessShortId}` : `${window.location.origin}/places/business-${businessId}`;
                    navigator.clipboard.writeText(url);
                    toast({ title: "URL이 복사되었습니다", duration: 2000 });
                  }}
                  title="URL 복사"
                  data-testid="button-editor-copy-url"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <a href={businessShortId ? `${window.location.origin}/places/${businessShortId}` : `${window.location.origin}/places/business-${businessId}`} target="_blank" rel="noopener noreferrer">
                  <button
                    className="shrink-0 p-1 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
                    title="새 탭에서 열기"
                    data-testid="button-editor-open-url"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </a>
                <button
                  className="shrink-0 p-1 text-[#94A3B8] hover:text-[#1E3A5F] dark:hover:text-blue-400 transition-colors"
                  onClick={() => setShowQR(!showQR)}
                  title="QR코드"
                  data-testid="button-editor-qr"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
              </div>
              {showQR && (
                <div className="mt-3 flex flex-col items-center gap-2">
                  <QRCodeSVG
                    value={businessShortId ? `${window.location.origin}/places/${businessShortId}` : `${window.location.origin}/places/business-${businessId}`}
                    size={120}
                    bgColor="#ffffff"
                    fgColor="#000000"
                    level="M"
                  />
                  <p className="text-[10px] text-[#64748B] text-center break-all">
                    {businessShortId ? `${window.location.origin}/places/${businessShortId}` : `${window.location.origin}/places/business-${businessId}`}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Description Section */}
          <div className="mb-5">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">업소 설명</h2>
              <SectionEditButton section="description" />
            </div>
            {editingSection === "description" ? (
              <div>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value.slice(0, 500) })}
                  placeholder="업소를 소개해주세요"
                  rows={6}
                  className="w-full resize-none"
                  data-testid="input-description"
                />
                <p className="text-xs text-[#999] mt-1 text-right">{formData.description.length}/500자</p>
              </div>
            ) : (
              <p className="text-[15px] text-[#666666] dark:text-[#BBBBBB] leading-[22px] whitespace-pre-line">
                {formData.description || "업소 설명을 입력하세요..."}
              </p>
            )}
          </div>

          {/* Gallery Images Section - not shown for youtubers */}
          {!isYoutuber && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">갤러리</h2>
              </div>
              <GalleryGrid 
                galleryImages={formData.galleryImages}
                onRemove={removeGalleryImage}
                onAdd={() => galleryImageInputRef.current?.click()}
                isUploadingGallery={isUploadingGallery}
              />
              <p className="text-xs text-[#999] dark:text-[#777] text-right">갤러리 이미지는 최대 8장까지 가능</p>
            </div>
          )}

          {/* Alerts Section */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{isYoutuber ? "알림" : "업소알림"}</h2>
              <SectionEditButton section="alerts" />
            </div>
            
            {formData.alerts.length > 0 ? (
              <div className="space-y-3">
                {formData.alerts.map((alert) => {
                  const alertColors = {
                    notice: { bg: "bg-[#0984E3]/10", text: "text-[#0984E3]", solid: "bg-[#0984E3]" },
                    event: { bg: "bg-[#6C5CE7]/10", text: "text-[#6C5CE7]", solid: "bg-[#6C5CE7]" },
                    discount: { bg: "bg-[#FF9F43]/10", text: "text-[#FF9F43]", solid: "bg-[#FF9F43]" },
                    coupon: { bg: "bg-[#FF6B6B]/10", text: "text-[#FF6B6B]", solid: "bg-[#FF6B6B]" },
                  }[alert.type];
                  
                  return (
                    <div key={alert.id} className={`${alertColors.bg} rounded-xl p-4`}>
                      {editingSection === "alerts" ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge className={`${alertColors.solid} text-white text-[10px]`}>
                              {alert.type === "notice" ? "공지" : alert.type === "event" ? "이벤트" : alert.type === "discount" ? "할인" : "쿠폰"}
                            </Badge>
                            <div className="flex-1" />
                            <Switch
                              checked={alert.isActive}
                              onCheckedChange={(checked) => updateAlert(alert.id, { isActive: checked })}
                            />
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              onClick={() => removeAlert(alert.id)} 
                              className="text-red-500"
                              data-testid={`button-remove-alert-${alert.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          <Input
                            value={alert.title}
                            onChange={(e) => updateAlert(alert.id, { title: e.target.value })}
                            placeholder="알림 제목"
                            className="bg-white dark:bg-[#2A2A2A]"
                            data-testid={`input-alert-title-${alert.id}`}
                          />
                          <Textarea
                            value={alert.message || ""}
                            onChange={(e) => updateAlert(alert.id, { message: e.target.value })}
                            placeholder="알림 내용"
                            rows={2}
                            className="bg-white dark:bg-[#2A2A2A]"
                            data-testid={`input-alert-message-${alert.id}`}
                          />
                          {(alert.type === "discount" || alert.type === "coupon") && (
                            <Input
                              value={alert.discountRate || ""}
                              onChange={(e) => updateAlert(alert.id, { discountRate: e.target.value })}
                              placeholder="할인율 (예: 10%)"
                              className="bg-white dark:bg-[#2A2A2A]"
                              data-testid={`input-alert-discount-${alert.id}`}
                            />
                          )}
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full ${alertColors.solid} flex items-center justify-center shrink-0`}>
                              {alert.type === "coupon" && <Gift className="w-4 h-4 text-white" />}
                              {alert.type === "discount" && <Tag className="w-4 h-4 text-white" />}
                              {(alert.type === "notice" || alert.type === "event") && <Bell className="w-4 h-4 text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium ${alertColors.text}`}>{alert.title || "제목 없음"}</p>
                              {alert.message && (
                                <p className={`text-xs ${alertColors.text} opacity-70 whitespace-pre-wrap ${expandedAlerts.has(alert.id) ? '' : 'line-clamp-1'}`}>
                                  {alert.message}
                                </p>
                              )}
                            </div>
                            {!alert.isActive && <Badge variant="outline" className="text-[10px] shrink-0">비활성</Badge>}
                            {alert.message && alert.message.length > 40 && (
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => toggleAlertExpand(alert.id)}
                                className={`shrink-0 ${alertColors.text}`}
                                data-testid={`button-expand-alert-${alert.id}`}
                              >
                                {expandedAlerts.has(alert.id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </Button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <Bell className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
                  {isYoutuber ? "공지를 추가하세요" : "쿠폰, 할인, 이벤트 등 알림을 추가하세요"}
                </span>
              </div>
            )}
            
            {editingSection === "alerts" && (
              <div className="flex gap-2 mt-3">
                {!isYoutuber && (
                  <Select value={newAlertType} onValueChange={(v) => setNewAlertType(v as Alert["type"])}>
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="notice" data-testid="option-alert-notice">공지</SelectItem>
                      <SelectItem value="event" data-testid="option-alert-event">이벤트</SelectItem>
                      <SelectItem value="discount" data-testid="option-alert-discount">할인</SelectItem>
                      <SelectItem value="coupon" data-testid="option-alert-coupon">쿠폰</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                <Button onClick={() => { if (isYoutuber) { const id = Date.now().toString(); setFormData({ ...formData, alerts: [...formData.alerts, { id, type: "notice", title: "", isActive: true }] }); } else addAlert(); }} variant="outline" className="flex-1" data-testid="button-add-alert">
                  <Plus className="w-4 h-4 mr-1" /> {isYoutuber ? "공지 추가" : "알림 추가"}
                </Button>
              </div>
            )}
          </div>

          {/* Services Section */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">서비스</h2>
              <SectionEditButton section="services" />
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.services.length > 0 ? (
                formData.services.map((service, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-1 px-3 py-1 rounded-full"
                    style={{ backgroundColor: `${primaryColor}15` }}
                  >
                    <Check className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                    <span className="text-[13px] font-medium" style={{ color: primaryColor }}>
                      {service}
                    </span>
                    {editingSection === "services" && (
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        onClick={() => removeService(index)} 
                        className="ml-1"
                        data-testid={`button-remove-service-${index}`}
                      >
                        <X className="w-3 h-3" style={{ color: primaryColor }} />
                      </Button>
                    )}
                  </div>
                ))
              ) : (
                <div className="flex items-start gap-3">
                  <Tags className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                  <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
                    서비스태그는 10자이내 8개까지 가능합니다
                  </span>
                </div>
              )}
            </div>
            {editingSection === "services" && formData.services.length < 8 && (
              <div className="flex gap-2 mt-3">
                <Input
                  value={newService}
                  onChange={(e) => setNewService(e.target.value.slice(0, 10))}
                  placeholder="예: 배달가능, 애완동물 동반가능, 24시간 오픈, 야외테라스.."
                  className="flex-1"
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addService())}
                  data-testid="input-new-service"
                />
                <Button onClick={addService} size="sm" data-testid="button-add-service">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Menu/Price Section (not shown for exchange or youtuber) */}
          {formData.categoryId !== "exchange" && !isYoutuber && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                {editingSection === "menu" ? (
                  <Input
                    value={formData.menuTitle}
                    onChange={(e) => setFormData({ ...formData, menuTitle: e.target.value })}
                    placeholder="대표메뉴"
                    className="w-40 text-lg font-bold"
                    data-testid="input-menu-title"
                  />
                ) : (
                  <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {formData.menuTitle || "대표메뉴"}
                  </h2>
                )}
                <SectionEditButton section="menu" />
              </div>
              
              <div className="bg-[#F8F9FA] dark:bg-white/5 rounded-2xl overflow-hidden">
                {formData.menuItems.filter(item => item.name || editingSection === "menu").map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-1 px-2 py-2 ${
                      index < formData.menuItems.length - 1 ? "border-b border-[#E9ECEF] dark:border-white/10" : ""
                    }`}
                  >
                    {editingSection === "menu" ? (
                      <>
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
                          placeholder="가격 (예: 12만동~15만동)"
                          className="w-40"
                          data-testid={`input-menu-price-${index}`}
                        />
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          onClick={() => removeMenuItem(index)} 
                          className="text-red-500 shrink-0"
                          data-testid={`button-remove-menu-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                        <span className="text-sm font-semibold" style={{ color: primaryColor }}>
                          {formatPrice(item.price)}
                        </span>
                      </>
                    )}
                  </div>
                ))}
                {formData.menuItems.every(item => !item.name) && editingSection !== "menu" && (
                  <div className="flex items-start gap-3">
                    <List className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                    <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
                      대표메뉴 항목은 최대 10개까지 가능합니다
                    </span>
                  </div>
                )}
              </div>
              
              {editingSection === "menu" && formData.menuItems.length < 10 && (
                <Button onClick={addMenuItem} variant="outline" size="sm" className="mt-2 w-full" data-testid="button-add-menu">
                  <Plus className="w-4 h-4 mr-1" /> 메뉴 추가
                </Button>
              )}
            </div>
          )}

          {/* Contact Info Section */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{isYoutuber ? "소통채널" : "연락처/위치"}</h2>
              <SectionEditButton section="contact" />
            </div>
            
            {isYoutuber ? (
              editingSection === "contact" ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 오픈채팅 URL</Label>
                    <Input value={formData.kakaoUrl} onChange={(e) => setFormData({ ...formData, kakaoUrl: e.target.value })} placeholder="https://open.kakao.com/..." className="mt-1" data-testid="input-kakao-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 채널 URL</Label>
                    <Input value={formData.kakaoChannelUrl} onChange={(e) => setFormData({ ...formData, kakaoChannelUrl: e.target.value })} placeholder="https://pf.kakao.com/..." className="mt-1" data-testid="input-kakao-channel-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 예약방 URL</Label>
                    <Input value={formData.kakaoGroupUrl} onChange={(e) => setFormData({ ...formData, kakaoGroupUrl: e.target.value })} placeholder="https://open.kakao.com/... (예약방)" className="mt-1" data-testid="input-kakao-group-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">네이버 카페, 블로그 URL</Label>
                    <Input value={formData.naverCafeUrl} onChange={(e) => setFormData({ ...formData, naverCafeUrl: e.target.value })} placeholder="https://cafe.naver.com/..." className="mt-1" data-testid="input-naver-cafe-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">유튜브 채널 URL</Label>
                    <Input value={formData.youtubeUrl} onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })} placeholder="https://youtube.com/@..." className="mt-1" data-testid="input-youtube-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">웹사이트</Label>
                    <Input value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} placeholder="https://xinchao.co.kr" className="mt-1" data-testid="input-website" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">긴급공지</Label>
                    <Input
                      value={formData.businessHours.emergencyClosure || ""}
                      onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, emergencyClosure: e.target.value } })}
                      placeholder="예: 7월 3일 ~ 7월 10일까지 휴가입니다."
                      className="mt-1"
                      data-testid="input-hours-emergency"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {!formData.kakaoUrl && !formData.youtubeUrl && !formData.website && !formData.naverCafeUrl && !formData.businessHours.emergencyClosure ? (
                    <div className="flex items-start gap-3">
                      <MessageCircle className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                      <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">소통채널을 입력하세요</span>
                    </div>
                  ) : (
                    <>
                      {formData.kakaoUrl && <div className="flex items-start gap-3"><MessageCircle className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] truncate">{formData.kakaoUrl}</span></div>}
                      {formData.youtubeUrl && <div className="flex items-start gap-3"><Globe className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] truncate">{formData.youtubeUrl}</span></div>}
                      {formData.website && <div className="flex items-start gap-3"><Globe className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] truncate">{formData.website}</span></div>}
                      {formData.naverCafeUrl && <div className="flex items-start gap-3"><Globe className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] truncate">{formData.naverCafeUrl}</span></div>}
                      {formData.businessHours.emergencyClosure && <div className="flex items-start gap-3"><span className="text-red-500 font-bold text-xs shrink-0 mt-0.5">긴급</span><span className="flex-1 text-sm text-red-500 leading-5">{formData.businessHours.emergencyClosure}</span></div>}
                    </>
                  )}
                </div>
              )
            ) : (
              editingSection === "contact" ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">주소</Label>
                    <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="업소 주소" className="mt-1" data-testid="input-address" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">전화번호</Label>
                    <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="전화번호" className="mt-1" data-testid="input-phone" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 오픈채팅 URL</Label>
                    <Input value={formData.kakaoUrl} onChange={(e) => setFormData({ ...formData, kakaoUrl: e.target.value })} placeholder="https://open.kakao.com/..." className="mt-1" data-testid="input-kakao-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 채널 URL</Label>
                    <Input value={formData.kakaoChannelUrl} onChange={(e) => setFormData({ ...formData, kakaoChannelUrl: e.target.value })} placeholder="https://pf.kakao.com/..." className="mt-1" data-testid="input-kakao-channel-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">카카오톡 예약방 URL</Label>
                    <Input value={formData.kakaoGroupUrl} onChange={(e) => setFormData({ ...formData, kakaoGroupUrl: e.target.value })} placeholder="https://open.kakao.com/... (예약방)" className="mt-1" data-testid="input-kakao-group-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">Zalo URL</Label>
                    <Input value={formData.zaloUrl} onChange={(e) => setFormData({ ...formData, zaloUrl: e.target.value })} placeholder="https://zalo.me/..." className="mt-1" data-testid="input-zalo-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">네이버 카페 URL</Label>
                    <Input value={formData.naverCafeUrl} onChange={(e) => setFormData({ ...formData, naverCafeUrl: e.target.value })} placeholder="https://cafe.naver.com/..." className="mt-1" data-testid="input-naver-cafe-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">유튜브 채널 URL</Label>
                    <Input value={formData.youtubeUrl} onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })} placeholder="https://youtube.com/@..." className="mt-1" data-testid="input-youtube-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">웹사이트</Label>
                    <Input value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} placeholder="https://..." className="mt-1" data-testid="input-website" />
                  </div>
                  {(["restaurant", "vn-restaurant", "cafe", "cafe-bakery", "cafe-dessert", "cafe-bingsu", "cafe-fruit", "vn-cafe", "vn-cafe-bakery", "vn-cafe-cake", "vn-cafe-local"].includes(formData.categoryId)) && (
                    <div>
                      <Label className="text-xs text-[#666] dark:text-[#BBB]">배달K URL</Label>
                      <Input value={formData.deliverykUrl} onChange={(e) => setFormData({ ...formData, deliverykUrl: e.target.value })} placeholder="https://www.deliveryk.com/shops/..." className="mt-1" data-testid="input-deliveryk-url" />
                    </div>
                  )}
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">구글맵 URL</Label>
                    <Input value={formData.mapUrl} onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })} placeholder="https://maps.google.com/..." className="mt-1" data-testid="input-map-url" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">GPS 위치</Label>
                    <Input value={formData.gpsLocation || ""} onChange={(e) => setFormData({ ...formData, gpsLocation: e.target.value })} placeholder="예: 16.054415, 108.202241" className="mt-1" data-testid="input-gps-location" />
                    <p className="text-xs text-[#999] dark:text-[#777] mt-1">구글맵에서 업소위치 길게 클릭하고 상단검색창에 나오는 숫자 복사</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {!formData.address && !formData.phone && !formData.mapUrl && !formData.gpsLocation && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                      <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">주소와 연락처, 위치를 입력하세요</span>
                    </div>
                  )}
                  {(formData.address || formData.phone || formData.mapUrl || formData.gpsLocation) && (
                    <>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                        <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">{formData.address || "주소를 입력하세요"}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                        <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">{formData.phone || "전화번호를 입력하세요"}</span>
                      </div>
                      {formData.kakaoUrl && <div className="flex items-start gap-3"><MessageCircle className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 truncate">{formData.kakaoUrl}</span></div>}
                      {formData.website && <div className="flex items-start gap-3"><Globe className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} /><span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 truncate">{formData.website}</span></div>}
                    </>
                  )}
                </div>
              )
            )}
          </div>

          {/* Business Hours / Affiliate Section */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{isYoutuber ? "제휴업체" : "영업시간/긴급공지"}</h2>
              <SectionEditButton section="hours" />
            </div>

            {isYoutuber ? (
              editingSection === "hours" ? (
                <div className="space-y-2">
                  {(formData.affiliateBusinesses || []).map((biz, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={biz}
                        onChange={(e) => {
                          const newList = [...(formData.affiliateBusinesses || [])];
                          newList[idx] = e.target.value;
                          setFormData({ ...formData, affiliateBusinesses: newList });
                        }}
                        placeholder="제휴업체명"
                        className="flex-1"
                        data-testid={`input-affiliate-${idx}`}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          const newList = (formData.affiliateBusinesses || []).filter((_, i) => i !== idx);
                          setFormData({ ...formData, affiliateBusinesses: newList });
                        }}
                        className="text-red-500 shrink-0"
                        data-testid={`button-remove-affiliate-${idx}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {(formData.affiliateBusinesses || []).length < 20 && (
                    <Button
                      onClick={() => setFormData({ ...formData, affiliateBusinesses: [...(formData.affiliateBusinesses || []), ""] })}
                      variant="outline"
                      size="sm"
                      className="w-full mt-1"
                      data-testid="button-add-affiliate"
                    >
                      <Plus className="w-4 h-4 mr-1" /> 제휴업체 추가 ({(formData.affiliateBusinesses || []).length}/20)
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {(formData.affiliateBusinesses || []).filter(Boolean).length > 0 ? (
                    (formData.affiliateBusinesses || []).filter(Boolean).map((biz, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: primaryColor }} />
                        <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">{biz}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-start gap-3">
                      <Clock className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                      <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">제휴업체를 추가하세요 (최대 20개)</span>
                    </div>
                  )}
                </div>
              )
            ) : (
              editingSection === "hours" ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">평일</Label>
                    <Input value={formData.businessHours.weekday} onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, weekday: e.target.value } })} placeholder="예: 09:00 - 22:00" className="mt-1" data-testid="input-hours-weekday" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">주말</Label>
                    <Input value={formData.businessHours.weekend} onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, weekend: e.target.value } })} placeholder="예: 토: 10:00-20:00, 일: 13:00-20:00" className="mt-1" data-testid="input-hours-weekend" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">브레이크타임</Label>
                    <Input value={formData.businessHours.breakTime} onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, breakTime: e.target.value } })} placeholder="예: 14:00 - 15:00" className="mt-1" data-testid="input-hours-break" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">휴무일</Label>
                    <Input value={formData.businessHours.holiday} onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, holiday: e.target.value } })} placeholder="예: 매월 첫째, 셋째 일요일, 1/1~1/3 휴무" className="mt-1" data-testid="input-hours-holiday" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#666] dark:text-[#BBB]">긴급공지</Label>
                    <Input value={formData.businessHours.emergencyClosure || ""} onChange={(e) => setFormData({ ...formData, businessHours: { ...formData.businessHours, emergencyClosure: e.target.value } })} placeholder="예: 개인사정으로 13:00~16:00까지 자리비웁니다. 죄송합니다" className="mt-1" data-testid="input-hours-emergency" />
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <Clock className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                  <div className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
                    {formData.businessHours.weekday || formData.businessHours.weekend ? (
                      <>
                        {formData.businessHours.weekday && <div>평일: {formData.businessHours.weekday}</div>}
                        {formData.businessHours.weekend && <div>주말: {formData.businessHours.weekend}</div>}
                        {formData.businessHours.breakTime && <div>브레이크: {formData.businessHours.breakTime}</div>}
                        {formData.businessHours.holiday && <div>휴무: {formData.businessHours.holiday}</div>}
                        {formData.businessHours.emergencyClosure && <div className="text-red-500">긴급공지: {formData.businessHours.emergencyClosure}</div>}
                      </>
                    ) : (
                      "영업시간을 입력하세요"
                    )}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Action Buttons - Inside card, below business hours */}
          <div className="flex justify-center gap-4 mt-6 pt-4 pb-[10px] border-t border-[#E5E5E5] dark:border-[#333]">
            <Button 
              variant="default" 
              onClick={() => setShowCancelConfirm(true)} 
              className="w-32 bg-red-500 hover:bg-red-600 text-white text-base font-medium border-0" 
              disabled={isSaving} 
              data-testid="button-cancel-form"
            >
              취소
            </Button>
            <Button 
              onClick={onSave} 
              className="w-32 bg-[#1E3A5F] hover:bg-[#2C4A6E] text-white text-base font-medium border-0" 
              disabled={isSaving} 
              data-testid="button-save-form"
            >
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              확인
            </Button>
          </div>
        </div>

        {/* Cancel Confirmation Dialog */}
        {showCancelConfirm && (
          <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#1A1A1A] rounded-xl p-6 max-w-sm w-full shadow-xl">
              <h3 className="text-lg font-bold text-[#0F172A] dark:text-white mb-2">작성 취소</h3>
              <p className="text-sm text-[#64748B] mb-6">
                지금까지 수정한 내용을 모두 취소하시겠습니까?
              </p>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCancelConfirm(false)} 
                  className="flex-1"
                  data-testid="button-cancel-confirm-no"
                >
                  아니오
                </Button>
                <Button 
                  onClick={() => {
                    setShowCancelConfirm(false);
                    onCancel();
                  }} 
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                  data-testid="button-cancel-confirm-yes"
                >
                  예, 취소합니다
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
