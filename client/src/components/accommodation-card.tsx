import { Star, MapPin, Heart, Wifi, Car, Coffee } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Accommodation } from "@shared/schema";

interface AccommodationCardProps {
  accommodation: Accommodation;
  onBookmark?: (id: string) => void;
  isBookmarked?: boolean;
}

const amenityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  wifi: Wifi,
  parking: Car,
  breakfast: Coffee,
};

export function AccommodationCard({ accommodation, onBookmark, isBookmarked }: AccommodationCardProps) {
  return (
    <Card
      className="group overflow-hidden hover-elevate cursor-pointer"
      data-testid={`card-accommodation-${accommodation.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={accommodation.imageUrl}
          alt={accommodation.nameKo}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          data-testid={`img-accommodation-${accommodation.id}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {accommodation.featured && (
            <Badge variant="default" data-testid={`badge-featured-${accommodation.id}`}>
              추천
            </Badge>
          )}
          <Badge variant="secondary" data-testid={`badge-type-${accommodation.id}`}>
            {accommodation.type}
          </Badge>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white"
          onClick={(e) => {
            e.stopPropagation();
            onBookmark?.(accommodation.id);
          }}
          aria-label="북마크 추가"
          data-testid={`button-bookmark-accommodation-${accommodation.id}`}
        >
          <Heart 
            className="w-5 h-5" 
            fill={isBookmarked ? "#FF6B6B" : "none"}
            stroke={isBookmarked ? "#FF6B6B" : "currentColor"}
          />
        </Button>

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-semibold text-white mb-1" data-testid={`text-accommodation-name-${accommodation.id}`}>
            {accommodation.nameKo}
          </h3>
          <div className="flex items-center gap-2 text-white/90 text-sm">
            <MapPin className="w-4 h-4" />
            <span className="line-clamp-1" data-testid={`text-accommodation-address-${accommodation.id}`}>
              {accommodation.address}
            </span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`text-accommodation-description-${accommodation.id}`}>
          {accommodation.description}
        </p>

        {accommodation.amenities && accommodation.amenities.length > 0 && (
          <div className="flex items-center gap-2 mb-3" data-testid={`amenities-${accommodation.id}`}>
            {accommodation.amenities.slice(0, 3).map((amenity) => {
              const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
              return (
                <div
                  key={amenity}
                  className="flex items-center gap-1 text-sm text-muted-foreground"
                >
                  <Icon className="w-4 h-4" />
                </div>
              );
            })}
          </div>
        )}
        
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium" data-testid={`text-accommodation-rating-${accommodation.id}`}>
              {accommodation.rating.toFixed(1)}
            </span>
            <span className="text-muted-foreground text-sm">
              ({accommodation.reviewCount.toLocaleString()})
            </span>
          </div>
          
          <div className="text-right">
            <span className="text-sm text-muted-foreground">1박</span>
            <p className="font-semibold text-primary" data-testid={`text-accommodation-price-${accommodation.id}`}>
              ₩{accommodation.pricePerNight.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
