import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Crown, Heart, Play, ExternalLink, MessageCircle, MapPin, Utensils, Scissors, X, ChevronLeft, ChevronRight, Loader2, BookOpen, Car, Calendar, Home, Eye, Clock, ArrowRight, Newspaper, Landmark, Building2, Pin, Search, MessageSquare, Users, ShoppingBag, Palmtree, Store, Dumbbell, HeartPulse, GraduationCap, PartyPopper, Wallet, Scale, Building, UsersRound, Wine, Compass, HelpCircle, LayoutGrid, RefreshCw, Copy, Plus, Pencil, Trash2, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useSavedItems } from "@/hooks/use-saved-items";
import { useSearch, useLocation, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import PremiumRequired from "./premium-required";
import * as LucideIcons from "lucide-react";
import naverCafeIcon from "@assets/image_1767018577026.png";
import kakaoTalkIcon from "@assets/image_1767018483597.png";
import itineraryCardThumb from "@assets/itinerary-card-compressed.jpg";
import communicationCardThumb from "@assets/comm-card-v4.jpg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AdvancedTranslator } from "@/components/advanced-translator";
import translatorCardThumb from "@assets/translator-card-compressed.jpg";

const communicationCardImages: Record<string, string> = {
  "batch_전신_마사지_해주세요_1768048947512.jpg": new URL("@assets/batch_전신_마사지_해주세요_1768048947512.jpg", import.meta.url).href,
  "batch_발_마사지만_받을게요_1768048947510.jpg": new URL("@assets/batch_발_마사지만_받을게요_1768048947510.jpg", import.meta.url).href,
  "batch_오일_마사지로_해주세요_1768048947511.jpg": new URL("@assets/batch_오일_마사지로_해주세요_1768048947511.jpg", import.meta.url).href,
  "batch_건식마사지로_해주세요_1768048947509.jpg": new URL("@assets/batch_건식마사지로_해주세요_1768048947509.jpg", import.meta.url).href,
  "batch_조금_더_세게_해주세요_1768048947512.jpg": new URL("@assets/batch_조금_더_세게_해주세요_1768048947512.jpg", import.meta.url).href,
  "batch_세게하지_말아주세요_1768048947510.jpg": new URL("@assets/batch_세게하지_말아주세요_1768048947510.jpg", import.meta.url).href,
  "batch_천천히_해주세요_1768048947512.jpg": new URL("@assets/batch_천천히_해주세요_1768048947512.jpg", import.meta.url).href,
  "batch_여기_아파요_1768048947511.jpg": new URL("@assets/batch_여기_아파요_1768048947511.jpg", import.meta.url).href,
  "batch_어깨가_아파요_1768048947511.jpg": new URL("@assets/batch_어깨가_아파요_1768048947511.jpg", import.meta.url).href,
  "batch_허리가_아파요_1768048947513.jpg": new URL("@assets/batch_허리가_아파요_1768048947513.jpg", import.meta.url).href,
  "batch_이쪽은_하지_마세요_1768048947512.jpg": new URL("@assets/batch_이쪽은_하지_마세요_1768048947512.jpg", import.meta.url).href,
  "batch_더이상_아프게_하지마세요_1768048947509.jpg": new URL("@assets/batch_더이상_아프게_하지마세요_1768048947509.jpg", import.meta.url).href,
  "batch_얼굴_아래로_눕나요_1768048947511.jpg": new URL("@assets/batch_얼굴_아래로_눕나요_1768048947511.jpg", import.meta.url).href,
  "batch_물온도가_너무_뜨거워요_1768048947510.jpg": new URL("@assets/batch_물온도가_너무_뜨거워요_1768048947510.jpg", import.meta.url).href,
  "batch_수건좀_주세요_1768048947510.jpg": new URL("@assets/batch_수건좀_주세요_1768048947510.jpg", import.meta.url).href,
  "batch_샤워할_수_있나요_1768048947510.jpg": new URL("@assets/batch_샤워할_수_있나요_1768048947510.jpg", import.meta.url).href,
  "batch_카드결제_되나요_1768048947512.jpg": new URL("@assets/batch_카드결제_되나요_1768048947512.jpg", import.meta.url).href,
  "batch_현금으로_결제할께요_1768048947508.jpg": new URL("@assets/batch_현금으로_결제할께요_1768048947508.jpg", import.meta.url).href,
  "batch_팁은_얼마인가요_1768048947513.jpg": new URL("@assets/batch_팁은_얼마인가요_1768048947513.jpg", import.meta.url).href,
  "batch_너무_좋아요,_감사합니다_1768048947509.jpg": new URL("@assets/batch_너무_좋아요,_감사합니다_1768048947509.jpg", import.meta.url).href,
  "batch_블랙커피_하나_주세요_1768049445934.jpg": new URL("@assets/batch_블랙커피_하나_주세요_1768049445934.jpg", import.meta.url).href,
  "batch_연유커피_하나_주세요_1768049445936.jpg": new URL("@assets/batch_연유커피_하나_주세요_1768049445936.jpg", import.meta.url).href,
  "batch_얼음_없이_주세요_1768049445936.jpg": new URL("@assets/batch_얼음_없이_주세요_1768049445936.jpg", import.meta.url).href,
  "batch_설탕_넣지_말아주세요_1768049445935.jpg": new URL("@assets/batch_설탕_넣지_말아주세요_1768049445935.jpg", import.meta.url).href,
  "batch_덜달게_해주세요_1768049445933.jpg": new URL("@assets/batch_덜달게_해주세요_1768049445933.jpg", import.meta.url).href,
  "batch_물좀_주세요_1768049445934.jpg": new URL("@assets/batch_물좀_주세요_1768049445934.jpg", import.meta.url).href,
  "batch_이거랑_같은걸로_주세요_1768049445937.jpg": new URL("@assets/batch_이거랑_같은걸로_주세요_1768049445937.jpg", import.meta.url).href,
  "batch_추천해주세요_1768049445937.jpg": new URL("@assets/batch_추천해주세요_1768049445937.jpg", import.meta.url).href,
  "batch_wifi_비밀번호가_뭐예요_1768049445932.jpg": new URL("@assets/batch_wifi_비밀번호가_뭐예요_1768049445932.jpg", import.meta.url).href,
  "batch_화장실_어디에_있어요_1768049445938.jpg": new URL("@assets/batch_화장실_어디에_있어요_1768049445938.jpg", import.meta.url).href,
  "batch_카드_결제_되나요_1768049445938.jpg": new URL("@assets/batch_카드_결제_되나요_1768049445938.jpg", import.meta.url).href,
  "batch_계산할게요_1768049445933.jpg": new URL("@assets/batch_계산할게요_1768049445933.jpg", import.meta.url).href,
  "batch_예약했어요_1768049511201.jpg": new URL("@assets/batch_예약했어요_1768049511201.jpg", import.meta.url).href,
  "batch_지금_주문할게요_1768049511203.jpg": new URL("@assets/batch_지금_주문할게요_1768049511203.jpg", import.meta.url).href,
  "batch_이거_하나_주세요_1768049511202.jpg": new URL("@assets/batch_이거_하나_주세요_1768049511202.jpg", import.meta.url).href,
  "batch_추천메뉴_뭐예요_1768049511203.jpg": new URL("@assets/batch_추천메뉴_뭐예요_1768049511203.jpg", import.meta.url).href,
  "batch_고수_빼주세요_1768049511190.jpg": new URL("@assets/batch_고수_빼주세요_1768049511190.jpg", import.meta.url).href,
  "batch_덜_맵게_해주세요_1768049511191.jpg": new URL("@assets/batch_덜_맵게_해주세요_1768049511191.jpg", import.meta.url).href,
  "batch_물_좀_주세요_1768049511192.jpg": new URL("@assets/batch_물_좀_주세요_1768049511192.jpg", import.meta.url).href,
  "batch_따뜻한_물주세요_1768049511191.jpg": new URL("@assets/batch_따뜻한_물주세요_1768049511191.jpg", import.meta.url).href,
  "batch_제가_주문한게_아니에요_1768049511202.jpg": new URL("@assets/batch_제가_주문한게_아니에요_1768049511202.jpg", import.meta.url).href,
  "batch_포장해주세요_1768049511204.jpg": new URL("@assets/batch_포장해주세요_1768049511204.jpg", import.meta.url).href,
  "batch_카드결제되나요_1768049511204.jpg": new URL("@assets/batch_카드결제되나요_1768049511204.jpg", import.meta.url).href,
  "batch_계산_할게요_1768049511189.jpg": new URL("@assets/batch_계산_할게요_1768049511189.jpg", import.meta.url).href,
};

interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
}

