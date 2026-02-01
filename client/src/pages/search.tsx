import { useState, useMemo, useEffect } from "react";
import { Search as SearchIcon, MapPin, Building2, X, Lightbulb, Crown, ChevronRight, Banknote, Plane, MessageSquare, Bell, Newspaper, Building } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import spotsData from "@/data/spots.json";
import travelTipsData from "@/data/travel-tips.json";
import premiumData from "@/data/premium-data.json";
import { EXCHANGE_LOCATIONS, TRAVEL_CARDS, EXCHANGE_TIPS } from "@/lib/currency-data";
import { AIRPORT_SECTIONS } from "@/lib/airport-data";

interface SearchResult {
  id: string;
  name: string;
  description: string;
  type: "spot" | "place" | "tip" | "premium" | "currency" | "airport" | "community" | "announcement" | "news" | "embassy";
  category?: string;
  categoryKey?: string; // 원본 카테고리 키 (community posts용)
  sectionId?: string;
  itemIndex?: number;
  postNumber?: number;
}

export default function Search() {
  const { primaryColor } = useTheme();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  
  // Fetch approved businesses from database API
  const { data: approvedBusinesses } = useQuery<{ businesses: any[]; total: number }>({
    queryKey: ["/api/businesses?limit=500"],
  });
  
  // Fetch premium guides from database API
  const { data: premiumGuidesData } = useQuery<{ guides: any[]; total: number }>({
    queryKey: ["/api/premium-guides?limit=500"],
  });
  
  // Fetch community posts from database API
  const { data: communityPostsData } = useQuery<{ posts: any[]; total: number }>({
    queryKey: ["/api/community/posts?limit=500"],
  });
  
  // Fetch announcements from database API
  const { data: announcementsData } = useQuery<{ announcements: any[]; total: number }>({
    queryKey: ["/api/announcements?limit=100"],
  });
  
  // Fetch news articles from database API
  const { data: newsData } = useQuery<{ articles: any[]; total: number }>({
    queryKey: ["/api/news?limit=100"],
  });
  
  // Fetch embassy notices from database API
  const { data: embassyData } = useQuery<{ notices: any[]; total: number }>({
    queryKey: ["/api/embassy-notices?limit=100"],
  });
  
  const initialQuery = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return params.get("q") || "";
  }, []);
  
  const [query, setQuery] = useState(initialQuery);
  
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const urlQuery = params.get("q") || "";
    if (urlQuery !== query) {
      setQuery(urlQuery);
    }
  }, [searchString]);
  
  const updateQuery = (newQuery: string) => {
    setQuery(newQuery);
    if (newQuery.trim()) {
      window.history.replaceState(null, "", `/search?q=${encodeURIComponent(newQuery)}`);
    } else {
      window.history.replaceState(null, "", "/search");
    }
  };

  const results = useMemo(() => {
    if (!query.trim()) return [];

    const searchTerm = query.toLowerCase();
    const allResults: SearchResult[] = [];

    spotsData.spots.forEach((spot) => {
      if (
        spot.name.toLowerCase().includes(searchTerm) ||
        spot.description.toLowerCase().includes(searchTerm) ||
        spot.category.toLowerCase().includes(searchTerm)
      ) {
        allResults.push({
          id: spot.id,
          name: spot.name,
          description: spot.description,
          type: "spot",
          category: spot.category
        });
      }
    });

    // Search database businesses (다낭 핫플레이스) - exclude exchange offices
    const businesses = approvedBusinesses?.businesses || [];
    businesses
      .filter((business: any) => business.categoryId !== "exchange")
      .forEach((business: any) => {
        const name = business.name || "";
        const description = business.description || "";
        const category = business.categoryId || "";
        
        if (
          name.toLowerCase().includes(searchTerm) ||
          description.toLowerCase().includes(searchTerm) ||
          category.toLowerCase().includes(searchTerm)
        ) {
          allResults.push({
            id: `business-${business.id}`,
            name: name,
            description: description.substring(0, 100) + (description.length > 100 ? "..." : ""),
            type: "place",
            category: category
          });
        }
      });

    travelTipsData.sections.forEach((section) => {
      if (section.items && Array.isArray(section.items)) {
        section.items.forEach((item, itemIndex) => {
          if (
            item.title.toLowerCase().includes(searchTerm) ||
            item.content.toLowerCase().includes(searchTerm) ||
            section.title.toLowerCase().includes(searchTerm)
          ) {
            allResults.push({
              id: `tip-${section.id}-${itemIndex}`,
              name: item.title,
              description: item.content.substring(0, 100) + (item.content.length > 100 ? "..." : ""),
              type: "tip",
              category: section.title,
              sectionId: section.id,
              itemIndex: itemIndex
            });
          }
        });
      }
    });

    premiumData.categories.forEach((category) => {
      if (category.items && Array.isArray(category.items)) {
        category.items.forEach((item, itemIndex) => {
          if (
            item.title.toLowerCase().includes(searchTerm) ||
            (item.description && item.description.toLowerCase().includes(searchTerm)) ||
            category.title.toLowerCase().includes(searchTerm)
          ) {
            allResults.push({
              id: `premium-${category.id}-${itemIndex}`,
              name: item.title,
              description: item.description ? (item.description.substring(0, 100) + (item.description.length > 100 ? "..." : "")) : "",
              type: "premium",
              category: category.title,
              sectionId: category.id,
              itemIndex: itemIndex
            });
          }
        });
      }
    });

    // Search database premium guides
    const premiumGuides = premiumGuidesData?.guides || [];
    premiumGuides.forEach((guide: any) => {
      const title = guide.title || "";
      const content = guide.content || "";
      const categoryId = guide.categoryId || "";
      const guideType = guide.guideType || "";
      
      // Strip HTML tags for search
      const plainContent = content.replace(/<[^>]*>/g, "");
      
      if (
        title.toLowerCase().includes(searchTerm) ||
        plainContent.toLowerCase().includes(searchTerm) ||
        categoryId.toLowerCase().includes(searchTerm)
      ) {
        allResults.push({
          id: `premium-guide-${guide.id}`,
          name: title,
          description: plainContent.substring(0, 100) + (plainContent.length > 100 ? "..." : ""),
          type: "premium",
          category: guideType === "community" ? "커뮤니티 가이드" : "프리미엄 가이드"
        });
      }
    });

    EXCHANGE_LOCATIONS.forEach((location) => {
      if (
        location.name.toLowerCase().includes(searchTerm) ||
        location.description.toLowerCase().includes(searchTerm) ||
        searchTerm.includes("환전") ||
        searchTerm.includes("환전소")
      ) {
        allResults.push({
          id: `currency-location-${location.id}`,
          name: location.name,
          description: location.description,
          type: "currency",
          category: "환전소"
        });
      }
    });

    TRAVEL_CARDS.forEach((card) => {
      if (
        card.name.toLowerCase().includes(searchTerm) ||
        card.description.toLowerCase().includes(searchTerm) ||
        searchTerm.includes("atm") ||
        searchTerm.includes("트래블카드") ||
        searchTerm.includes("트래블로그")
      ) {
        allResults.push({
          id: `currency-card-${card.id}`,
          name: card.name.replace("\n", " "),
          description: card.description,
          type: "currency",
          category: "트래블카드/ATM"
        });
      }
    });

    EXCHANGE_TIPS.forEach((tip, idx) => {
      if (
        tip.toLowerCase().includes(searchTerm) ||
        searchTerm.includes("환전") ||
        searchTerm.includes("환율")
      ) {
        allResults.push({
          id: `currency-tip-${idx}`,
          name: "환전 팁",
          description: tip,
          type: "currency",
          category: "환전 팁"
        });
      }
    });

    AIRPORT_SECTIONS.forEach((section) => {
      section.items.forEach((item, itemIndex) => {
        if (
          item.title.toLowerCase().includes(searchTerm) ||
          item.content.toLowerCase().includes(searchTerm) ||
          section.title.toLowerCase().includes(searchTerm) ||
          searchTerm.includes("공항") ||
          searchTerm.includes("입국")
        ) {
          allResults.push({
            id: `airport-${section.id}-${itemIndex}`,
            name: item.title,
            description: item.content.substring(0, 100) + (item.content.length > 100 ? "..." : ""),
            type: "airport",
            category: section.title,
            sectionId: section.id,
            itemIndex: itemIndex
          });
        }
      });
    });

    // Search database community posts (커뮤니티 게시글)
    const communityPosts = communityPostsData?.posts || [];
    communityPosts.forEach((post: any) => {
      const title = post.title || "";
      const content = post.content || "";
      const category = post.category || "";
      
      // Strip HTML tags for search
      const plainContent = content.replace(/<[^>]*>/g, "");
      
      if (
        title.toLowerCase().includes(searchTerm) ||
        plainContent.toLowerCase().includes(searchTerm)
      ) {
        const categoryLabels: Record<string, string> = {
          "free": "자유게시판",
          "travel": "여행정보",
          "shopping": "쇼핑정보",
          "living": "생활정보",
          "recommend": "추천업소",
          "sports": "스포츠/취미",
          "learning": "학습",
          "festival": "축제/이벤트",
          "realestate": "부동산",
          "community": "커뮤니티",
          "nightlife": "유흥정보",
          "companion": "동행/모임",
          "fleamarket": "다낭 당근마트",
          "qna": "묻고답하기"
        };
        allResults.push({
          id: `community-${post.id}`,
          name: title,
          description: plainContent.substring(0, 100) + (plainContent.length > 100 ? "..." : ""),
          type: "community",
          category: categoryLabels[category] || category,
          categoryKey: category, // 원본 카테고리 키 저장
          postNumber: post.postNumber
        });
      }
    });

    // Search database announcements (공지사항)
    const announcements = announcementsData?.announcements || [];
    announcements.forEach((announcement: any) => {
      const title = announcement.title || "";
      const content = announcement.content || "";
      
      const plainContent = content.replace(/<[^>]*>/g, "");
      
      if (
        title.toLowerCase().includes(searchTerm) ||
        plainContent.toLowerCase().includes(searchTerm)
      ) {
        allResults.push({
          id: `announcement-${announcement.id}`,
          name: title,
          description: plainContent.substring(0, 100) + (plainContent.length > 100 ? "..." : ""),
          type: "announcement",
          category: "공지사항"
        });
      }
    });

    // Search database news articles (뉴스)
    const newsArticles = newsData?.articles || [];
    newsArticles.forEach((article: any) => {
      const title = article.title || "";
      const content = article.content || "";
      const summary = article.summary || "";
      
      const plainContent = content.replace(/<[^>]*>/g, "");
      
      if (
        title.toLowerCase().includes(searchTerm) ||
        plainContent.toLowerCase().includes(searchTerm) ||
        summary.toLowerCase().includes(searchTerm)
      ) {
        allResults.push({
          id: `news-${article.id}`,
          name: title,
          description: summary || (plainContent.substring(0, 100) + (plainContent.length > 100 ? "..." : "")),
          type: "news",
          category: "다낭 뉴스"
        });
      }
    });

    // Search database embassy notices (대사관 공지)
    const embassyNotices = embassyData?.notices || [];
    embassyNotices.forEach((notice: any) => {
      const title = notice.title || "";
      const content = notice.content || "";
      
      const plainContent = content.replace(/<[^>]*>/g, "");
      
      if (
        title.toLowerCase().includes(searchTerm) ||
        plainContent.toLowerCase().includes(searchTerm) ||
        searchTerm.includes("대사관") ||
        searchTerm.includes("영사관")
      ) {
        allResults.push({
          id: `embassy-${notice.id}`,
          name: title,
          description: plainContent.substring(0, 100) + (plainContent.length > 100 ? "..." : ""),
          type: "embassy",
          category: "대사관 공지"
        });
      }
    });

    return allResults.slice(0, 50);
  }, [query, approvedBusinesses, premiumGuidesData, communityPostsData, announcementsData, newsData, embassyData]);

  const popularSearches = ["해변", "커피", "마사지", "쌀국수", "미슐랭", "환전", "그랩"];

  const handleResultClick = (result: SearchResult) => {
    if (result.type === "spot") {
      setLocation(`/spots/${result.id}`);
    } else if (result.type === "place") {
      // Handle database business IDs (business-{id} format)
      if (result.id.startsWith("business-")) {
        const businessId = result.id.replace("business-", "");
        setLocation(`/places?business=${businessId}`);
      } else {
        setLocation(`/places/${result.id}`);
      }
    } else if (result.type === "tip" && result.sectionId) {
      setLocation(`/travel-tips?section=${result.sectionId}&item=${result.itemIndex}`);
    } else if (result.type === "premium") {
      // Handle database premium guides (premium-guide-{id} format)
      if (result.id.startsWith("premium-guide-")) {
        const guideId = result.id.replace("premium-guide-", "");
        setLocation(`/premium/${guideId}`);
      } else if (result.sectionId) {
        setLocation(`/premium?category=${result.sectionId}&item=${result.itemIndex}`);
      }
    } else if (result.type === "currency") {
      setLocation("/currency");
    } else if (result.type === "airport" && result.sectionId) {
      setLocation(`/airport?section=${result.sectionId}`);
    } else if (result.type === "community") {
      // Handle community posts - use postNumber and categoryKey for URL
      if (result.postNumber && result.categoryKey) {
        setLocation(`/community/${result.categoryKey}/${result.postNumber}`);
      }
    } else if (result.type === "announcement") {
      const announcementId = result.id.replace("announcement-", "");
      setLocation(`/announcements/${announcementId}`);
    } else if (result.type === "news") {
      const newsId = result.id.replace("news-", "");
      setLocation(`/news/${newsId}`);
    } else if (result.type === "embassy") {
      const embassyId = result.id.replace("embassy-", "");
      setLocation(`/embassy/${embassyId}`);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "spot":
        return <MapPin className="w-5 h-5" style={{ color: primaryColor }} />;
      case "place":
        return <Building2 className="w-5 h-5" style={{ color: primaryColor }} />;
      case "tip":
        return <Lightbulb className="w-5 h-5" style={{ color: "#F59E0B" }} />;
      case "premium":
        return <Crown className="w-5 h-5" style={{ color: "#8B5CF6" }} />;
      case "currency":
        return <Banknote className="w-5 h-5" style={{ color: "#10B981" }} />;
      case "airport":
        return <Plane className="w-5 h-5" style={{ color: "#3B82F6" }} />;
      case "community":
        return <MessageSquare className="w-5 h-5" style={{ color: "#EC4899" }} />;
      case "announcement":
        return <Bell className="w-5 h-5" style={{ color: "#EF4444" }} />;
      case "news":
        return <Newspaper className="w-5 h-5" style={{ color: "#6366F1" }} />;
      case "embassy":
        return <Building className="w-5 h-5" style={{ color: "#14B8A6" }} />;
      default:
        return <MapPin className="w-5 h-5" style={{ color: primaryColor }} />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "spot":
        return "관광지";
      case "place":
        return "핫플레이스";
      case "tip":
        return "여행팁";
      case "premium":
        return "프리미엄";
      case "currency":
        return "환전";
      case "airport":
        return "공항";
      case "community":
        return "커뮤니티";
      case "announcement":
        return "공지";
      case "news":
        return "뉴스";
      case "embassy":
        return "대사관";
      default:
        return "";
    }
  };

  const getTypeBgColor = (type: string) => {
    switch (type) {
      case "spot":
        return primaryColor;
      case "place":
        return primaryColor;
      case "tip":
        return "#F59E0B";
      case "premium":
        return "#8B5CF6";
      case "currency":
        return "#10B981";
      case "airport":
        return "#3B82F6";
      case "community":
        return "#EC4899";
      case "announcement":
        return "#EF4444";
      case "news":
        return "#6366F1";
      case "embassy":
        return "#14B8A6";
      default:
        return primaryColor;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="검색"
        subtitle="관광지, 맛집, 여행팁, 프리미엄 정보 검색"
        icon={SearchIcon}
      />

      <div className="px-4 py-3 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244]">
        <div className="relative max-w-lg lg:max-w-4xl mx-auto">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
          <Input
            type="text"
            placeholder="관광지, 맛집, 여행팁 검색..."
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            className="pl-10 pr-10 h-12 rounded-xl border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#353739]"
            data-testid="input-search"
          />
          {query && (
            <button
              onClick={() => updateQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              data-testid="button-clear"
            >
              <X className="w-5 h-5 text-[#999999]" />
            </button>
          )}
        </div>
      </div>

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {!query.trim() ? (
          <>
            <h3 className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-3">
              인기 검색어
            </h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {popularSearches.map((term, idx) => (
                <button
                  key={idx}
                  onClick={() => updateQuery(term)}
                  className="px-4 py-2 rounded-full text-sm font-medium"
                  style={{ 
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor
                  }}
                  data-testid={`popular-${idx}`}
                >
                  {term}
                </button>
              ))}
            </div>

            <h3 className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB] mb-3">
              바로가기
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/spots">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                  <MapPin className="w-6 h-6 mb-2" style={{ color: primaryColor }} />
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">관광지</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">인기 명소 보기</p>
                </div>
              </Link>
              <Link href="/places">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                  <Building2 className="w-6 h-6 mb-2" style={{ color: primaryColor }} />
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">맛집/장소</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">추천 업소 보기</p>
                </div>
              </Link>
              <Link href="/travel-tips">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                  <Lightbulb className="w-6 h-6 mb-2" style={{ color: "#F59E0B" }} />
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">여행팁</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">유용한 정보</p>
                </div>
              </Link>
              <Link href="/premium">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                  <Crown className="w-6 h-6 mb-2" style={{ color: "#8B5CF6" }} />
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">프리미엄</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">상세 가이드</p>
                </div>
              </Link>
            </div>
          </>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="no-results">
            <SearchIcon className="w-12 h-12 text-[#999999] mb-4" />
            <h2 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
              검색 결과가 없어요
            </h2>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
              다른 검색어를 입력해보세요
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
              {results.length}개 결과
            </p>
            {results.map((result) => (
              <div
                key={result.id}
                onClick={() => handleResultClick(result)}
                className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow"
                data-testid={`result-${result.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${getTypeBgColor(result.type)}15` }}
                >
                  {getTypeIcon(result.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                    {result.name}
                  </h3>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB] line-clamp-2">
                    {result.description}
                  </p>
                  <span 
                    className="inline-block text-xs px-2 py-0.5 rounded-full text-white mt-1"
                    style={{ backgroundColor: getTypeBgColor(result.type) }}
                  >
                    {getTypeLabel(result.type)} · {result.category}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#999999] flex-shrink-0" />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
