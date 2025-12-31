import { useState, useEffect } from "react";
import { Heart, MapPin, Building2, Trash2, CreditCard, Landmark, Utensils, Hotel, Map, ExternalLink, Lightbulb, StickyNote, Crown, Plus, X, Check, Eye, Coffee, ShoppingBag, Stethoscope, Bike, Music, Beer, ShoppingCart, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import kimGiaImage from "@assets/Kim_Gia_1766911161335.png";
import kimYenImage from "@assets/Kim_Yen_1766911197811.png";
import yongdariImage from "@assets/용다리_환전소_1766911214452.png";
import kimMyKimImage from "@assets/KIM_MY_KIM_1766911253414.png";
import { getSpotImage } from "@/lib/spot-images";

const EXCHANGE_IMAGES: Record<string, string> = {
  "1": kimGiaImage,
  "2": kimYenImage,
  "3": yongdariImage,
  "4": kimMyKimImage,
};

const PLACE_IMAGES: Record<string, string> = {
  "마사지": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "식당": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "호텔": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "카페": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "쇼핑": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "약국": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=300&fit=crop",
  "바이크렌탈": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "클럽": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
  "주점": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
  "마트": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "관광지": "https://images.unsplash.com/photo-1528127269322-539801943592?w=400&h=300&fit=crop",
  "default": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop"
};

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm" | "place" | "tip" | "premium" | "custom";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
  address?: string;
  memo?: string;
  visitCount?: number;
  createdAt?: string;
  isCustom?: boolean;
}

interface CategoryConfig {
  label: string;
  icon: typeof Heart;
  color: string;
}

const CATEGORY_CONFIG: Record<ItemType, CategoryConfig> = {
  spot: { label: "관광지", icon: MapPin, color: "#4CAF50" },
  restaurant: { label: "맛집/업소", icon: Utensils, color: "#FF9800" },
  hotel: { label: "숙박", icon: Hotel, color: "#2196F3" },
  exchange: { label: "환전소", icon: Landmark, color: "#9C27B0" },
  card: { label: "트래블카드", icon: CreditCard, color: "#E91E63" },
  atm: { label: "ATM", icon: Building2, color: "#00BCD4" },
  place: { label: "추천업소", icon: Building2, color: "#795548" },
  tip: { label: "여행팁", icon: Lightbulb, color: "#FFC107" },
  premium: { label: "프리미엄정보", icon: Crown, color: "#9C27B0" },
  custom: { label: "내가 추가한 곳", icon: Plus, color: "#5DBDBD" },
};

const CUSTOM_CATEGORIES = [
  { value: "맛집", label: "맛집", icon: Utensils },
  { value: "카페", label: "카페", icon: Coffee },
  { value: "관광지", label: "관광지", icon: MapPin },
  { value: "숙소", label: "숙소", icon: Hotel },
  { value: "쇼핑", label: "쇼핑", icon: ShoppingBag },
  { value: "마사지", label: "마사지/스파", icon: Heart },
  { value: "약국", label: "약국/병원", icon: Stethoscope },
  { value: "바이크렌탈", label: "바이크렌탈", icon: Bike },
  { value: "클럽", label: "클럽/바", icon: Music },
  { value: "주점", label: "주점", icon: Beer },
  { value: "마트", label: "마트/편의점", icon: ShoppingCart },
  { value: "기타", label: "기타", icon: Building2 },
];

