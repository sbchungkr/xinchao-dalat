import { Search, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Hero() {
  return (
    <section className="relative min-h-[70vh] lg:min-h-[85vh] flex items-center justify-center overflow-hidden" data-testid="hero-section">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1920&q=80')`,
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
        <h1
          className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
          data-testid="text-hero-title"
        >
          달랏에서의 완벽한 여행을
          <br />
          시작하세요
        </h1>
        <p
          className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl mx-auto"
          data-testid="text-hero-subtitle"
        >
          베트남의 숨겨진 보석, 달랏의 아름다운 해변과 역사적인 명소를 탐험해보세요
        </p>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 md:p-6 max-w-3xl mx-auto" data-testid="hero-search-box">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="어디로 가시나요?"
                className="pl-10 bg-white/90 dark:bg-background/90 border-0 h-12"
                data-testid="input-search-destination"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="date"
                placeholder="날짜 선택"
                className="pl-10 bg-white/90 dark:bg-background/90 border-0 h-12"
                data-testid="input-search-date"
              />
            </div>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="number"
                placeholder="인원 수"
                min={1}
                defaultValue={2}
                className="pl-10 bg-white/90 dark:bg-background/90 border-0 h-12"
                data-testid="input-search-travelers"
              />
            </div>
          </div>
          <Button
            size="lg"
            className="w-full md:w-auto mt-4 px-8 font-semibold"
            data-testid="button-search-submit"
          >
            여행 검색하기
          </Button>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-8" data-testid="hero-quick-links">
          <Button
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-white/30 text-white"
            data-testid="button-quick-beach"
          >
            해변
          </Button>
          <Button
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-white/30 text-white"
            data-testid="button-quick-history"
          >
            역사 유적
          </Button>
          <Button
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-white/30 text-white"
            data-testid="button-quick-shopping"
          >
            쇼핑
          </Button>
          <Button
            variant="outline"
            className="bg-white/10 backdrop-blur-sm border-white/30 text-white"
            data-testid="button-quick-activity"
          >
            액티비티
          </Button>
        </div>
      </div>
    </section>
  );
}
