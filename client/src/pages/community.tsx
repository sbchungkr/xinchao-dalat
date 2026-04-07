import { Users, Youtube, MessageCircle, ExternalLink, Play, Coffee } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { SiKakaotalk } from "react-icons/si";
import kakaoTalkIcon from "@assets/image_1767018483597.png";
import naverCafeIcon from "@assets/image_1767018577026.png";

export default function Community() {
  const { primaryColor } = useTheme();
  
  const youtubers = [
    { name: "다낭이쁜이", subscribers: "20.3만명", desc: "다낭 현지정보, 썬스파 운영", url: "https://www.youtube.com/@danangcutie" },
    { name: "하씨와 박도린이", subscribers: "9.51만명", desc: "한베커플, 에피소드, 현지정보", url: "https://www.youtube.com/@HassiDorin" },
    { name: "뷰모리", subscribers: "8.4만명", desc: "다낭·나트랑 여행정보, 뷰모리 기념품샵 운영", url: "https://www.youtube.com/@viewmory" },
    { name: "다낭오가네", subscribers: "7.5만명", desc: "한베커플 가족 에피소드, 골프여행사 운영", url: "https://www.youtube.com/@%EB%8B%A4%EB%82%AD%EC%98%A4%EA%B0%80%EB%84%A4" },
    { name: "다낭 홈타이거", subscribers: "7.23만명", desc: "베트남 밤문화, 유흥정보 중심", url: "https://www.youtube.com/@jayd3533" },
    { name: "노는남자 꾸기", subscribers: "6.76만명", desc: "한베커플 생활 에피소드, 유흥업소 소개", url: "https://www.youtube.com/@ggoogi" },
    { name: "다낭맨", subscribers: "4.12만명", desc: "한베커플 가족 에피소드, 베리굿샵 운영", url: "https://www.youtube.com/@danangman1341" },
    { name: "브이몽TV", subscribers: "4만명", desc: "현지정보, 브이몽 기념품샵 운영", url: "https://www.youtube.com/@vmongtv" },
    { name: "베트남 돌총각", subscribers: "2.63만명", desc: "현지정보, 동마켓 운영", url: "https://www.youtube.com/@dolchonggak-vn" },
    { name: "서도리", subscribers: "1.36만명", desc: "현지정보, 로컬맛집 먹방", url: "https://www.youtube.com/@seo.do_ri" },
    { name: "다낭스타", subscribers: "8.48천명", desc: "한베커플 현지정보, 여행정보, 로컬맛집", url: "https://www.youtube.com/@danangstar" },
    { name: "다낭이지", subscribers: "8.45천명", desc: "현지정보, 로컬맛집, 마사지, 카페 정보", url: "https://www.youtube.com/@danangeasy" },
    { name: "다낭조타낭", subscribers: "8.1천명", desc: "현지정보, 다낭 생활 정보", url: "https://www.youtube.com/@%EB%8B%A4%EB%82%AD%EC%A1%B0%ED%83%80%EB%82%AD" },
    { name: "망고크루", subscribers: "7.25천명", desc: "생활정보, 쇼핑정보", url: "https://www.youtube.com/@%EB%A7%9D%EA%B3%A0%ED%81%AC%EB%A3%A8_MangoCrew" },
    { name: "다낭왕 레오", subscribers: "2.71천명", desc: "식당정보 중심", url: "https://www.youtube.com/@danangkingleo" },
    { name: "다낭 정", subscribers: "1.36천명", desc: "다낭 일상 브이로그, 맛집·카페·놀거리 탐방, 로컬 생활정보", url: "https://www.youtube.com/@danangliving19" }
  ];

  const communities = [
    {
      type: "cafe",
      title: "다낭관련 네이버카페",
      items: [
        { name: "다낭도깨비", url: "https://cafe.naver.com/happyibook" },
        { name: "다낭고스트", url: "https://cafe.naver.com/warcraftgamemap" },
        { name: "베트남보물창고", url: "https://cafe.naver.com/grownman" },
        { name: "다사남", url: "https://cafe.naver.com/luvya" },
        { name: "다낭아지트", url: "https://cafe.naver.com/fobn" },
        { name: "베트남플레이", url: "https://cafe.naver.com/bnteam1" }
      ]
    },
    {
      type: "kakao",
      title: "카카오톡 단톡방",
      items: [
        { name: "씬짜오 다낭 여행 가이드", url: "" }
      ]
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "youtube":
        return (
          <div className="w-6 h-6 bg-[#FF0000] rounded-md flex items-center justify-center">
            <Play className="w-3 h-3 text-white fill-white" />
          </div>
        );
      case "cafe":
        return <img src={naverCafeIcon} alt="Naver Cafe" className="w-10 h-10 rounded-xl object-cover" />;
      case "kakao":
        return <img src={kakaoTalkIcon} alt="KakaoTalk" className="w-10 h-10 rounded-xl object-cover" />;
      default:
        return <Users className="w-5 h-5" style={{ color: primaryColor }} />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "youtube":
        return "bg-[#FF0000]";
      case "cafe":
        return "";
      case "kakao":
        return "";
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

      <main className="px-4 py-4 max-w-lg lg:max-w-6xl mx-auto">
        <div className="space-y-4">
          <div
            className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
            data-testid="community-youtube"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#FF0000]">
                <Play className="w-5 h-5 text-white fill-white" />
              </div>
              <div>
                <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">다낭 주재 유튜버</h2>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">2026년 1월 구독자수 내림차순</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-2 mt-4">
              {youtubers.map((youtuber, idx) => (
                <a
                  key={idx}
                  href={youtuber.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex lg:flex-col items-center lg:items-start justify-between lg:justify-start p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                  data-testid={`youtuber-${idx}`}
                >
                  <div className="flex lg:flex-col items-center lg:items-start gap-3 lg:gap-2 flex-1 min-w-0">
                    <div className="w-6 h-6 lg:w-8 lg:h-8 bg-[#FF0000] rounded flex items-center justify-center flex-shrink-0">
                      <Play className="w-3 h-3 lg:w-4 lg:h-4 text-white fill-white" />
                    </div>
                    <div className="min-w-0 flex-1 lg:w-full">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-base text-[#1A1A1A] dark:text-[#ECEDEE]">{youtuber.name}</p>
                        <span className="text-xs font-semibold text-[#FF0000] bg-[#FF0000]/10 px-2 py-0.5 rounded-full">{youtuber.subscribers}</span>
                      </div>
                      <p className="text-xs text-[#666666] dark:text-[#BBBBBB] truncate">{youtuber.desc}</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#999999] flex-shrink-0 ml-2 lg:hidden" />
                </a>
              ))}
            </div>
          </div>

          {communities.map((community, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`community-${community.type}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getIconBg(community.type)}`}>
                  {getIcon(community.type)}
                </div>
                <div>
                  <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{community.title}</h2>
                  {community.type === "cafe" && (
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">회원수 기준 내림차순</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-2 mt-4">
                {community.items.map((item, iIdx) => (
                  <a
                    key={iIdx}
                    href={item.url || undefined}
                    target={item.url ? "_blank" : undefined}
                    rel={item.url ? "noopener noreferrer" : undefined}
                    className="flex lg:flex-col items-center lg:items-start justify-between lg:justify-start p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                    data-testid={`community-item-${idx}-${iIdx}`}
                  >
                    <div className="flex lg:flex-col items-center lg:items-start gap-3 lg:gap-2">
                      {community.type === "cafe" && (
                        <div className="w-6 h-6 lg:w-8 lg:h-8 bg-[#03C75A] rounded flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm lg:text-base font-bold">N</span>
                        </div>
                      )}
                      {community.type === "kakao" && (
                        <div className="w-6 h-6 lg:w-8 lg:h-8 bg-[#FEE500] rounded flex items-center justify-center flex-shrink-0">
                          <MessageCircle className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#391B1B] fill-[#391B1B]" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-base text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</p>
                        {(item as { name: string; url: string; desc?: string }).desc && (
                          <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{(item as { name: string; url: string; desc?: string }).desc}</p>
                        )}
                      </div>
                    </div>
                    {item.url && (
                      <ExternalLink className="w-4 h-4 text-[#999999] lg:hidden" />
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