interface PremiumGuide {
  id: string;
  guideType: string;
  title: string;
  subtitle?: string;
  content?: string;
  summary?: string;
  coverImage?: string;
  images?: string[];
  videos?: string[];
  duration?: string;
  difficulty?: string;
  highlights?: string[];
  tags?: string[];
  viewCount?: number;
  order?: number;
  isActive?: boolean;
  isPremiumOnly?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface GuidesResponse {
  guides: PremiumGuide[];
  total: number;
}

const guideTypeInfo: Record<string, { label: string; icon: typeof BookOpen; color: string }> = {
  monthly: { label: "여행 도우미", icon: Compass, color: "#8B5CF6" },
  travel_course: { label: "여행 코스", icon: BookOpen, color: "#3B82F6" },
  drive_route: { label: "드라이브 루트", icon: Car, color: "#10B981" },
  living_guide: { label: "생활 가이드", icon: Home, color: "#F59E0B" },
};

interface PremiumData {
  sectionFilters: Array<{ id: string; name: string; icon: string }>;
  categories: Array<{
    id: string;
    title: string;
    icon: string;
    section: string;
    isSpecialLink?: boolean;
    linkTo?: string;
    linkType?: string;
    isRestaurantList?: boolean;
    isCommunicationCard?: boolean;
    restaurantCategories?: string[];
    cardCategories?: string[];
    expanded: boolean;
    items: Array<{ title: string; content: string }>;
  }>;
  barbershops: Array<{ name: string; menu?: string; category: string; mapUrl?: string; badge?: string }>;
  koreanRestaurants: Array<{ name: string; category: string; menu?: string; mapUrl?: string; badge?: string }>;
  communicationCards: Record<string, Array<{ korean: string; vietnamese: string; image?: string }>>;
}

export default function Premium() {
  const { primaryColor } = useTheme();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const isPremium = user?.tier === "premium";
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  const canAccessPremium = isPremium || isAdmin;
  const searchString = useSearch();
  const [, navigate] = useLocation();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { isItemSaved, toggleItem: savedToggleItem } = useSavedItems();

  const copyToClipboard = async (title: string, content: string) => {
    try {
      const textToCopy = `${title}\n${content}`;
      await navigator.clipboard.writeText(textToCopy);
      toast({
        title: "복사 완료",
        description: "텍스트가 클립보드에 복사되었습니다.",
      });
    } catch (err) {
      toast({
        title: "복사 실패",
        description: "텍스트 복사에 실패했습니다.",
        variant: "destructive",
      });
    }
  };

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("DELETE", `/api/community/posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/summary"] });
      toast({ title: "게시글이 삭제되었습니다." });
    },
    onError: () => {
      toast({ title: "삭제 실패", description: "게시글 삭제에 실패했습니다.", variant: "destructive" });
    },
  });

  const handleDeletePost = (postId: string) => {
    if (confirm("정말로 이 게시글을 삭제하시겠습니까?")) {
      deletePostMutation.mutate(postId);
    }
  };

  const [restaurantFilters, setRestaurantFilters] = useState<Record<string, string>>({});
  const [showAllRestaurants, setShowAllRestaurants] = useState<Record<string, boolean>>({});
  const [cardCategoryFilters, setCardCategoryFilters] = useState<Record<string, string>>({});
  const [selectedCardImage, setSelectedCardImage] = useState<{ cards: any[], index: number } | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [guideSearchQuery, setGuideSearchQuery] = useState("");
  const [selectedCommunityTab, setSelectedCommunityTab] = useState<string>("all");
  const [expandedItinerary, setExpandedItinerary] = useState(false);
  const [expandedCommunication, setExpandedCommunication] = useState(false);
  const [expandedTranslator, setExpandedTranslator] = useState(false);
  const [communicationFilter, setCommunicationFilter] = useState<string>("");

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (selectedCardImage) {
      if (isLeftSwipe && selectedCardImage.index < selectedCardImage.cards.length - 1) {
        setSelectedCardImage(prev => prev ? { ...prev, index: prev.index + 1 } : null);
      }
      if (isRightSwipe && selectedCardImage.index > 0) {
        setSelectedCardImage(prev => prev ? { ...prev, index: prev.index - 1 } : null);
      }
    }
  };

  const { data: premiumData, isLoading } = useQuery<PremiumData>({
    queryKey: ["/api/premium/data"],
    enabled: isAuthenticated && canAccessPremium,
  });

  const { data: guidesData } = useQuery<GuidesResponse>({
    queryKey: ["/api/premium-guides"],
    enabled: isAuthenticated && canAccessPremium,
  });

  interface NewsArticle {
    id: string;
    rank: number;
    title: string;
    url: string;
    thumbnailUrl?: string;
    source: string;
    fetchedAt: string;
  }

  const { data: newsData } = useQuery<NewsArticle[]>({
    queryKey: ["/api/news"],
    enabled: isAuthenticated && canAccessPremium,
  });

  interface EmbassyNotice {
    id: string;
    title: string;
    source: string;
    originalUrl: string;
    publishedAt: string;
    isPinned: boolean;
  }

  const { data: embassyNotices } = useQuery<EmbassyNotice[]>({
    queryKey: ["/api/embassy-notices"],
    enabled: isAuthenticated && canAccessPremium,
  });

  // Community board data
  interface CommunityPost {
    id: string;
    postNumber?: number;
    category: string;
    title: string;
    content?: string;
    coverImage?: string;
    authorName: string;
    isPinned: boolean;
    viewCount: number;
    createdAt: string;
  }
  
  interface CommunitySummary {
    summary: Record<string, { pinned: CommunityPost[]; recent: CommunityPost[]; total: number }>;
    categories: string[];
  }
  
  const { data: communitySummary } = useQuery<CommunitySummary>({
    queryKey: ["/api/community/posts/summary"],
    enabled: isAuthenticated && canAccessPremium,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
    staleTime: 10000,
  });

  const communityLabels: Record<string, string> = {
    free: "자유게시판",
    travel: "여행정보",
    shopping: "쇼핑정보",
    living: "생활정보",
    recommend: "추천업소",
    sports: "스포츠/취미",
    health: "병원/건강",
    learning: "어학/학습",
    realestate: "부동산",
    finance: "금융/보험",
    legal: "법률/행정",
    community: "SNS",
    festival: "축제/이벤트",
    nightlife: "유흥정보",
    qna: "묻고답하기",
  };

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };
    const handleSelectStart = (e: Event) => {
      e.preventDefault();
      return false;
    };
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
      return false;
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "c" || e.key === "a" || e.key === "p" || e.key === "s")) {
        e.preventDefault();
        return false;
      }
      if (e.key === "PrintScreen") {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("copy", handleCopy);
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("dragstart", handleDragStart);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("dragstart", handleDragStart);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const categoryId = params.get("category");
    const translatorOpen = params.get("translator");
    
    if (translatorOpen === "open") {
      setExpandedTranslator(true);
      setTimeout(() => {
        const element = document.getElementById("card-advanced-translator") || document.querySelector('[data-testid="card-advanced-translator"]');
        if (element) {
          const headerOffset = 120;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 100);
    } else if (categoryId) {
      setExpandedCategories([categoryId]);
      setTimeout(() => {
        const element = document.getElementById(`category-${categoryId}`);
        if (element) {
          const headerOffset = 120;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [searchString]);


  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: primaryColor }} />
      </div>
    );
  }

  if (!isAuthenticated || !canAccessPremium) {
    return <PremiumRequired />;
  }

  const toggleFavorite = (categoryId: string, categoryTitle: string, linkType?: string) => {
    savedToggleItem(categoryId, categoryTitle, "premium", linkType ? { category: linkType } : undefined);
  };

  const toggleCategory = (id: string, category?: any) => {
    if (category?.isSpecialLink && category?.linkTo) {
      navigate(category.linkTo);
      return;
    }
    setExpandedCategories(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleItem = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const getIcon = (iconName: string) => {
    const pascalCase = iconName
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");
    const Icon = (LucideIcons as any)[pascalCase];
    return Icon || LucideIcons.Crown;
  };

  const categoriesWithData = premiumData?.categories?.map(cat => {
    if (cat.id === "barbershops") {
      return { ...cat, restaurants: premiumData.barbershops || [] };
    }
    if (cat.id === "korean-restaurants") {
      return { ...cat, restaurants: premiumData.koreanRestaurants || [] };
    }
    if (cat.isCommunicationCard) {
      return { ...cat, cards: premiumData.communicationCards || {} };
    }
    return cat;
  });

  const filteredCategories = (selectedFilter === "all" 
    ? (categoriesWithData || [])
    : (categoriesWithData || []).filter(cat => cat.section === selectedFilter)
  ).filter(cat => cat.id !== "itinerary" && cat.id !== "communication-cards" && cat.id !== "danang-youtubers" && cat.id !== "naver-cafe" && cat.id !== "kakao-chat" && cat.id !== "korean-restaurants" && cat.id !== "barbershops");
  
  // 커뮤니티 탭에서 표시할 외부 커뮤니티 카드들
  const communityExternalCards = (categoriesWithData || []).filter(cat => 
    cat.id === "danang-youtubers" || cat.id === "naver-cafe" || cat.id === "kakao-chat"
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20 protected-content">
      <PageHeader 
        title="프리미엄 가이드"
        subtitle="다낭 여행 상세 정보"
        icon={Crown}
      />
      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        {embassyNotices && embassyNotices.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Landmark className="w-5 h-5" style={{ color: primaryColor }} />
              <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-white" data-testid="text-embassy-section-title">
                재외공관 공지
              </h2>
            </div>
            <Card className="overflow-hidden">
              <div className="divide-y divide-border">
                {embassyNotices.map((notice) => (
                  <a
                    key={notice.id}
                    href={notice.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block pl-0 pr-4 py-1.5 hover:bg-muted/50 transition-colors"
                    data-testid={`embassy-notice-${notice.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      {notice.isPinned && (
                        <Pin className="w-3 h-3 text-amber-500 mb-1" />
                      )}
                      <p className="text-base font-medium text-[#1A1A1A] dark:text-white line-clamp-2">
                        {notice.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(notice.publishedAt).toLocaleDateString("ko-KR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </Card>
          </div>
        )}

        {newsData && newsData.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5" style={{ color: primaryColor }} />
                <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-white" data-testid="text-news-section-title">
                  많이 본 베트남 뉴스
                </h2>
              </div>
              {newsData[0]?.fetchedAt && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  {new Date(newsData[0].fetchedAt).toLocaleDateString("ko-KR", {
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit",
                  }).replace(/\. /g, '.').replace(/\.$/, '')} {new Date(newsData[0].fetchedAt).toLocaleTimeString("ko-KR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })}
                  <RefreshCw className="w-3 h-3" />
                </span>
              )}
            </div>
            <Card className="overflow-hidden">
              <div className="divide-y divide-border">
                {newsData.map((article) => (
                  <a
                    key={article.id}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block pl-0 pr-4 py-1.5 hover:bg-muted/50 transition-colors"
                    data-testid={`news-article-${article.rank}`}
                  >
                    <span className="text-base font-medium text-[#1A1A1A] dark:text-white line-clamp-1">
                      {article.title}
                    </span>
                  </a>
                ))}
              </div>
              <div className="px-4 py-2 bg-muted/30 border-t pt-[0px] pb-[0px]">
                <p className="text-xs text-muted-foreground text-center">
                  출처: insidevina.com
                </p>
              </div>
            </Card>
          </div>
        )}

        {communitySummary && (
          <div className="mb-6 -mt-3">
            {/* 여행 도우미 타이틀 */}
            <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-2">
              <Compass className="w-5 h-5" style={{ color: primaryColor }} />
              여행 도우미
            </h2>
            
            {/* 일정표 만들기 & 소통카드 카드 */}
            {(() => {
              const itineraryCategory = categoriesWithData?.find(cat => cat.id === "itinerary");
              const communicationCategory = categoriesWithData?.find(cat => cat.id === "communication-cards") as any;
              
              if (!itineraryCategory && !communicationCategory) return null;
              
              return (
                <div className="mb-4">
                  {/* 2열 그리드 카드 */}
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    {/* 나만의 여행 일정표 */}
                    {itineraryCategory && (
                      <Link href="/itinerary">
                        <div
                          className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm text-left cursor-pointer"
                          data-testid="card-itinerary"
                        >
                          <div className="relative aspect-[16/8]">
                            <img 
                              src={itineraryCardThumb} 
                              alt="나만의 여행 일정표" 
                              className="w-full h-full object-cover"
                              loading="lazy"
                              decoding="async"
                            />
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleFavorite("itinerary", "나만의 여행 일정표", undefined);
                              }}
                              className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/40 rounded-full flex items-center justify-center border-0"
                              data-testid="button-favorite-itinerary"
                            >
                              <Heart 
                                className={`w-3.5 h-3.5 ${isItemSaved("itinerary", "premium") ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                                strokeWidth={1.5}
                              />
                            </button>
                          </div>
                          <div className="py-1.5 px-2 flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <span className="text-sm font-medium text-[#1A1A1A] dark:text-white line-clamp-1">나만의 여행 일정표</span>
                          </div>
                        </div>
                      </Link>
                    )}
                    
                    {/* 베트남어 소통카드 */}
                    {communicationCategory && (
                      <Link
                        href="/communication-cards"
                        className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm text-left border-0"
                        data-testid="card-communication"
                      >
                        <div className="relative aspect-[16/8]">
                          <img 
                            src={communicationCardThumb} 
                            alt="베트남어 소통카드" 
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              toggleFavorite("communication-cards", "베트남어 소통카드", undefined);
                            }}
                            className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/40 rounded-full flex items-center justify-center border-0 cursor-pointer"
                            data-testid="button-favorite-communication"
                          >
                            <Heart 
                              className={`w-3.5 h-3.5 ${isItemSaved("communication-cards", "premium") ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                              strokeWidth={1.5}
                            />
                          </div>
                        </div>
                        <div className="py-1.5 px-2 flex items-center gap-1.5">
                          <MessageCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-sm font-medium text-[#1A1A1A] dark:text-white line-clamp-1">베트남어 소통카드</span>
                        </div>
                      </Link>
                    )}
                  </div>

                  {/* 고급 번역기 카드 (전체 너비) */}
                  <div 
                    className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm cursor-pointer"
                    onClick={() => setExpandedTranslator(!expandedTranslator)}
                    data-testid="card-advanced-translator"
                  >
                    <div className="relative aspect-[16/6]">
                      <img 
                        src={translatorCardThumb} 
                        alt="고급 번역기" 
                        className="w-full h-full object-cover object-center"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-2 left-3 flex items-center gap-2">
                        <Languages className="w-5 h-5 text-white" />
                        <span className="text-base font-bold text-white">고급 번역기</span>
                        <Badge className="ml-1 bg-purple-500/90 text-white border-0 text-[10px] px-1.5 py-0">AI</Badge>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite("advanced-translator", "고급 번역기", undefined);
                        }}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/40 rounded-full flex items-center justify-center border-0"
                        data-testid="button-favorite-translator"
                      >
                        <Heart 
                          className={`w-3.5 h-3.5 ${isItemSaved("advanced-translator", "premium") ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                          strokeWidth={1.5}
                        />
                      </button>
                      <div className="absolute bottom-2 right-3">
                        <ChevronDown className={`w-5 h-5 text-white transition-transform ${expandedTranslator ? 'rotate-180' : ''}`} />
                      </div>
                    </div>
                  </div>

                  {/* 고급 번역기 확장 영역 */}
                  {expandedTranslator && (
                    <Card className="p-4 mt-2">
                      <AdvancedTranslator />
                    </Card>
                  )}
                </div>
              );
            })()}
            
            {/* 다낭정보 게시판 타이틀 */}
            <div className="flex items-center justify-between mb-3 mt-8">
              <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
                <Newspaper className="w-5 h-5" style={{ color: primaryColor }} />
                다낭정보 게시판
              </h2>
              {(user?.role === 'admin' || user?.role === 'sub_admin') && (
                <Link href={`/community/${selectedCommunityTab === 'all' ? 'free' : selectedCommunityTab}/write`}>
                  <Button size="sm" className="border-0 gap-1 bg-[#1E3A5F] hover:bg-[#2C4A6F] text-white" data-testid="button-admin-write-post">
                    <Plus className="w-4 h-4" />
                    글쓰기
                  </Button>
                </Link>
              )}
            </div>
            
            {/* 커뮤니티 게시판 카테고리 탭 - 색상 구분 스타일 */}
            <div className="mb-1">
              <div className="flex flex-wrap gap-x-0 gap-y-1.5">
                {[{ id: "all", name: "전체" }, ...Object.entries(communityLabels).map(([id, name]) => ({ id, name }))].map((category) => {
                  const categoryIcons: Record<string, typeof MessageSquare> = {
                    all: LayoutGrid,
                    free: MessageSquare,
                    travel: Palmtree,
                    shopping: ShoppingBag,
                    living: Store,
                    recommend: Heart,
                    sports: Dumbbell,
                    health: HeartPulse,
                    learning: GraduationCap,
                    festival: PartyPopper,
                    finance: Wallet,
                    legal: Scale,
                    realestate: Building,
                    community: UsersRound,
                    nightlife: Wine,
                    qna: HelpCircle,
                  };
                  const Icon = categoryIcons[category.id] || MessageSquare;
                  const isSelected = selectedCommunityTab === category.id;
                  return (
                    <button
                      key={category.id}
                      onClick={() => {
                        if (category.id === "all") {
                          setSelectedCommunityTab(category.id);
                        } else {
                          navigate(`/community/${category.id}`);
                        }
                      }}
                      className={`flex items-center gap-1 text-sm whitespace-nowrap transition-colors border-0 py-1 px-2 rounded-md ${
                        isSelected 
                          ? "font-bold text-white" 
                          : "text-[#666666] dark:text-[#BBBBBB] bg-[#F5F5F5] dark:bg-[#353739]"
                      }`}
                      style={isSelected ? { backgroundColor: primaryColor } : {}}
                      data-testid={`tab-community-${category.id}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 선택된 카테고리의 커뮤니티 게시판 */}
            <div className="mb-6">
              {(() => {
                const category = selectedCommunityTab;
                
                const getCategoryIcon = (cat: string) => {
                  const icons: Record<string, typeof MessageSquare> = {
                    all: LayoutGrid,
                    free: MessageSquare,
                    travel: Palmtree,
                    shopping: ShoppingBag,
                    living: Home,
                    recommend: Store,
                    sports: Dumbbell,
                    health: HeartPulse,
                    learning: GraduationCap,
                    festival: PartyPopper,
                    finance: Wallet,
                    legal: Scale,
                    realestate: Building,
                    community: UsersRound,
                    nightlife: Wine,
                    qna: HelpCircle,
                  };
                  return icons[cat] || MessageSquare;
                };
                
                // "전체" 탭일 경우 각 카테고리별 섹션으로 표시
                if (category === "all") {
                  const categoryOrder = Object.keys(communityLabels);
                  return (
                    <div className="space-y-2">
                      {categoryOrder.map((catId) => {
                        const catData = communitySummary.summary[catId];
                        if (!catData || catData.total === 0) return null;
                        
                        const CatIcon = getCategoryIcon(catId);
                        const catPosts = [...catData.pinned, ...catData.recent].slice(0, 5);
                        
                        return (
                          <Card key={catId} className="pl-0 pr-2.5 py-2.5">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <CatIcon className="w-4 h-4" style={{ color: primaryColor }} />
                                <h3 className="font-semibold text-[#1A1A1A] dark:text-white">
                                  {communityLabels[catId]}
                                </h3>
                                <span className="text-xs text-muted-foreground">({catData.total})</span>
                              </div>
                              <Link href={`/community/${catId}`}>
                                <Button variant="ghost" size="sm" className="border-0 text-xs gap-1" data-testid={`button-community-more-${catId}`}>
                                  더보기 <ArrowRight className="w-3 h-3" />
                                </Button>
                              </Link>
                            </div>
                            <div className="space-y-1.5">
                              {catPosts.map((post) => (
                                <div 
                                  key={post.id}
                                  className="flex items-center gap-2 py-1.5 hover-elevate cursor-pointer rounded pl-0 pr-1"
                                  data-testid={`link-community-post-${post.id}`}
                                  onClick={() => navigate(`/community/${post.category}/${post.postNumber}`)}
                                >
                                  {/* 게시글 이미지 썸네일 */}
                                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                                    {post.coverImage ? (
                                      <img 
                                        src={post.coverImage} 
                                        alt={post.title}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                        decoding="async"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                                        <MessageSquare className="w-4 h-4" style={{ color: `${primaryColor}60` }} />
                                      </div>
                                    )}
                                  </div>
                                  {/* 제목 및 메타 정보 */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1">
                                      {post.isPinned && <Pin className="w-3 h-3 text-yellow-500 shrink-0" />}
                                      <span className="text-base text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1 font-medium">
                                        {post.title}
                                      </span>
                                    </div>
                                    {/* 작성자 날짜.시간 + 조회수/댓글수 */}
                                    <div className="flex items-center justify-between mt-0.5">
                                      <span className="text-[10px] text-muted-foreground">
                                        {((post as any).authorRole === 'admin' || (post as any).authorRole === 'sub_admin') ? '관리자' : post.authorName} {new Date(post.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '.').replace(/\.$/, '')} {new Date(post.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })}
                                      </span>
                                      <span className="text-[10px] text-muted-foreground">
                                        조회 {post.viewCount} 댓글 {(post as any).commentCount || 0}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  );
                }
                
                // 특정 카테고리 선택 시
                const categoryData = communitySummary.summary[category];
                let allPosts: any[] = [];
                let totalCount = 0;
                
                if (categoryData) {
                  allPosts = [...categoryData.pinned, ...categoryData.recent];
                  totalCount = categoryData.total;
                }
                
                const CategoryIcon = getCategoryIcon(category);
                const pinnedCards = allPosts.filter(p => p.isPinned).slice(0, 2);
                const listPosts = allPosts.filter(p => !pinnedCards.includes(p)).slice(0, 10);
                
                return (
                  <>
                  <Card className="pl-0 pr-2.5 py-2.5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <CategoryIcon className="w-4 h-4" style={{ color: primaryColor }} />
                        <h3 className="font-semibold text-[#1A1A1A] dark:text-white">
                          {communityLabels[category] || category}
                        </h3>
                        <span className="text-xs text-muted-foreground">({totalCount})</span>
                      </div>
                      <Link href={`/community/${category}`}>
                        <Button variant="ghost" size="sm" className="border-0 text-xs gap-1" data-testid={`button-community-more-${category}`}>
                          더보기 <ArrowRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </div>
                    
                    {/* 고정 카드 (2개) */}
                    {pinnedCards.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {pinnedCards.map((post) => (
                          <Link key={post.id} href={`/community/${post.category}/${post.postNumber}`}>
                            <div className="relative rounded-lg overflow-hidden h-24 bg-muted hover-elevate cursor-pointer">
                              {post.coverImage ? (
                                <img 
                                  src={post.coverImage} 
                                  alt={post.title}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                  decoding="async"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                                  <CategoryIcon className="w-8 h-8" style={{ color: `${primaryColor}50` }} />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                              <div className="absolute bottom-1 left-2 right-2">
                                <div className="flex items-center gap-1 mb-0.5">
                                  <Pin className="w-2.5 h-2.5 text-yellow-400" />
                                </div>
                                <p className="text-white text-xs font-medium line-clamp-1" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>{post.title}</p>
                              </div>
                            </div>
                          </Link>
                      ))}
                    </div>
                  )}
                  
                  {/* 일반 글 목록 */}
                  {listPosts.length > 0 && (
                    <div className="space-y-1.5">
                      {listPosts.map((post) => (
                        <div 
                          key={post.id}
                          className="flex items-center gap-2 py-1.5 hover-elevate cursor-pointer rounded pl-0 pr-1"
                          data-testid={`link-community-post-${post.id}`}
                          onClick={() => navigate(`/community/${post.category}/${post.postNumber}`)}
                        >
                          {/* 게시글 이미지 썸네일 */}
                          <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                            {post.coverImage ? (
                              <img 
                                src={post.coverImage} 
                                alt={post.title}
                                className="w-full h-full object-cover"
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${primaryColor}10)` }}>
                                <CategoryIcon className="w-4 h-4" style={{ color: `${primaryColor}60` }} />
                              </div>
                            )}
                          </div>
                          {/* 제목 및 메타 정보 */}
                          <div className="flex-1 min-w-0">
                            <span className="text-base text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1 font-medium">
                              {post.title}
                            </span>
                            {/* 작성자 날짜.시간 + 조회수/댓글수 */}
                            <div className="flex items-center justify-between mt-0.5">
                              <span className="text-[10px] text-muted-foreground">
                                {((post as any).authorRole === 'admin' || (post as any).authorRole === 'sub_admin') ? '관리자' : post.authorName} {new Date(post.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\. /g, '.').replace(/\.$/, '')} {new Date(post.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                조회 {post.viewCount} 댓글 {(post as any).commentCount || 0}
                              </span>
                            </div>
                          </div>
                          {/* 관리자 수정/삭제 버튼 */}
                          {(user?.role === 'admin' || user?.role === 'sub_admin') && (
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => navigate(`/community/${category}/write?edit=${post.id}`)}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                                data-testid={`button-edit-post-${post.id}`}
                              >
                                <Pencil className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                              </button>
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="w-7 h-7 rounded-md flex items-center justify-center bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                                data-testid={`button-delete-post-${post.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {allPosts.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      아직 게시글이 없습니다
                    </p>
                  )}
                </Card>
                
                {/* 커뮤니티 탭일 때 외부 커뮤니티 카드 표시 */}
                {selectedCommunityTab === "community" && communityExternalCards.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {communityExternalCards.map((card) => {
                      const CardIcon = getIcon(card.icon);
                      const isCardExpanded = expandedCategories.includes(card.id);
                      return (
                        <Card key={card.id} className="overflow-hidden">
                          <button
                            onClick={() => toggleCategory(card.id)}
                            className="w-full px-4 py-3 flex items-center justify-between border-0 hover-elevate"
                            data-testid={`button-toggle-${card.id}`}
                          >
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-8 h-8 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: `${primaryColor}15` }}
                              >
                                <CardIcon className="w-4 h-4" style={{ color: primaryColor }} />
                              </div>
                              <span className="font-medium text-sm text-[#1A1A1A] dark:text-white">{card.title}</span>
                            </div>
                            {isCardExpanded ? (
                              <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            )}
                          </button>
                          {isCardExpanded && card.items && (
                            <div className="px-4 pb-3 space-y-2">
                              {card.items.map((item: any, idx: number) => {
                                const description = item.description || "";
                                const urlMatch = description.match(/(https?:\/\/[^\s]+)/);
                                const url = urlMatch ? urlMatch[1] : null;
                                const cleanDescription = description.replace(/(https?:\/\/[^\s]+)/g, '').trim();
                                return (
                                  <div key={idx} className="py-2 border-b border-border/50 last:border-0">
                                    <div className="flex items-center justify-between">
                                      <span className="font-medium text-sm">{item.title}</span>
                                      {url && (
                                        <a href={url} target="_blank" rel="noopener noreferrer">
                                          <Button variant="ghost" size="sm" className="border-0 h-6 px-2 text-xs gap-1" data-testid={`button-external-${card.id}-${idx}`}>
                                            바로가기 <ExternalLink className="w-3 h-3" />
                                          </Button>
                                        </a>
                                      )}
                                    </div>
                                    {cleanDescription && (
                                      <p className="text-xs text-muted-foreground mt-1 whitespace-pre-line">{cleanDescription}</p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                )}
                </>
              );
            })()}
          </div>
          </div>
        )}

        <div className="space-y-2">
          {filteredCategories.map((category) => {
            const Icon = getIcon(category.icon);
            const isExpanded = expandedCategories.includes(category.id);
            const isFavorite = isItemSaved(category.id, "premium");

            return (
              <div
                key={category.id}
                id={`category-${category.id}`}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
                data-testid={`category-${category.id}`}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    onClick={() => toggleCategory(category.id, category)}
                    className="flex items-center gap-3 flex-1 text-left"
                    data-testid={`button-toggle-${category.id}`}
                  >
                    {(category as any).linkType === "youtube" ? (
                      <div className="w-10 h-10 bg-[#FF0000] rounded-xl flex items-center justify-center">
                        <Play className="w-5 h-5 text-white fill-white" />
                      </div>
                    ) : (category as any).linkType === "naver" ? (
                      <img src={naverCafeIcon} alt="Naver Cafe" className="w-10 h-10 rounded-xl object-cover" />
                    ) : (category as any).linkType === "kakao" ? (
                      <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: "#8B5CF615" }}
                      >
                        <Icon className="w-5 h-5" style={{ color: "#8B5CF6" }} />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                        {category.title}
                      </h3>
                    </div>
                  </button>
                  <button
                    onClick={() => toggleFavorite(category.id, category.title, (category as any).linkType)}
                    className="p-0.5"
                    data-testid={`button-favorite-${category.id}`}
                  >
                    <Heart 
                      className={`w-4 h-4 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
                      strokeWidth={1.5}
                    />
                  </button>
                  <button
                    onClick={() => toggleCategory(category.id, category)}
                    className="p-0.5"
                    data-testid={`button-chevron-${category.id}`}
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#999999]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#999999]" />
                    )}
                  </button>
                </div>
                {isExpanded && (category as any).isRestaurantList && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    <div className="px-3 py-3 overflow-x-auto">
                      <div className="flex gap-2 w-max">
                        {((category as any).restaurantCategories as string[]).map((cat: string) => {
                          const count = cat === "전체" 
                            ? (category as any).restaurants.length 
                            : (category as any).restaurants.filter((r: any) => r.category === cat).length;
                          const currentFilter = restaurantFilters[category.id] || "전체";
                          const isActive = currentFilter === cat;
                          return (
                            <button
                              key={cat}
                              onClick={() => setRestaurantFilters(prev => ({ ...prev, [category.id]: cat }))}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                                isActive 
                                  ? "text-white" 
                                  : "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                              }`}
                              style={isActive ? { backgroundColor: primaryColor } : {}}
                              data-testid={`filter-restaurant-${cat}`}
                            >
                              {cat}
                              <span className={`text-xs ${isActive ? "text-white/80" : "text-[#999999]"}`}>
                                {count}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="px-3 pb-3 space-y-2">
                      {(() => {
                        const allRestaurants = (category as any).restaurants as any[];
                        const currentFilter = restaurantFilters[category.id] || "전체";
                        const filtered = currentFilter === "전체" 
                          ? allRestaurants 
                          : allRestaurants.filter((r: any) => r.category === currentFilter);
                        const showAll = showAllRestaurants[category.id] || false;
                        const displayList = showAll ? filtered : filtered.slice(0, 5);
                        const hasMore = filtered.length > 5;

                        return (
                          <>
                            {displayList.map((restaurant: any, idx: number) => (
                              <div
                                key={idx}
                                className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3 flex items-center gap-3"
                                data-testid={`restaurant-${restaurant.name}`}
                              >
                                <div 
                                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                                  style={{ backgroundColor: `${primaryColor}15` }}
                                >
                                  {category.id === "barbershops" ? (
                                    <Scissors className="w-5 h-5" style={{ color: primaryColor }} />
                                  ) : (
                                    <Utensils className="w-5 h-5" style={{ color: primaryColor }} />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                                      {restaurant.name}
                                    </p>
                                    {restaurant.badge && (
                                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                        {restaurant.badge}
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB] truncate">
                                    {restaurant.menu}
                                  </p>
                                </div>
                                <a
                                  href={restaurant.mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-shrink-0"
                                  data-testid={`button-map-${restaurant.name}`}
                                >
                                  <Button size="icon" variant="outline" className="h-9 w-9">
                                    <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                                  </Button>
                                </a>
                              </div>
                            ))}
                            {hasMore && !showAll && (
                              <button
                                onClick={() => setShowAllRestaurants(prev => ({ ...prev, [category.id]: true }))}
                                className="w-full py-2 text-sm font-medium text-center rounded-lg hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                                style={{ color: primaryColor }}
                                data-testid="button-show-more-restaurants"
                              >
                                +{filtered.length - 5}개 더보기
                              </button>
                            )}
                            {showAll && hasMore && (
                              <button
                                onClick={() => setShowAllRestaurants(prev => ({ ...prev, [category.id]: false }))}
                                className="w-full py-2 text-sm font-medium text-center rounded-lg hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                                style={{ color: primaryColor }}
                                data-testid="button-show-less-restaurants"
                              >
                                접기
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
                {isExpanded && (category as any).isCommunicationCard && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    <div className="px-3 py-3 overflow-x-auto">
                      <div className="flex gap-2 w-max">
                        {((category as any).cardCategories as string[]).map((cat: string) => {
                          const cards = (category as any).cards[cat] || [];
                          const currentFilter = cardCategoryFilters[category.id] || (category as any).cardCategories[0];
                          const isActive = currentFilter === cat;
                          const hasCards = cards.length > 0;
                          return (
                            <button
                              key={cat}
                              onClick={() => setCardCategoryFilters(prev => ({ ...prev, [category.id]: cat }))}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                                isActive 
                                  ? "text-white" 
                                  : hasCards
                                    ? "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                                    : "bg-[#F0F0F0] dark:bg-[#353739] text-[#AAAAAA] dark:text-[#666666]"
                              }`}
                              style={isActive ? { backgroundColor: primaryColor } : {}}
                              data-testid={`filter-card-${cat}`}
                            >
                              {cat}
                              <span className={`text-xs ${isActive ? "text-white/80" : "text-[#999999]"}`}>
                                {cards.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="px-3 pb-3">
                      {(() => {
                        const currentFilter = cardCategoryFilters[category.id] || (category as any).cardCategories[0];
                        const cards = (category as any).cards[currentFilter] || [];
                        
                        if (cards.length === 0) {
                          return (
                            <div className="text-center py-8 text-[#999999]">
                              <MessageCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                              <p className="text-sm">준비중입니다</p>
                            </div>
                          );
                        }
                        
                        return (
                          <div className="grid grid-cols-2 gap-2">
                            {cards.map((card: any, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => setSelectedCardImage({ cards, index: idx })}
                                className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl overflow-hidden text-left hover-elevate"
                                data-testid={`card-${card.korean}`}
                              >
                                {card.image && communicationCardImages[card.image] ? (
                                  <img
                                    src={communicationCardImages[card.image]}
                                    alt={card.korean}
                                    className="w-full aspect-[3/4] object-cover"
                                    loading="lazy"
                                    decoding="async"
                                  />
                                ) : (
                                  <div className="w-full aspect-[3/4] bg-[#E0E0E0] dark:bg-[#404244] flex items-center justify-center">
                                    <MessageCircle className="w-8 h-8 text-[#999999]" />
                                  </div>
                                )}
                              </button>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
                {isExpanded && category.items && category.items.length > 0 && !(category as any).isRestaurantList && !(category as any).isCommunicationCard && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    {category.items.map((item: any, idx: number) => {
                      const itemId = `${category.id}-${idx}`;
                      const isItemExpanded = expandedItems.includes(itemId);
                      const linkType = (category as any).linkType;
                      const itemContent = item.content || item.description || '';
                      const extractUrl = (desc: string) => {
                        if (!desc) return null;
                        const urlMatch = desc.match(/https?:\/\/[^\s]+/);
                        return urlMatch ? urlMatch[0] : null;
                      };
                      const itemUrl = extractUrl(itemContent);
                      const descWithoutUrl = itemContent.replace(/\nhttps?:\/\/[^\s]+/, '');

                      if (linkType) {
                        return (
                          <a
                            key={idx}
                            href={itemUrl || undefined}
                            target={itemUrl ? "_blank" : undefined}
                            rel={itemUrl ? "noopener noreferrer" : undefined}
                            className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-[#F8F9FA] dark:hover:bg-[#353739] transition-colors ${
                              idx < category.items!.length - 1 
                                ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                                : ""
                            }`}
                            data-testid={`item-${itemId}`}
                          >
                            {linkType === "youtube" && (
                              <div className="w-8 h-8 bg-[#FF0000] rounded-lg flex items-center justify-center flex-shrink-0">
                                <Play className="w-4 h-4 text-white fill-white" />
                              </div>
                            )}
                            {linkType === "naver" && (
                              <img src={naverCafeIcon} alt="Naver Cafe" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                            )}
                            {linkType === "kakao" && (
                              <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                                {item.title}
                              </p>
                              <p className="text-xs text-[#666666] dark:text-[#BBBBBB] truncate">
                                {descWithoutUrl.split('\n')[0]}
                              </p>
                            </div>
                            {itemUrl && (
                              <ExternalLink className="w-4 h-4 text-[#999999] flex-shrink-0" />
                            )}
                          </a>
                        );
                      }

                      return (
                        <div
                          key={idx}
                          className={`w-full text-left px-4 py-3 ${
                            idx < category.items!.length - 1 
                              ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                              : ""
                          }`}
                          data-testid={`item-${itemId}`}
                        >
                          <div 
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => toggleItem(itemId)}
                          >
                            <span className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                              {item.title}
                            </span>
                            {isItemExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#999999]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#999999]" />
                            )}
                          </div>
                          {isItemExpanded && (
                            <div 
                              className="mt-2 select-text cursor-text"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] whitespace-pre-line">
                                {itemContent}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      {selectedCardImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
          onClick={() => setSelectedCardImage(null)}
        >
          <button
            onClick={() => setSelectedCardImage(null)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white"
            data-testid="button-close-card-viewer"
          >
            <X className="w-8 h-8" />
          </button>
          
          {selectedCardImage.index > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCardImage(prev => prev ? { ...prev, index: prev.index - 1 } : null);
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white bg-black/30 rounded-full"
              data-testid="button-prev-card"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}
          
          {selectedCardImage.index < selectedCardImage.cards.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCardImage(prev => prev ? { ...prev, index: prev.index + 1 } : null);
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white bg-black/30 rounded-full"
              data-testid="button-next-card"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
          
          <div 
            className="max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <img
              src={communicationCardImages[selectedCardImage.cards[selectedCardImage.index].image]}
              alt={selectedCardImage.cards[selectedCardImage.index].korean}
              className="w-full rounded-2xl select-none"
              draggable={false}
            />
            <div className="text-center mt-4 text-white/60 text-sm">
              {selectedCardImage.index + 1} / {selectedCardImage.cards.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
