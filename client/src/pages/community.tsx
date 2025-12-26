import { Users, ChevronLeft, Youtube, MessageCircle, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SiKakaotalk } from "react-icons/si";

export default function Community() {
  const communities = [
    {
      type: "youtube",
      title: "다낭 여행 유튜브",
      items: [
        { name: "다낭여행TV", desc: "현지인 추천 맛집, 관광지 리뷰", url: "https://youtube.com" },
        { name: "호이안가이드", desc: "호이안 올드타운 완벽 가이드", url: "https://youtube.com" },
        { name: "베트남일상", desc: "다낭 장기체류, 생활 정보", url: "https://youtube.com" }
      ]
    },
    {
      type: "cafe",
      title: "네이버 카페",
      items: [
        { name: "다낭사랑", desc: "회원 5만+, 다낭 최대 커뮤니티", url: "https://cafe.naver.com" },
        { name: "베트남여행클럽", desc: "베트남 전역 여행 정보", url: "https://cafe.naver.com" },
        { name: "호이안맘카페", desc: "가족여행, 아이와 함께", url: "https://cafe.naver.com" }
      ]
    },
    {
      type: "kakao",
      title: "카카오톡 단톡방",
      items: [
        { name: "다낭교민모임", desc: "현지 거주자 정보 교환", url: "" },
        { name: "다낭맛집탐방", desc: "맛집 실시간 후기 공유", url: "" },
        { name: "다낭골프모임", desc: "골프 라운딩 동행 모집", url: "" }
      ]
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "youtube":
        return <Youtube className="w-5 h-5 text-[#FF0000]" />;
      case "cafe":
        return <MessageCircle className="w-5 h-5 text-[#03C75A]" />;
      case "kakao":
        return <SiKakaotalk className="w-5 h-5 text-[#391B1B]" />;
      default:
        return <Users className="w-5 h-5 text-[#5DBDBD]" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "youtube":
        return "bg-[#FF0000]/10";
      case "cafe":
        return "bg-[#03C75A]/10";
      case "kakao":
        return "bg-[#FEE500]/30";
      default:
        return "bg-[#5DBDBD]/10";
    }
  };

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
                <Users className="w-5 h-5 text-[#5DBDBD]" />
                다낭 커뮤니티
              </h1>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                유튜브 / 카페 / 단톡방
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="space-y-4">
          {communities.map((community, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`community-${community.type}`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 ${getIconBg(community.type)} rounded-xl flex items-center justify-center`}>
                  {getIcon(community.type)}
                </div>
                <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{community.title}</h2>
              </div>

              <div className="space-y-2">
                {community.items.map((item, itemIdx) => (
                  <a
                    key={itemIdx}
                    href={item.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                    data-testid={`item-${community.type}-${itemIdx}`}
                  >
                    <div>
                      <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</p>
                      <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{item.desc}</p>
                    </div>
                    {item.url && <ExternalLink className="w-4 h-4 text-[#999999] flex-shrink-0" />}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-[#5DBDBD]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">커뮤니티 활용 팁</h3>
          <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-2">
            <li>• 여행 전 최신 후기 확인하기</li>
            <li>• 현지인/교민 추천 장소 참고하기</li>
            <li>• 단톡방에서 실시간 정보 얻기</li>
            <li>• 동행 찾기도 가능!</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
