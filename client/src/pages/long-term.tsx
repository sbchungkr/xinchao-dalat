import { useState, useEffect } from "react";
import { 
  Crown, ChevronUp, ChevronDown, ChevronRight, ExternalLink,
  Home, Compass, Navigation, Calendar, Cloud, MapPin, Sun, Coffee,
  PlusCircle, CreditCard, Wifi, ShoppingCart, Wrench, ShoppingBag,
  Scissors, Truck, Activity, Star, Music, Heart, FileText, File,
  Key, Briefcase, Shield, BookOpen, MessageCircle, Package, Users, UserCheck, Grid, Map,
  ArrowLeft, Play
} from "lucide-react";
import { Link, useSearch, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import premiumData from "@/data/premium-data.json";
import naverCafeIcon from "@assets/image_1767018577026.png";
import kakaoTalkIcon from "@assets/image_1767018483597.png";

interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
}

type SectionType = "all" | "travel" | "essential" | "leisure" | "longstay" | "info" | "community";

interface CategoryItem {
  title: string;
  description: string;
  link?: string;
}

interface Category {
  id: string;
  title: string;
  icon: string;
  items: CategoryItem[];
  isPremium?: boolean;
  section: SectionType;
  isSpecialLink?: boolean;
  linkTo?: string;
  linkType?: "youtube" | "naver" | "kakao";
}

const iconMap: Record<string, typeof Crown> = {
  "crown": Crown,
  "home": Home,
  "compass": Compass,
  "navigation": Navigation,
  "calendar": Calendar,
  "cloud": Cloud,
  "map-pin": MapPin,
  "sun": Sun,
  "coffee": Coffee,
  "plus-circle": PlusCircle,
  "credit-card": CreditCard,
  "wifi": Wifi,
  "shopping-cart": ShoppingCart,
  "tool": Wrench,
  "shopping-bag": ShoppingBag,
  "scissors": Scissors,
  "truck": Truck,
  "activity": Activity,
  "star": Star,
  "music": Music,
  "heart": Heart,
  "file-text": FileText,
  "file": File,
  "key": Key,
  "briefcase": Briefcase,
  "shield": Shield,
  "book-open": BookOpen,
  "message-circle": MessageCircle,
  "package": Package,
  "users": Users,
  "user-check": UserCheck,
  "grid": Grid,
  "map": Map,
};

const sectionIconMap: Record<string, typeof Grid> = {
  "grid": Grid,
  "map": Map,
  "home": Home,
  "heart": Heart,
  "briefcase": Briefcase,
  "book-open": BookOpen,
  "users": Users,
};

