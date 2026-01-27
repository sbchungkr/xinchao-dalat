import { useQuery } from "@tanstack/react-query";
import { AccommodationCard } from "@/components/accommodation-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useSavedItems } from "@/hooks/use-saved-items";
import type { Accommodation } from "@shared/schema";

export default function Accommodations() {
  const { toast } = useToast();
  const { isItemSaved, toggleItem } = useSavedItems();

  const { data: accommodations, isLoading } = useQuery<Accommodation[]>({
    queryKey: ["/api/accommodations"],
  });

  const handleBookmark = (id: string) => {
    const numId = Number(id);
    const accommodation = accommodations?.find(a => a.id === numId);
    if (!accommodation) return;
    toggleItem(id, accommodation.koreanName || accommodation.name, "hotel", {
      image: accommodation.imageUrl,
      category: accommodation.type,
    });
  };

  const isBookmarked = (id: number) => isItemSaved(String(id), "hotel");

  return (
    <main className="min-h-screen">
      <section className="py-8 lg:py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2" data-testid="text-accommodations-title">
            숙박
          </h1>
          <p className="text-muted-foreground">
            편안한 휴식을 위한 최고의 숙소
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
          ) : accommodations && accommodations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accommodations.map((accommodation) => (
                <AccommodationCard
                  key={accommodation.id}
                  accommodation={accommodation}
                  onBookmark={handleBookmark}
                  isBookmarked={isBookmarked(accommodation.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">등록된 숙소가 없습니다.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
