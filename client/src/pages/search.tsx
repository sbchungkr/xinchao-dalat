import { useState, useMemo } from "react";
import { Search as SearchIcon, MapPin, Utensils, X } from "lucide-react";
import { Input } from "@/components/ui/input";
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

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3" data-testid="text-page-title">
            검색
          </h1>
          <div className="relative">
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
                data-testid="button-clear-search"
              >
                <X className="w-5 h-5 text-[#999999]" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        {!query.trim() ? (
          <div className="text-center py-12" data-testid="search-placeholder">
            <div className="w-16 h-16 bg-[#5DBDBD]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <SearchIcon className="w-8 h-8 text-[#5DBDBD]" />
            </div>
            <p className="text-[#666666] dark:text-[#BBBBBB]">
              찾고 싶은 장소를 검색해보세요
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12" data-testid="no-results">
            <p className="text-[#666666] dark:text-[#BBBBBB]">
              "{query}"에 대한 검색 결과가 없어요
            </p>
          </div>
        ) : (
          <div className="space-y-3" data-testid="search-results">
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-2">
              {results.length}개의 결과
            </p>
            {results.map((item) => (
              <Link 
                key={`${item.type}-${item.id}`}
                href={item.type === "spot" ? `/spots/${item.id}` : `/places/${item.id}`}
              >
                <div 
                  className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-start gap-3 cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`result-${item.type}-${item.id}`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    item.type === "spot" ? "bg-[#FF6B6B]/10" : "bg-[#FF9800]/10"
                  }`}>
                    {item.type === "spot" ? (
                      <MapPin className="w-5 h-5 text-[#FF6B6B]" />
                    ) : (
                      <Utensils className="w-5 h-5 text-[#FF9800]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#666666] dark:text-[#BBBBBB] line-clamp-1">
                      {item.description}
                    </p>
                    {item.category && (
                      <span className="inline-block mt-1 text-xs bg-[#F0F0F0] dark:bg-[#404244] text-[#666666] dark:text-[#BBBBBB] px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