export default function LongTerm() {
  const { primaryColor } = useTheme();
  const searchString = useSearch();
  const [selectedSection, setSelectedSection] = useState<SectionType>("all");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  const categories = premiumData.categories as Category[];
  const sectionFilters = premiumData.sectionFilters;

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const sectionId = params.get("section");
    if (sectionId) {
      setExpandedCategory(sectionId);
      setTimeout(() => {
        const element = document.getElementById(`category-${sectionId}`);
        if (element) {
          const headerOffset = 80;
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

  const filteredCategories = selectedSection === "all"
    ? categories
    : categories.filter(cat => cat.section === selectedSection);

  const [, navigate] = useLocation();

  const toggleCategory = (id: string, category?: Category) => {
    if (category?.isSpecialLink && category?.linkTo) {
      navigate(category.linkTo);
      return;
    }
    setExpandedCategory(expandedCategory === id ? null : id);
    if (expandedCategory !== id) {
      setExpandedItems([]);
    }
  };

  const toggleItem = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const handleLinkPress = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getIcon = (iconName: string) => {
    return iconMap[iconName] || Grid;
  };

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      {/* Header */}
      <header 
        className="px-4 py-3 flex items-center gap-3"
        style={{ backgroundColor: primaryColor }}
      >
        <Link href="/">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-white hover:bg-white/20 rounded-full"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1 text-center">
          <h1 className="text-lg font-bold text-white flex items-center justify-center gap-1.5" data-testid="text-page-title">
            <Crown className="w-5 h-5" />
            프리미엄/장기 거주자용정보
          </h1>
          <p className="text-xs text-white/80">다낭 현지 생활의 모든 정보를 한눈에</p>
        </div>
        <div className="w-9" />
      </header>

      {/* Section Filters */}
      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#333333] overflow-x-auto">
        <div className="grid grid-rows-2 grid-flow-col gap-1 p-2 px-3 w-max min-w-full">
          {sectionFilters.map((filter) => {
            const isSelected = selectedSection === filter.id;
            const FilterIcon = sectionIconMap[filter.icon] || Grid;
            return (
              <button
                key={filter.id}
                className="px-3 py-1.5 rounded-full transition-opacity hover:opacity-80 flex items-center gap-1.5"
                style={{
                  backgroundColor: isSelected ? primaryColor : '#F0F0F0',
                }}
                onClick={() => setSelectedSection(filter.id as SectionType)}
                data-testid={`filter-${filter.id}`}
              >
                <FilterIcon 
                  className="w-3.5 h-3.5" 
                  style={{ color: isSelected ? '#FFFFFF' : '#666666' }}
                />
                <span
                  className="text-sm font-medium"
                  style={{ color: isSelected ? '#FFFFFF' : '#666666' }}
                >
                  {filter.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Cards */}
      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        <div className="space-y-2">
          {filteredCategories.map((category) => {
            const isExpanded = expandedCategory === category.id;
            const CategoryIcon = getIcon(category.icon);
            const isFavorite = favorites.includes(category.id);

            return (
              <div
                key={category.id}
                id={`category-${category.id}`}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
                data-testid={`category-${category.id}`}
              >
                {/* Category Header */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    onClick={() => toggleCategory(category.id, category)}
                    className="flex items-center gap-3 flex-1 text-left"
                    data-testid={`button-toggle-${category.id}`}
                  >
                    {category.linkType === "youtube" ? (
                      <div className="w-10 h-10 bg-[#FF0000] rounded-xl flex items-center justify-center">
                        <Play className="w-5 h-5 text-white fill-white" />
                      </div>
                    ) : category.linkType === "naver" ? (
                      <img src={naverCafeIcon} alt="Naver Cafe" className="w-10 h-10 rounded-xl object-cover" />
                    ) : category.linkType === "kakao" ? (
                      <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div 
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${primaryColor}15` }}
                      >
                        <CategoryIcon 
                          className="w-5 h-5" 
                          style={{ color: primaryColor }} 
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                          {category.title}
                        </h3>
                        {category.isPremium && (
                          <span 
                            className="px-2 py-0.5 rounded-lg text-[10px] font-semibold text-white"
                            style={{ backgroundColor: primaryColor }}
                          >
                            프리미엄
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => toggleFavorite(category.id, category.title, category.linkType)}
                    className="p-0.5"
                    data-testid={`button-favorite-${category.id}`}
                  >
                    <Heart 
                      className={`w-4 h-4 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
                      strokeWidth={1.5}
                    />
                  </button>
                  <button
                    onClick={() => toggleCategory(category.id)}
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

                {/* Items Container */}
                {isExpanded && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    {category.items.map((item, itemIndex) => {
                      const itemId = `${category.id}-${itemIndex}`;
                      const isItemExpanded = expandedItems.includes(itemId);
                      
                      return (
                        <button
                          key={itemIndex}
                          onClick={() => toggleItem(itemId)}
                          className={`w-full text-left px-4 py-3 ${
                            itemIndex < category.items.length - 1 
                              ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                              : ""
                          }`}
                          data-testid={`item-${category.id}-${itemIndex}`}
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
                            <div className="mt-2">
                              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] whitespace-pre-line">
                                {item.description}
                              </p>
                              {item.link && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleLinkPress(item.link!);
                                  }}
                                  className="mt-2 flex items-center gap-1 text-xs font-medium"
                                  style={{ color: primaryColor }}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  링크 열기
                                </button>
                              )}
                            </div>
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
