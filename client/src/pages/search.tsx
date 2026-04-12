import { useState, useMemo, useEffect } from "react";
import { Search as SearchIcon, MapPin, Building2, X, Lightbulb, Crown, ChevronRight, Banknote, Plane, MessageSquare, Bell, Newspaper, Building } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import LoginRequired from "@/pages/login-required";
import spotsData from "@/data/spots.json";
import travelTipsData from "@/data/travel-tips.json";
import premiumData from "@/data/premium-data.json";
import { EXCHANGE_LOCATIONS, TRAVEL_CARDS, EXCHANGE_TIPS } from "@/lib/currency-data";
import { AIRPORT_SECTIONS } from "@/lib/airport-data";
import { convertKakaoEmoticons } from "@/lib/kakao-emoticons";

interface SearchResult {
  id: string;
  name: string;
  description: string;
  type: "spot" | "place" | "tip" | "premium" | "currency" | "airport" | "community" | "announcement" | "news" | "embassy";
  category?: string;
  categoryKey?: string;
  sectionId?: string;
  itemIndex?: number;
  postNumber?: number;
}

export default function Search() {
  const { primaryColor } = useTheme();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  
  const initialQuery = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return params.get("q") || "";
  }, []);
  
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);
  
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const urlQuery = params.get("q") || "";
    if (urlQuery !== query) {
      setQuery(urlQuery);
    }
  }, [searchString]);
  
  // Server-side search for database content
  const { data: serverResults, isLoading: isServerLoading } = useQuery<{ results: SearchResult[]; total: number }>({
    queryKey: ["/api/search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
        return { results: [], total: 0 };
      }
      const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}&limit=30`);
      return response.json();
    },
    enabled: debouncedQuery.length >= 2,
  });
  
  const updateQuery = (newQuery: string) => {
    setQuery(newQuery);
    if (newQuery.trim()) {
      window.history.replaceState(null, "", `/search?q=${encodeURIComponent(newQuery)}`);
    } else {
      window.history.replaceState(null, "", "/search");
    }
  };

  // Combine server results with static data search (spots, tips, premium-data.json, currency, airport)
  const results = useMemo(() => {
    if (!query.trim()) return [];

    const searchTerm = query.toLowerCase();
    const allResults: SearchResult[] = [];

    // Search static spots data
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

    // Search static travel tips data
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

    // Search static premium-data.json
    premiumData.categories.forEach((category) => {
      if (category.items && Array.isArray(category.items)) {
        category.items.forEach((item: any, itemIndex: number) => {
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

    // Search static currency data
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

    // Search static airport data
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

    // Combine with server results (database content)
    const serverData = serverResults?.results || [];
    const combined = [...allResults, ...serverData];
    
    // Remove duplicates by id
    const seen = new Set<string>();
    const unique = combined.filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });

    return unique.slice(0, 50);
  }, [query, serverResults]);

  const popularSearches = ["해변", "커피", "마사지", "쌀국수", "미슐랭", "환전", "그랩"];

  const handleResultClick = (result: SearchResult) => {
    if (result.type === "spot") {
      setLocation(`/spots/${result.id}`);
    } else if (result.type === "place") {
      if ((result as any).shortId) {
        setLocation(`/places/${(result as any).shortId}`);
      } else if (result.id.startsWith("business-")) {
        const businessId = result.id.replace("business-", "");
        setLocation(`/places?business=${businessId}`);
      } else {
        setLocation(`/places/${result.id}`);
      }
    } else if (result.type === "tip" && result.sectionId) {
      setLocation(`/travel-tips?section=${result.sectionId}&item=${result.itemIndex}`);
    } else if (result.type === "premium") {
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
        return "여행도우미";
      case "premium":
        return "공지/뉴스/게시판";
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

  if (!authLoading && !isAuthenticated) {
    return (
      <LoginRequired 
        title="로그인이 필요합니다"
        message="검색 기능을 이용하려면 로그인이 필요합니다."
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="검색"
        subtitle="관광지, 맛집, 여행정보 검색"
        icon={SearchIcon}
      />

      <div className="px-4 py-3 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244]">
        <div className="relative max-w-lg lg:max-w-4xl mx-auto">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
          <Input
            type="text"
            placeholder="관광지, 맛집, 여행정보 검색..."
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            className="pl-10 pr-10 h-11 bg-[#F8F9FA] dark:bg-[#1A1A1A] border-[#E0E0E0] dark:border-[#404244] rounded-xl"
            data-testid="search-input"
          />
          {query && (
            <button
              onClick={() => updateQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
              data-testid="clear-search"
            >
              <X className="w-4 h-4 text-[#999999]" />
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
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">여행도우미</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">유용한 정보</p>
                </div>
              </Link>
              <Link href="/premium">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                  <Bell className="w-6 h-6 mb-2" style={{ color: "#6366F1" }} />
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">공지/뉴스/게시판</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">공지·뉴스·정보게시판</p>
                </div>
              </Link>
            </div>
          </>
        ) : isServerLoading && results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mb-4" style={{ borderColor: primaryColor, borderTopColor: 'transparent' }} />
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">검색 중...</p>
          </div>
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
                    {convertKakaoEmoticons(result.description)}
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
