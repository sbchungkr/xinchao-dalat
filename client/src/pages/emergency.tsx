import { Phone, AlertTriangle, Building2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function Emergency() {
  const emergencyNumbers = [
    { name: "경찰", number: "113", description: "범죄 신고, 긴급 상황" },
    { name: "소방서/응급", number: "114", description: "화재, 응급 의료" },
    { name: "구급차", number: "115", description: "응급 환자 이송" },
    { name: "한국 대사관", number: "+84-24-3831-5111", description: "영사 긴급전화" },
    { name: "다낭 관광경찰", number: "+84-236-382-2626", description: "관광객 지원" }
  ];

  const hospitals = [
    { 
      name: "빈멕 국제병원 다낭", 
      address: "30 Thang 4 Street, Hai Chau",
      phone: "+84-236-358-8888",
      note: "영어/한국어 통역 가능"
    },
    { 
      name: "다낭 C병원", 
      address: "122 Hai Phong, Hai Chau",
      phone: "+84-236-382-1480",
      note: "종합병원, 응급실 24시간"
    },
    { 
      name: "Family Medical Practice", 
      address: "96-98 Nguyen Van Linh",
      phone: "+84-236-358-2699",
      note: "외국인 전문 클리닉"
    }
  ];

  const emergencyTips = [
    { title: "여권 분실", content: "한국 대사관 연락 → 경찰서 분실 신고서 발급 → 임시 여권 발급" },
    { title: "도난/소매치기", content: "경찰서 신고 → 분실 신고서 발급 → 보험사 청구용 서류 확보" },
    { title: "교통사고", content: "경찰(113) 신고 → 상대방 정보 확보 → 보험사 연락 → 병원 치료" },
    { title: "음식 탈", content: "약국에서 지사제/소화제 구매 가능, 심한 경우 병원 방문" }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="긴급상황 발생시"
        subtitle="긴급 연락처 및 병원 정보"
        icon={AlertTriangle}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Phone className="w-5 h-5 text-[#F44336]" />
            긴급 전화번호
          </h2>
          <div className="space-y-3">
            {emergencyNumbers.map((item, idx) => (
              <a
                key={idx}
                href={`tel:${item.number.replace(/[^0-9+]/g, "")}`}
                className="flex items-center justify-between p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl"
                data-testid={`emergency-number-${idx}`}
              >
                <div>
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{item.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#F44336]">{item.number}</span>
                  <Phone className="w-4 h-4 text-[#F44336]" />
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#F44336]" />
            병원 정보
          </h2>
          <div className="space-y-3">
            {hospitals.map((hospital, idx) => (
              <div 
                key={idx}
                className="p-3 border border-[#E0E0E0] dark:border-[#404244] rounded-xl"
                data-testid={`hospital-${idx}`}
              >
                <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{hospital.name}</h3>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1">{hospital.address}</p>
                <div className="flex items-center justify-between mt-2">
                  <a 
                    href={`tel:${hospital.phone.replace(/[^0-9+]/g, "")}`}
                    className="text-sm font-medium text-[#F44336]"
                  >
                    {hospital.phone}
                  </a>
                  <span className="text-xs text-[#999999]">{hospital.note}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
            상황별 대처 방법
          </h2>
          <div className="space-y-3">
            {emergencyTips.map((tip, idx) => (
              <div 
                key={idx}
                className="p-3 bg-[#FFF3E0] dark:bg-[#4A3728] rounded-xl"
                data-testid={`tip-${idx}`}
              >
                <h3 className="font-medium text-[#E65100] dark:text-[#FFB74D]">{tip.title}</h3>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">{tip.content}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
