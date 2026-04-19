import { QuicksandGowunDodum } from "./QuicksandGowunDodum";
import { ComfortaaJua } from "./ComfortaaJua";
import { PoppinsNotoSans } from "./PoppinsNotoSans";
import { NunitoBlackHan } from "./NunitoBlackHan";
import { PacificoGaegu } from "./PacificoGaegu";

export function AllFiveCompare() {
  const items = [
    { Comp: QuicksandGowunDodum, key: "1" },
    { Comp: ComfortaaJua, key: "2" },
    { Comp: PoppinsNotoSans, key: "3" },
    { Comp: NunitoBlackHan, key: "4" },
    { Comp: PacificoGaegu, key: "5" },
  ];
  return (
    <div className="min-h-screen bg-white p-6">
      <h1 className="text-xl font-bold text-center mb-4">
        헤더 폰트 5종 비교 (5초마다 회전)
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {items.map(({ Comp, key }) => (
          <div key={key} className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="h-[260px]">
              <Comp />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
