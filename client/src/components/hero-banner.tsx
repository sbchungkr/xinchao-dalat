import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import heroImage1 from "@assets/stock_images/da_nang_vietnam_city_ba4c7cad.jpg";
import heroImage2 from "@assets/stock_images/da_nang_vietnam_beac_2b9b0fe1.jpg";
import heroImage3 from "@assets/stock_images/da_nang_vietnam_beac_057867ec.jpg";
import heroImage4 from "@assets/stock_images/da_nang_vietnam_drag_99c99a36.jpg";
import heroImage5 from "@assets/stock_images/da_nang_vietnam_drag_97314d17.jpg";

const bannerImages = [
  { src: heroImage1, alt: "Da Nang cityscape" },
  { src: heroImage2, alt: "Da Nang beach sunset" },
  { src: heroImage3, alt: "Da Nang beach view" },
  { src: heroImage4, alt: "Da Nang Dragon Bridge" },
  { src: heroImage5, alt: "Da Nang Dragon Bridge night" },
];

export function HeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % bannerImages.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + bannerImages.length) % bannerImages.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  return (
    <div className="relative w-full h-48 sm:h-56 md:h-64 lg:h-72 overflow-hidden">
      <div 
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {bannerImages.map((image, index) => (
          <div key={index} className="w-full h-full flex-shrink-0">
            <img 
              src={image.src} 
              alt={image.alt} 
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#F8F9FA] dark:to-[#1A1A1A] opacity-40" />
      
      <button 
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/70 dark:bg-black/50 flex items-center justify-center hover:bg-white dark:hover:bg-black/70 transition-colors"
        data-testid="button-banner-prev"
      >
        <ChevronLeft className="w-5 h-5 text-[#1A1A1A] dark:text-white" />
      </button>
      
      <button 
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/70 dark:bg-black/50 flex items-center justify-center hover:bg-white dark:hover:bg-black/70 transition-colors"
        data-testid="button-banner-next"
      >
        <ChevronRight className="w-5 h-5 text-[#1A1A1A] dark:text-white" />
      </button>
      
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {bannerImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentIndex 
                ? "bg-[#5DBDBD]" 
                : "bg-white/60 dark:bg-white/40"
            }`}
            data-testid={`button-banner-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
