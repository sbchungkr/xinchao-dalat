import { useState, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import { MessageCircle, X, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import premiumData from "@/data/premium-data.json";

// 원본 이미지 (모달용)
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

// 썸네일 이미지 (카드 목록용 - 상단 30% 한국어 부분만)
const communicationCardThumbnails: Record<string, string> = {
  "batch_전신_마사지_해주세요_1768048947512.jpg": new URL("@assets/batch_전신_마사지_해주세요_1768048947512_thumb.jpg", import.meta.url).href,
  "batch_발_마사지만_받을게요_1768048947510.jpg": new URL("@assets/batch_발_마사지만_받을게요_1768048947510_thumb.jpg", import.meta.url).href,
  "batch_오일_마사지로_해주세요_1768048947511.jpg": new URL("@assets/batch_오일_마사지로_해주세요_1768048947511_thumb.jpg", import.meta.url).href,
  "batch_건식마사지로_해주세요_1768048947509.jpg": new URL("@assets/batch_건식마사지로_해주세요_1768048947509_thumb.jpg", import.meta.url).href,
  "batch_조금_더_세게_해주세요_1768048947512.jpg": new URL("@assets/batch_조금_더_세게_해주세요_1768048947512_thumb.jpg", import.meta.url).href,
  "batch_세게하지_말아주세요_1768048947510.jpg": new URL("@assets/batch_세게하지_말아주세요_1768048947510_thumb.jpg", import.meta.url).href,
  "batch_천천히_해주세요_1768048947512.jpg": new URL("@assets/batch_천천히_해주세요_1768048947512_thumb.jpg", import.meta.url).href,
  "batch_여기_아파요_1768048947511.jpg": new URL("@assets/batch_여기_아파요_1768048947511_thumb.jpg", import.meta.url).href,
  "batch_어깨가_아파요_1768048947511.jpg": new URL("@assets/batch_어깨가_아파요_1768048947511_thumb.jpg", import.meta.url).href,
  "batch_허리가_아파요_1768048947513.jpg": new URL("@assets/batch_허리가_아파요_1768048947513_thumb.jpg", import.meta.url).href,
  "batch_이쪽은_하지_마세요_1768048947512.jpg": new URL("@assets/batch_이쪽은_하지_마세요_1768048947512_thumb.jpg", import.meta.url).href,
  "batch_더이상_아프게_하지마세요_1768048947509.jpg": new URL("@assets/batch_더이상_아프게_하지마세요_1768048947509_thumb.jpg", import.meta.url).href,
  "batch_얼굴_아래로_눕나요_1768048947511.jpg": new URL("@assets/batch_얼굴_아래로_눕나요_1768048947511_thumb.jpg", import.meta.url).href,
  "batch_물온도가_너무_뜨거워요_1768048947510.jpg": new URL("@assets/batch_물온도가_너무_뜨거워요_1768048947510_thumb.jpg", import.meta.url).href,
  "batch_수건좀_주세요_1768048947510.jpg": new URL("@assets/batch_수건좀_주세요_1768048947510_thumb.jpg", import.meta.url).href,
  "batch_샤워할_수_있나요_1768048947510.jpg": new URL("@assets/batch_샤워할_수_있나요_1768048947510_thumb.jpg", import.meta.url).href,
  "batch_카드결제_되나요_1768048947512.jpg": new URL("@assets/batch_카드결제_되나요_1768048947512_thumb.jpg", import.meta.url).href,
  "batch_현금으로_결제할께요_1768048947508.jpg": new URL("@assets/batch_현금으로_결제할께요_1768048947508_thumb.jpg", import.meta.url).href,
  "batch_팁은_얼마인가요_1768048947513.jpg": new URL("@assets/batch_팁은_얼마인가요_1768048947513_thumb.jpg", import.meta.url).href,
  "batch_너무_좋아요,_감사합니다_1768048947509.jpg": new URL("@assets/batch_너무_좋아요,_감사합니다_1768048947509_thumb.jpg", import.meta.url).href,
  "batch_블랙커피_하나_주세요_1768049445934.jpg": new URL("@assets/batch_블랙커피_하나_주세요_1768049445934_thumb.jpg", import.meta.url).href,
  "batch_연유커피_하나_주세요_1768049445936.jpg": new URL("@assets/batch_연유커피_하나_주세요_1768049445936_thumb.jpg", import.meta.url).href,
  "batch_얼음_없이_주세요_1768049445936.jpg": new URL("@assets/batch_얼음_없이_주세요_1768049445936_thumb.jpg", import.meta.url).href,
  "batch_설탕_넣지_말아주세요_1768049445935.jpg": new URL("@assets/batch_설탕_넣지_말아주세요_1768049445935_thumb.jpg", import.meta.url).href,
  "batch_덜달게_해주세요_1768049445933.jpg": new URL("@assets/batch_덜달게_해주세요_1768049445933_thumb.jpg", import.meta.url).href,
  "batch_물좀_주세요_1768049445934.jpg": new URL("@assets/batch_물좀_주세요_1768049445934_thumb.jpg", import.meta.url).href,
  "batch_이거랑_같은걸로_주세요_1768049445937.jpg": new URL("@assets/batch_이거랑_같은걸로_주세요_1768049445937_thumb.jpg", import.meta.url).href,
  "batch_추천해주세요_1768049445937.jpg": new URL("@assets/batch_추천해주세요_1768049445937_thumb.jpg", import.meta.url).href,
  "batch_wifi_비밀번호가_뭐예요_1768049445932.jpg": new URL("@assets/batch_wifi_비밀번호가_뭐예요_1768049445932_thumb.jpg", import.meta.url).href,
  "batch_화장실_어디에_있어요_1768049445938.jpg": new URL("@assets/batch_화장실_어디에_있어요_1768049445938_thumb.jpg", import.meta.url).href,
  "batch_카드_결제_되나요_1768049445938.jpg": new URL("@assets/batch_카드_결제_되나요_1768049445938_thumb.jpg", import.meta.url).href,
  "batch_계산할게요_1768049445933.jpg": new URL("@assets/batch_계산할게요_1768049445933_thumb.jpg", import.meta.url).href,
  "batch_예약했어요_1768049511201.jpg": new URL("@assets/batch_예약했어요_1768049511201_thumb.jpg", import.meta.url).href,
  "batch_지금_주문할게요_1768049511203.jpg": new URL("@assets/batch_지금_주문할게요_1768049511203_thumb.jpg", import.meta.url).href,
  "batch_이거_하나_주세요_1768049511202.jpg": new URL("@assets/batch_이거_하나_주세요_1768049511202_thumb.jpg", import.meta.url).href,
  "batch_추천메뉴_뭐예요_1768049511203.jpg": new URL("@assets/batch_추천메뉴_뭐예요_1768049511203_thumb.jpg", import.meta.url).href,
  "batch_고수_빼주세요_1768049511190.jpg": new URL("@assets/batch_고수_빼주세요_1768049511190_thumb.jpg", import.meta.url).href,
  "batch_덜_맵게_해주세요_1768049511191.jpg": new URL("@assets/batch_덜_맵게_해주세요_1768049511191_thumb.jpg", import.meta.url).href,
  "batch_물_좀_주세요_1768049511192.jpg": new URL("@assets/batch_물_좀_주세요_1768049511192_thumb.jpg", import.meta.url).href,
  "batch_따뜻한_물주세요_1768049511191.jpg": new URL("@assets/batch_따뜻한_물주세요_1768049511191_thumb.jpg", import.meta.url).href,
  "batch_제가_주문한게_아니에요_1768049511202.jpg": new URL("@assets/batch_제가_주문한게_아니에요_1768049511202_thumb.jpg", import.meta.url).href,
  "batch_포장해주세요_1768049511204.jpg": new URL("@assets/batch_포장해주세요_1768049511204_thumb.jpg", import.meta.url).href,
  "batch_카드결제되나요_1768049511204.jpg": new URL("@assets/batch_카드결제되나요_1768049511204_thumb.jpg", import.meta.url).href,
  "batch_계산_할게요_1768049511189.jpg": new URL("@assets/batch_계산_할게요_1768049511189_thumb.jpg", import.meta.url).href,
};

interface CommunicationCard {
  korean: string;
  vietnamese: string;
  image?: string;
}

interface CommunicationCategory {
  id: string;
  name: string;
  cardCategories?: string[];
  cards?: Record<string, CommunicationCard[]>;
}

export default function CommunicationCards() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  const primaryColor = "#5DBDBD";
  
  const [selectedFilter, setSelectedFilter] = useState<string>("");
  const [selectedCardImage, setSelectedCardImage] = useState<{ cards: CommunicationCard[]; index: number } | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  const communicationCategory = (premiumData as any)?.categories?.find(
    (cat: any) => cat.id === "communication-cards"
  ) as CommunicationCategory | undefined;
  
  useEffect(() => {
    if (communicationCategory?.cardCategories?.length && !selectedFilter) {
      setSelectedFilter(communicationCategory.cardCategories[0]);
    }
  }, [communicationCategory]);
  
  useEffect(() => {
    const loadFavorites = () => {
      try {
        const saved = localStorage.getItem('savedItems');
        if (saved) {
          const items = JSON.parse(saved);
          const ids = items
            .filter((item: any) => item.type === 'premium')
            .map((item: any) => item.id);
          setFavorites(ids);
        }
      } catch (e) {
        console.error('Error loading favorites:', e);
      }
    };
    loadFavorites();
  }, []);
  
  const toggleFavorite = (id: string, name: string) => {
    try {
      const saved = localStorage.getItem('savedItems');
      const items = saved ? JSON.parse(saved) : [];
      const existingIndex = items.findIndex((item: any) => item.id === id && item.type === 'premium');
      
      if (existingIndex >= 0) {
        items.splice(existingIndex, 1);
        setFavorites(prev => prev.filter(f => f !== id));
        toast({ title: "저장 목록에서 삭제되었습니다" });
      } else {
        items.push({ id, name, type: 'premium', savedAt: new Date().toISOString() });
        setFavorites(prev => [...prev, id]);
        toast({ title: "내 리스트에 저장되었습니다" });
      }
      
      localStorage.setItem('savedItems', JSON.stringify(items));
    } catch (e) {
      console.error('Error toggling favorite:', e);
    }
  };
  
  const handlePrevCard = () => {
    if (selectedCardImage && selectedCardImage.index > 0) {
      setSelectedCardImage({
        cards: selectedCardImage.cards,
        index: selectedCardImage.index - 1
      });
    }
  };
  
  const handleNextCard = () => {
    if (selectedCardImage && selectedCardImage.index < selectedCardImage.cards.length - 1) {
      setSelectedCardImage({
        cards: selectedCardImage.cards,
        index: selectedCardImage.index + 1
      });
    }
  };
  
  const cards = communicationCategory?.cards?.[selectedFilter] || [];
  
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="베트남어 소통카드"
        subtitle="여행 중 유용한 한국어-베트남어 소통카드"
        icon={MessageCircle}
        showBack
      />
      
      <main className="px-4 py-4 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" style={{ color: primaryColor }} />
            <h2 className="font-bold text-lg text-[#1A1A1A] dark:text-white">소통카드</h2>
          </div>
          <button
            onClick={() => toggleFavorite("communication-cards", "베트남어 소통카드")}
            className="w-8 h-8 rounded-full flex items-center justify-center border-0"
            style={{ backgroundColor: `${primaryColor}20` }}
            data-testid="button-favorite-communication"
          >
            <Heart 
              className={`w-4 h-4 ${favorites.includes("communication-cards") ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
              strokeWidth={1.5}
            />
          </button>
        </div>
        
        <div className="bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm overflow-hidden">
          <div className="px-3 py-3 overflow-x-auto border-b border-[#E0E0E0] dark:border-[#404244]">
            <div className="flex gap-2 w-max">
              {(communicationCategory?.cardCategories || []).map((cat: string) => {
                const catCards = communicationCategory?.cards?.[cat] || [];
                const isActive = selectedFilter === cat;
                const hasCards = catCards.length > 0;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedFilter(cat)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border-0 ${
                      isActive 
                        ? "text-white" 
                        : hasCards
                          ? "bg-[#F0F0F0] dark:bg-[#353739] text-[#666666] dark:text-[#BBBBBB]"
                          : "bg-[#F0F0F0] dark:bg-[#353739] text-[#AAAAAA] dark:text-[#666666]"
                    }`}
                    style={isActive ? { backgroundColor: primaryColor } : {}}
                    data-testid={`filter-comm-${cat}`}
                  >
                    {cat}
                    <span className={`text-xs ${isActive ? "text-white/80" : "text-[#999999]"}`}>
                      {catCards.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          
          <div className="p-3">
            {cards.length === 0 ? (
              <div className="text-center py-12 text-[#999999]">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">준비중입니다</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-2 gap-y-4">
                {cards.map((card: CommunicationCard, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCardImage({ cards, index: idx })}
                    className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl overflow-hidden text-left hover-elevate border border-[#BDBDBD] dark:border-[#5A5A5A]"
                    data-testid={`comm-card-${card.korean}`}
                  >
                    {card.image && communicationCardThumbnails[card.image] ? (
                      <img
                        src={communicationCardThumbnails[card.image]}
                        alt={card.korean}
                        loading="lazy"
                        decoding="async"
                        className="w-full aspect-[8/3] object-contain bg-[#F8F9FA] dark:bg-[#353739]"
                      />
                    ) : card.image && communicationCardImages[card.image] ? (
                      <img
                        src={communicationCardImages[card.image]}
                        alt={card.korean}
                        loading="lazy"
                        decoding="async"
                        className="w-full aspect-[8/3] object-contain object-top bg-[#F8F9FA] dark:bg-[#353739]"
                      />
                    ) : (
                      <div className="w-full aspect-[8/3] bg-[#E0E0E0] dark:bg-[#404244] flex items-center justify-center">
                        <MessageCircle className="w-8 h-8 text-[#999999]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      
      {selectedCardImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          onClick={() => setSelectedCardImage(null)}
        >
          <button
            onClick={() => setSelectedCardImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border-0"
            data-testid="button-close-card"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          
          {selectedCardImage.index > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrevCard();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border-0"
              data-testid="button-prev-card"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
          )}
          
          {selectedCardImage.index < selectedCardImage.cards.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNextCard();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border-0"
              data-testid="button-next-card"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          )}
          
          <div 
            className="max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const card = selectedCardImage.cards[selectedCardImage.index];
              return card.image && communicationCardImages[card.image] ? (
                <img
                  src={communicationCardImages[card.image]}
                  alt={card.korean}
                  className="w-full rounded-xl"
                />
              ) : (
                <div className="w-full aspect-[3/4] bg-[#2A2C2E] rounded-xl flex flex-col items-center justify-center p-6">
                  <p className="text-xl font-bold text-white mb-4">{card.korean}</p>
                  <p className="text-lg text-[#BBBBBB]">{card.vietnamese}</p>
                </div>
              );
            })()}
          </div>
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-white/10 text-white text-sm">
            {selectedCardImage.index + 1} / {selectedCardImage.cards.length}
          </div>
        </div>
      )}
    </div>
  );
}
