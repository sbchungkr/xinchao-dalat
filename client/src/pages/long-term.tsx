import { useState } from "react";
import { 
  Crown, ChevronUp, ChevronDown, ChevronRight, ExternalLink,
  Home, Compass, Navigation, Calendar, Cloud, MapPin, Sun, Coffee,
  PlusCircle, CreditCard, Wifi, ShoppingCart, Wrench, ShoppingBag,
  Scissors, Truck, Activity, Star, Music, Heart, FileText, File,
  Key, Briefcase, Shield, BookOpen, MessageCircle, Package, Users, UserCheck, Grid, Map,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";
import premiumData from "@/data/premium-data.json";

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
  const [selectedSection, setSelectedSection] = useState<SectionType>("all");
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const categories = premiumData.categories as Category[];
  const sectionFilters = premiumData.sectionFilters;

  const filteredCategories = selectedSection === "all"
    ? categories
    : categories.filter(cat => cat.section === selectedSection);

  const toggleCategory = (id: string) => {
    setExpandedCategory(expandedCategory === id ? null : id);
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
        <div>
          <h1 className="text-lg font-bold text-white" data-testid="text-page-title">
            프리미엄 정보/ 장기 거주자용 정보
          </h1>
          <p className="text-xs text-white/80">프리미엄 정보/장기체류 정보</p>
        </div>
      </header>

      {/* Premium Banner */}
      <div className="bg-white dark:bg-[#1A1A1A] p-3 md:p-4">
        <div 
          className="flex items-center gap-3 p-3 rounded-2xl"
          style={{ backgroundColor: primaryColor }}
        >
          <Crown className="w-6 h-6 text-white" />
          <div className="flex-1">
            <span className="text-base font-bold text-white block">프리미엄/장기거주자용 정보</span>
            <span className="text-xs text-white/90">다낭 현지 생활의 모든 정보를 한눈에</span>
          </div>
        </div>
      </div>

      {/* Section Filters */}
      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#333333]">
        <div className="flex flex-wrap gap-1 p-2 px-3">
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
      <main className="p-4 max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:flex-wrap gap-2 md:gap-3">
          {filteredCategories.map((category) => {
            const isExpanded = expandedCategory === category.id;
            const CategoryIcon = getIcon(category.icon);

            return (
              <div
                key={category.id}
                className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm w-full md:w-[calc(50%-0.375rem)]"
                data-testid={`category-${category.id}`}
              >
                {/* Category Header */}
                <div 
                  className="flex items-center gap-2 p-3 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                  onClick={() => toggleCategory(category.id)}
                >
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${primaryColor}15` }}
                  >
                    <CategoryIcon 
                      className="w-5 h-5" 
                      style={{ color: primaryColor }} 
                    />
                  </div>
                  <div className="flex-1 flex items-center gap-2 flex-wrap min-w-0">
                    <span className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {category.title}
                    </span>
                    {category.isPremium && (
                      <span 
                        className="px-2 py-0.5 rounded-lg text-[10px] font-semibold text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        프리미엄
                      </span>
                    )}
                  </div>
                  <div className="mr-1">
                    <span className="text-xs text-[#666666] dark:text-[#888888]">
                      {category.items.length}개
                    </span>
                  </div>
                  <span className="text-[#999999]">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </span>
                </div>

                {/* Items Container */}
                {isExpanded && (
                  <div className="border-t border-[#F0F0F0] dark:border-[#333333]">
                    {category.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className={`flex items-center p-3 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors ${
                          itemIndex < category.items.length - 1 ? 'border-b border-[#F0F0F0] dark:border-[#333333]' : ''
                        }`}
                        onClick={item.link ? () => handleLinkPress(item.link!) : undefined}
                        data-testid={`item-${category.id}-${itemIndex}`}
                      >
                        <div className="flex-1">
                          <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] block mb-0.5">
                            {item.title}
                          </span>
                          <span className="text-xs text-[#666666] dark:text-[#888888] leading-4 whitespace-pre-line">
                            {item.description}
                          </span>
                        </div>
                        {item.link ? (
                          <ExternalLink className="w-4 h-4 flex-shrink-0 ml-2" style={{ color: primaryColor }} />
                        ) : (
                          <ChevronRight className="w-4 h-4 flex-shrink-0 ml-2 text-[#CCCCCC]" />
                        )}
                      </div>
                    ))}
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
