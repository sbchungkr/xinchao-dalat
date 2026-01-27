import { Star, MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Restaurant } from "@shared/schema";

interface RestaurantCardProps {
  restaurant: Restaurant;
  onBookmark?: (id: string) => void;
  isBookmarked?: boolean;
}

export function RestaurantCard({ restaurant, onBookmark, isBookmarked }: RestaurantCardProps) {
  const displayName = restaurant.koreanName || restaurant.name;
  
  return (
    <Card
      className="group overflow-hidden hover-elevate cursor-pointer"
      data-testid={`card-restaurant-${restaurant.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={restaurant.imageUrl}
          alt={displayName}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          data-testid={`img-restaurant-${restaurant.id}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge variant="secondary" data-testid={`badge-cuisine-${restaurant.id}`}>
            {restaurant.cuisine}
          </Badge>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white"
          onClick={(e) => {
            e.stopPropagation();
            onBookmark?.(String(restaurant.id));
          }}
          aria-label="북마크 추가"
          data-testid={`button-bookmark-restaurant-${restaurant.id}`}
        >
          <Heart 
            className="w-5 h-5" 
            fill={isBookmarked ? "#FF6B6B" : "none"}
            stroke={isBookmarked ? "#FF6B6B" : "currentColor"}
          />
        </Button>

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-semibold text-white mb-1" data-testid={`text-restaurant-name-${restaurant.id}`}>
            {displayName}
          </h3>
          <div className="flex items-center gap-2 text-white/90 text-sm">
            <MapPin className="w-4 h-4" />
            <span className="line-clamp-1" data-testid={`text-restaurant-address-${restaurant.id}`}>
              {restaurant.location}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`text-restaurant-description-${restaurant.id}`}>
          {restaurant.description}
        </p>
        
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium" data-testid={`text-restaurant-rating-${restaurant.id}`}>
              {restaurant.rating.toFixed(1)}
            </span>
            <span className="text-muted-foreground text-sm">
              ({restaurant.reviews.toLocaleString()})
            </span>
          </div>
          
          <Badge variant="outline" className="font-medium" data-testid={`badge-price-${restaurant.id}`}>
            {restaurant.priceRange}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
