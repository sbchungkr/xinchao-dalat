import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { DestinationCard } from "@/components/destination-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { Destination } from "@shared/schema";

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
}

export default function Attractions() {
  const { toast } = useToast();
  const { user } = useAuth();
  
  // 초기화 여부를 추적하는 ref - 데이터 손실 방지
  const initializedRef = useRef(false);

  const { data: destinations, isLoading } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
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
    const destination = destinations?.find(d => d.id === id);
    if (!destination) return;

    const exists = savedItems.some(item => item.id === id && item.type === 'spot');
    
    if (exists) {
      setSavedItems(prev => prev.filter(item => !(item.id === id && item.type === 'spot')));
      toast({
        title: "북마크 삭제됨",
        description: "내 리스트에서 삭제되었습니다.",
      });
    } else {
      setSavedItems(prev => [...prev, {
        id: destination.id,
        name: destination.nameKo,
        type: 'spot',
        image: destination.imageUrl,
        category: '관광지',
      }]);
      toast({
        title: "북마크 추가됨",
        description: "내 리스트에서 저장된 장소를 확인하세요.",
      });
    }
  };

  const isBookmarked = (id: string) => savedItems.some(item => item.id === id && item.type === 'spot');

  return (
    <main className="min-h-screen">
      <section className="py-8 lg:py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2" data-testid="text-attractions-title">
            인기 명소
          </h1>
          <p className="text-muted-foreground">
            다낭에서 꼭 방문해야 할 추천 명소를 만나보세요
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
          ) : destinations && destinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {destinations.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  onBookmark={handleBookmark}
                  isBookmarked={isBookmarked(destination.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">등록된 명소가 없습니다.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
