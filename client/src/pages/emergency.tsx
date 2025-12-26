import { Phone, ChevronLeft, MapPin, AlertTriangle, Heart, Shield, Building2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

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
      <header className="bg-gradient-to-r from-[#F44336] to-[#EF5350] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2" data-testid="text-page-title">
                <AlertTriangle className="w-5 h-5" />
                응급 정보
              </h1>
              <p className="text-white/90 text-sm">
                긴급 연락처 및 병원 정보
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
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
            <Heart className="w-5 h-5 text-[#F44336]" />
            주요 병원
          </h2>
          <div className="space-y-3">
            {hospitals.map((hospital, idx) => (
              <div key={idx} className="p-3 border border-[#E0E0E0] dark:border-[#404244] rounded-xl" data-testid={`hospital-${idx}`}>
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-[#F44336] mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{hospital.name}</p>
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {hospital.address}
                    </p>
                    <a 
                      href={`tel:${hospital.phone}`}
                      className="text-sm text-[#F44336] font-medium mt-1 inline-block"
                    >
                      {hospital.phone}
                    </a>
                    <p className="text-xs text-[#5DBDBD] mt-1">{hospital.note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#F44336]" />
            상황별 대처법
          </h2>
          <div className="space-y-3">
            {emergencyTips.map((tip, idx) => (
              <div key={idx} className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl" data-testid={`tip-${idx}`}>
                <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{tip.title}</p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">{tip.content}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#F44336]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">사전 준비 팁</h3>
          <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-2">
            <li>• 여행자 보험 가입 필수 (영수증 보관)</li>
            <li>• 여권 사본 별도 보관</li>
            <li>• 신용카드 분실 연락처 저장</li>
            <li>• 긴급 연락처 오프라인 저장</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
