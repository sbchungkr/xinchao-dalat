import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, Pin, Eye, Clock, Search, PenSquare, 
  MessageSquare, Palmtree, ShoppingBag, Home, Store, 
  Dumbbell, HeartPulse, GraduationCap, PartyPopper, 
  Wallet, Scale, Building, UsersRound, Wine, ChevronLeft, ChevronRight,
  HelpCircle, Utensils, Scissors, MapPin, Loader2, Play, ExternalLink, Shield
} from "lucide-react";
import naverCafeIcon from "@assets/image_1767018577026.png";
import kakaoTalkIcon from "@assets/image_1767018483597.png";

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

const communityLabels: Record<string, string> = {
  free: "자유게시판",
  travel: "여행정보",
  shopping: "쇼핑정보",
  living: "생활정보",
  recommend: "추천업소",
  sports: "스포츠/취미",
  learning: "어학/학습",
  festival: "축제/이벤트",
  realestate: "부동산",
  community: "SNS",
  nightlife: "유흥정보",
  companion: "동행/모임",
  fleamarket: "다낭 당근마트",
  qna: "묻고답하기",
};

const categoryIcons: Record<string, typeof MessageSquare> = {
  free: MessageSquare,
  travel: Palmtree,
  shopping: ShoppingBag,
  living: Home,
  recommend: Store,
  sports: Dumbbell,
  learning: GraduationCap,
  festival: PartyPopper,
  realestate: Building,
  community: UsersRound,
  nightlife: Wine,
  companion: UsersRound,
  fleamarket: ShoppingBag,
  qna: HelpCircle,
};

const communityDescriptions: Record<string, string> = {
  free: "다낭에서의 일상, 생각, 이야기를 자유롭게 나눠보세요",
  travel: "다낭 여행 팁, 추천 코스, 숨은 명소를 공유해주세요",
  shopping: "쇼핑 정보, 할인 소식, 구매 후기를 나눠주세요",
  living: "다낭 생활에 필요한 정보를 공유해주세요",
  recommend: "믿을 수 있는 업소를 추천해주세요",
  sports: "스포츠, 취미 활동 정보를 공유해주세요",
  learning: "어학원, 교육, 학습 관련 정보를 공유해주세요",
  festival: "축제, 이벤트 소식을 알려주세요",
  realestate: "부동산 정보, 매물을 공유해주세요",
  community: "SNS 커뮤니티 소식을 나눠주세요",
  nightlife: "유흥 정보를 공유해주세요",
  companion: "비자런, 맛집탐방, 하이킹, 드라이브, 스포츠, 커피모임, 스터디그룹 등 동행을 구해보세요",
  fleamarket: "무료나눔, 중고거래 게시판 입니다",
  qna: "다낭 생활에 대해 궁금한 점을 질문하고 답변해주세요",
};

interface CommunityPost {
  id: string;
  postNumber?: number;
  category: string;
  subcategory?: string;
  fleamarketType?: string;
  isCompleted?: boolean;
  title: string;
  content?: string;
  coverImage?: string;
  authorName: string;
  authorRole?: string;
  isPinned: boolean;
  viewCount: number;
  createdAt: string;
}

// 콩마켓 카테고리 정의
const fleamarketCategories = [
  { id: "all", name: "전체" },
  { id: "free_share", name: "무료나눔" },
  { id: "sell", name: "판매" },
  { id: "buy", name: "구매" },
];

interface PostsResponse {
  posts: CommunityPost[];
  total: number;
  categories: string[];
}

