import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Hero } from "@/components/hero";
import { CategorySection } from "@/components/category-section";
import { FeaturedSection } from "@/components/featured-section";
import { DestinationCard } from "@/components/destination-card";
import { RestaurantCard } from "@/components/restaurant-card";
import { AccommodationCard } from "@/components/accommodation-card";
import { useToast } from "@/hooks/use-toast";
import type { Destination, Restaurant, Accommodation } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: destinations, isLoading: destinationsLoading } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  const { data: restaurants, isLoading: restaurantsLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/restaurants"],
  });

  const { data: accommodations, isLoading: accommodationsLoading } = useQuery<Accommodation[]>({
    queryKey: ["/api/accommodations"],
  });

  const handleBookmark = (type: string, id: string) => {
    toast({
      title: "북마크 추가됨",
      description: "마이페이지에서 저장된 장소를 확인하세요.",
    });
  };

  const handleCategoryClick = (categoryId: string) => {
    setLocation(`/attractions?category=${categoryId}`);
  };

  const featuredDestinations = destinations?.filter((d) => d.featured).slice(0, 3) || [];
  const featuredRestaurants = restaurants?.filter((r) => r.featured).slice(0, 3) || [];
  const featuredAccommodations = accommodations?.filter((a) => a.featured).slice(0, 3) || [];

  return (
    <main>
      <Hero />
      
      <CategorySection onCategoryClick={handleCategoryClick} />

      <FeaturedSection
        title="인기 명소"
        subtitle="다낭에서 꼭 방문해야 할 추천 명소"
        viewAllLink="/attractions"
        isLoading={destinationsLoading}
      >
        {featuredDestinations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDestinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onBookmark={(id) => handleBookmark("destination", id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground" data-testid="empty-destinations">
            추천 명소를 불러오는 중입니다...
          </div>
        )}
      </FeaturedSection>

      <div className="bg-muted/30">
        <FeaturedSection
          title="맛집 추천"
          subtitle="현지인도 인정한 다낭 맛집 리스트"
          viewAllLink="/restaurants"
          isLoading={restaurantsLoading}
        >
          {featuredRestaurants.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onBookmark={(id) => handleBookmark("restaurant", id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground" data-testid="empty-restaurants">
              추천 맛집을 불러오는 중입니다...
            </div>
          )}
        </FeaturedSection>
      </div>

      <FeaturedSection
        title="숙박 시설"
        subtitle="편안한 휴식을 위한 최고의 숙소"
        viewAllLink="/accommodations"
        isLoading={accommodationsLoading}
      >
        {featuredAccommodations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredAccommodations.map((accommodation) => (
              <AccommodationCard
                key={accommodation.id}
                accommodation={accommodation}
                onBookmark={(id) => handleBookmark("accommodation", id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground" data-testid="empty-accommodations">
            추천 숙소를 불러오는 중입니다...
          </div>
        )}
      </FeaturedSection>
    </main>
  );
}
