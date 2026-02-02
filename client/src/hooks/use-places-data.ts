import { useQuery } from "@tanstack/react-query";

interface Subcategory {
  id: string;
  name: string;
  hasSubcategories?: boolean;
  subSubcategories?: string[];
}

interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories: Subcategory[];
}

interface Place {
  id: string;
  name: string;
  koreanName?: string;
  category: string;
  subcategory: string;
  subSubcategory?: string;
  description: string;
  address: string;
  phone?: string;
  hours?: string;
  priceRange?: string;
  rating?: number;
  reviews?: number;
  image: string;
  mapUrl?: string;
  latitude?: number;
  longitude?: number;
  tags?: string[];
  website?: string;
  businessOrigin?: string;
}

interface PlacesData {
  categories: Category[];
  places: Place[];
}

export function usePlacesData() {
  return useQuery<PlacesData>({
    queryKey: ["/api/places-data"],
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}

export type { PlacesData, Category, Subcategory, Place };
