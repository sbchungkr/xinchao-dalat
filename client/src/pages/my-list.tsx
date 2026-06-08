import { useState, useEffect, useRef, useCallback } from "react";
import { Heart, MapPin, Building2, Trash2, CreditCard, Landmark, Utensils, Hotel, ExternalLink, Lightbulb, StickyNote, Crown, Plus, Check, Coffee, ShoppingBag, Stethoscope, Bike, Music, Beer, ShoppingCart, Map, Play, X, ZoomIn, Pencil, Save, AlertTriangle, Plane, Upload, Loader2, ImageIcon, Scissors, Sparkles, Dumbbell, Home as HomeIcon, type LucideIcon, RefreshCw, Car } from "lucide-react";
import naverCafeIcon from "@assets/image_1767018577026.png";
import kakaoTalkIcon from "@assets/image_1767018483597.png";
import itineraryCardImage from "@assets/itinerary-card-thumb.jpg";
import communicationCardImage from "@assets/comm-card-v4.jpg";
import translatorCardImage from "@assets/translator-card-compressed.jpg";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import LoginRequired from "./login-required";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

import kimGiaImage from "@assets/Kim_Gia_1766911161335.png";
import kimYenImage from "@assets/Kim_Yen_1766911197811.png";
import yongdariImage from "@assets/용다리_환전소_1766911214452.png";
const kimMyKimImage = "/currency-images/prime-exchange.jpg";
import { getSpotImage } from "@/lib/spot-images";
import premiumData from "@/data/premium-data.json";
import travelTipsData from "@/data/travel-tips.json";

import emergencyPhoneImage from "@assets/generated_images/emergency_phone_simple_image.png";
import passportImage from "@assets/generated_images/lost_passport_image.png";
import theftImage from "@assets/generated_images/theft_prevention_image.png";
import accidentImage from "@assets/generated_images/ambulance_with_red_cross.png";
import hospitalImage from "@assets/generated_images/hospital_building_image.png";
import pharmacyImage from "@assets/generated_images/korean_pharmacy_image.png";

const EMERGENCY_IMAGES: Record<string, string> = {
  "emergency": emergencyPhoneImage,
  "passport": passportImage,
  "theft": theftImage,
  "accident": accidentImage,
  "hospital": hospitalImage,
  "pharmacy": pharmacyImage,
};

const AIRPORT_IMAGES: Record<string, string> = {
  "immigration": "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400&h=300&fit=crop",
  "usim": "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop",
  "exchange": "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop",
  "transport": "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop",
  "grab": "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop",
};

const EXCHANGE_IMAGES: Record<string, string> = {
  "1": kimGiaImage,
  "2": kimYenImage,
  "3": yongdariImage,
  "4": kimMyKimImage,
};

const TIP_IMAGES: Record<string, string> = {
  "han-market": "/han-market-images/bag-rattan.jpg",
  "transport": "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop",
  "food": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "michelin": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop",
  "shopping": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "spa": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "health": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=300&fit=crop",
  "cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "golf": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
  "culture": "https://images.unsplash.com/photo-1528127269322-539801943592?w=400&h=300&fit=crop",
  "payment": "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop",
  "telecom": "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&h=300&fit=crop",
  "weather": "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=400&h=300&fit=crop",
  "clothing": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "season": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
  "photo": "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=300&fit=crop",
  "electric": "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=400&h=300&fit=crop",
  "itinerary": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop",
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

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm" | "place" | "tip" | "premium" | "custom" | "info" | "emergency" | "airport";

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
  latitude?: number;
  longitude?: number;
  url?: string;
}

interface CategoryConfig {
  label: string;
  icon: typeof Heart;
  color: string;
}

const CATEGORY_CONFIG: Record<ItemType, CategoryConfig> = {
  spot: { label: "관광지", icon: MapPin, color: "#4CAF50" },
  restaurant: { label: "저장한 업소", icon: Utensils, color: "#FF9800" },
  hotel: { label: "숙박", icon: Hotel, color: "#2196F3" },
  exchange: { label: "환전소", icon: Landmark, color: "#9C27B0" },
  card: { label: "트래블카드", icon: CreditCard, color: "#E91E63" },
  atm: { label: "ATM", icon: Building2, color: "#00BCD4" },
  place: { label: "저장한 업소", icon: Building2, color: "#795548" },
  tip: { label: "여행팁", icon: Lightbulb, color: "#FFC107" },
  premium: { label: "프리미엄정보", icon: Crown, color: "#9C27B0" },
  custom: { label: "내가 추가한 장소", icon: Plus, color: "#5DBDBD" },
  info: { label: "내가 추가한 정보", icon: StickyNote, color: "#6366F1" },
  emergency: { label: "긴급상황", icon: AlertTriangle, color: "#FF4444" },
  airport: { label: "공항가이드", icon: Plane, color: "#1976D2" },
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
  "karaoke": "노래방",
  "souvenir": "기념품샵",
  "imitation": "명품스타일샵",
  "talkingbar": "토킹바",
  "poolvilla": "풀빌라",
  "rentcar": "렌터카",
  "vn-massage": "베트남 마사지",
  "vn-restaurant": "베트남 식당",
  "vn-hotel": "베트남 호텔",
  "vn-cafe": "베트남 카페",
  "vn-karaoke": "베트남 노래방",
  "vn-mart": "베트남 마트",
  "vn-sauna": "베트남 사우나",
  "vn-golf": "베트남 골프",
  "vn-entertainment": "베트남 엔터테인먼트",
  "vn-realestate": "베트남 부동산",
  "vn-motorbike": "베트남 바이크렌탈",
  "vn-barbershop": "베트남 이발관",
  "vn-souvenir": "베트남 기념품샵",
  "vn-imitation": "베트남 명품스타일샵",
  "vn-talkingbar": "베트남 토킹바",
  "vn-poolvilla": "베트남 풀빌라",
  "vn-rentcar": "베트남 렌터카",
  "korean": "한식",
  "seafood": "씨푸드",
  "japanese": "일식",
  "chinese": "중식",
  "western": "양식",
  "snack": "분식",
  "buffet": "뷔페",
  "vietnam-tourist": "베트남 관광식당",
  "vietnam-local": "베트남 로컬식당",
  "men-package": "남성전문 패키지",
  "unisex": "남녀공용",
  "local": "로컬",
  "haircut-only": "이발만",
  "premium": "프리미엄",
  "value": "가성비",
  "nail": "네일",
  "face": "페이스관리",
  "men": "남성전문",
  "bakery": "베이커리",
  "dessert": "디저트",
  "bingsu": "빙수",
  "rooftop": "루프탑",
  "brunch": "브런치",
  "fruit": "과일디저트",
  "korean-scrub": "한국식 때밀이",
  "jjimjilbang": "찜질방",
  "foreign": "외국 사우나",
  "large": "대형마트",
  "korean-conv": "한국편의점",
  "local-conv": "로컬편의점",
  "5star": "5성급",
  "4star": "4성급",
  "korean-run": "한국인운영",
  "resort": "리조트",
  "shopping": "쇼핑",
  "pharmacy": "약국",
  "club": "클럽",
  "bar": "주점",
  "spa": "스파",
  "beauty": "뷰티",
  "travel": "여행",
  "tour": "투어",
  "rental": "렌탈",
  "service": "서비스",
  "food": "음식",
  "drink": "음료",
  "accommodation": "숙박",
  "transport": "교통",
  "activity": "액티비티",
  "other": "기타",
  "vn-club": "베트남 클럽",
  "vn-bar": "베트남 주점",
  "vn-spa": "베트남 스파",
  "vn-beauty": "베트남 뷰티",
  "vn-pharmacy": "베트남 약국",
  "vn-shopping": "베트남 쇼핑",
  "restaurants": "식당",
  "barbershops": "이발관",
  "cafeworking": "카페",
  "korean-restaurants": "한국식당",
  "koreanfood": "한국음식",
  "medical": "의료",
  "fitness": "피트니스",
  "education": "교육",
  "legal": "법률",
  "finance": "금융",
  "insurance": "보험",
  "telecom": "통신",
  "visa": "비자",
  "living": "생활정보",
  "longstay": "장기체류",
  "homeservice": "홈서비스",
  "pets": "반려동물",
  "dating": "만남",
  "social": "소셜",
  "hobby": "취미",
  "leisure": "레저",
  "events": "이벤트",
  "weather": "날씨",
  "essential": "필수정보",
  "guide": "가이드",
  "monthly": "월간정보",
  "drive": "드라이브",
  "courses": "코스",
  "banahill": "바나힐",
  "hoian": "호이안",
  "danang-youtubers": "다낭 유튜버",
  "vietnamese": "베트남어",
  "business": "비즈니스",
  "community": "커뮤니티",
  // 누락된 한국업소 카테고리
  "exchange": "환전소",
  "bar-jujum": "주점",
  "bar-pocha": "포차",
  "waterpark": "워터파크",
  "tailor": "맞춤옷",
  "laundry": "세탁",
  "tour-agency": "투어여행사",
  "youtuber": "다낭 유튜버",
  "youtube": "유튜브 채널",
  "navercafe": "네이버카페",
  "clinic": "약국/의원",
  "sports": "스포츠/피트니스",
  "bank": "은행/증권",
  "bbq": "고깃집/BBQ",
  "chicken": "치킨",
  "nightfood": "야식",
  "banchan": "반찬/김치",
  "interpreter": "통역",
  // 비자런/교통 (vn- 제거 후 기본키)
  "visarun": "교통/비자런",
  "visarun-transport": "교통편 예약",
  "visarun-service": "비자런 서비스",
  // 베트남 상세 카테고리 (vn- 직접 참조용)
  "vn-visarun": "교통/비자런",
  "vn-visarun-transport": "교통편 예약",
  "vn-visarun-service": "비자런 서비스",
  "vn-exchange": "환전소",
  "vn-guide": "통역/가이드",
  "vn-guide-interpreter": "통역",
  "vn-guide-guide": "가이드",
  "vn-clinic": "약국/의원",
  "vn-electronics": "전자제품",
  "vn-electronics-sim": "유심구입",
  "vn-language": "언어학원",
  "vn-market": "시장",
  "vn-sports": "스포츠/피트니스",
  // 베트남 식당 세부 카테고리
  "vn-restaurant-pho": "쌀국수/면요리",
  "vn-restaurant-traditional": "전통 베트남요리",
  "vn-restaurant-seafood": "해산물",
  "vn-restaurant-banhxeo": "반쎄오",
  "vn-restaurant-homestyle": "베트남가정식",
  "vn-restaurant-banhmi": "반미",
  "vn-restaurant-bunjja": "분짜",
  "vn-restaurant-pizza": "피자/햄버거",
  "vn-restaurant-steak": "스테이크",
  // 식당 세부 기본키 (vn- 제거 후)
  "pho": "쌀국수/면요리",
  "traditional": "전통 베트남요리",
  "banhxeo": "반쎄오",
  "homestyle": "베트남가정식",
  "banhmi": "반미",
  "bunjja": "분짜",
  "pizza": "피자/햄버거",
  "steak": "스테이크",
  "restaurant-pho": "쌀국수/면요리",
  "restaurant-traditional": "전통 베트남요리",
  "restaurant-seafood": "해산물",
  "restaurant-banhxeo": "반쎄오",
  "restaurant-homestyle": "베트남가정식",
  "restaurant-banhmi": "반미",
  "restaurant-bunjja": "분짜",
  "restaurant-pizza": "피자/햄버거",
  "restaurant-steak": "스테이크",
  // 가이드/통역 기본키
  "guide-interpreter": "통역",
  "guide-guide": "가이드",
  // 전자/유심 기본키
  "electronics": "전자제품",
  "electronics-sim": "유심구입",
};

