-- Add insert schema for payments
-- (No schema change needed, just table creation)

-- Advertisement Purchases Table
CREATE TABLE IF NOT EXISTS ad_purchases (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR NOT NULL,
  business_id VARCHAR,
  payment_id VARCHAR,
  ad_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link_url TEXT,
  target_category_id TEXT,
  duration INTEGER NOT NULL,
  start_date TIMESTAMP,
  end_date TIMESTAMP,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment',
  impressions INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  activated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS ad_purchases_user_id_idx ON ad_purchases(user_id);
CREATE INDEX IF NOT EXISTS ad_purchases_business_id_idx ON ad_purchases(business_id);
CREATE INDEX IF NOT EXISTS ad_purchases_status_idx ON ad_purchases(status);
CREATE INDEX IF NOT EXISTS ad_purchases_ad_type_idx ON ad_purchases(ad_type);
CREATE INDEX IF NOT EXISTS ad_purchases_end_date_idx ON ad_purchases(end_date);

-- Business Entry Fee Plans Table
CREATE TABLE IF NOT EXISTS business_entry_plans (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  amount INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  features TEXT[],
  is_featured BOOLEAN DEFAULT FALSE,
  is_premium BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Ad Price Plans Table
CREATE TABLE IF NOT EXISTS ad_price_plans (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_type TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  amount INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  features TEXT[],
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default business entry plans
INSERT INTO business_entry_plans (id, name, description, amount, duration, features, is_featured, is_premium, sort_order)
VALUES 
  ('plan-basic', '기본 입점', '기본 업소 등록', 0, 365, ARRAY['기본 업소 정보 등록', '검색 노출', '업소 상세페이지'], FALSE, FALSE, 1),
  ('plan-standard', '스탠다드', '메인화면 노출 포함', 99000, 365, ARRAY['기본 입점 기능 포함', '메인화면 추천 업소 노출', '우선 검색 노출'], TRUE, FALSE, 2),
  ('plan-premium', '프리미엄', '프리미엄 섹션 노출 포함', 199000, 365, ARRAY['스탠다드 기능 포함', '프리미엄 섹션 노출', '광고 배너 1개월 무료', '통계 대시보드'], TRUE, TRUE, 3)
ON CONFLICT (id) DO NOTHING;

-- Insert default ad price plans
INSERT INTO ad_price_plans (id, ad_type, name, description, amount, duration, features, sort_order)
VALUES 
  ('ad-banner-week', 'banner_top', '상단 배너 1주', '메인화면 상단 배너 광고', 50000, 7, ARRAY['메인화면 상단 노출', '클릭 통계 제공'], 1),
  ('ad-banner-month', 'banner_top', '상단 배너 1개월', '메인화면 상단 배너 광고', 150000, 30, ARRAY['메인화면 상단 노출', '클릭 통계 제공', '10% 할인'], 2),
  ('ad-featured-week', 'featured_list', '추천 목록 1주', '카테고리 상단 추천 노출', 30000, 7, ARRAY['카테고리 상단 노출', '추천 배지'], 3),
  ('ad-featured-month', 'featured_list', '추천 목록 1개월', '카테고리 상단 추천 노출', 100000, 30, ARRAY['카테고리 상단 노출', '추천 배지', '10% 할인'], 4),
  ('ad-category-week', 'category_highlight', '카테고리 하이라이트 1주', '특정 카테고리 하이라이트', 40000, 7, ARRAY['카테고리 페이지 상단', '눈에 띄는 디자인'], 5),
  ('ad-search-boost', 'search_boost', '검색 우선노출 1개월', '검색 결과 상위 노출', 80000, 30, ARRAY['검색 결과 상위 노출', '검색 통계 제공'], 6)
ON CONFLICT (id) DO NOTHING;
