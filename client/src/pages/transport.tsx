import { Plane, Car, Bus, Train, Bike } from "lucide-react";
import { Card } from "@/components/ui/card";

const transportOptions = [
  {
    id: "airport",
    icon: Plane,
    title: "공항 교통",
    description: "달랏 국제공항에서 시내까지 이동하는 방법",
    details: [
      "택시: 약 15-20분, 150,000-200,000 VND",
      "그랩: 앱으로 간편 예약, 비슷한 가격대",
      "공항버스: 가장 저렴, 30,000 VND",
    ],
  },
  {
    id: "taxi",
    icon: Car,
    title: "택시 & 그랩",
    description: "시내 이동에 가장 편리한 교통수단",
    details: [
      "Vinasun, Mai Linh 택시 추천",
      "그랩 앱 사용 시 사전 요금 확인 가능",
      "기본 요금: 약 12,000 VND/km",
    ],
  },
  {
    id: "bus",
    icon: Bus,
    title: "시내버스",
    description: "저렴하게 달랏 시내를 둘러보는 방법",
    details: [
      "요금: 6,000-8,000 VND",
      "주요 관광지 연결 노선 운행",
      "현금 결제만 가능",
    ],
  },
  {
    id: "train",
    icon: Train,
    title: "기차",
    description: "호이안, 후에 등 근교 도시 이동",
    details: [
      "달랏역에서 후에까지 약 2.5시간",
      "좌석 등급에 따라 가격 상이",
      "온라인 사전 예약 권장",
    ],
  },
  {
    id: "motorbike",
    icon: Bike,
    title: "오토바이 렌탈",
    description: "자유롭게 달랏을 탐험하는 방법",
    details: [
      "일일 대여료: 100,000-150,000 VND",
      "국제 운전면허증 필요",
      "헬멧 착용 필수",
    ],
  },
];

export default function Transport() {
  return (
    <main className="min-h-screen">
      <section className="py-8 lg:py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2" data-testid="text-transport-title">
            교통 정보
          </h1>
          <p className="text-muted-foreground">
            달랏에서 편리하게 이동하는 방법을 알아보세요
          </p>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {transportOptions.map((option) => {
              const Icon = option.icon;
              return (
                <Card
                  key={option.id}
                  className="p-6 hover-elevate"
                  data-testid={`card-transport-${option.id}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{option.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {option.description}
                      </p>
                      <ul className="space-y-2">
                        {option.details.map((detail, index) => (
                          <li
                            key={index}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