export default function CommunityBoard() {
  const { category } = useParams<{ category: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { primaryColor } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const postsPerPage = 20;
  
  // Restaurant filter states for recommend category
  const [restaurantFilters, setRestaurantFilters] = useState<Record<string, string>>({});
  const [showAllRestaurants, setShowAllRestaurants] = useState<Record<string, boolean>>({});
  
  // Subcategory filter for recommend category (맛집, 카페, 마사지샵)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("all");
  
  // SNS accordion expanded state
  const [expandedSNS, setExpandedSNS] = useState<Record<string, boolean>>({});
  
  // Fleamarket type filter (콩마켓 카테고리 필터)
  const [selectedFleamarketType, setSelectedFleamarketType] = useState<string>("all");
  
  // Subcategory labels for recommend
  const recommendSubcategories = [
    { id: "all", name: "전체" },
    { id: "restaurant", name: "맛집" },
    { id: "cafe", name: "카페" },
    { id: "massage", name: "마사지샵" },
    { id: "barbershop", name: "이발관" },
  ];
  
  // Infinite scroll ref
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const categoryLabel = communityLabels[category || ""] || "게시판";
  const CategoryIcon = categoryIcons[category || ""] || MessageSquare;

  // Infinite scroll query
  const { 
    data: postsData, 
    isLoading, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = useInfiniteQuery<PostsResponse>({
    queryKey: ["/api/community/posts", category, selectedSubcategory],
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams({
        category: category || "all",
        limit: postsPerPage.toString(),
        offset: String(pageParam),
      });
      // Add subcategory filter for recommend category
      if (category === "recommend" && selectedSubcategory !== "all") {
        params.append("subcategory", selectedSubcategory);
      }
      const res = await fetch(`/api/community/posts?${params}`);
      return res.json();
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce((acc, page) => acc + page.posts.length, 0);
      if (loadedCount >= lastPage.total) return undefined;
      return loadedCount;
    },
    enabled: !!category,
  });
  
  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );
    
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);
  
  // Flatten all pages into single array
  const allPosts = postsData?.pages.flatMap(page => page.posts) || [];
  const totalPosts = postsData?.pages[0]?.total || 0;

  // Fetch comment counts for all posts
  const postIds = allPosts.map(p => p.id) || [];
  const { data: commentCounts = {} } = useQuery<Record<string, number>>({
    queryKey: ["/api/community/comments/counts", postIds],
    queryFn: async () => {
      if (postIds.length === 0) return {};
      try {
        const res = await fetch("/api/community/comments/counts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ postIds }),
        });
        if (!res.ok) return {};
        return res.json();
      } catch {
        return {};
      }
    },
    enabled: postIds.length > 0,
  });

  // Fetch premium data for recommend category (restaurants & barbershops)
  const { data: premiumData } = useQuery<any>({
    queryKey: ["/api/premium/data"],
    enabled: category === "recommend",
  });

  // Restaurant categories data
  const restaurantCategories = premiumData?.categories?.filter(
    (cat: any) => cat.id === "korean-restaurants" || cat.id === "barbershops"
  ).map((cat: any) => {
    if (cat.id === "barbershops") {
      return { ...cat, restaurants: premiumData.barbershops || [] };
    }
    if (cat.id === "korean-restaurants") {
      return { ...cat, restaurants: premiumData.koreanRestaurants || [] };
    }
    return cat;
  }) || [];

  // Fetch recommended businesses when subcategory is selected
  interface RecommendBusiness {
    id: string;
    name: string;
    categoryId: string;
    subcategoryId: string | null;
    description: string | null;
    mainImage: string | null;
    address: string | null;
    phone: string | null;
    businessOrigin: string | null;
  }
  
  const { data: recommendBusinesses = [], isLoading: isLoadingBusinesses } = useQuery<RecommendBusiness[]>({
    queryKey: ["/api/community/recommend/businesses", selectedSubcategory],
    queryFn: async () => {
      const res = await fetch(`/api/community/recommend/businesses?subcategory=${selectedSubcategory}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: category === "recommend" && selectedSubcategory !== "all",
  });

  // SNS 카테고리 (유튜버, 네이버카페, 카카오톡) 데이터 조회
  interface SNSCategory {
    id: string;
    title: string;
    linkType: string;
    items: Array<{ title: string; description: string }>;
  }
  
  const { data: snsCategories = [], isLoading: isLoadingSNS } = useQuery<SNSCategory[]>({
    queryKey: ["/api/premium/sns-categories"],
    queryFn: async () => {
      const res = await fetch("/api/premium/sns-categories");
      if (!res.ok) return [];
      return res.json();
    },
    enabled: category === "community",
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}.${month}.${day} ${hour}:${minute}`;
  };

  const getDisplayAuthorName = (post: any) => {
    if (post.authorRole === 'admin' || post.authorRole === 'sub_admin') {
      return '관리자';
    }
    return post.authorName;
  };

  const filteredPosts = allPosts.filter((post) => {
    // Fleamarket type filter
    if (category === "fleamarket" && selectedFleamarketType !== "all") {
      if (post.fleamarketType !== selectedFleamarketType) return false;
    }
    
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return post.title.toLowerCase().includes(query) || 
           post.authorName.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#1A1A1A]">
      <PageHeader 
        title={categoryLabel}
        icon={CategoryIcon}
        showBack
        onBack={() => navigate("/premium")}
      />
      
      <main className="container mx-auto px-2 py-2 max-w-4xl">
        <Card className="p-3 mb-3">
          <div className="flex items-center gap-1.5 mb-1">
            <CategoryIcon className="w-5 h-5 text-[#00BCD4]" />
            <h1 className="text-lg font-bold text-[#1A1A1A] dark:text-white">{categoryLabel}</h1>
            <span className="text-sm text-muted-foreground">({totalPosts})</span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {communityDescriptions[category || ""] || "자유롭게 글을 작성해주세요"}
          </p>
        </Card>

        <div className="mb-3 flex justify-center">
          <div className="relative w-[90%]">
            <Input
              type="text"
              placeholder="게시글 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 rounded-full"
              data-testid="input-search-posts"
            />
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Subcategory tabs for recommend category */}
        {category === "recommend" && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-x-0 gap-y-1.5">
              {recommendSubcategories.map((subcat) => {
                const isSelected = selectedSubcategory === subcat.id;
                return (
                  <button
                    key={subcat.id}
                    onClick={() => setSelectedSubcategory(subcat.id)}
                    className={`flex items-center gap-1 text-sm whitespace-nowrap transition-colors border-0 py-1 px-2 rounded-md ${
                      isSelected 
                        ? "font-bold text-white" 
                        : "text-[#666666] dark:text-[#BBBBBB] bg-[#F5F5F5] dark:bg-[#353739]"
                    }`}
                    style={isSelected ? { backgroundColor: primaryColor } : {}}
                    data-testid={`tab-subcategory-${subcat.id}`}
                  >
                    {subcat.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Fleamarket type tabs for fleamarket category (콩마켓) */}
        {category === "fleamarket" && (
          <div className="mb-3">
            <div className="flex flex-wrap gap-x-0 gap-y-1.5">
              {fleamarketCategories.map((fcat) => {
                const isSelected = selectedFleamarketType === fcat.id;
                return (
                  <button
                    key={fcat.id}
                    onClick={() => setSelectedFleamarketType(fcat.id)}
                    className={`flex items-center gap-1 text-sm whitespace-nowrap transition-colors border-0 py-1 px-2 rounded-md ${
                      isSelected 
                        ? "font-bold text-white" 
                        : "text-[#666666] dark:text-[#BBBBBB] bg-[#F5F5F5] dark:bg-[#353739]"
                    }`}
                    style={isSelected ? { backgroundColor: primaryColor } : {}}
                    data-testid={`tab-fleamarket-${fcat.id}`}
                  >
                    {fcat.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Recommended Business Cards for subcategory (cafe, massage only - restaurant uses premium data) */}
        {category === "recommend" && selectedSubcategory !== "all" && selectedSubcategory !== "restaurant" && (
          <div className="mb-4">
            <Card className="overflow-hidden">
              <div className="px-4 py-3 flex items-center gap-3 border-b border-[#E0E0E0] dark:border-[#404244]">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  {selectedSubcategory === "restaurant" && <Utensils className="w-5 h-5" style={{ color: primaryColor }} />}
                  {selectedSubcategory === "cafe" && <Store className="w-5 h-5" style={{ color: primaryColor }} />}
                  {selectedSubcategory === "massage" && <HeartPulse className="w-5 h-5" style={{ color: primaryColor }} />}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#1A1A1A] dark:text-white">
                    {selectedSubcategory === "restaurant" && "다낭 한식 맛집리스트"}
                    {selectedSubcategory === "cafe" && "다낭 카페리스트"}
                    {selectedSubcategory === "massage" && "다낭 마사지샵리스트"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {recommendBusinesses.length}개의 업소
                  </p>
                </div>
              </div>
              
              {isLoadingBusinesses ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : recommendBusinesses.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  등록된 업소가 없습니다
                </div>
              ) : (
                <div className="divide-y divide-[#E0E0E0] dark:divide-[#404244]">
                  {recommendBusinesses.map((business) => (
                    <Link 
                      key={business.id} 
                      href={`/places/${business.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] transition-colors"
                      data-testid={`business-card-${business.id}`}
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-[#E0E0E0] dark:bg-[#404244]">
                        {business.mainImage ? (
                          <img 
                            src={getThumbnailUrl(business.mainImage)} 
                            alt={business.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (business.mainImage && target.src !== business.mainImage) {
                                target.src = business.mainImage;
                              }
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Store className="w-6 h-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-[#1A1A1A] dark:text-white truncate">
                          {business.name}
                        </h4>
                        {business.address && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            {business.address}
                          </p>
                        )}
                        {business.businessOrigin && (
                          <Badge 
                            variant="secondary" 
                            className="mt-1 text-[10px] px-1.5 py-0"
                          >
                            {business.businessOrigin === "korean" ? "한인업소" : "베트남업소"}
                          </Badge>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Restaurant Cards for recommend category */}
        {category === "recommend" && (selectedSubcategory === "all" || selectedSubcategory === "restaurant" || selectedSubcategory === "barbershop") && restaurantCategories.length > 0 && (
          <div className="space-y-3 mb-4">
            {restaurantCategories.filter((restCat: any) => {
              // When "맛집" is selected, only show korean-restaurants
              if (selectedSubcategory === "restaurant") {
                return restCat.id === "korean-restaurants";
              }
              // When "이발관" is selected, only show barbershops
              if (selectedSubcategory === "barbershop") {
                return restCat.id === "barbershops";
              }
              // When "전체" is selected, show all
              return true;
            }).map((restCat: any) => {
              const isExpanded = true; // Always show expanded
              const currentFilter = restaurantFilters[restCat.id] || "전체";
              const allRestaurants = restCat.restaurants || [];
              const filtered = currentFilter === "전체" 
                ? allRestaurants 
                : allRestaurants.filter((r: any) => r.category === currentFilter);
              const showAll = showAllRestaurants[restCat.id] || false;
              const displayList = showAll ? filtered : filtered.slice(0, 5);
              const hasMore = filtered.length > 5;
              
              return (
                <Card key={restCat.id} className="overflow-hidden">
                  <div className="px-4 py-3 flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${primaryColor}15` }}
                    >
                      {restCat.id === "barbershops" ? (
                        <Scissors className="w-5 h-5" style={{ color: primaryColor }} />
                      ) : (
                        <Utensils className="w-5 h-5" style={{ color: primaryColor }} />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-[#1A1A1A] dark:text-white">{restCat.title}</h3>
                      <p className="text-xs text-muted-foreground">{restCat.description}</p>
                    </div>
                  </div>
                  
                  {/* Restaurant category filters */}
                  {restCat.restaurantCategories && (
                    <div className="px-3 py-3 overflow-x-auto border-t border-[#E0E0E0] dark:border-[#404244]">
                      <div className="flex gap-2 w-max">
                        {(restCat.restaurantCategories as string[]).map((cat: string) => {
                          const count = cat === "전체" 
                            ? allRestaurants.length 
                            : allRestaurants.filter((r: any) => r.category === cat).length;
                          const isActive = currentFilter === cat;
                          return (
                            <button
                              key={cat}
                              onClick={() => setRestaurantFilters(prev => ({ ...prev, [restCat.id]: cat }))}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border-0 ${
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
                  )}
                  
                  {/* Restaurant list */}
                  <div className="px-3 pb-3 space-y-2">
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
                          {restCat.id === "barbershops" ? (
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
                          <Button size="icon" variant="outline" className="border-0">
                            <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                          </Button>
                        </a>
                      </div>
                    ))}
                    {hasMore && !showAll && (
                      <button
                        onClick={() => setShowAllRestaurants(prev => ({ ...prev, [restCat.id]: true }))}
                        className="w-full py-2 text-sm font-medium text-center rounded-lg hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors border-0"
                        style={{ color: primaryColor }}
                        data-testid="button-show-more-restaurants"
                      >
                        +{filtered.length - 5}개 더보기
                      </button>
                    )}
                    {showAll && hasMore && (
                      <button
                        onClick={() => setShowAllRestaurants(prev => ({ ...prev, [restCat.id]: false }))}
                        className="w-full py-2 text-sm font-medium text-center rounded-lg hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors border-0"
                        style={{ color: primaryColor }}
                        data-testid="button-show-less-restaurants"
                      >
                        접기
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* SNS Cards for community category - Accordion style */}
        {category === "community" && snsCategories.length > 0 && (
          <div className="space-y-2 mb-4">
            {snsCategories.map((snsCat) => {
              const extractUrl = (desc: string) => {
                if (!desc) return null;
                const urlMatch = desc.match(/https?:\/\/[^\s]+/);
                return urlMatch ? urlMatch[0] : null;
              };
              const isExpanded = expandedSNS[snsCat.id] || false;
              
              return (
                <Card key={snsCat.id} className="overflow-hidden">
                  <button
                    onClick={() => setExpandedSNS(prev => ({ ...prev, [snsCat.id]: !prev[snsCat.id] }))}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] transition-colors border-0"
                    data-testid={`sns-accordion-${snsCat.id}`}
                  >
                    {snsCat.linkType === "youtube" ? (
                      <div className="w-10 h-10 bg-[#FF0000] rounded-lg flex items-center justify-center">
                        <Play className="w-5 h-5 text-white fill-white" />
                      </div>
                    ) : snsCat.linkType === "naver" ? (
                      <img src={naverCafeIcon} alt="Naver Cafe" className="w-10 h-10 rounded-lg object-cover" />
                    ) : snsCat.linkType === "kakao" ? (
                      <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[#00BCD4]/10">
                        <UsersRound className="w-5 h-5 text-[#00BCD4]" />
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <h3 className="font-bold text-[#1A1A1A] dark:text-white">{snsCat.title}</h3>
                      <p className="text-xs text-muted-foreground">{snsCat.items.length}개의 채널</p>
                    </div>
                    <ChevronRight 
                      className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} 
                    />
                  </button>
                  {isExpanded && (
                    <div className="divide-y divide-[#E0E0E0] dark:divide-[#404244] border-t border-[#E0E0E0] dark:border-[#404244]">
                      {snsCat.items.map((item, idx) => {
                        const itemUrl = extractUrl(item.description);
                        const descWithoutUrl = item.description.replace(/\nhttps?:\/\/[^\s]+/, '');
                        const descLines = descWithoutUrl.split('\n');
                        const subscriberLine = descLines[0] || '';
                        const subscriberCount = subscriberLine.replace(/^구독자\s*/, '');
                        const subtitle = descLines[1] || '';
                        
                        return (
                          <a
                            key={idx}
                            href={itemUrl || undefined}
                            target={itemUrl ? "_blank" : undefined}
                            rel={itemUrl ? "noopener noreferrer" : undefined}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] transition-colors"
                            data-testid={`sns-item-${snsCat.id}-${idx}`}
                          >
                            {snsCat.linkType === "youtube" && (
                              <div className="w-8 h-8 bg-[#FF0000] rounded-lg flex items-center justify-center flex-shrink-0">
                                <Play className="w-4 h-4 text-white fill-white" />
                              </div>
                            )}
                            {snsCat.linkType === "naver" && (
                              <img src={naverCafeIcon} alt="Naver Cafe" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                            )}
                            {snsCat.linkType === "kakao" && (
                              <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-8 h-8 rounded-lg object-cover flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                                  {item.title}
                                </p>
                                {snsCat.linkType === "youtube" && subscriberCount && (
                                  <span className="px-2 py-0.5 text-xs font-medium bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400 rounded-full whitespace-nowrap">
                                    {subscriberCount}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#666666] dark:text-[#BBBBBB] truncate">
                                {snsCat.linkType === "youtube" ? subtitle : descLines[0]}
                              </p>
                            </div>
                            {itemUrl && (
                              <ExternalLink className="w-4 h-4 text-[#999999] flex-shrink-0" />
                            )}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="p-8 text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">아직 게시글이 없습니다</p>
            {isAuthenticated && (
              <Link href={`/community/${category}/write`}>
                <Button variant="outline" className="border-0 mt-4" data-testid="button-first-post">
                  첫 번째 글 작성하기
                </Button>
              </Link>
            )}
          </Card>
        ) : (
          <div className="space-y-0.5">
            {filteredPosts.map((post) => {
              const fleamarketTypeLabels: Record<string, string> = {
                free_share: "무료나눔",
                sell: "판매",
                buy: "구매",
              };
              return (
                <Link key={post.id} href={`/community/${post.category}/${post.postNumber}`}>
                  <Card 
                    className="px-1.5 py-1.5 hover-elevate cursor-pointer"
                    data-testid={`card-post-${post.id}`}
                  >
                    <div className="flex gap-3 items-center">
                      {post.coverImage && (
                        <img 
                          src={post.coverImage} 
                          alt={post.title}
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          {post.isPinned && (
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                              고정
                            </Badge>
                          )}
                          {/* 거래완료 배지 */}
                          {post.isCompleted && (
                            <Badge variant="secondary" className="bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                              거래완료
                            </Badge>
                          )}
                          {/* 콩마켓 카테고리 배지 */}
                          {post.category === "fleamarket" && post.fleamarketType && !post.isCompleted && (
                            <Badge variant="secondary" className={`text-xs px-1.5 py-0 ${
                              post.fleamarketType === "free_share" 
                                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                : post.fleamarketType === "sell"
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
                            }`}>
                              {fleamarketTypeLabels[post.fleamarketType]}
                            </Badge>
                          )}
                          <h3 className={`font-semibold line-clamp-1 flex-1 ${
                            post.isCompleted 
                              ? "text-gray-400 dark:text-gray-500" 
                              : "text-[#1A1A1A] dark:text-white"
                          }`}>
                            {post.title}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            {(post.authorRole === 'admin' || post.authorRole === 'sub_admin') && (
                              <Badge className="text-xs px-1 py-0 bg-red-500/10 text-red-600 dark:text-red-400 border-0">
                                <Shield className="w-3 h-3 mr-0.5" />
                                관리자
                              </Badge>
                            )}
                            {post.authorRole !== 'admin' && post.authorRole !== 'sub_admin' && getDisplayAuthorName(post)}
                            {' '}{formatDate(post.createdAt)}
                          </span>
                          <span>조회 {post.viewCount} 댓글 {commentCounts[post.id] || 0}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {/* Infinite scroll loading trigger */}
        <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
          {isFetchingNextPage && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm">게시글 로딩 중...</span>
            </div>
          )}
          {!hasNextPage && allPosts.length > 0 && (
            <span className="text-sm text-muted-foreground">모든 게시글을 불러왔습니다</span>
          )}
        </div>
      </main>

      {/* 플로팅 글쓰기 버튼 */}
      {isAuthenticated && (
        <Link href={`/community/${category}/write`}>
          <button
            className="fixed bottom-20 right-6 w-14 h-14 rounded-full bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg flex items-center justify-center transition-colors z-50"
            data-testid="button-write-post-floating"
          >
            <PenSquare className="w-6 h-6" />
          </button>
        </Link>
      )}
    </div>
  );
}
