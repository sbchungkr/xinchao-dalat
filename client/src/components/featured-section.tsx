import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface FeaturedSectionProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  viewAllLabel?: string;
  isLoading?: boolean;
  children: React.ReactNode;
}

export function FeaturedSection({
  title,
  subtitle,
  viewAllLink,
  viewAllLabel = "전체 보기",
  isLoading = false,
  children,
}: FeaturedSectionProps) {
  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold mb-2">{title}</h2>
            {subtitle && (
              <p className="text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {viewAllLink && (
            <Button variant="ghost" className="hidden md:flex items-center gap-1" asChild>
              <a href={viewAllLink}>
                {viewAllLabel}
                <ChevronRight className="w-4 h-4" />
              </a>
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          children
        )}

        {viewAllLink && (
          <div className="mt-6 text-center md:hidden">
            <Button variant="outline" asChild>
              <a href={viewAllLink}>
                {viewAllLabel}
                <ChevronRight className="w-4 h-4 ml-1" />
              </a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
