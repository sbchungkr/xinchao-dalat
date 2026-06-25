import { useCallback, useEffect, useState } from "react";

import heroImage1 from "@/assets/images/dalat-hero.png";
import heroImage2 from "@/assets/images/dalat-hotplace.png";
import heroImage3 from "@/assets/images/dalat-lake-morning.png";
import heroImage4 from "@/assets/images/dalat-flower-farm.png";
import heroImage5 from "@/assets/images/dalat-hillside-cafe.png";

const bannerImages = [
  { src: heroImage1, alt: "달랏 쑤언흐엉 호수와 고원 풍경" },
  { src: heroImage2, alt: "달랏 꽃정원과 고원 카페" },
  { src: heroImage3, alt: "아침 안개가 내려앉은 달랏 쑤언흐엉 호수" },
  { src: heroImage4, alt: "달랏 고원의 수국 정원과 화훼 농장" },
  { src: heroImage5, alt: "달랏 언덕 위 카페와 소나무 숲 전망" },
];

export function HeroBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % bannerImages.length);
  }, []);

  useEffect(() => {
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [nextSlide]);

  return (
    <div className="relative w-full h-40 sm:h-44 md:h-52 lg:h-60 overflow-hidden -mt-[5px]">
      <div
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {bannerImages.map((image) => (
          <div key={image.alt} className="w-full h-full flex-shrink-0">
            <img
              src={image.src}
              alt={image.alt}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
