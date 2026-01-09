export interface AirportSection {
  id: string;
  title: string;
  items: { title: string; content: string }[];
}

export const AIRPORT_SECTIONS: AirportSection[] = [
  {
    id: "immigration",
    title: "입국수속",
    items: [
      { title: "패스트트랙 (Fast Track)", content: "유료 서비스로 입국심사 대기줄을 건너뛰고 VIP 전용 통로로 빠르게 통과 가능. 패스트 트랙으로 입국심사는 빠르게 통과해도 위탁수하물 수령시까지 시간이 꽤 걸릴 수 있음" },
      { title: "여권 심사", content: "관광객은 대부분 빠르게 통과. 성수기때 항공편 동시 도착시 입국심사가 지연되는 경우가 종종 있음 (보통 20~30분 소요)" },
      { title: "위탁수하물 수령", content: "입국심사가 빨리 진행되도 위탁수하물 수령시까지 상당한 시간소요될 수 있음" },
      { title: "통관 검사", content: "관광객은 보통 간단히 통과. 전자담배 소지시 압수되므로 소지금지. 현금은 5000달러상당의 현금(원화, 달러, 금목걸이, 금팔찌 포함) 소지시 세관신고 필수" },
      { title: "패스트트랙 비용", content: "입국 패스트트랙 비용 : 1인당 11,000~13,000원선. 출국 패스트트랙 비용 : 1인당 22,000~23,000원선" }
    ]
  },
  {
    id: "usim",
    title: "유심",
    items: [
      { title: "유심 구입 장소", content: "공항 로비에서 유심 구입 가능하지만 약간 비싸므로 사전준비 하거나 시내에서 구입 추천" },
      { title: "한국에서 사전 구입", content: "한국에서 인터넷으로 사전구입 후 다낭도착 후 자가 교체" },
      { title: "인천공항 수령", content: "한국에서 인터넷으로 유심 구입 후 인천공항 수령 후 다낭도착 후 자가 교체" },
      { title: "klook/kkday 구입", content: "한국에서 인터넷(klook, kkday, 트립닷컴 등)으로 유심 구입 후 다낭공항 그랩존 근처 사무실에서 수령(직원이 교체해 줌)" },
      { title: "다낭공항 구입", content: "다낭공항 로비에서 구입 및 교체(직원이 교체해 줌)" },
      { title: "시내 대리점 구입", content: "시내 이동후 대리점에서 구입 및 교체(유심 구입시 여권필요, 직원이 교체해 줌)" },
      { title: "유심 보관 팁", content: "유심교체 후 기존유심은 유심트레이 핀과 함께 잘 보관할것" },
      { title: "eSIM 지원 확인", content: "iPhone XS 이상, Galaxy S20 이상 등 최신 폰만 지원" },
      { title: "데이터 용량 선택", content: "SNS, 지도 위주면 3-5GB 충분, 영상 많이 보면 무제한 추천" },
      { title: "듀얼심 활용", content: "eSIM + 기존 유심으로 한국 번호도 유지 가능" }
    ]
  },
  {
    id: "exchange",
    title: "공항 환전/ATM",
    items: [
      { title: "공항 환전소", content: "입국장 바깥쪽에 환전소 있음 (5만원권 환전가능, 시내까지 이동 할 소액만 환전추천)" },
      { title: "ATM 위치", content: "입국장을 나와 오른쪽에 BIDV ATM, 출국장 2층에 Vietin ATM 있음 (두 ATM 모두 하나 트래블로그 유니온페이만 수수료 무료)" }
    ]
  },
  {
    id: "transport",
    title: "시내 이동방법",
    items: [
      { title: "그랩 (Grab)", content: "소요시간 20-30분, 가격 10-15만동. 가장 추천! 바가지 없음" },
      { title: "택시", content: "소요시간 20-30분, 가격 15-20만동. 비나선/마이린 택시만 이용" },
      { title: "호텔 픽업", content: "소요시간 20-30분, 가격 무료~유료. 호텔에 사전 요청" }
    ]
  },
  {
    id: "grab",
    title: "다낭공항 그랩(Grab) 가이드",
    items: [
      { title: "그랩존 위치", content: "국제선 입국장 나와서 횡단보도 건넌후 좌측으로 그랩존 안내판을 따라 이동" },
      { title: "그랩 이용 순서", content: "1. 입국장 출구로 나옴 → 횡단보도 건넌 후 좌측으로 '그랩 픽업존' 표지판 따라 이동\n2. Grab 앱에서 목적지 입력, 4인승, 7인승 혹은 고급 차량 호출\n3. 배정된 차량번호 정확히 확인 후 탑승\n4. 도움이 필요하면 그랩존에 상주하는 그랩직원의 도움을 받을것" },
      { title: "호객행위 주의", content: "입국장 로비 및 그랩존까지 가는길에 'Grab? Grab?' 호객행위하는 택시기사들이 있음. 무시하고 그랩존으로 이동하여 직접 Grab앱으로 호출할것" },
      { title: "요금 정보", content: "공항에서 미케비치: 약 10만동, 공항에서 한시장: 약 7만동" }
    ]
  }
];
