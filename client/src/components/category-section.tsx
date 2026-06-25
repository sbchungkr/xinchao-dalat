import { Palmtree, Landmark, ShoppingBag, Moon, Bike } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Category } from "@shared/schema";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  beach: Palmtree,
  history: Landmark,
  shopping: ShoppingBag,
  nightlife: Moon,
  activity: Bike,
};

const defaultCategories: Category[] = [
  { id: "beach", name: "Beach", nameKo: "해변", icon: "beach", count: 12 },
  { id: "history", name: "History", nameKo: "역사 유적", icon: "history", count: 8 },
  { id: "shopping", name: "Shopping", nameKo: "쇼핑", icon: "shopping", count: 15 },
  { id: "nightlife", name: "Nightlife", nameKo: "나이트라이프", icon: "nightlife", count: 10 },
  { id: "activity", name: "Activity", nameKo: "액티비티", icon: "activity", count: 20 },
];

interface CategorySectionProps {
  categories?: Category[];
  onCategoryClick?: (categoryId: string) => void;
}

export function CategorySection({ 
  categories = defaultCategories, 
  onCategoryClick 
}: CategorySectionProps) {
  return (
    <section className="py-12 lg:py-16 bg-muted/30" data-testid="category-section">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl lg:text-3xl font-bold mb-2" data-testid="text-category-title">
            카테고리별 탐색
          </h2>
          <p className="text-muted-foreground" data-testid="text-category-subtitle">
            관심 있는 카테고리를 선택해 달랏의 다양한 경험을 발견하세요
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((category) => {
            const Icon = iconMap[category.icon] || Palmtree;
            return (
              <Card
                key={category.id}
                className="p-6 text-center hover-elevate active-elevate-2 cursor-pointer transition-all"
                onClick={() => onCategoryClick?.(category.id)}
                data-testid={`card-category-${category.id}`}
              >
                <div className="flex items-center justify-center w-12 h-12 mx-auto mb-3 rounded-full bg-primary/10 text-primary">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold mb-1" data-testid={`text-category-name-${category.id}`}>
                  {category.nameKo}
                </h3>
                <p className="text-sm text-muted-foreground" data-testid={`text-category-count-${category.id}`}>
                  {category.count}개 장소
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
