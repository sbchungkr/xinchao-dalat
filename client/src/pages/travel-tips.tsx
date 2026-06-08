import { useState, useEffect } from "react";
import { Link, useSearch, useLocation } from "wouter";
import {
  ChevronDown, ChevronUp, Lightbulb, Heart, X,
  Car, ClipboardCheck, Smartphone, Banknote, AlertTriangle,
  Wallet, Zap, FileCheck, Luggage, AlertCircle, Shield, CreditCard,
  MapPin, ShoppingBag, Info, Settings, Calendar, MessageCircle,
  Phone, Flag, Compass, ArrowLeft, Plane, Map, type LucideIcon
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useSavedItems } from "@/hooks/use-saved-items";
import travelTipsData from "@/data/travel-tips.json";
import * as LucideIcons from "lucide-react";

import transportImage from "@assets/stock_images/taxi_car_transportat_d2d351a7.jpg";
import foodImage from "@assets/stock_images/vietnamese_food_pho__119931d1.jpg";
import michelinImage from "@assets/stock_images/michelin_star_restau_94e1e440.jpg";
import itineraryImage from "@assets/stock_images/travel_itinerary_cal_e3a74726.jpg";
import cultureImage from "@assets/stock_images/vietnam_culture_temp_8967e048.jpg";
import shoppingImage from "@assets/stock_images/shopping_bags_retail_9135f2aa.jpg";
import spaImage from "@assets/stock_images/spa_massage_relaxati_2b6743bb.jpg";
import healthImage from "@assets/stock_images/health_hygiene_new.jpg";
import telecomImage from "@assets/stock_images/mobile_phone_apps_sm_0c2bedcf.jpg";
import golfImage from "@assets/stock_images/golf_course_green_fi_e88abbe9.jpg";
import weatherImage from "@assets/stock_images/tropical_weather_sun_762f4201.jpg";
import clothingImage from "@assets/stock_images/summer_clothing_fash_22528b3f.jpg";
import seasonImage from "@assets/stock_images/beach_sunset_summer__0158e0ea.jpg";
import photoImage from "@assets/stock_images/danang_photo_spot_new.jpg";
import electricImage from "@assets/stock_images/electric_power_outle_27471770.jpg";
import restaurantImage from "@assets/stock_images/restaurant_tips_new.jpg";
import cafeImage from "@assets/stock_images/coffee_cafe_latte_ar_244e3f73.jpg";
import paymentImage from "@assets/stock_images/credit_card_payment__f49b7f13.jpg";
import etcImage from "@assets/stock_images/travel_tips_informat_ff744c17.jpg";

import grabImage from "@assets/Grab_1768319780437.webp";
import usimImage from "@assets/stock_images/sim_card_usim_mobile_3cdf4356.jpg";
import immigrationImage from "@assets/stock_images/passport_boarding_pa_4dc3b1ef.jpg";
import emergencyCallImage from "@assets/911_1769089240835.jpg";
import lostPersonImage from "@assets/87396635-H-768x525_1769043510551.webp";
import passportEmergencyImage from "@assets/download_1769045484245.jpg";
import theftImage from "@assets/generated_images/theft_prevention_image.png";
import accidentEmergencyImage from "@assets/generated_images/ambulance_with_red_cross.png";
import hospitalEmergencyImage from "@assets/generated_images/hospital_with_green_sign.png";

import itineraryCardThumb from "@assets/itinerary-card-compressed.jpg";
import communicationCardThumb from "@assets/comm-card-v4.jpg";

const SECTION_IMAGES: Record<string, string> = {
  transport: transportImage,
  food: foodImage,
  michelin: michelinImage,
  itinerary: itineraryImage,
  culture: cultureImage,
  shopping: shoppingImage,
  spa: spaImage,
  health: healthImage,
  telecom: telecomImage,
  golf: golfImage,
  weather: weatherImage,
  clothing: clothingImage,
  season: seasonImage,
  photo: photoImage,
  electric: electricImage,
  restaurant: restaurantImage,
  cafe: cafeImage,
  payment: paymentImage,
  etc: etcImage,
};