const translateCategory = (category: string | undefined): string => {
  if (!category) return "기타";
  return CATEGORY_TRANSLATIONS[category] || category;
};

// 카테고리별 배지 색상 (한국어 + 영어 키 모두 지원)
const CATEGORY_BADGE_COLORS: Record<string, string> = {
  // 한국어 카테고리 (CUSTOM_CATEGORIES에서 사용)
  "맛집": "#FF6B35",
  "카페": "#8B4513",
  "관광지": "#2196F3",
  "숙소": "#3F51B5",
  "쇼핑": "#E91E63",
  "마사지": "#9C27B0",
  "약국": "#4CAF50",
  "바이크렌탈": "#FF9800",
  "클럽": "#673AB7",
  "주점": "#795548",
  "마트": "#00BCD4",
  "기타": "#6B7280",
  // 영어 카테고리 (DB 비즈니스에서 사용)
  "restaurant": "#FF6B35",
  "vn-restaurant": "#FF6B35",
  "cafe": "#8B4513",
  "vn-cafe": "#8B4513",
  "massage": "#9C27B0",
  "vn-massage": "#9C27B0",
  "hotel": "#3F51B5",
  "vn-hotel": "#3F51B5",
  "shopping": "#E91E63",
  "vn-shopping": "#E91E63",
  "pharmacy": "#4CAF50",
  "vn-pharmacy": "#4CAF50",
  "bike-rental": "#FF9800",
  "vn-bike-rental": "#FF9800",
  "club": "#673AB7",
  "vn-club": "#673AB7",
  "bar": "#795548",
  "vn-bar": "#795548",
  "mart": "#00BCD4",
  "vn-mart": "#00BCD4",
  "barbershop": "#607D8B",
  "vn-barbershop": "#607D8B",
  "realestate": "#3F51B5",
  "vn-realestate": "#3F51B5",
  "golf": "#4CAF50",
  "vn-golf": "#4CAF50",
  "entertainment": "#F44336",
  "vn-entertainment": "#F44336",
  "sauna": "#FF5722",
  "vn-sauna": "#FF5722",
};

const getCategoryBadgeColor = (category: string | undefined): string => {
  if (!category) return "#6B7280";
  return CATEGORY_BADGE_COLORS[category] || "#6B7280";
};

// 베트남업소 여부 확인 (vn- prefix로 시작하는 카테고리)
const isVietnameseBusiness = (category: string | undefined): boolean => {
  if (!category) return false;
  return category.startsWith('vn-');
};

// 카테고리 통합 - vn- prefix 제거하고 기본 카테고리 이름으로 번역
const getUnifiedCategory = (category: string | undefined): string => {
  if (!category) return "기타";
  // vn- prefix 제거
  const baseCategory = category.startsWith('vn-') ? category.substring(3) : category;
  return CATEGORY_TRANSLATIONS[baseCategory] || baseCategory;
};

// 국기 이미지 URL (CDN)
const KOREAN_FLAG_URL = "https://flagcdn.com/w40/kr.png";
const VIETNAMESE_FLAG_URL = "https://flagcdn.com/w40/vn.png";

const getPremiumItemInfo = (id: string): { title: string; linkType?: string } | null => {
  const category = premiumData.categories.find((cat: any) => cat.id === id);
  if (category) {
    return { title: category.title, linkType: (category as any).linkType };
  }
  return null;
};

const getTipItemInfo = (id: string): { title: string } | null => {
  const section = travelTipsData.sections.find((sec: any) => sec.id === id);
  if (section) {
    return { title: section.title };
  }
  return null;
};

