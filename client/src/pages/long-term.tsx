import { Crown, FileText, Home, Briefcase, CreditCard, Stethoscope, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

export default function LongTerm() {
  const { primaryColor } = useTheme();
  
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
      <PageHeader 
        title="장기체류 정보"
        subtitle="비자, 주거, 생활비 가이드"
        icon={Crown}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        <div className="space-y-4">
          {sections.map((section, sIdx) => {
            const Icon = section.icon;
            return (
              <div 
                key={sIdx}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                data-testid={`section-${sIdx}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${primaryColor}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: primaryColor }} />
                  </div>
                  <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{section.title}</h2>
                </div>

                <div className="space-y-2">
                  {section.items.map((item, idx) => (
                    <div 
                      key={idx}
                      className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl"
                    >
                      <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.title}</p>
                      <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-0.5">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