const airportSections = [
  { id: "immigration", icon: ClipboardCheck, name: "입국수속", image: immigrationImage },
  { id: "usim", icon: Smartphone, name: "유심", image: usimImage },
  { id: "exchange", icon: Banknote, name: "공항환전/ATM", image: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop" },
  { id: "transport", icon: Car, name: "시내 이동방법", image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop" },
  { id: "grab", icon: Car, name: "다낭공항 그랩 가이드", image: grabImage },
];

const transportOptions = [
  { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
  { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
  { method: "호텔 픽업", time: "20-30분", price: "무료~유료", tip: "호텔에 사전 요청" },
  { method: "픽업 서비스", time: "20-30분", price: "20-30만동", tip: "픽업 서비스업체에 미리 예약" },
];

const usimTips = [
  "한국에서 인터넷으로 사전구입 → 다낭도착 후 자가 교체",
  "한국에서 인터넷으로 유심 구입 후 인천공항 수령 → 다낭도착 후 자가 교체",
  "한국에서 인터넷(klook, kkday, 트립닷컴 등)으로 유심 구입 → 다낭공항 그랩존 근처 사무실에서 수령(직원이 교체해 줌)",
  "다낭공항 로비에서 구입 및 교체(직원이 교체해 줌)",
  "시내 이동후 대리점에서 구입 및 교체(유심 구입시 여권필요, 직원이 교체해 줌)",
  "유심교체 후 기존유심은 유심트레이 핀과 함께 잘 보관할것",
];

const usimSelectionTips = [
  { title: "eSIM 지원 확인", content: "iPhone XS 이상, Galaxy S20 이상 등 최신 폰만 지원" },
  { title: "데이터 용량", content: "SNS, 지도 위주면 3-5GB 충분, 영상 많이 보면 무제한 추천" },
  { title: "듀얼심 활용", content: "eSIM + 기존 유심으로 한국 번호도 유지 가능" },
];

const emergencyCards = [
  { id: "emergency", title: "긴급 전화번호", icon: Phone, color: "#FF4444", image: emergencyCallImage },
  { id: "lostperson", title: "아이/노인 실종", icon: AlertCircle, color: "#FF6B6B", image: lostPersonImage },
  { id: "passport", title: "여권분실", icon: Flag, color: "#5B8DEF", image: passportEmergencyImage },
  { id: "theft", title: "물품도난", icon: Shield, color: "#9B59B6", image: theftImage },
  { id: "accident", title: "사고/응급 상황", icon: Car, color: "#E74C3C", image: accidentEmergencyImage },
  { id: "hospital", title: "한국어 통역 병원", icon: Heart, color: "#27AE60", image: hospitalEmergencyImage },
];

type MainCategory = "tips" | "airport" | "emergency" | null;

const CATEGORY_CARDS: { id: MainCategory; label: string; sublabel: string; image: string; icon: LucideIcon }[] = [
  { id: "airport", label: "공항입국 가이드", sublabel: "입국수속·유심·환전·그랩", image: immigrationImage, icon: Plane },
  { id: "tips", label: "다낭여행 팁", sublabel: "교통·맛집·쇼핑·날씨 등 꿀팁", image: transportImage, icon: Map },
  { id: "emergency", label: "긴급상황 발생시", sublabel: "긴급전화·여권분실·도난 등", image: emergencyCallImage, icon: AlertTriangle },
];

export default function TravelTips() {
  const { primaryColor } = useTheme();
  const { isItemSaved, toggleItem: toggleSavedItem } = useSavedItems();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const fromMyList = new URLSearchParams(searchString).get("from") === "my-list";

  const [mainCategory, setMainCategory] = useState<MainCategory>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const sectionId = params.get("section");
    const cat = params.get("category") as MainCategory | null;
    if (sectionId) {
      // 딥링크로 진입 시: tips 카테고리 + 해당 섹션 모달 자동 오픈
      setMainCategory("tips");
      setExpandedSection(sectionId);
    } else if (cat) {
      setMainCategory(cat);
    }
  }, [searchString]);

  // 카테고리 선택 시 가짜 history 항목 추가 → 뒤로가기가 카테고리 목록으로 복귀
  const selectCategory = (cat: MainCategory) => {
    setMainCategory(cat);
    setExpandedSection(null);
    window.history.pushState({ travelTipsCategory: cat }, "");
  };

  // popstate 인터셉트: selectCategory로 진입한 경우에만 카테고리 목록으로 복귀
  // 딥링크(내 리스트 등)로 진입한 경우엔 브라우저 기본 뒤로가기를 허용
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (mainCategory !== null && event.state?.travelTipsCategory) {
        // selectCategory로 진입했다가 뒤로가기 → 5-카드 메인뷰로 복귀
        setMainCategory(null);
        setExpandedSection(null);
      }
      // state 없으면 브라우저가 자연스럽게 이전 페이지(내 리스트 등)로 이동
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [mainCategory]);

  const toggleFavorite = (e: React.MouseEvent, sectionId: string, sectionTitle: string) => {
    e.stopPropagation();
    toggleSavedItem(sectionId, sectionTitle, "tip");
  };

  const toggleSection = (id: string) => {
    setExpandedSection(prev => prev === id ? null : id);
    setExpandedItems([]);
  };

  const toggleItem = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const getIcon = (iconName: string) => {
    const pascalCase = iconName
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");
    const Icon = (LucideIcons as any)[pascalCase];
    return Icon || LucideIcons.Lightbulb;
  };

  const renderAirportSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case "immigration":
        return (
          <div className="space-y-4">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">패스트트랙 (Fast Track)</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>유료 서비스로 입국심사 대기줄을 건너뛰고 VIP 전용 통로로 빠르게 통과 가능</p>
                <p>성수기·가족 여행 시 대기 시간 대폭 단축(사전 예약 필수)</p>
                <p>패스트 트랙으로 입국심사는 빠르게 통과해도 위탁수하물 수령시까지 시간이 꽤 걸릴 수 있음</p>
                <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">패스트트랙 비용</p>
                <p>입국 패스트트랙: 1인당 11,000~13,000원선</p>
                <p>출국 패스트트랙: 1인당 22,000~23,000원선</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <FileCheck className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">여권 심사</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>관광객은 대부분 빠르게 통과</p>
                <p>성수기때 항공편 동시 도착시 입국심사가 지연되는 경우가 종종 있음 (보통 20~30분 소요)</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Luggage className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">위탁수하물 찾기</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
                입국심사가 빨리 진행되도 위탁수하물 수령시까지 상당한 시간소요될 수 있음
              </p>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">짐이 안 나올 때 대처법</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>Lost & Found 카운터에 신고</p>
                <p>항공사 택(tag) 보관(중요)</p>
                <p>숙소로 배송 가능 여부 확인</p>
                <p>여행자보험에 가입한 경우 보험사 신고 및 보장범위 확인, 관련서류 보관</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">통관 검사</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>관광객은 보통 간단히 통과</p>
                <p>전자담배 소지시 압수되고 과태료가 부과될 수 있으므로 소지금지 (베트남내에서 전자담배 흡연 적발시 과태료부과)</p>
                <p>5000달러 상당의 현금(원화, 달러, 금목걸이, 금팔찌 포함) 소지시 세관신고 필수</p>
              </div>
            </div>
          </div>
        );
      case "usim":
        return (
          <div className="space-y-4">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 구입 안내</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
                공항 로비에서 유심 구입 가능하지만 약간 비싸므로 사전준비 하거나 시내에서 구입 추천
              </p>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 구입 및 교체 Tip</p>
              </div>
              <ul className="space-y-2">
                {usimTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                    <span className="text-[#999999] mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Settings className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 선택 팁</p>
              </div>
              <div className="space-y-3">
                {usimSelectionTips.map((tip, idx) => (
                  <div key={idx} className="text-sm">
                    <p className="font-medium" style={{ color: primaryColor }}>{tip.title}</p>
                    <p className="text-[#666666] dark:text-[#BBBBBB]">{tip.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case "exchange":
        return (
          <div className="space-y-3">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Banknote className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">환전소</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">입국장 바깥쪽에 환전소 있음(새벽까지 운영)</p>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">5만원권 환전가능 (시내까지 이동시 필요한 소액만 환전추천)</p>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">ATM 위치</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">입국장을 나와 오른쪽에 BIDV ATM, 출국장 2층에 Vietin ATM 있음</p>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">두 ATM 모두 하나 트래블로그 유니온페이 카드만 출금 수수료 무료</p>
            </div>
          </div>
        );
      case "transport":
        return (
          <div className="space-y-3">
            {transportOptions.map((option, idx) => (
              <div key={idx} className="p-3 border border-[#E0E0E0] dark:border-[#404244] rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{option.method}</span>
                  <span className="text-sm font-semibold" style={{ color: primaryColor }}>{option.price}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#666666] dark:text-[#BBBBBB]">
                  <span>소요시간: {option.time}</span>
                  <span>{option.tip}</span>
                </div>
              </div>
            ))}
          </div>
        );
      case "grab":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">그랩 이용방법</p>
              </div>
              <ol className="space-y-2">
                {[
                  "입국장 출구로 나옴 → 횡단보도 건넌 후 좌측으로 '그랩 픽업존' 표지판 따라 이동",
                  "Grab 앱에서 목적지 입력, 4인승, 7인승 혹은 고급 차량 호출",
                  "배정된 차량번호 정확히 확인 후 탑승",
                  "도움이 필요하면 그랩존에 상주하는 그랩직원의 도움을 받을것",
                  "차량 도착까지 5-10분 소요(간혹 기사가 Call을 취소하는 경우 시간이 더 소요됨)",
                ].map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                    <span className="font-medium" style={{ color: primaryColor }}>{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl p-3" style={{ backgroundColor: "#FEF2F2" }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-semibold text-red-600">주의사항</span>
              </div>
              <ul className="space-y-2">
                {[
                  "공항 내 호객행위 택시 이용금지 (바가지 위험)",
                  "Grab을 대신 잡아주겠다고 호객하거나 스마트폰을 보자고 하면 사기꾼이니 피할것",
                  "그랩 앱 미리 설치 및 결제수단 등록 필수",
                  "Grab에 미리 결제카드를 등록해 놓은 경우 공항에서 출차시 기사가 톨게이트에 지불하는 주차비도 포함되서 결제되므로 목적지 도착시 현금지급 필요없음",
                ].map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                    <span className="mt-0.5">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">요금/소요시간 안내</span>
              </div>
              <div className="space-y-1 text-sm text-[#666666] dark:text-[#BBBBBB]">
                {[
                  { dest: "미케비치", price: "약 10-15만동", time: "25분-30분" },
                  { dest: "한시장", price: "약 8-10만동", time: "15분-20분" },
                  { dest: "호이안", price: "약 35-45만동", time: "50분-1시간" },
                ].map((r, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span>{r.dest}</span>
                    <div className="flex items-center">
                      <span className="font-medium w-24 text-right" style={{ color: primaryColor }}>{r.price}</span>
                      <span className="ml-2 mr-1 text-[#999999]">|</span>
                      <span className="font-medium w-20 text-right" style={{ color: primaryColor }}>{r.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[#999999] mt-2 text-[13px]">그랩요금은 탑승시간, 날씨, 공휴일에 따라 달라질 수 있음</p>
            </div>
            <div className="rounded-xl p-3" style={{ backgroundColor: `${primaryColor}10` }}>
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="text-sm font-semibold" style={{ color: primaryColor }}>Tip!</span>
              </div>
              <ul className="space-y-1.5">
                {[
                  "유심이 없는경우 공항 와이파이 연결하여 그랩 호출가능",
                  "현금/카드 결제 모두 가능",
                  "Grab앱과 비슷한 inDrive앱이나 XanhSM앱을 이용해서 호출 가능",
                ].map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                    <span className="text-[#999999] mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const currentTipsSection = travelTipsData.sections.find(s => s.id === expandedSection);
  const currentAirportSection = airportSections.find(s => s.id === expandedSection);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader
        title="다낭여행 도우미"
        subtitle="다낭 여행에 유용한 정보"
        icon={Lightbulb}
        showBack={mainCategory !== null}
        onBack={mainCategory !== null ? () => { setMainCategory(null); setExpandedSection(null); } : undefined}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        {/* 다낭여행 도우미 - 카테고리 미선택 시에만 표시 */}
        {mainCategory === null && (
          <>
            <h2 className="text-[18px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2 flex items-center gap-1.5">
              <Compass className="w-5 h-5" style={{ color: primaryColor }} />
              다낭여행 도우미
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-2 mb-4">
              {/* 1. 나만의 여행 일정표 */}
              <Link href="/itinerary?from=travel-tips" className="block">
                <div
                  className="relative rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] aspect-[21/9]"
                  data-testid="card-itinerary-shortcut"
                >
                  <img src={itineraryCardThumb} alt="나만의 여행 일정표" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-white drop-shadow flex-shrink-0" />
                      <h3 className="text-base font-bold text-white leading-tight">나만의 여행 일정표</h3>
                    </div>
                    <p className="text-[11px] text-white/80 mt-0.5 ml-7 leading-tight">다낭 여행 일정을 계획하고 관리해요</p>
                  </div>
                </div>
              </Link>
              {/* 2. 공항입국 가이드 */}
              {(() => { const card = CATEGORY_CARDS.find(c => c.id === "airport")!; const IconComponent = card.icon; return (
                <button
                  onClick={() => selectCategory(card.id)}
                  className="relative rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] aspect-[21/9] text-left w-full"
                  data-testid={`category-card-${card.id}`}
                >
                  <img src={card.image} alt={card.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-5 h-5 text-white drop-shadow flex-shrink-0" />
                      <h3 className="text-base font-bold text-white leading-tight">{card.label}</h3>
                    </div>
                    <p className="text-[11px] text-white/80 mt-0.5 ml-7 leading-tight">{card.sublabel}</p>
                  </div>
                </button>
              ); })()}
              {/* 3. 베트남어 소통카드 */}
              <Link href="/communication-cards?from=travel-tips" className="block">
                <div
                  className="relative rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] aspect-[21/9]"
                  data-testid="card-communication-shortcut"
                >
                  <img src={communicationCardThumb} alt="베트남어 소통카드" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-white drop-shadow flex-shrink-0" />
                      <h3 className="text-base font-bold text-white leading-tight">베트남어 소통카드</h3>
                    </div>
                    <p className="text-[11px] text-white/80 mt-0.5 ml-7 leading-tight">현지에서 바로 쓰는 베트남어 소통카드</p>
                  </div>
                </div>
              </Link>
              {/* 4. 다낭여행 팁 */}
              {(() => { const card = CATEGORY_CARDS.find(c => c.id === "tips")!; const IconComponent = card.icon; return (
                <button
                  onClick={() => selectCategory(card.id)}
                  className="relative rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] aspect-[21/9] text-left w-full"
                  data-testid={`category-card-${card.id}`}
                >
                  <img src={card.image} alt={card.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-5 h-5 text-white drop-shadow flex-shrink-0" />
                      <h3 className="text-base font-bold text-white leading-tight">{card.label}</h3>
                    </div>
                    <p className="text-[11px] text-white/80 mt-0.5 ml-7 leading-tight">{card.sublabel}</p>
                  </div>
                </button>
              ); })()}
              {/* 5. 긴급상황 발생시 */}
              {(() => { const card = CATEGORY_CARDS.find(c => c.id === "emergency")!; const IconComponent = card.icon; return (
                <button
                  onClick={() => selectCategory(card.id)}
                  className="relative rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] hover:shadow-[0px_4px_8px_rgba(0,0,0,0.12)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98] aspect-[21/9] text-left w-full"
                  data-testid={`category-card-${card.id}`}
                >
                  <img src={card.image} alt={card.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-5 h-5 text-white drop-shadow flex-shrink-0" />
                      <h3 className="text-base font-bold text-white leading-tight">{card.label}</h3>
                    </div>
                    <p className="text-[11px] text-white/80 mt-0.5 ml-7 leading-tight">{card.sublabel}</p>
                  </div>
                </button>
              ); })()}
            </div>

          </>
        )}

        {/* 카테고리 선택됐을 때 뒤로가기 버튼 */}
        {mainCategory !== null && (
          <button
            onClick={() => {
              if (fromMyList) {
                setLocation("/my-list");
              } else {
                setMainCategory(null);
                setExpandedSection(null);
              }
            }}
            className="flex items-center gap-1.5 mb-4 text-sm font-medium text-[#666666] dark:text-[#BBBBBB] hover:text-[#1A1A1A] dark:hover:text-[#ECEDEE] transition-colors"
            data-testid="button-back-to-categories"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{fromMyList ? "내 리스트로 돌아가기" : (CATEGORY_CARDS.find(c => c.id === mainCategory)?.label ?? "카테고리") + " 선택으로 돌아가기"}</span>
          </button>
        )}

        {/* 다낭여행 팁 */}
        {mainCategory === "tips" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {/* 한시장 쇼핑팁 카드 */}
            <div
              onClick={() => toggleSection("han-market")}
              className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left cursor-pointer ${expandedSection === "han-market" ? "ring-2" : ""}`}
              style={{ boxShadow: expandedSection === "han-market" ? `0 0 0 2px ${primaryColor}` : undefined }}
              data-testid="section-card-han-market"
            >
              <div className="relative aspect-[16/9]">
                <img src="/han-market-images/bag-rattan.jpg" alt="한시장 쇼핑팁" className="w-full h-full object-cover" />
                <button
                  onClick={(e) => { e.stopPropagation(); toggleSavedItem("han-market", "한시장 쇼핑팁", "tip", { image: "/han-market-images/bag-rattan.jpg" }); }}
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/30 flex items-center justify-center"
                  data-testid="save-han-market"
                >
                  <Heart className={`w-3.5 h-3.5 ${isItemSaved("han-market", "tip") ? "fill-red-500 text-red-500" : "text-white"}`} />
                </button>
              </div>
              <div className="px-2 py-1">
                <div className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                  <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">한시장 쇼핑팁</h3>
                </div>
              </div>
            </div>
            {travelTipsData.sections.map((section) => {
              const Icon = getIcon(section.icon);
              const sectionImage = SECTION_IMAGES[section.id] || etcImage;

              return (
                <div
                  key={section.id}
                  onClick={() => toggleSection(section.id)}
                  className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left cursor-pointer ${expandedSection === section.id ? "ring-2" : ""}`}
                  style={{ boxShadow: expandedSection === section.id ? `0 0 0 2px ${primaryColor}` : undefined }}
                  data-testid={`section-card-${section.id}`}
                >
                  <div className="relative aspect-[16/9]">
                    <img src={sectionImage} alt={section.title} className="w-full h-full object-cover" />
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleSavedItem(section.id, section.title, "tip", { image: sectionImage }); }}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/30 flex items-center justify-center"
                      data-testid={`save-section-${section.id}`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isItemSaved(section.id, "tip") ? "fill-red-500 text-red-500" : "text-white"}`} />
                    </button>
                  </div>
                  <div className="px-2 py-1">
                    <div className="flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                      <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">{section.title}</h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 공항입국 가이드 */}
        {mainCategory === "airport" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {airportSections.map((section) => {
              const IconComponent = section.icon;
              return (
                <div
                  key={section.id}
                  onClick={() => toggleSection(section.id)}
                  className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer ${expandedSection === section.id ? "ring-2" : ""}`}
                  style={{ boxShadow: expandedSection === section.id ? `0 0 0 2px ${primaryColor}` : undefined }}
                  data-testid={`airport-card-${section.id}`}
                >
                  <div className="relative aspect-[21/9]">
                    <img src={section.image} alt={section.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="px-2 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <IconComponent className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                      <h3 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">{section.name}</h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 긴급상황 발생시 */}
        {mainCategory === "emergency" && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {emergencyCards.map((card) => {
              const IconComponent = card.icon;
              return (
                <Link href={`/emergency?section=${card.id}&from=travel-tips`} key={card.id}>
                  <div
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    data-testid={`emergency-card-${card.id}`}
                  >
                    <div className="relative aspect-[21/9]">
                      <img src={card.image} alt={card.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="px-2 py-1.5">
                      <div className="flex items-center gap-1.5">
                        <IconComponent className="w-3.5 h-3.5" style={{ color: card.color }} />
                        <h3 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">{card.title}</h3>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* 다낭여행 팁 모달 */}
      {mainCategory === "tips" && expandedSection && currentTipsSection && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
          onClick={() => setExpandedSection(null)}
        >
          <div
            className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                {(() => {
                  const Icon = getIcon(currentTipsSection.icon);
                  return <Icon className="w-5 h-5" style={{ color: primaryColor }} />;
                })()}
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{currentTipsSection.title}</h2>
              </div>
              <button
                onClick={() => setExpandedSection(null)}
                className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#404244] flex items-center justify-center"
                data-testid="button-close-modal"
              >
                <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[calc(90vh-60px)] pb-20">
              <div className="p-4 space-y-2">
                {currentTipsSection.items && currentTipsSection.items.map((item: any, idx: number) => {
                  const itemId = `${currentTipsSection.id}-${idx}`;
                  const isItemExpanded = expandedItems.includes(itemId);
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleItem(itemId)}
                      className="w-full text-left bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3"
                      data-testid={`item-${itemId}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-base text-[#1A1A1A] dark:text-[#ECEDEE]">{item.title}</span>
                        {isItemExpanded ? <ChevronUp className="w-4 h-4 text-[#999999]" /> : <ChevronDown className="w-4 h-4 text-[#999999]" />}
                      </div>
                      {isItemExpanded && (
                        <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-2 whitespace-pre-line">{item.content}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 한시장 쇼핑팁 모달 */}
      {mainCategory === "tips" && expandedSection === "han-market" && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
          onClick={() => setExpandedSection(null)}
        >
          <div
            className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" style={{ color: primaryColor }} />
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">한시장 쇼핑팁</h2>
              </div>
              <button
                onClick={() => setExpandedSection(null)}
                className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#404244] flex items-center justify-center"
                data-testid="button-close-han-market-modal"
              >
                <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[calc(90vh-60px)] pb-8">
              <div className="p-3 grid grid-cols-1 gap-3">
                {[
                  { src: "/han-market-images/market-map.jpg", title: "한시장 지도" },
                  { src: "/han-market-images/price-list.png", title: "한시장 시세표" },
                  { src: "/han-market-images/bag-accessory.jpg", title: "가방/악세사리" },
                  { src: "/han-market-images/crocs-shoes.jpg", title: "크록스/신발" },
                  { src: "/han-market-images/nike-aodai.jpg", title: "나이키/아오자이" },
                  { src: "/han-market-images/underwear-hawaii.jpg", title: "속옷/하와이안" },
                  { src: "/han-market-images/hat-accessory.jpg", title: "모자/악세사리" },
                  { src: "/han-market-images/bag-rattan.jpg", title: "가방/라탄" },
                  { src: "/han-market-images/fruit.jpg", title: "과일" },
                  { src: "/han-market-images/food.jpg", title: "식료품" },
                  { src: "/han-market-images/souvenir.jpg", title: "기념품/기타" },
                  { src: "/han-market-images/crocs.jpg", title: "크록스" },
                  { src: "/han-market-images/brand-shoes.jpg", title: "브랜드 신발" },
                  { src: "/han-market-images/nike-clothing.jpg", title: "나이키/의류" },
                  { src: "/han-market-images/aodai.jpg", title: "아오자이" },
                  { src: "/han-market-images/underwear.jpg", title: "속옷/잠옷" },
                  { src: "/han-market-images/summer-clothing.jpg", title: "여름 의류" },
                  { src: "/han-market-images/luggage.jpg", title: "캐리어" },
                ].map((item) => (
                  <div
                    key={item.src}
                    className="rounded-xl overflow-hidden shadow-sm cursor-pointer active:opacity-90"
                    onClick={() => setLightboxImage(item.src)}
                  >
                    <img src={item.src} alt={item.title} className="w-full h-auto object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 공항입국 가이드 모달 */}
      {mainCategory === "airport" && expandedSection && currentAirportSection && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setExpandedSection(null)}
        >
          <div
            className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] p-4 flex items-center justify-between border-b border-[#E0E0E0] dark:border-[#404244] z-10">
              <div className="flex items-center gap-2">
                <currentAirportSection.icon className="w-5 h-5" style={{ color: primaryColor }} />
                <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{currentAirportSection.name}</span>
              </div>
              <button
                onClick={() => setExpandedSection(null)}
                className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center"
                data-testid="button-close-section"
              >
                <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
              </button>
            </div>
            <div className="p-4 pb-20">
              {renderAirportSectionContent(expandedSection)}
            </div>
          </div>
        </div>
      )}
      {/* 이미지 전체화면 라이트박스 */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            onClick={() => setLightboxImage(null)}
            data-testid="button-close-lightbox"
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={lightboxImage}
            alt=""
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
