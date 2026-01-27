import { useQuery } from "@tanstack/react-query";
import { RestaurantCard } from "@/components/restaurant-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useSavedItems } from "@/hooks/use-saved-items";
import type { Restaurant } from "@shared/schema";

export default function Restaurants() {
  const { toast } = useToast();
  const { isItemSaved, toggleItem } = useSavedItems();

  const { data: restaurants, isLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/restaurants"],
  });

  const handleBookmark = (id: string) => {
    const numId = Number(id);
    const restaurant = restaurants?.find(r => r.id === numId);
    if (!restaurant) return;
    toggleItem(id, restaurant.koreanName || restaurant.name, "restaurant", {
      image: restaurant.imageUrl,
      category: restaurant.cuisine,
    });
  };

  const isBookmarked = (id: number) => isItemSaved(String(id), "restaurant");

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
