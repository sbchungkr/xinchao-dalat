import { useState, useEffect, useCallback } from "react";
import { useTheme } from "@/components/theme-provider";

import heroImage1 from "@assets/Banahills_1766758965097.jpg";
import heroImage2 from "@assets/2_142084_02_1766758965096.jpg";
import heroImage3 from "@assets/2_24360_1766758965095.png";
import heroImage4 from "@assets/2_142798_02_1766758965097.png";
import heroImage5 from "@assets/Sealion_1766758965098.png";

const bannerImages = [
  { src: heroImage1, alt: "바나힐 골든 브릿지" },
  { src: heroImage2, alt: "용다리 야경" },
  { src: heroImage3, alt: "한강 다리 야경" },
  { src: heroImage4, alt: "미케 해변 일출" },
  { src: heroImage5, alt: "다낭 잉어상" },
];

export function HeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { primaryColor } = useTheme();

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % bannerImages.length);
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
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#F8F9FA] dark:to-[#1A1A1A] opacity-60" style={{ top: '60%' }} />
      
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {bannerImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className="w-2 h-2 rounded-full transition-colors"
            style={{ 
              backgroundColor: index === currentIndex ? primaryColor : "rgba(255,255,255,0.6)"
            }}
            data-testid={`button-banner-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
