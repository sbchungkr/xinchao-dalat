import { useState, useMemo } from "react";
import { Search as SearchIcon, MapPin, Building2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Link } from "wouter";
import spotsData from "@/data/spots.json";
import placesData from "@/data/places.json";

interface SearchResult {
  id: string;
  name: string;
  description: string;
  type: "spot" | "place";
  category?: string;
}

export default function Search() {
  const { primaryColor } = useTheme();
  const [query, setQuery] = useState("");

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

    placesData.places.forEach((place) => {
      if (
        place.name.toLowerCase().includes(searchTerm) ||
        place.description.toLowerCase().includes(searchTerm) ||
        place.category.toLowerCase().includes(searchTerm)
      ) {
        allResults.push({
          id: place.id,
          name: place.name,
          description: place.description,
          type: "place",
          category: place.category
        });
      }
    });

    return allResults.slice(0, 20);
  }, [query]);

  const popularSearches = ["해변", "커피", "마사지", "쌀국수", "야시장"];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="검색"
        subtitle="관광지, 맛집, 장소 검색"
        icon={SearchIcon}
      />

      <div className="px-4 py-3 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244]">
        <div className="relative max-w-lg lg:max-w-4xl mx-auto">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999999]" />
          <Input
            type="text"
            placeholder="관광지, 맛집, 장소 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 pr-10 h-12 rounded-xl border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#353739]"
            data-testid="input-search"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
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
                  onClick={() => setQuery(term)}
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
                className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-center gap-3"
                data-testid={`result-${result.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  {result.type === "spot" ? (
                    <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                  ) : (
                    <Building2 className="w-5 h-5" style={{ color: primaryColor }} />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {result.name}
                  </h3>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB] line-clamp-1">
                    {result.description}
                  </p>
                  <span 
                    className="inline-block text-xs px-2 py-0.5 rounded-full text-white mt-1"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {result.type === "spot" ? "관광지" : "맛집"} · {result.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
