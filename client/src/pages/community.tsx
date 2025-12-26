import { Users, Youtube, MessageCircle, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { SiKakaotalk } from "react-icons/si";

export default function Community() {
  const { primaryColor } = useTheme();
  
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
        return <Users className="w-5 h-5" style={{ color: primaryColor }} />;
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
        return `bg-[${primaryColor}]/10`;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="다낭 커뮤니티"
        subtitle="유튜브/카페/단톡방"
        icon={Users}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="space-y-4">
          {communities.map((community, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`community-${community.type}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getIconBg(community.type)}`}>
                  {getIcon(community.type)}
                </div>
                <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{community.title}</h2>
              </div>

              <div className="space-y-3">
                {community.items.map((item, iIdx) => (
                  <a
                    key={iIdx}
                    href={item.url || undefined}
                    target={item.url ? "_blank" : undefined}
                    rel={item.url ? "noopener noreferrer" : undefined}
                    className="flex items-center justify-between p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl"
                    data-testid={`community-item-${idx}-${iIdx}`}
                  >
                    <div>
                      <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</p>
                      <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{item.desc}</p>
                    </div>
                    {item.url && (
                      <ExternalLink className="w-4 h-4 text-[#999999]" />
                    )}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
