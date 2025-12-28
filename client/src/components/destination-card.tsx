import { Star, MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Destination } from "@shared/schema";

interface DestinationCardProps {
  destination: Destination;
  onBookmark?: (id: string) => void;
  isBookmarked?: boolean;
}

export function DestinationCard({ destination, onBookmark, isBookmarked }: DestinationCardProps) {
  return (
    <Card
      className="group overflow-hidden hover-elevate cursor-pointer"
      data-testid={`card-destination-${destination.id}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={destination.imageUrl}
          alt={destination.nameKo}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          data-testid={`img-destination-${destination.id}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        {destination.featured && (
          <Badge className="absolute top-3 left-3" variant="default" data-testid={`badge-featured-${destination.id}`}>
            추천
          </Badge>
        )}
        
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm text-white"
          onClick={(e) => {
            e.stopPropagation();
            onBookmark?.(destination.id);
          }}
          aria-label="북마크 추가"
          data-testid={`button-bookmark-${destination.id}`}
        >
          <Heart 
            className="w-5 h-5" 
            fill={isBookmarked ? "#FF6B6B" : "none"}
            stroke={isBookmarked ? "#FF6B6B" : "currentColor"}
          />
        </Button>

        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-semibold text-white mb-1" data-testid={`text-destination-name-${destination.id}`}>
            {destination.nameKo}
          </h3>
          <div className="flex items-center gap-2 text-white/90 text-sm">
            <MapPin className="w-4 h-4" />
            <span data-testid={`text-destination-address-${destination.id}`}>{destination.address}</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3" data-testid={`text-destination-description-${destination.id}`}>
          {destination.description}
        </p>
        
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium" data-testid={`text-destination-rating-${destination.id}`}>
              {destination.rating.toFixed(1)}
            </span>
            <span className="text-muted-foreground text-sm">
              ({destination.reviewCount.toLocaleString()}개 리뷰)
            </span>
          </div>
          
          {destination.price !== null && destination.price !== undefined && destination.price > 0 && (
            <div className="text-right">
              <span className="text-sm text-muted-foreground">시작가</span>
              <p className="font-semibold text-primary" data-testid={`text-destination-price-${destination.id}`}>
                ₩{destination.price.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
