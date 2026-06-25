import spotValleyOfLoveImage from "@/assets/images/spot-valley-of-love.png";
import spotLangbiangImage from "@/assets/images/spot-langbiang.png";
import spotTrucLamImage from "@/assets/images/spot-truc-lam.png";
import spotDalatNightMarketImage from "@/assets/images/spot-dalat-night-market.png";
import spotDomaineDeMarieImage from "@/assets/images/spot-domaine-de-marie.png";
import spotCauDatTeaHillImage from "@/assets/images/spot-cau-dat-tea-hill.png";

const VNA_BASE = "https://www.vietnamairlines.com";

export const SPOT_IMAGES_BY_ID: Record<string, string> = {
  "1": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/ho-xuan-huong-khoac-len-minh-ve-dep-tho-mong.jpg`,
  "2": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/quang-truong-lam-vien-la-dia-diem-check-in-nu-hoa-atiso-khi-den-da-lat.jpg`,
  "3": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/nha-tho-con-ga-noi-bat-voi-kien-truc-gothic-co-kinh.jpg`,
  "4": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/dinh-bao-dai-la-noi-luu-giu-cac-phong-lam-viec-cua-vua-bao-dai.jpg`,
  "5": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/ga-da-lat-la-mot-trong-nhung-nha-ga-co-dep-nhat-dong-duong.jpg`,
  "6": spotValleyOfLoveImage,
  "7": spotLangbiangImage,
  "8": spotTrucLamImage,
  "9": spotDalatNightMarketImage,
  "10": spotDomaineDeMarieImage,
  "11": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/thac-datanla-tua-buc-tranh-hung-vi.jpg`,
  "12": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/ho-tuyen-lam-hien-len-nhu-mot-buc-tranh-son-thuy-huu-tinh.jpg`,
  "13": "https://upload.wikimedia.org/wikipedia/commons/c/c2/Linh_Phuoc_pagoda%2C_Da_Lat.jpg",
  "14": spotCauDatTeaHillImage,
  "15": `${VNA_BASE}/content/dam/legacy-site-assets/SEO-images/2025%20SEO/Traffic%20TV/da-lat-co-gi-choi/duong-ham-dat-set-gay-an-tuong-boi-nhieu-cong-trinh-kien-truc-noi-tieng-duoc-hoan-thien-ti-mi-tu-dat-set.jpg`,
  "16": "https://images.trvl-media.com/place/553248622626023394/c2a62816-c20e-4b0d-847b-fc1f8b03be1f.jpg?h=580&impolicy=fcrop&q=mediumHigh&w=1040",
};

export const DEFAULT_SPOT_IMAGE = SPOT_IMAGES_BY_ID["1"];

export function getSpotImage(spotId: string): string {
  return SPOT_IMAGES_BY_ID[spotId] || DEFAULT_SPOT_IMAGE;
}
