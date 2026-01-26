import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { RestaurantCard } from "@/components/restaurant-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { Restaurant } from "@shared/schema";

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
}

export default function Restaurants() {
  const { toast } = useToast();
  const { user } = useAuth();
  
  // 초기화 여부를 추적하는 ref - 데이터 손실 방지
  const initializedRef = useRef(false);

  const { data: restaurants, isLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/restaurants"],
  });

  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  
  // user.id가 변경되면 localStorage에서 데이터 로드
  useEffect(() => {
    if (!user?.id) return;
    const saved = localStorage.getItem(`savedItems_${user.id}`);
    if (saved) {
      setSavedItems(JSON.parse(saved));
    }
    initializedRef.current = true;
  }, [user?.id]);

  // savedItems 변경시 localStorage에 저장 (초기화 후에만)
  useEffect(() => {
    if (user?.id && initializedRef.current) {
      localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(savedItems));
    }
  }, [savedItems, user?.id]);

  const handleBookmark = (id: string) => {
    const restaurant = restaurants?.find(r => r.id === id);
    if (!restaurant) return;

    const exists = savedItems.some(item => item.id === id && item.type === 'restaurant');
    
    if (exists) {
      setSavedItems(prev => prev.filter(item => !(item.id === id && item.type === 'restaurant')));
      toast({
        title: "북마크 삭제됨",
        description: "내 리스트에서 삭제되었습니다.",
      });
    } else {
      setSavedItems(prev => [...prev, {
        id: restaurant.id,
        name: restaurant.nameKo,
        type: 'restaurant',
        image: restaurant.imageUrl,
        category: restaurant.cuisine,
      }]);
      toast({
        title: "북마크 추가됨",
        description: "내 리스트에서 저장된 장소를 확인하세요.",
      });
    }
  };

  const isBookmarked = (id: string) => savedItems.some(item => item.id === id && item.type === 'restaurant');

  return (
    <main className="min-h-screen">
      <section className="py-8 lg:py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2" data-testid="text-restaurants-title">
            맛집
          </h1>
          <p className="text-muted-foreground">
            현지인도 인정한 다낭 맛집 리스트
          </p>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : restaurants && restaurants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onBookmark={handleBookmark}
                  isBookmarked={isBookmarked(restaurant.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">등록된 맛집이 없습니다.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
