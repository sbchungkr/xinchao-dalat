import { Smartphone, ChevronLeft, Wifi, Globe, CreditCard, MapPin } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Usim() {
  const usimOptions = [
    {
      type: "현지 유심",
      provider: "Viettel / Mobifone",
      price: "15-20만동 (7,500-10,000원)",
      data: "무제한 데이터 (7-30일)",
      pros: ["가장 저렴", "현지 번호 제공", "통화 가능"],
      cons: ["공항/시내 구매 필요", "개통 시간 소요"],
      where: "공항 도착층, 시내 대리점"
    },
    {
      type: "eSIM",
      provider: "Airalo / Holafly",
      price: "10,000-25,000원",
      data: "1-10GB (7-30일)",
      pros: ["출국 전 미리 설치", "물리적 유심 불필요", "즉시 사용"],
      cons: ["eSIM 지원 폰 필요", "통화 불가 (데이터만)"],
      where: "앱/온라인 구매"
    },
    {
      type: "로밍",
      provider: "SKT / KT / LG",
      price: "일 11,000-15,000원",
      data: "무제한 or 제한적",
      pros: ["한국 번호 유지", "설정 간편"],
      cons: ["비용이 가장 높음", "속도 제한 가능"],
      where: "통신사 앱/고객센터"
    }
  ];

  const tips = [
    { title: "eSIM 지원 확인", content: "iPhone XS 이상, Galaxy S20 이상 등 최신 폰만 지원" },
    { title: "공항 유심 구매", content: "입국장 나오면 바로 보이는 부스에서 구매 가능" },
    { title: "데이터 용량", content: "SNS, 지도 위주면 3-5GB 충분, 영상 많이 보면 무제한 추천" },
    { title: "듀얼심 활용", content: "eSIM + 기존 유심으로 한국 번호도 유지 가능" }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2" data-testid="text-page-title">
                <Smartphone className="w-5 h-5 text-[#5DBDBD]" />
                스마트폰 유심
              </h1>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                USim / eSim / 로밍 비교
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="space-y-4">
          {usimOptions.map((option, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`usim-option-${idx}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-[#5DBDBD]/10 rounded-xl flex items-center justify-center">
                  {idx === 0 && <Wifi className="w-5 h-5 text-[#5DBDBD]" />}
                  {idx === 1 && <Globe className="w-5 h-5 text-[#5DBDBD]" />}
                  {idx === 2 && <CreditCard className="w-5 h-5 text-[#5DBDBD]" />}
                </div>
                <div>
                  <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{option.type}</h2>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">{option.provider}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-lg p-2">
                  <p className="text-xs text-[#999999]">가격</p>
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{option.price}</p>
                </div>
                <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-lg p-2">
                  <p className="text-xs text-[#999999]">데이터</p>
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{option.data}</p>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div>
                  <p className="text-xs text-[#4CAF50] font-medium mb-1">장점</p>
                  <ul className="text-xs text-[#666666] dark:text-[#BBBBBB] space-y-0.5">
                    {option.pros.map((pro, i) => (
                      <li key={i}>• {pro}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs text-[#F44336] font-medium mb-1">단점</p>
                  <ul className="text-xs text-[#666666] dark:text-[#BBBBBB] space-y-0.5">
                    {option.cons.map((con, i) => (
                      <li key={i}>• {con}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs text-[#5DBDBD]">
                <MapPin className="w-3 h-3" />
                {option.where}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-[#5DBDBD]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">유심 선택 팁</h3>
          <div className="space-y-3">
            {tips.map((tip, idx) => (
              <div key={idx}>
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{tip.title}</p>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{tip.content}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