export default function MyList() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  // 마이그레이션 완료 여부 추적
  const migrationDoneRef = useRef<boolean>(false);
  
  // 스크롤 위치 복원 (뒤로가기 시)
  useEffect(() => {
    const savedScrollY = sessionStorage.getItem('myListScrollY');
    if (savedScrollY) {
      // 약간의 딜레이 후 스크롤 위치 복원 (컨텐츠가 렌더링된 후)
      const timer = setTimeout(() => {
        window.scrollTo(0, parseInt(savedScrollY, 10));
        sessionStorage.removeItem('myListScrollY');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, []);
  
  const [memos, setMemos] = useState<Record<string, string>>({});
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAddInfoDialogOpen, setIsAddInfoDialogOpen] = useState(false);
  const [newPlace, setNewPlace] = useState({
    name: "",
    category: "",
    customCategory: "",
    address: "",
    memo: "",
    mapUrl: "",
  });
  const [newInfo, setNewInfo] = useState({
    name: "",
    category: "",
    customCategory: "",
    memo: "",
    image: "",
    url: "",
  });
  const [infoImageFile, setInfoImageFile] = useState<File | null>(null);
  const [infoImagePreview, setInfoImagePreview] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [selectedInfoItem, setSelectedInfoItem] = useState<SavedItem | null>(null);
  const [selectedCustomItem, setSelectedCustomItem] = useState<SavedItem | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [editingInfo, setEditingInfo] = useState({ name: "", category: "", customCategory: "", memo: "", image: "", url: "" });
  const [editingCustom, setEditingCustom] = useState({ name: "", category: "", customCategory: "", address: "", memo: "", mapUrl: "" });
  const [editingInfoImageFile, setEditingInfoImageFile] = useState<File | null>(null);
  const [editingInfoImagePreview, setEditingInfoImagePreview] = useState<string | null>(null);

  // fullscreenImage가 열릴 때 body 스크롤 방지
  useEffect(() => {
    if (fullscreenImage) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [fullscreenImage]);

  // 서버에서 저장된 아이템 가져오기
  const { data: serverItems = [], isLoading: isLoadingItems, refetch: refetchItems } = useQuery<SavedItem[]>({
    queryKey: ['/api/saved-items'],
    enabled: isAuthenticated && !!user?.id,
    staleTime: 1000 * 60, // 1 minute
  });

  // 서버에서 카테고리 메모 가져오기
  const { data: serverMemos = {} } = useQuery<Record<string, string>>({
    queryKey: ['/api/category-memos'],
    enabled: isAuthenticated && !!user?.id,
  });

  // savedItems는 서버 데이터를 사용
  const savedItems: SavedItem[] = serverItems.map((item: any) => ({
    id: item.itemId,
    name: item.name,
    type: item.type as ItemType,
    category: item.category,
    image: item.image,
    mapUrl: item.mapUrl,
    address: item.address,
    memo: item.memo,
    visitCount: item.visitCount,
    createdAt: item.createdAt,
    isCustom: item.isCustom,
    latitude: item.latitude,
    longitude: item.longitude,
    url: item.url,
  }));

  // 카테고리 메모 동기화
  useEffect(() => {
    if (serverMemos && Object.keys(serverMemos).length > 0) {
      setMemos(serverMemos);
    }
  }, [serverMemos]);

  // localStorage에서 서버로 마이그레이션 (최초 1회)
  useEffect(() => {
    if (!user?.id || !isAuthenticated || migrationDoneRef.current) return;
    
    const migrateLocalStorageToServer = async () => {
      try {
        // localStorage에서 데이터 확인
        const localItems = localStorage.getItem(`savedItems_${user.id}`);
        const localMemos = localStorage.getItem(`categoryMemos_${user.id}`);
        const legacyItems = localStorage.getItem("savedItems");
        const legacyMemos = localStorage.getItem("categoryMemos");
        
        // 마이그레이션할 아이템
        let itemsToMigrate: any[] = [];
        if (localItems) {
          itemsToMigrate = JSON.parse(localItems);
        } else if (legacyItems) {
          itemsToMigrate = JSON.parse(legacyItems);
        }
        
        // 마이그레이션할 메모
        let memosToMigrate: Record<string, string> = {};
        if (localMemos) {
          memosToMigrate = JSON.parse(localMemos);
        } else if (legacyMemos) {
          memosToMigrate = JSON.parse(legacyMemos);
        }
        
        // 서버로 bulk sync
        if (itemsToMigrate.length > 0) {
          await apiRequest('POST', '/api/saved-items/bulk-sync', { items: itemsToMigrate });
          // 마이그레이션 성공 후 localStorage 정리
          localStorage.removeItem(`savedItems_${user.id}`);
          localStorage.removeItem("savedItems");
        }
        
        if (Object.keys(memosToMigrate).length > 0) {
          await apiRequest('POST', '/api/category-memos/bulk-sync', { memos: memosToMigrate });
          localStorage.removeItem(`categoryMemos_${user.id}`);
          localStorage.removeItem("categoryMemos");
        }
        
        // 마이그레이션 완료 후 데이터 다시 가져오기
        if (itemsToMigrate.length > 0 || Object.keys(memosToMigrate).length > 0) {
          queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
          queryClient.invalidateQueries({ queryKey: ['/api/category-memos'] });
        }
      } catch (error) {
        console.error("Migration error:", error);
      }
      
      migrationDoneRef.current = true;
    };
    
    migrateLocalStorageToServer();
  }, [user?.id, isAuthenticated, queryClient]);

  // 아이템 삭제 mutation
  const deleteItemMutation = useMutation({
    mutationFn: async ({ itemId }: { itemId: string }) => {
      await apiRequest('DELETE', `/api/saved-items/${encodeURIComponent(itemId)}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
    },
    onError: (error) => {
      console.error("Failed to delete item:", error);
      toast({ title: "삭제 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  // 아이템 업데이트 mutation
  const updateItemMutation = useMutation({
    mutationFn: async ({ itemId, updates }: { itemId: string; updates: Partial<SavedItem> }) => {
      await apiRequest('PATCH', `/api/saved-items/${encodeURIComponent(itemId)}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
    },
    onError: (error) => {
      console.error("Failed to update item:", error);
    },
  });

  // 새 아이템 추가 mutation
  const addItemMutation = useMutation({
    mutationFn: async (item: Partial<SavedItem> & { itemId: string }) => {
      const response = await apiRequest('POST', '/api/saved-items', item);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/saved-items'] });
    },
    onError: (error) => {
      console.error("Failed to add item:", error);
      toast({ title: "저장 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  // 카테고리 메모 업데이트 mutation
  const updateMemoMutation = useMutation({
    mutationFn: async ({ category, memo }: { category: string; memo: string }) => {
      await apiRequest('PUT', `/api/category-memos/${encodeURIComponent(category)}`, { memo });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/category-memos'] });
    },
  });

  if (authLoading || isLoadingItems) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <LoginRequired 
        title="로그인이 필요합니다"
        message="내 리스트 기능을 이용하려면 로그인이 필요합니다."
      />
    );
  }

  const updateMemo = (category: string, value: string) => {
    const updated = { ...memos, [category]: value };
    setMemos(updated);
    // 서버에 저장
    updateMemoMutation.mutate({ category, memo: value });
  };

  const removeItem = (id: string, type: ItemType) => {
    deleteItemMutation.mutate({ itemId: id });
  };


  const updateItemMemo = (id: string, type: ItemType, memo: string) => {
    updateItemMutation.mutate({ itemId: id, updates: { memo } });
  };

  const hasLocationInfo = newPlace.address || newPlace.mapUrl;

  const addCustomPlace = () => {
    const finalCategory = newPlace.category === "직접입력" ? newPlace.customCategory : newPlace.category;
    if (!newPlace.name || !finalCategory) return;
    if (!hasLocationInfo) return;
    
    const itemId = `custom-${Date.now()}`;
    
    addItemMutation.mutate({
      itemId,
      name: newPlace.name,
      type: "custom",
      category: finalCategory,
      address: newPlace.address,
      memo: newPlace.memo,
      mapUrl: newPlace.mapUrl,
      visitCount: 0,
      isCustom: true,
    });
    
    setNewPlace({ name: "", category: "", customCategory: "", address: "", memo: "", mapUrl: "" });
    setIsAddDialogOpen(false);
  };

  const INFO_CATEGORIES = [
    { value: "지도", label: "지도" },
    { value: "가격표", label: "가격표" },
    { value: "메뉴판", label: "메뉴판" },
    { value: "일정표", label: "일정표" },
    { value: "쿠폰", label: "쿠폰/할인" },
    { value: "연락처", label: "연락처" },
    { value: "기타", label: "기타" },
  ];

  const compressImage = async (file: File, maxSizeMB: number = 3): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          
          const fileSizeMB = file.size / (1024 * 1024);
          if (fileSizeMB <= maxSizeMB) {
            resolve(file);
            return;
          }
          
          const scaleFactor = Math.sqrt(maxSizeMB / fileSizeMB);
          width = Math.floor(width * scaleFactor);
          height = Math.floor(height * scaleFactor);
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          let quality = 0.8;
          const tryCompress = () => {
            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error('Failed to compress image'));
                  return;
                }
                
                if (blob.size <= maxSizeMB * 1024 * 1024 || quality <= 0.1) {
                  resolve(blob);
                } else {
                  quality -= 0.1;
                  tryCompress();
                }
              },
              'image/jpeg',
              quality
            );
          };
          
          tryCompress();
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleInfoImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    setInfoImageFile(file);
    const preview = URL.createObjectURL(file);
    setInfoImagePreview(preview);
  };

  const uploadImageToStorage = async (file: File | Blob, fileName: string): Promise<string> => {
    const response = await fetch('/api/uploads/request-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fileName,
        size: file.size,
        contentType: (file as File).type || 'image/jpeg',
      }),
    });
    
    if (!response.ok) throw new Error('Failed to get upload URL');
    
    const { uploadURL, objectPath } = await response.json();
    
    const uploadResponse = await fetch(uploadURL, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': (file as File).type || 'image/jpeg',
      },
    });
    
    if (!uploadResponse.ok) throw new Error('Failed to upload image');
    
    return objectPath;
  };

  const addCustomInfo = async () => {
    const finalCategory = newInfo.category === "직접입력" ? newInfo.customCategory : newInfo.category;
    if (!newInfo.name || !finalCategory) return;
    
    let imageUrl = newInfo.image;
    
    if (infoImageFile) {
      try {
        setIsUploadingImage(true);
        
        const fileSizeMB = infoImageFile.size / (1024 * 1024);
        let fileToUpload: File | Blob = infoImageFile;
        
        if (fileSizeMB > 3) {
          toast({ title: "이미지 압축 중..." });
          fileToUpload = await compressImage(infoImageFile, 3);
        }
        
        const fileName = `info-${Date.now()}-${infoImageFile.name}`;
        imageUrl = await uploadImageToStorage(fileToUpload, fileName);
        
      } catch (error) {
        console.error('Image upload error:', error);
        toast({ title: "이미지 업로드 실패", description: "다시 시도해주세요", variant: "destructive" });
        setIsUploadingImage(false);
        return;
      } finally {
        setIsUploadingImage(false);
      }
    }
    
    const itemId = `info-${Date.now()}`;
    
    addItemMutation.mutate({
      itemId,
      name: newInfo.name,
      type: "info",
      category: finalCategory,
      memo: newInfo.memo,
      image: imageUrl,
      url: newInfo.url,
      isCustom: true,
    });
    
    setNewInfo({ name: "", category: "", customCategory: "", memo: "", image: "", url: "" });
    setInfoImageFile(null);
    setInfoImagePreview(null);
    setIsAddInfoDialogOpen(false);
  };

  const startEditingInfo = (item: SavedItem) => {
    const isCustomCategory = !INFO_CATEGORIES.some(cat => cat.value === item.category);
    setEditingInfo({
      name: item.name,
      category: isCustomCategory ? "직접입력" : (item.category || ""),
      customCategory: isCustomCategory ? (item.category || "") : "",
      memo: item.memo || "",
      image: item.image || "",
      url: (item as any).url || "",
    });
    setEditingInfoImageFile(null);
    setEditingInfoImagePreview(item.image || null);
    setIsEditingInfo(true);
  };

  const handleEditingInfoImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast({ title: "이미지 파일만 업로드 가능합니다", variant: "destructive" });
      return;
    }
    
    setEditingInfoImageFile(file);
    const preview = URL.createObjectURL(file);
    setEditingInfoImagePreview(preview);
  };

  const saveEditingInfo = async () => {
    if (!selectedInfoItem) return;
    const finalCategory = editingInfo.category === "직접입력" ? editingInfo.customCategory : editingInfo.category;
    if (!editingInfo.name || !finalCategory) return;
    
    let imageUrl = editingInfo.image;
    
    if (editingInfoImageFile) {
      try {
        setIsUploadingImage(true);
        
        const fileSizeMB = editingInfoImageFile.size / (1024 * 1024);
        let fileToUpload: File | Blob = editingInfoImageFile;
        
        if (fileSizeMB > 3) {
          toast({ title: "이미지 압축 중..." });
          fileToUpload = await compressImage(editingInfoImageFile, 3);
        }
        
        const fileName = `info-edit-${Date.now()}-${editingInfoImageFile.name}`;
        imageUrl = await uploadImageToStorage(fileToUpload, fileName);
        
      } catch (error) {
        console.error('Image upload error:', error);
        toast({ title: "이미지 업로드 실패", description: "다시 시도해주세요", variant: "destructive" });
        setIsUploadingImage(false);
        return;
      } finally {
        setIsUploadingImage(false);
      }
    }
    
    updateItemMutation.mutate({
      itemId: selectedInfoItem.id,
      updates: {
        name: editingInfo.name,
        category: finalCategory,
        memo: editingInfo.memo,
        image: imageUrl,
      },
    });
    
    setSelectedInfoItem({ ...selectedInfoItem, name: editingInfo.name, category: finalCategory, memo: editingInfo.memo, image: imageUrl });
    setIsEditingInfo(false);
    setEditingInfoImageFile(null);
    setEditingInfoImagePreview(null);
    toast({ title: "수정되었습니다" });
  };

  const startEditingCustom = (item: SavedItem) => {
    const isCustomCategory = !CUSTOM_CATEGORIES.some(cat => cat.value === item.category);
    setEditingCustom({
      name: item.name,
      category: isCustomCategory ? "직접입력" : (item.category || ""),
      customCategory: isCustomCategory ? (item.category || "") : "",
      address: item.address || "",
      memo: item.memo || "",
      mapUrl: item.mapUrl || "",
    });
    setIsEditingCustom(true);
  };

  const saveEditingCustom = () => {
    if (!selectedCustomItem) return;
    const finalCategory = editingCustom.category === "직접입력" ? editingCustom.customCategory : editingCustom.category;
    if (!editingCustom.name || !finalCategory) return;
    
    updateItemMutation.mutate({
      itemId: selectedCustomItem.id,
      updates: {
        name: editingCustom.name,
        category: finalCategory,
        address: editingCustom.address,
        memo: editingCustom.memo,
        mapUrl: editingCustom.mapUrl,
      },
    });
    
    setSelectedCustomItem({ ...selectedCustomItem, name: editingCustom.name, category: finalCategory, address: editingCustom.address, memo: editingCustom.memo, mapUrl: editingCustom.mapUrl });
    setIsEditingCustom(false);
    toast({ title: "수정되었습니다" });
  };

  const groupedItems = savedItems.reduce((acc, item) => {
    const type = item.type || "spot";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {} as Record<ItemType, SavedItem[]>);

  const categoryOrder: ItemType[] = ["custom", "info", "spot", "restaurant", "place", "hotel", "exchange", "card", "atm", "tip", "premium", "airport", "emergency"];
  const sortedCategories = categoryOrder.filter(cat => cat !== 'custom' && (cat === 'info' || groupedItems[cat]?.length > 0));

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

      <main className="px-4 py-4 max-w-7xl mx-auto">
        <div className="mb-4">
          <div className="flex flex-col gap-2 mb-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">나만의 장소를 추가해 보세요</span>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="text-white border-0"
                  style={{ backgroundColor: "#1E3A5F" }}
                  data-testid="button-add-place"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  내 장소추가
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
                      onValueChange={(value) => setNewPlace({ ...newPlace, category: value, customCategory: value === "직접입력" ? "" : newPlace.customCategory })}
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
                        <SelectItem value="직접입력">
                          <div className="flex items-center gap-2">
                            <Plus className="w-4 h-4" />
                            직접 입력
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {newPlace.category === "직접입력" && (
                      <Input
                        placeholder="카테고리를 직접 입력하세요"
                        value={newPlace.customCategory}
                        onChange={(e) => setNewPlace({ ...newPlace, customCategory: e.target.value })}
                        className="mt-2"
                        data-testid="input-custom-category"
                      />
                    )}
                  </div>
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
                      placeholder="구글맵 공유버튼 클릭 → 링크복사 후 붙여넣기"
                      value={newPlace.mapUrl}
                      onChange={(e) => setNewPlace({ ...newPlace, mapUrl: e.target.value })}
                      onClick={async () => {
                        if (!newPlace.mapUrl) {
                          window.open('https://www.google.com/maps', '_blank');
                          try {
                            const text = await navigator.clipboard.readText();
                            if (text && (text.includes('google.com/maps') || text.includes('maps.app.goo.gl') || text.includes('goo.gl/maps'))) {
                              setNewPlace({ ...newPlace, mapUrl: text });
                            }
                          } catch (e) {}
                        }
                      }}
                      onFocus={async () => {
                        try {
                          const text = await navigator.clipboard.readText();
                          if (text && !newPlace.mapUrl && (text.includes('google.com/maps') || text.includes('maps.app.goo.gl') || text.includes('goo.gl/maps'))) {
                            setNewPlace({ ...newPlace, mapUrl: text });
                          }
                        } catch (e) {}
                      }}
                      data-testid="input-place-mapurl"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                      메모
                    </label>
                    <Textarea
                      placeholder="메모를 입력하세요.."
                      value={newPlace.memo}
                      onChange={(e) => setNewPlace({ ...newPlace, memo: e.target.value })}
                      className="min-h-[80px]"
                      data-testid="input-place-memo"
                    />
                  </div>
                  <Button 
                    onClick={addCustomPlace}
                    disabled={!newPlace.name || !newPlace.category || (newPlace.category === "직접입력" && !newPlace.customCategory) || !hasLocationInfo}
                    className="w-full text-white border-0"
                    style={{ backgroundColor: "#1E3A5F" }}
                    data-testid="button-save-place"
                  >
                    <Save className="w-4 h-4 mr-1" />
                    저장하기
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            </div>
            
            {/* 내가 추가한 장소 섹션 */}
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-3">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${CATEGORY_CONFIG.custom.color}20` }}
                >
                  <Plus className="w-4 h-4" style={{ color: CATEGORY_CONFIG.custom.color }} />
                </div>
                <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                  내가 추가한 장소
                </h2>
                <span className="text-sm text-[#999999]">({savedItems.filter(item => item.type === 'custom').length})</span>
              </div>
              
              {savedItems.filter(item => item.type === 'custom').length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-2 mb-3">
                  {savedItems.filter(item => item.type === 'custom').map((item) => (
                    <div 
                      key={`custom-${item.id}`}
                      className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate"
                      onClick={() => setSelectedCustomItem(item)}
                      data-testid={`custom-place-${item.id}`}
                    >
                      <div className="relative w-full h-20 flex items-center justify-center" style={{ backgroundColor: `${CATEGORY_CONFIG.custom.color}15` }}>
                        <span className="text-lg font-bold text-center px-2 line-clamp-2" style={{ color: CATEGORY_CONFIG.custom.color }}>
                          {item.name || '장소'}
                        </span>
                      </div>
                      <div className="p-2">
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex-1 min-w-0">
                            <Badge 
                              className="text-[9px] flex-shrink-0 text-white border-0"
                              style={{ backgroundColor: getCategoryBadgeColor(item.category) }}
                            >
                              {translateCategory(item.category)}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-[#999999] hover:text-[#F44336] flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeItem(item.id, item.type);
                            }}
                            data-testid={`button-remove-custom-${item.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                <div className="flex items-center gap-2 mb-2">
                  <StickyNote className="w-4 h-4 text-[#999999]" />
                  <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                    내가 추가한 장소 메모
                  </span>
                </div>
                <Textarea
                  placeholder="추가로 필요한 메모를 입력하세요.."
                  value={memos['custom'] || ""}
                  onChange={(e) => updateMemo('custom', e.target.value)}
                  className="min-h-[60px] text-sm resize-none border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#1A1A1A] focus-visible:ring-1 focus-visible:ring-offset-0"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  data-testid="memo-custom-places"
                />
              </div>
            </div>
            
            {/* 내가 추가한 정보 섹션 */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">나만의 정보를 추가해 보세요</span>
                <Dialog open={isAddInfoDialogOpen} onOpenChange={(open) => {
                  setIsAddInfoDialogOpen(open);
                  if (!open) {
                    setInfoImageFile(null);
                    setInfoImagePreview(null);
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button 
                      className="text-white border-0"
                      style={{ backgroundColor: "#1E3A5F" }}
                      data-testid="button-add-info-always"
                    >
                      <StickyNote className="w-4 h-4 mr-1" />
                      내 정보추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>새 정보 추가</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          정보 이름 *
                        </label>
                        <Input
                          placeholder="예: 한시장 가게번호, 카페제휴업체 지도등"
                          value={newInfo.name}
                          onChange={(e) => setNewInfo({ ...newInfo, name: e.target.value })}
                          data-testid="input-info-name-always"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          카테고리 *
                        </label>
                        <Select
                          value={newInfo.category}
                          onValueChange={(value) => setNewInfo({ ...newInfo, category: value, customCategory: value === "직접입력" ? "" : newInfo.customCategory })}
                        >
                          <SelectTrigger data-testid="select-info-category-always">
                            <SelectValue placeholder="카테고리 선택" />
                          </SelectTrigger>
                          <SelectContent>
                            {INFO_CATEGORIES.map((cat) => (
                              <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                              </SelectItem>
                            ))}
                            <SelectItem value="직접입력">
                              직접 입력
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {newInfo.category === "직접입력" && (
                          <Input
                            placeholder="카테고리를 직접 입력하세요"
                            value={newInfo.customCategory}
                            onChange={(e) => setNewInfo({ ...newInfo, customCategory: e.target.value })}
                            className="mt-2"
                            data-testid="input-custom-info-category-always"
                          />
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          이미지 (선택)
                        </label>
                        {infoImagePreview ? (
                          <div className="relative mb-2">
                            <img 
                              src={infoImagePreview} 
                              alt="미리보기" 
                              className="w-full h-32 object-cover rounded-md"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute top-1 right-1 h-6 w-6 bg-black/50 hover:bg-black/70"
                              onClick={() => {
                                setInfoImageFile(null);
                                setInfoImagePreview(null);
                              }}
                              data-testid="button-remove-info-image-always"
                            >
                              <X className="h-4 w-4 text-white" />
                            </Button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md cursor-pointer hover:border-[#1E3A5F] transition-colors">
                            <div className="flex flex-col items-center justify-center pt-2 pb-3">
                              <Upload className="w-8 h-8 text-gray-400 mb-2" />
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                클릭하여 이미지 업로드
                              </p>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                3MB 초과시 자동 압축
                              </p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleInfoImageSelect}
                              data-testid="input-info-image-file-always"
                            />
                          </label>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          관련 URL (선택)
                        </label>
                        <Input
                          placeholder="https://example.com"
                          value={newInfo.url}
                          onChange={(e) => setNewInfo({ ...newInfo, url: e.target.value })}
                          data-testid="input-info-url-always"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">
                          메모
                        </label>
                        <Textarea
                          placeholder="메모를 입력하세요.."
                          value={newInfo.memo}
                          onChange={(e) => setNewInfo({ ...newInfo, memo: e.target.value })}
                          className="min-h-[80px]"
                          data-testid="input-info-memo-always"
                        />
                      </div>
                      <Button 
                        onClick={addCustomInfo}
                        disabled={!newInfo.name || !newInfo.category || (newInfo.category === "직접입력" && !newInfo.customCategory) || isUploadingImage}
                        className="w-full text-white border-0"
                        style={{ backgroundColor: "#1E3A5F" }}
                        data-testid="button-save-info-always"
                      >
                        {isUploadingImage ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            이미지 업로드 중...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-1" />
                            저장하기
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {savedItems.length === 0 ? (
              <div className="flex flex-col items-center justify-start pt-4 pb-8 text-center" data-testid="empty-state">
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
                  className="text-white border-0"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  첫 장소 추가하기
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedCategories.map((categoryType) => {
                  const config = CATEGORY_CONFIG[categoryType];
                  const items = groupedItems[categoryType] || [];
                  const IconComponent = config.icon;
                  
                  const isRestaurantType = categoryType === 'restaurant' || categoryType === 'place';
                  const subCategoryOrder = ['호텔', '카페', '쇼핑', '식당', '마사지', '약국', '바이크렌탈', '클럽', '주점', '마트', '이발관/미용실', '부동산', '골프', '엔터테인먼트', '사우나'];
                  
                  const groupedBySubCategory = isRestaurantType 
                    ? items.reduce((acc, item) => {
                        const subCat = getUnifiedCategory(item.category);
                        if (!acc[subCat]) acc[subCat] = [];
                        acc[subCat].push(item);
                        return acc;
                      }, {} as Record<string, typeof items>)
                    : null;
                  
                  const sortedSubCategories = groupedBySubCategory 
                    ? Object.keys(groupedBySubCategory).sort((a, b) => {
                        const aIndex = subCategoryOrder.indexOf(a);
                        const bIndex = subCategoryOrder.indexOf(b);
                        if (aIndex === -1 && bIndex === -1) return 0;
                        if (aIndex === -1) return 1;
                        if (bIndex === -1) return -1;
                        return aIndex - bIndex;
                      })
                    : null;
                  
                  const renderItemCard = (item: SavedItem) => {
                    let imageUrl = item.image;
                    
                    if (item.type === 'premium' && item.id === 'itinerary') {
                      imageUrl = itineraryCardImage;
                    } else if (item.type === 'premium' && item.id === 'communication-cards') {
                      imageUrl = communicationCardImage;
                    } else if (item.type === 'premium' && item.id === 'advanced-translator') {
                      imageUrl = translatorCardImage;
                    } else if (item.type === 'exchange' && EXCHANGE_IMAGES[item.id]) {
                      imageUrl = EXCHANGE_IMAGES[item.id];
                    } else if (item.type === 'emergency') {
                      imageUrl = item.image || EMERGENCY_IMAGES[item.id] || emergencyPhoneImage;
                    } else if (item.type === 'airport') {
                      imageUrl = item.image || AIRPORT_IMAGES[item.id] || "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400&h=300&fit=crop";
                    } else if (item.type === 'tip') {
                      imageUrl = item.image || TIP_IMAGES[item.id] || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop";
                    } else if (item.type === 'spot') {
                      imageUrl = getSpotImage(item.id);
                    } else if (item.type === 'custom' && item.category) {
                      imageUrl = PLACE_IMAGES[item.category] || PLACE_IMAGES["default"];
                    } else if ((item.type === 'restaurant' || item.type === 'place') && !item.image && item.category) {
                      imageUrl = PLACE_IMAGES[item.category] || PLACE_IMAGES["default"];
                    } else if (!item.image && (item.type === 'restaurant' || item.type === 'place')) {
                      imageUrl = PLACE_IMAGES["default"];
                    }
                    
                    const premiumInfo = item.type === 'premium' ? getPremiumItemInfo(item.id) : null;
                    const tipInfo = item.type === 'tip' ? getTipItemInfo(item.id) : null;
                    const displayName = premiumInfo?.title || tipInfo?.title || item.name;
                    const linkType = premiumInfo?.linkType || item.category;
                    
                    const hasMapLink = item.mapUrl && (item.type === 'exchange' || item.type === 'card' || item.type === 'spot' || item.type === 'custom');
                    const isNavigable = item.type === 'spot' || item.type === 'restaurant' || item.type === 'hotel' || item.type === 'place' || item.type === 'tip' || item.type === 'premium' || item.type === 'emergency' || item.type === 'airport';
                    
                    const isPremiumCommunity = item.type === 'premium' && ['youtube', 'naver', 'kakao'].includes(linkType || '');
                    
                    const handleClick = () => {
                      // 페이지 이동 전 스크롤 위치 저장
                      const saveScrollPosition = () => {
                        sessionStorage.setItem('myListScrollY', window.scrollY.toString());
                      };
                      
                      if (item.type === 'custom') {
                        setSelectedCustomItem(item);
                        return;
                      } else if (item.type === 'spot' && item.mapUrl) {
                        window.open(item.mapUrl, '_blank');
                      } else if (item.type === 'spot' && !item.mapUrl) {
                        saveScrollPosition();
                        setLocation(`/spots/${item.id}`);
                      } else if (hasMapLink && item.mapUrl && (item.type === 'exchange' || item.type === 'card')) {
                        window.open(item.mapUrl, '_blank');
                      } else if (item.type === 'tip') {
                        saveScrollPosition();
                        setLocation(`/travel-tips?section=${item.id}&from=my-list`);
                      } else if (item.type === 'premium') {
                        saveScrollPosition();
                        if (item.id === 'itinerary') {
                          setLocation('/itinerary');
                        } else if (item.id === 'communication-cards') {
                          setLocation('/communication-cards');
                        } else if (item.id === 'advanced-translator') {
                          setLocation('/premium?translator=open');
                        } else {
                          setLocation(`/premium?category=${item.id}`);
                        }
                      } else if (item.type === 'emergency') {
                        saveScrollPosition();
                        setLocation(`/emergency?section=${item.id}`);
                      } else if (item.type === 'airport') {
                        saveScrollPosition();
                        setLocation(`/airport?section=${item.id}`);
                      } else if (isNavigable) {
                        saveScrollPosition();
                        if (item.type === 'restaurant' || item.type === 'place') {
                          setLocation(`/places?id=${item.id}&from=my-list`);
                        } else if (item.type === 'hotel') {
                          setLocation('/accommodations');
                        }
                      }
                    };
                    
                    if (isPremiumCommunity) {
                      return (
                        <div 
                          key={`${item.type}-${item.id}`}
                          className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate"
                          onClick={handleClick}
                          data-testid={`saved-item-${item.type}-${item.id}`}
                        >
                          <div className="p-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {linkType === 'youtube' && (
                                <div className="w-8 h-8 bg-[#FF0000] rounded-lg flex items-center justify-center">
                                  <Play className="w-4 h-4 text-white fill-white" />
                                </div>
                              )}
                              {linkType === 'naver' && (
                                <img src={naverCafeIcon} alt="Naver Cafe" className="w-8 h-8 rounded-lg object-cover" />
                              )}
                              {linkType === 'kakao' && (
                                <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-8 h-8 rounded-lg object-cover" />
                              )}
                              <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                                {displayName}
                              </h3>
                            </div>
                            <div className="flex items-center gap-1">
                              <ExternalLink className="w-4 h-4 text-[#999999]" />
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-[#999999] hover:text-[#F44336]"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItem(item.id, item.type);
                                }}
                                data-testid={`button-remove-${item.type}-${item.id}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    
                    if (item.type === 'card') {
                      return (
                        <div 
                          key={`${item.type}-${item.id}`}
                          className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate"
                          onClick={() => item.mapUrl && window.open(item.mapUrl, '_blank')}
                          data-testid={`saved-item-${item.type}-${item.id}`}
                        >
                          <div className="p-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-8 h-8 rounded-lg flex items-center justify-center"
                                style={{ backgroundColor: `${CATEGORY_CONFIG.card.color}20` }}
                              >
                                <CreditCard className="w-4 h-4" style={{ color: CATEGORY_CONFIG.card.color }} />
                              </div>
                              <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-line">
                                {item.name}
                              </h3>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-[#999999] hover:text-[#F44336]"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeItem(item.id, item.type);
                              }}
                              data-testid={`button-remove-${item.type}-${item.id}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    }
                    
                    if (item.type === 'info') {
                      return (
                        <div 
                          key={`${item.type}-${item.id}`}
                          className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate"
                          onClick={() => setSelectedInfoItem(item)}
                          data-testid={`saved-item-${item.type}-${item.id}`}
                        >
                          {item.image ? (
                            <div className="relative w-full h-24">
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          ) : (
                            <div className="relative w-full h-24 flex items-center justify-center" style={{ backgroundColor: `${CATEGORY_CONFIG.info.color}15` }}>
                              <span className="text-lg font-bold" style={{ color: CATEGORY_CONFIG.info.color }}>
                                {translateCategory(item.category) || '정보'}
                              </span>
                            </div>
                          )}
                          <div className="px-2 py-1">
                            <div className="flex items-start justify-between gap-1">
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                                  {item.name}
                                </h3>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 text-[#999999] hover:text-[#F44336] flex-shrink-0"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItem(item.id, item.type);
                                }}
                                data-testid={`button-remove-${item.type}-${item.id}`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    
                    return (
                      <div 
                        key={`${item.type}-${item.id}`}
                        className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] cursor-pointer hover-elevate"
                        onClick={handleClick}
                        data-testid={`saved-item-${item.type}-${item.id}`}
                      >
                        {item.type === 'custom' ? (
                          <div className="relative w-full h-24 flex items-center justify-center" style={{ backgroundColor: `${CATEGORY_CONFIG.custom.color}15` }}>
                            <span className="text-base font-bold text-center px-2 line-clamp-2" style={{ color: CATEGORY_CONFIG.custom.color }}>
                              {item.name || '장소'}
                            </span>
                          </div>
                        ) : imageUrl && (
                          <div className="relative w-full h-24">
                            <img 
                              src={imageUrl} 
                              alt={displayName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                            {/* 업소 카드에 국기 표시 */}
                            {(item.type === 'restaurant' || item.type === 'place') && item.category && (
                              <div className="absolute bottom-1 right-1 w-5 h-4 rounded-sm overflow-hidden shadow-sm border border-white/30">
                                <img 
                                  src={isVietnameseBusiness(item.category) ? VIETNAMESE_FLAG_URL : KOREAN_FLAG_URL}
                                  alt={isVietnameseBusiness(item.category) ? "베트남" : "한국"}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        )}
                        <div className="px-2 py-1">
                          <div className="flex items-start justify-between gap-1">
                            <div className="flex-1 min-w-0">
                              {item.type !== 'custom' && (
                                <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                                  {displayName}
                                </h3>
                              )}
                              {item.category && !isRestaurantType && !isPremiumCommunity && item.type !== 'spot' && (
                                <Badge variant="secondary" className="mt-0.5 text-[9px]">
                                  {translateCategory(item.category)}
                                </Badge>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 text-[#999999] hover:text-[#F44336] flex-shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeItem(item.id, item.type);
                              }}
                              data-testid={`button-remove-${item.type}-${item.id}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                          {item.type === 'custom' && item.mapUrl && (
                            <div className="flex gap-1 mt-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(item.mapUrl, '_blank');
                                }}
                                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white dark:bg-[#404244] text-[#1A1A1A] dark:text-white text-[10px] font-medium border border-[#E0E0E0] dark:border-[#555555]"
                                data-testid={`button-map-${item.id}`}
                              >
                                <Map className="w-3 h-3" />
                                지도보기
                              </button>
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  let locationText = item.address || `${item.name}, Da Nang, Vietnam`;
                                  
                                  const translations: Record<string, string> = {
                                    '다낭': 'Da Nang',
                                    '꽝남성': 'Quang Nam',
                                    '호이안': 'Hoi An',
                                    '거리 선착장': 'Pier',
                                    '거리': 'Street',
                                  };
                                  
                                  for (const [korean, vietnamese] of Object.entries(translations)) {
                                    locationText = locationText.replace(new RegExp(korean, 'g'), vietnamese);
                                  }
                                  
                                  if (!locationText.toLowerCase().includes('vietnam')) {
                                    locationText += ', Vietnam';
                                  }
                                  
                                  try {
                                    await navigator.clipboard.writeText(locationText);
                                    toast({
                                      title: "주소가 복사되었습니다",
                                      description: "Grab 앱에서 목적지에 붙여넣기 하세요",
                                    });
                                    
                                    setTimeout(() => {
                                      window.location.href = "grab://open";
                                    }, 500);
                                  } catch (err) {
                                    toast({
                                      title: "직접 복사해주세요",
                                      description: locationText,
                                      duration: 10000,
                                    });
                                  }
                                }}
                                className="flex-1 flex items-center justify-center py-1.5 rounded-lg bg-[#00B14F] text-white text-[10px] font-medium"
                                data-testid={`button-grab-${item.id}`}
                              >
                                Grab
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  };
                  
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
                      
                      {isRestaurantType && sortedSubCategories && groupedBySubCategory ? (
                        <div className="space-y-4">
                          {sortedSubCategories.map(subCat => {
                            const subItems = groupedBySubCategory[subCat];
                            const subCategoryIcons: Record<string, LucideIcon> = {
                              "호텔": Hotel,
                              "카페": Coffee,
                              "쇼핑": ShoppingBag,
                              "식당": Utensils,
                              "마사지": Sparkles,
                              "약국": Stethoscope,
                              "바이크렌탈": Bike,
                              "클럽": Music,
                              "주점": Beer,
                              "마트": ShoppingCart,
                              "이발관/미용실": Scissors,
                              "부동산": HomeIcon,
                              "골프": Dumbbell,
                              "엔터테인먼트": Music,
                              "사우나": Sparkles,
                              "스파": Sparkles,
                              "노래방": Music,
                              "베트남 마사지": Sparkles,
                              "베트남 식당": Utensils,
                              "베트남 호텔": Hotel,
                              "베트남 카페": Coffee,
                              "베트남 노래방": Music,
                              "베트남 마트": ShoppingCart,
                              "베트남 사우나": Sparkles,
                              "베트남 골프": Dumbbell,
                              "베트남 엔터테인먼트": Music,
                              "베트남 부동산": HomeIcon,
                              "베트남 바이크렌탈": Bike,
                              "베트남 이발관": Scissors,
                              "베트남 클럽": Music,
                              "베트남 주점": Beer,
                              "베트남 스파": Sparkles,
                              "베트남 약국": Stethoscope,
                              "베트남 쇼핑": ShoppingBag,
                            };
                            const SubCatIcon = subCategoryIcons[subCat] || Building2;
                            return (
                              <div key={subCat}>
                                <div className="flex items-center gap-2 mb-2">
                                  <SubCatIcon className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                                  <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">{subCat}</span>
                                  <span className="text-xs text-[#999999]">({subItems.length})</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-2">
                                  {subItems.map((item) => renderItemCard(item))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8 gap-2">
                        {items.map((item) => renderItemCard(item))}
                      </div>
                      )}
                      
                      <div className="mt-3 bg-white dark:bg-[#2A2C2E] rounded-xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                        <div className="flex items-center gap-2 mb-2">
                          <StickyNote className="w-4 h-4 text-[#999999]" />
                          <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                            {config.label} 메모
                          </span>
                        </div>
                        <Textarea
                          placeholder="추가로 필요한 메모를 입력하세요.."
                          value={memos[categoryType] || ""}
                          onChange={(e) => updateMemo(categoryType, e.target.value)}
                          className="min-h-[60px] text-sm resize-none border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#1A1A1A] focus-visible:ring-1 focus-visible:ring-offset-0"
                          style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                          data-testid={`memo-${categoryType}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </div>
      </main>

      {/* Info Detail Dialog */}
      <Dialog open={!!selectedInfoItem} onOpenChange={(open) => { if (!open) { setSelectedInfoItem(null); setIsEditingInfo(false); } }}>
        <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StickyNote className="w-5 h-5" style={{ color: CATEGORY_CONFIG.info.color }} />
              {isEditingInfo ? "정보 수정" : selectedInfoItem?.name}
            </DialogTitle>
          </DialogHeader>
          {isEditingInfo ? (
            <div className="space-y-4 py-2">
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">정보 이름 *</label>
                <Input value={editingInfo.name} onChange={(e) => setEditingInfo({ ...editingInfo, name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">카테고리 *</label>
                <Select value={editingInfo.category} onValueChange={(value) => setEditingInfo({ ...editingInfo, category: value, customCategory: value === "직접입력" ? "" : editingInfo.customCategory })}>
                  <SelectTrigger><SelectValue placeholder="카테고리 선택" /></SelectTrigger>
                  <SelectContent>
                    {INFO_CATEGORIES.map((cat) => (<SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>))}
                    <SelectItem value="직접입력">직접 입력</SelectItem>
                  </SelectContent>
                </Select>
                {editingInfo.category === "직접입력" && (
                  <Input placeholder="카테고리를 직접 입력하세요" value={editingInfo.customCategory} onChange={(e) => setEditingInfo({ ...editingInfo, customCategory: e.target.value })} className="mt-2" />
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">이미지</label>
                {editingInfoImagePreview ? (
                  <div className="relative">
                    <img 
                      src={editingInfoImagePreview} 
                      alt="미리보기" 
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <div className="absolute top-1 right-1 flex gap-1">
                      <label className="h-6 w-6 bg-black/50 hover:bg-black/70 rounded-md flex items-center justify-center cursor-pointer transition-colors">
                        <Upload className="h-3 w-3 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleEditingInfoImageSelect}
                          data-testid="input-edit-info-image-file"
                        />
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 bg-black/50 hover:bg-black/70"
                        onClick={() => {
                          setEditingInfoImageFile(null);
                          setEditingInfoImagePreview(null);
                          setEditingInfo({ ...editingInfo, image: "" });
                        }}
                        data-testid="button-remove-edit-info-image"
                      >
                        <X className="h-3 w-3 text-white" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md cursor-pointer hover:border-[#1E3A5F] transition-colors">
                    <div className="flex flex-col items-center justify-center pt-2 pb-3">
                      <Upload className="w-6 h-6 text-gray-400 mb-1" />
                      <p className="text-xs text-gray-500 dark:text-gray-400">클릭하여 이미지 업로드</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleEditingInfoImageSelect}
                      data-testid="input-edit-info-image-upload"
                    />
                  </label>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">메모</label>
                <Textarea value={editingInfo.memo} onChange={(e) => setEditingInfo({ ...editingInfo, memo: e.target.value })} className="min-h-[80px]" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setIsEditingInfo(false)}>취소</Button>
                <Button className="flex-1 text-white border-0" style={{ backgroundColor: "#1E3A5F" }} onClick={saveEditingInfo} disabled={!editingInfo.name || (!editingInfo.category || (editingInfo.category === "직접입력" && !editingInfo.customCategory)) || isUploadingImage}>
                  {isUploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />업로드 중...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-1" />저장
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {selectedInfoItem?.category && (
                <Badge style={{ backgroundColor: CATEGORY_CONFIG.info.color }} className="text-white">
                  {selectedInfoItem.category}
                </Badge>
              )}
              {selectedInfoItem?.image && (
                <div className="relative w-full rounded-lg overflow-hidden cursor-pointer group" onClick={() => { setSelectedInfoItem(null); setTimeout(() => setFullscreenImage(selectedInfoItem.image || null), 100); }}>
                  <img src={selectedInfoItem.image} alt={selectedInfoItem.name} className="w-full object-contain max-h-64" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              )}
              {selectedInfoItem?.memo && (
                <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] p-3 rounded-lg">
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB] whitespace-pre-wrap">{selectedInfoItem.memo}</p>
                </div>
              )}
              {!selectedInfoItem?.memo && !selectedInfoItem?.image && (
                <p className="text-sm text-[#999999] text-center py-4">추가된 내용이 없습니다.</p>
              )}
              <div className="flex gap-2">
                <Button className="flex-1 text-white border-0" style={{ backgroundColor: "#1E3A5F" }} onClick={() => selectedInfoItem && startEditingInfo(selectedInfoItem)}>
                  <Pencil className="w-4 h-4 mr-1" />수정
                </Button>
                <Button className="flex-1 text-white border-0" style={{ backgroundColor: "#6B7280" }} onClick={() => setSelectedInfoItem(null)}>닫기</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Custom Place Detail Dialog */}
      <Dialog open={!!selectedCustomItem} onOpenChange={(open) => { if (!open) { setSelectedCustomItem(null); setIsEditingCustom(false); } }}>
        <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" style={{ color: CATEGORY_CONFIG.custom.color }} />
              {isEditingCustom ? "장소 수정" : selectedCustomItem?.name}
            </DialogTitle>
          </DialogHeader>
          {isEditingCustom ? (
            <div className="space-y-4 py-2">
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">장소 이름 *</label>
                <Input value={editingCustom.name} onChange={(e) => setEditingCustom({ ...editingCustom, name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">카테고리 *</label>
                <Select value={editingCustom.category} onValueChange={(value) => setEditingCustom({ ...editingCustom, category: value, customCategory: value === "직접입력" ? "" : editingCustom.customCategory })}>
                  <SelectTrigger><SelectValue placeholder="카테고리 선택" /></SelectTrigger>
                  <SelectContent>
                    {CUSTOM_CATEGORIES.map((cat) => (<SelectItem key={cat.value} value={cat.value}><div className="flex items-center gap-2"><cat.icon className="w-4 h-4" />{cat.label}</div></SelectItem>))}
                    <SelectItem value="직접입력"><div className="flex items-center gap-2"><Plus className="w-4 h-4" />직접 입력</div></SelectItem>
                  </SelectContent>
                </Select>
                {editingCustom.category === "직접입력" && (
                  <Input placeholder="카테고리를 직접 입력하세요" value={editingCustom.customCategory} onChange={(e) => setEditingCustom({ ...editingCustom, customCategory: e.target.value })} className="mt-2" />
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">주소/위치 메모</label>
                <Input value={editingCustom.address} onChange={(e) => setEditingCustom({ ...editingCustom, address: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">구글맵 링크</label>
                <Input value={editingCustom.mapUrl} onChange={(e) => setEditingCustom({ ...editingCustom, mapUrl: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-1.5 block">메모</label>
                <Textarea value={editingCustom.memo} onChange={(e) => setEditingCustom({ ...editingCustom, memo: e.target.value })} className="min-h-[80px]" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setIsEditingCustom(false)}>취소</Button>
                <Button className="flex-1 text-white border-0" style={{ backgroundColor: "#1E3A5F" }} onClick={saveEditingCustom} disabled={!editingCustom.name || (!editingCustom.category || (editingCustom.category === "직접입력" && !editingCustom.customCategory)) || (!editingCustom.address && !editingCustom.mapUrl)}>
                  <Check className="w-4 h-4 mr-1" />저장
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {selectedCustomItem?.category && (
                <Badge style={{ backgroundColor: getCategoryBadgeColor(selectedCustomItem.category) }} className="text-white">
                  {translateCategory(selectedCustomItem.category)}
                </Badge>
              )}
              {selectedCustomItem?.address && (
                <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] p-3 rounded-lg">
                  <p className="text-xs text-[#999999] mb-1">주소/위치</p>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">{selectedCustomItem.address}</p>
                </div>
              )}
              {selectedCustomItem?.memo && (
                <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] p-3 rounded-lg">
                  <p className="text-xs text-[#999999] mb-1">메모</p>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB] whitespace-pre-wrap">{selectedCustomItem.memo}</p>
                </div>
              )}
              {!selectedCustomItem?.address && !selectedCustomItem?.memo && (
                <p className="text-sm text-[#999999] text-center py-4">추가된 내용이 없습니다.</p>
              )}
              <div className="flex gap-2">
                <Button className="flex-1 text-white border-0" style={{ backgroundColor: "#1E3A5F" }} onClick={() => selectedCustomItem && startEditingCustom(selectedCustomItem)}>
                  <Pencil className="w-4 h-4 mr-1" />수정
                </Button>
                {selectedCustomItem?.mapUrl && (
                  <>
                    <Button 
                      variant="outline"
                      className="flex-1" 
                      onClick={() => window.open(selectedCustomItem.mapUrl, '_blank')}
                      data-testid="button-custom-place-map"
                    >
                      <MapPin className="w-4 h-4 mr-1" />위치 보기
                    </Button>
                    <Button 
                      className="flex-1 text-white border-0" 
                      style={{ backgroundColor: "#00B14F" }} 
                      onClick={() => {
                        const mapUrl = selectedCustomItem.mapUrl || '';
                        const coordsMatch = mapUrl.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
                        if (coordsMatch) {
                          const [, lat, lng] = coordsMatch;
                          window.open(`grab://open?screenType=BOOKING&pickUpLat=${lat}&pickUpLng=${lng}&dropOffLat=${lat}&dropOffLng=${lng}`, '_blank');
                        } else {
                          window.open('grab://open', '_blank');
                        }
                      }}
                      data-testid="button-custom-place-grab"
                    >
                      <Car className="w-4 h-4 mr-1" />Grab
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center"
          onClick={() => setFullscreenImage(null)}
        >
          <button
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            onClick={() => setFullscreenImage(null)}
          >
            <X className="w-6 h-6 text-white" />
          </button>
          <img 
            src={fullscreenImage} 
            alt="Full screen" 
            className="max-w-full max-h-full object-contain p-4"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
