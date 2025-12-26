import { Crown, ChevronLeft, FileText, Home, Briefcase, CreditCard, Stethoscope, GraduationCap } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function LongTerm() {
  const sections = [
    {
      icon: FileText,
      title: "비자 정보",
      items: [
        { title: "무비자 체류", content: "한국인 15일 무비자 가능, 연장 불가" },
        { title: "비즈니스 비자", content: "최대 3개월, 현지 스폰서 필요" },
        { title: "투자 비자", content: "5년 유효, 갱신 가능, 고용주 스폰서" },
        { title: "비자런", content: "캄보디아, 라오스 당일치기 가능" }
      ]
    },
    {
      icon: Home,
      title: "주거",
      items: [
        { title: "원룸/스튜디오", content: "월 400-800만동 (20-40만원)" },
        { title: "서비스 아파트", content: "월 800-1500만동, 청소/세탁 포함" },
        { title: "빌라/주택", content: "월 1500만동 이상, 가족용" },
        { title: "보증금", content: "보통 1-2개월치, 계약 종료시 반환" }
      ]
    },
    {
      icon: Briefcase,
      title: "일자리/원격근무",
      items: [
        { title: "코워킹 스페이스", content: "Dreamplex, Toong, CoGo 추천" },
        { title: "카페 업무", content: "하이랜드, 콩카페 와이파이 안정적" },
        { title: "디지털 노마드 비자", content: "현재 미시행, 관광비자 활용" }
      ]
    },
    {
      icon: CreditCard,
      title: "금융/생활비",
      items: [
        { title: "월 생활비", content: "100-150만원 (저렴한 생활 기준)" },
        { title: "은행 계좌", content: "외국인 개설 어려움, 그랩/모모페이 추천" },
        { title: "인터넷/유심", content: "월 10-20만동, 무제한 데이터" }
      ]
    },
    {
      icon: Stethoscope,
      title: "의료/보험",
      items: [
        { title: "국제 의료보험", content: "SafetyWing, World Nomads 추천" },
        { title: "현지 병원", content: "빈멕 병원 - 영어/한국어 통역" },
        { title: "약국", content: "처방전 없이 대부분 구매 가능" }
      ]
    },
    {
      icon: GraduationCap,
      title: "교육/언어",
      items: [
        { title: "베트남어 학원", content: "월 200-400만동, 그룹/개인" },
        { title: "국제학교", content: "다수 존재, 영어/한국어 교육" },
        { title: "온라인 강의", content: "italki, Preply 튜터 활용" }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#FFD700] to-[#FFC107] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2" data-testid="text-page-title">
                <Crown className="w-5 h-5" />
                장기거주 가이드
              </h1>
              <p className="text-white/90 text-sm">
                비자, 주거, 생활 정보
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
        <div className="bg-[#FFD700]/10 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-5 h-5 text-[#FFD700]" />
            <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">프리미엄 콘텐츠</span>
          </div>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
            다낭에서 장기 체류나 이주를 계획하시는 분들을 위한 상세 가이드입니다.
          </p>
        </div>

        <div className="space-y-4">
          {sections.map((section, idx) => {
            const Icon = section.icon;
            return (
              <div 
                key={idx} 
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                data-testid={`section-${idx}`}
              >
                <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                  <Icon className="w-5 h-5 text-[#FFD700]" />
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.items.map((item, itemIdx) => (
                    <div key={itemIdx} className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                      <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.title}</p>
                      <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 bg-[#FFD700]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">장기 체류 팁</h3>
          <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-2">
            <li>• 한인 커뮤니티 활용 (카카오톡 단톡방)</li>
            <li>• 현지인 친구 만들기 (언어교환)</li>
            <li>• 우기(9-12월) 피해서 이주 추천</li>
            <li>• 처음엔 단기 렌트 후 지역 파악</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