export default function MyList() {
  const { primaryColor } = useTheme();
  const [, setLocation] = useLocation();
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [memos, setMemos] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"list" | "map">("list");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newPlace, setNewPlace] = useState({
    name: "",
    category: "",
    address: "",
    memo: "",
    mapUrl: "",
  });

  useEffect(() => {
    const savedMemos = localStorage.getItem("categoryMemos");
    if (savedMemos) {
      setMemos(JSON.parse(savedMemos));
    }
  }, []);

  const updateMemo = (category: string, value: string) => {
    const updated = { ...memos, [category]: value };
    setMemos(updated);
    localStorage.setItem("categoryMemos", JSON.stringify(updated));
  };

  useEffect(() => {
    const saved = localStorage.getItem("savedItems");
    if (saved) {
      let items: SavedItem[] = JSON.parse(saved);
      
      const migrated = items.map(item => {
        if ((item.type as string) === "place") {
          if (item.id.startsWith("exchange-")) {
            return { ...item, id: item.id.replace("exchange-", ""), type: "exchange" as ItemType };
          } else if (item.id.startsWith("atm-")) {
            return { ...item, id: item.id.replace("atm-", ""), type: "card" as ItemType };
          }
        }
        return item;
      });
      
      const filtered = migrated.filter(item => 
        !item.name.includes("스카이라인") && 
        !item.name.includes("아파트")
      );
      
      const needsUpdate = JSON.stringify(items) !== JSON.stringify(filtered);
      if (needsUpdate) {
        localStorage.setItem("savedItems", JSON.stringify(filtered));
      }
      setSavedItems(filtered);
    }
  }, []);

  const removeItem = (id: string, type: ItemType) => {
    const updated = savedItems.filter(item => !(item.id === id && item.type === type));
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
  };

  const incrementVisit = (id: string, type: ItemType) => {
    const updated = savedItems.map(item => {
      if (item.id === id && item.type === type) {
        return { ...item, visitCount: (item.visitCount || 0) + 1 };
      }
      return item;
    });
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
  };

  const updateItemMemo = (id: string, type: ItemType, memo: string) => {
    const updated = savedItems.map(item => {
      if (item.id === id && item.type === type) {
        return { ...item, memo };
      }
      return item;
    });
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
  };

  const hasLocationInfo = newPlace.address || newPlace.mapUrl;

  const addCustomPlace = () => {
    if (!newPlace.name || !newPlace.category) return;
    if (!hasLocationInfo) return;
    
    const customItem: SavedItem = {
      id: `custom-${Date.now()}`,
      name: newPlace.name,
      type: "custom",
      category: newPlace.category,
      address: newPlace.address,
      memo: newPlace.memo,
      mapUrl: newPlace.mapUrl,
      visitCount: 0,
      createdAt: new Date().toISOString(),
      isCustom: true,
    };
    
    const updated = [...savedItems, customItem];
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
    
    setNewPlace({ name: "", category: "", address: "", memo: "", mapUrl: "" });
    setIsAddDialogOpen(false);
  };

  const groupedItems = savedItems.reduce((acc, item) => {
    const type = item.type || "spot";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {} as Record<ItemType, SavedItem[]>);

  const categoryOrder: ItemType[] = ["custom", "spot", "restaurant", "place", "hotel", "exchange", "card", "atm", "tip", "premium"];
  const sortedCategories = categoryOrder.filter(cat => groupedItems[cat]?.length > 0);

  const locationItems = savedItems.filter(item => 
    (item.mapUrl || item.address) && 
    item.type !== 'tip' && 
    item.type !== 'premium'
  );

  const parseLocationFromUrl = (url: string, fallbackName: string, fallbackAddress?: string): string => {
    const coordMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (coordMatch) {
      return `${coordMatch[1]},${coordMatch[2]}`;
    }
    
    const placeMatch = url.match(/place\/([^/@?]+)/);
    if (placeMatch) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }
    
    const queryMatch = url.match(/[?&]q=([^&]+)/);
    if (queryMatch) {
      return decodeURIComponent(queryMatch[1].replace(/\+/g, ' '));
    }
    
    const destMatch = url.match(/[?&]destination=([^&]+)/);
    if (destMatch) {
      return decodeURIComponent(destMatch[1].replace(/\+/g, ' '));
    }
    
    if (fallbackAddress) {
      return fallbackName + " " + fallbackAddress + " Da Nang Vietnam";
    }
    return fallbackName + " Da Nang Vietnam";
  };

  const generateGoogleMapsUrl = () => {
    if (locationItems.length === 0) return null;
    
    const locations = locationItems.map(item => {
      if (item.mapUrl) {
        return parseLocationFromUrl(item.mapUrl, item.name, item.address);
      }
      if (item.address) {
        return item.name + " " + item.address + " Da Nang Vietnam";
      }
      return item.name + " Da Nang Vietnam";
    });
    
    if (locations.length === 1) {
      return `https://www.google.com/maps/search/${encodeURIComponent(locations[0])}`;
    }
    
    const origin = encodeURIComponent(locations[0]);
    const destination = encodeURIComponent(locations[locations.length - 1]);
    const waypoints = locations.slice(1, -1).map(loc => encodeURIComponent(loc)).join('|');
    
    if (waypoints) {
      return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}`;
    } else {
      return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    }
  };

  const openAllInGoogleMaps = () => {
    const url = generateGoogleMapsUrl();
    if (url) {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="내 리스트"
        subtitle="저장한 장소와 나만의 메모"
        icon={Heart}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "list" | "map")} className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-4">
            <TabsList className="grid w-[200px] grid-cols-2">
              <TabsTrigger value="list" data-testid="tab-list">
                <Heart className="w-4 h-4 mr-1" />
                리스트
              </TabsTrigger>
              <TabsTrigger value="map" data-testid="tab-map">
                <Map className="w-4 h-4 mr-1" />
                지도
              </TabsTrigger>
            </TabsList>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  style={{ backgroundColor: primaryColor }}
                  className="text-white"
                  data-testid="button-add-place"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  장소 추가
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>새 장소 추가</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                      장소 이름 *
                    </label>
                    <Input
                      placeholder="예: 맛있는 쌀국수집"
                      value={newPlace.name}
                      onChange={(e) => setNewPlace({ ...newPlace, name: e.target.value })}
                      data-testid="input-place-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                      카테고리 *
                    </label>
                    <Select
                      value={newPlace.category}
                      onValueChange={(value) => setNewPlace({ ...newPlace, category: value })}
                    >
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="카테고리 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {CUSTOM_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            <div className="flex items-center gap-2">
                              <cat.icon className="w-4 h-4" />
                              {cat.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] p-3 rounded-lg">
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mb-2">
                      아래 중 하나 이상 입력해주세요 *
                    </p>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          주소/위치 메모
                        </label>
                        <Input
                          placeholder="예: 미케비치 근처, 한시장 옆"
                          value={newPlace.address}
                          onChange={(e) => setNewPlace({ ...newPlace, address: e.target.value })}
                          data-testid="input-place-address"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          구글맵 링크
                        </label>
                        <Input
                          placeholder="https://maps.google.com/..."
                          value={newPlace.mapUrl}
                          onChange={(e) => setNewPlace({ ...newPlace, mapUrl: e.target.value })}
                          data-testid="input-place-mapurl"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                      메모
                    </label>
                    <Textarea
                      placeholder="개인 메모를 입력하세요..."
                      value={newPlace.memo}
                      onChange={(e) => setNewPlace({ ...newPlace, memo: e.target.value })}
                      className="min-h-[80px]"
                      data-testid="input-place-memo"
                    />
                  </div>
                  <Button 
                    onClick={addCustomPlace}
                    disabled={!newPlace.name || !newPlace.category || !hasLocationInfo}
                    className="w-full"
                    style={{ backgroundColor: primaryColor }}
                    data-testid="button-save-place"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    저장하기
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <TabsContent value="list" className="mt-0">
            {savedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
                <div 
                  className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <Heart className="w-10 h-10" style={{ color: primaryColor }} />
                </div>
                <h2 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
                  저장된 장소가 없어요
                </h2>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
                  관광지나 맛집에서 하트 버튼을 누르거나<br />
                  직접 장소를 추가해보세요!
                </p>
                <Button 
                  onClick={() => setIsAddDialogOpen(true)}
                  style={{ backgroundColor: primaryColor }}
                  className="text-white"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  첫 장소 추가하기
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedCategories.map((categoryType) => {
                  const config = CATEGORY_CONFIG[categoryType];
                  const items = groupedItems[categoryType];
                  const IconComponent = config.icon;
                  
                  return (
                    <div key={categoryType} data-testid={`category-${categoryType}`}>
                      <div className="flex items-center gap-2 mb-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: `${config.color}20` }}
                        >
                          <IconComponent className="w-4 h-4" style={{ color: config.color }} />
                        </div>
                        <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                          {config.label}
                        </h2>
                        <span className="text-sm text-[#999999]">({items.length})</span>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3">
                        {items.map((item) => {
                          let imageUrl = item.image;
                          
                          if (item.type === 'exchange' && EXCHANGE_IMAGES[item.id]) {
                            imageUrl = EXCHANGE_IMAGES[item.id];
                          } else if (item.type === 'spot') {
                            imageUrl = getSpotImage(item.id);
                          } else if (item.type === 'custom' && item.category) {
                            imageUrl = PLACE_IMAGES[item.category] || PLACE_IMAGES["default"];
                          } else if ((item.type === 'restaurant' || item.type === 'place') && !item.image && item.category) {
                            imageUrl = PLACE_IMAGES[item.category] || PLACE_IMAGES["default"];
                          } else if (!item.image && (item.type === 'restaurant' || item.type === 'place')) {
                            imageUrl = PLACE_IMAGES["default"];
                          }
                          
                          const hasMapLink = item.mapUrl && (item.type === 'exchange' || item.type === 'card' || item.type === 'spot' || item.type === 'custom');
                          const isNavigable = item.type === 'spot' || item.type === 'restaurant' || item.type === 'hotel' || item.type === 'place' || item.type === 'tip';
                          const visitCount = item.visitCount || 0;
                          const isVisited = visitCount > 0;
                          
                          const handleClick = () => {
                            if (item.type === 'custom' && item.mapUrl) {
                              window.open(item.mapUrl, '_blank');
                            } else if (item.type === 'spot' && item.mapUrl) {
                              window.open(item.mapUrl, '_blank');
                            } else if (item.type === 'spot' && !item.mapUrl) {
                              setLocation(`/spots/${item.id}`);
                            } else if (hasMapLink && item.mapUrl && (item.type === 'exchange' || item.type === 'card')) {
                              window.open(item.mapUrl, '_blank');
                            } else if (item.type === 'tip') {
                              setLocation(`/travel-tips?section=${item.id}`);
                            } else if (isNavigable) {
                              if (item.type === 'restaurant' || item.type === 'place') {
                                setLocation(`/places/${item.id}`);
                              } else if (item.type === 'hotel') {
                                setLocation('/accommodations');
                              }
                            }
                          };
                          
                          return (
                            <div 
                              key={`${item.type}-${item.id}`}
                              className={`bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate ${isVisited ? '' : ''}`}
                              style={isVisited ? { borderColor: primaryColor, borderWidth: '2px', borderStyle: 'solid' } : {}}
                              onClick={handleClick}
                              data-testid={`saved-item-${item.type}-${item.id}`}
                            >
                              <div className="flex">
                                {imageUrl && (
                                  <div className="relative w-24 h-24 flex-shrink-0">
                                    <img 
                                      src={imageUrl} 
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).style.display = 'none';
                                      }}
                                    />
                                    {isVisited && (
                                      <div 
                                        className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-white text-[10px] font-bold flex items-center gap-0.5"
                                        style={{ backgroundColor: primaryColor }}
                                      >
                                        <Check className="w-3 h-3" />
                                        {visitCount}회 방문
                                      </div>
                                    )}
                                  </div>
                                )}
                                <div className="flex-1 p-3">
                                  <div className="flex items-start justify-between gap-1">
                                    <div className="flex-1">
                                      <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                                        {item.name}
                                      </h3>
                                      {item.category && (
                                        <Badge variant="secondary" className="text-[10px] mt-1">
                                          {item.category}
                                        </Badge>
                                      )}
                                      {item.address && (
                                        <p className="text-xs text-[#999999] mt-1 flex items-center gap-1">
                                          <MapPin className="w-3 h-3" />
                                          {item.address}
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        style={{ color: isVisited ? primaryColor : "#999999" }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          incrementVisit(item.id, item.type);
                                        }}
                                        title="방문 표시"
                                        data-testid={`button-visit-${item.type}-${item.id}`}
                                      >
                                        <Eye className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 text-[#999999] hover:text-[#F44336]"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removeItem(item.id, item.type);
                                        }}
                                        data-testid={`button-remove-${item.type}-${item.id}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-2 mt-2">
                                    {(item.type === 'exchange' || item.type === 'card' || item.type === 'custom') && item.mapUrl && (
                                      <div 
                                        className="flex items-center gap-1 cursor-pointer"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          window.open(item.mapUrl, '_blank');
                                        }}
                                      >
                                        <Map className="w-3 h-3" style={{ color: primaryColor }} />
                                        <span className="text-xs font-medium" style={{ color: primaryColor }}>지도</span>
                                      </div>
                                    )}
                                    {item.type === 'spot' && item.mapUrl && (
                                      <div className="flex items-center gap-1">
                                        <Map className="w-3 h-3" style={{ color: primaryColor }} />
                                        <span className="text-xs font-medium" style={{ color: primaryColor }}>지도</span>
                                      </div>
                                    )}
                                    {(item.type === 'restaurant' || item.type === 'hotel' || item.type === 'place') && (
                                      <div className="flex items-center gap-1">
                                        <ExternalLink className="w-3 h-3" style={{ color: primaryColor }} />
                                        <span className="text-xs font-medium" style={{ color: primaryColor }}>상세</span>
                                      </div>
                                    )}
                                    {item.type === 'spot' && !item.mapUrl && (
                                      <div className="flex items-center gap-1">
                                        <ExternalLink className="w-3 h-3" style={{ color: primaryColor }} />
                                        <span className="text-xs font-medium" style={{ color: primaryColor }}>상세</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {(item.type === 'custom' || item.memo) && (
                                <div className="px-3 pb-3">
                                  <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-lg p-2">
                                    <div className="flex items-center gap-1 mb-1">
                                      <StickyNote className="w-3 h-3 text-[#999999]" />
                                      <span className="text-[10px] font-medium text-[#999999]">메모</span>
                                    </div>
                                    <Textarea
                                      placeholder="메모를 입력하세요..."
                                      value={item.memo || ""}
                                      onChange={(e) => updateItemMemo(item.id, item.type, e.target.value)}
                                      className="min-h-[40px] text-xs resize-none border-0 bg-transparent p-0 focus-visible:ring-0"
                                      onClick={(e) => e.stopPropagation()}
                                      data-testid={`memo-item-${item.type}-${item.id}`}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      
                      <div className="mt-3 bg-white dark:bg-[#2A2C2E] rounded-xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                        <div className="flex items-center gap-2 mb-2">
                          <StickyNote className="w-4 h-4 text-[#999999]" />
                          <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                            {config.label} 카테고리 메모
                          </span>
                        </div>
                        <Textarea
                          placeholder="이 카테고리에 대한 메모를 입력하세요..."
                          value={memos[categoryType] || ""}
                          onChange={(e) => updateMemo(categoryType, e.target.value)}
                          className="min-h-[60px] text-sm resize-none border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#1A1A1A]"
                          data-testid={`memo-${categoryType}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="map" className="mt-0">
            <div className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
              <div className="p-4 border-b border-[#E0E0E0] dark:border-[#404244]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                      저장된 장소 지도
                    </h3>
                    <p className="text-xs text-[#999999] mt-0.5">
                      총 {locationItems.length}개 장소 · 클릭하면 구글맵으로 이동
                    </p>
                  </div>
                  {locationItems.length >= 2 && (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={openAllInGoogleMaps}
                      style={{ backgroundColor: primaryColor }}
                      className="text-white flex-shrink-0"
                      data-testid="button-open-all-maps"
                    >
                      <Navigation className="w-4 h-4 mr-1" />
                      경로 안내
                    </Button>
                  )}
                </div>
                {locationItems.length >= 2 && (
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-2 bg-[#F8F9FA] dark:bg-[#1A1A1A] p-2 rounded">
                    버튼을 누르면 저장된 {locationItems.length}개 장소를 경유하는 구글맵 경로 안내가 열립니다
                  </p>
                )}
              </div>
              
              <div className="p-4">
                {locationItems.length === 0 ? (
                  <div className="text-center py-8">
                    <Map className="w-12 h-12 text-[#CCCCCC] mx-auto mb-2" />
                    <p className="text-sm text-[#999999]">위치 정보가 있는 장소가 없습니다</p>
                    <p className="text-xs text-[#BBBBBB] mt-1">관광지, 맛집, 환전소 등을 저장해보세요</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {locationItems.map((item) => {
                      const config = CATEGORY_CONFIG[item.type] || CATEGORY_CONFIG.custom;
                      const visitCount = item.visitCount || 0;
                      const isVisited = visitCount > 0;
                      
                      return (
                        <div 
                          key={`map-${item.type}-${item.id}`}
                          className={`flex items-center gap-3 p-3 rounded-lg hover-elevate cursor-pointer ${
                            isVisited 
                              ? 'bg-[#E8F5E9] dark:bg-[#1B5E20]/20' 
                              : 'bg-[#F8F9FA] dark:bg-[#1A1A1A]'
                          }`}
                          onClick={() => {
                            if (item.mapUrl) {
                              window.open(item.mapUrl, '_blank');
                            } else if (item.address) {
                              window.open(`https://www.google.com/maps/search/${encodeURIComponent(item.name + " " + (item.address || "다낭"))}`, '_blank');
                            }
                          }}
                          data-testid={`map-item-${item.type}-${item.id}`}
                        >
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${config.color}20` }}
                          >
                            <config.icon className="w-5 h-5" style={{ color: config.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                                {item.name}
                              </h4>
                              {isVisited && (
                                <Badge 
                                  variant="secondary" 
                                  className="text-[10px] flex-shrink-0"
                                  style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                                >
                                  {visitCount}회 방문
                                </Badge>
                              )}
                            </div>
                            {(item.address || item.category) && (
                              <p className="text-xs text-[#999999] truncate mt-0.5">
                                {item.category && <span>{item.category}</span>}
                                {item.category && item.address && <span> · </span>}
                                {item.address && <span>{item.address}</span>}
                              </p>
                            )}
                          </div>
                          <ExternalLink className="w-4 h-4 text-[#CCCCCC] flex-shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
