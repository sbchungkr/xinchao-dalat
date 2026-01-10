import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Crown, Heart, Play, ExternalLink, MessageCircle, MapPin, Utensils, Scissors } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useSearch, useLocation } from "wouter";
import premiumData from "@/data/premium-data.json";
import * as LucideIcons from "lucide-react";
import naverCafeIcon from "@assets/image_1767018577026.png";
import kakaoTalkIcon from "@assets/image_1767018483597.png";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
}

export default function Premium() {
  const { primaryColor } = useTheme();
  const searchString = useSearch();
  const [, navigate] = useLocation();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [restaurantFilters, setRestaurantFilters] = useState<Record<string, string>>({});
  const [showAllRestaurants, setShowAllRestaurants] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const categoryId = params.get("category");
    if (categoryId) {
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

  useEffect(() => {
    const saved = localStorage.getItem("savedItems");
    if (saved) {
      const items: SavedItem[] = JSON.parse(saved);
      const premiumIds = items
        .filter(item => item.type === "premium")
        .map(item => item.id);
      setFavorites(premiumIds);
    }
  }, []);

  const toggleFavorite = (categoryId: string, categoryTitle: string, linkType?: string) => {
    const saved = localStorage.getItem("savedItems");
    let items: SavedItem[] = saved ? JSON.parse(saved) : [];
    
    const exists = items.some(item => item.id === categoryId && item.type === "premium");
    
    if (exists) {
      items = items.filter(item => !(item.id === categoryId && item.type === "premium"));
      setFavorites(prev => prev.filter(id => id !== categoryId));
    } else {
      const newItem: any = {
        id: categoryId,
        name: categoryTitle,
        type: "premium"
      };
      if (linkType) {
        newItem.category = linkType;
      }
      items.push(newItem);
      setFavorites(prev => [...prev, categoryId]);
    }
    
    localStorage.setItem("savedItems", JSON.stringify(items));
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

  const filteredCategories = selectedFilter === "all" 
    ? premiumData.categories 
    : premiumData.categories.filter(cat => cat.section === selectedFilter);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="프리미엄 가이드"
        subtitle="다낭 여행 상세 정보"
        icon={Crown}
      />

      <div className="px-4 py-3 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] overflow-x-auto">
        <div className="grid grid-rows-2 grid-flow-col gap-2 justify-start w-max">
          {premiumData.sectionFilters.map((filter) => {
            const Icon = getIcon(filter.icon);
            const isSelected = selectedFilter === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  isSelected 
                    ? "text-white" 
                    : "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                }`}
                style={isSelected ? { backgroundColor: primaryColor } : {}}
                data-testid={`filter-${filter.id}`}
              >
                <Icon className="w-4 h-4" />
                {filter.title}
              </button>
            );
          })}
        </div>
      </div>

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        <div className="space-y-2">
          {filteredCategories.map((category) => {
            const Icon = getIcon(category.icon);
            const isExpanded = expandedCategories.includes(category.id);
            const isFavorite = favorites.includes(category.id);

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

                {isExpanded && category.items && !(category as any).isRestaurantList && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    {category.items.map((item: any, idx: number) => {
                      const itemId = `${category.id}-${idx}`;
                      const isItemExpanded = expandedItems.includes(itemId);
                      const linkType = (category as any).linkType;
                      const extractUrl = (desc: string) => {
                        const urlMatch = desc.match(/https?:\/\/[^\s]+/);
                        return urlMatch ? urlMatch[0] : null;
                      };
                      const itemUrl = extractUrl(item.description);
                      const descWithoutUrl = item.description.replace(/\nhttps?:\/\/[^\s]+/, '');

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
                        <button
                          key={idx}
                          onClick={() => toggleItem(itemId)}
                          className={`w-full text-left px-4 py-3 ${
                            idx < category.items!.length - 1 
                              ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                              : ""
                          }`}
                          data-testid={`item-${itemId}`}
                        >
                          <div className="flex items-center justify-between">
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
                            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-2 whitespace-pre-line">
                              {item.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
