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
  const { primaryColor } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % bannerImages.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  return (
    <div 
      className="relative w-full h-48 sm:h-56 md:h-64 lg:h-72 px-2 sm:px-3 md:px-4 lg:px-6 py-[13px]"
      style={{ backgroundColor: primaryColor }}
    >
      <div className="relative w-full h-full overflow-hidden rounded-xl">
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
      </div>
    </div>
  );
}
