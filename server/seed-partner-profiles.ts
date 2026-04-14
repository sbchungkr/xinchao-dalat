import { db } from "./db";
import { partnerProfiles, partnerAffiliateBusinesses } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

const PARTNER_SEEDS = [
  {
    id: "navercafe-danangdokkaebi",
    type: "navercafe",
    name: "다낭도깨비",
    image: "/category-images/navercafe.svg",
    color: "#03C75A",
    discountRate: "5~10%",
    discountNote: "카페 회원 방문할인",
    isActive: true,
    affiliates: [] as any[],
  },
  {
    id: "youtuber-danangcutie",
    type: "youtuber",
    name: "다낭이쁜이",
    image: "/youtuber-images/danang-ippeuni.jpg",
    color: "#FF6B6B",
    discountRate: "5~10%",
    discountNote: "채널 구독자 방문할인",
    isActive: true,
    affiliates: [] as any[],
  },
  {
    id: "youtuber-seodori",
    type: "youtuber",
    name: "서도리",
    image: "/youtuber-images/seodori.jpg",
    youtubeUrl: "https://www.youtube.com/@seo.do_ri",
    color: "#6C63FF",
    discountRate: "5~30%",
    discountNote: "서도리 시청자 방문할인",
    isActive: true,
    affiliates: [
      { id: "kr-kaldi-banh-mi", discountRate: "10%", note: "식당10%" },
      { id: "kor-massage-heaven", discountRate: "30%", note: "마사지30%" },
      { id: "kor-massage-spafield", badges: [{ label: "마사지", rate: "20%" }, { label: "이발관", rate: "10%" }, { label: "네일", rate: "15%" }], note: "마사지20%·이발관10%·네일15%" },
      { id: "kor-massage-cung", discountRate: "20%", note: "마사지20%+차비지원" },
      { id: "13cd6397-6659-434e-967f-7dbf7014fca0", discountRate: "10%", note: "이발관10%" },
      { id: "0978eb8f-fc25-4125-ab3a-d9e6b5242ecc", discountRate: "90분 45만동 균일가", note: "90분 45만동 균일가", raw: true },
      { id: "0aea9633-4c0d-48d3-a974-1a3efec07eff", discountRate: "10%", note: "목욕10%" },
      { id: "kr-blackpearl", discountRate: "10%", note: "해산물10%" },
      { id: "kr-tom82", discountRate: "10%", note: "해산물10%" },
      { id: "kr-musoe-salon", discountRate: "10%", note: "고기10%" },
      { id: "kr-015", discountRate: "10%", note: "국밥10%" },
      { id: "13dbd5ac-3d17-409e-8708-eebd96c90857", discountRate: "10%", note: "쇼핑10%" },
      { id: "3993c56d-ea2e-4653-9d30-edfe07629b33", discountRate: "90분 80만동 균일가", note: "90분 80만동 균일가", raw: true },
      { id: "ccb51a7c-1625-47d6-bb37-efc5dede051f", discountRate: "5%", note: "기념품5%" },
      { id: "imitation-hluxury", discountRate: "10%", note: "쇼핑10%" },
    ],
  },
];

export async function seedPartnerProfiles() {
  for (const seed of PARTNER_SEEDS) {
    try {
      const { affiliates, ...profileData } = seed;

      const [existing] = await db
        .select({ id: partnerProfiles.id })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, seed.id))
        .limit(1);

      if (!existing) {
        await db.insert(partnerProfiles).values(profileData);
        console.log(`[seed-pp] 파트너 프로필 생성: ${seed.name} (${seed.id})`);

        for (const aff of affiliates) {
          const { id: businessId, ...rest } = aff;
          await db.insert(partnerAffiliateBusinesses).values({
            partnerId: seed.id,
            businessId,
            discountRate: rest.discountRate ?? null,
            note: rest.note ?? null,
            raw: rest.raw ?? false,
            badges: rest.badges ?? null,
          });
        }
        console.log(`[seed-pp] ${seed.name} 제휴업소 ${affiliates.length}개 등록`);
      } else {
        console.log(`[seed-pp] ${seed.name} 이미 존재 (스킵)`);
      }
    } catch (err) {
      console.error(`[seed-pp] 실패 (${seed.id}):`, err);
    }
  }
}
