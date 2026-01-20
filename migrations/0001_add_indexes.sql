-- Add indexes to existing tables (safe to run multiple times with IF NOT EXISTS)

-- Sessions indexes
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS sessions_user_id_expires_at_idx ON sessions(user_id, expires_at);

-- Analytics Events indexes
CREATE INDEX IF NOT EXISTS analytics_events_user_id_idx ON analytics_events(user_id);
CREATE INDEX IF NOT EXISTS analytics_events_place_id_idx ON analytics_events(place_id);
CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS analytics_events_event_type_idx ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS analytics_events_user_id_created_at_idx ON analytics_events(user_id, created_at);
CREATE INDEX IF NOT EXISTS analytics_events_place_id_created_at_idx ON analytics_events(place_id, created_at);

-- Daily Traffic Stats indexes
CREATE INDEX IF NOT EXISTS daily_traffic_stats_date_idx ON daily_traffic_stats(date);

-- Place Stats indexes
CREATE INDEX IF NOT EXISTS place_stats_place_id_idx ON place_stats(place_id);
CREATE INDEX IF NOT EXISTS place_stats_date_idx ON place_stats(date);
CREATE INDEX IF NOT EXISTS place_stats_place_id_date_idx ON place_stats(place_id, date);

-- Coupon Usages indexes
CREATE INDEX IF NOT EXISTS coupon_usages_user_id_idx ON coupon_usages(user_id);
CREATE INDEX IF NOT EXISTS coupon_usages_place_id_idx ON coupon_usages(place_id);
CREATE INDEX IF NOT EXISTS coupon_usages_user_place_idx ON coupon_usages(user_id, place_id);

-- Subscriptions indexes
CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS subscriptions_status_idx ON subscriptions(status);
CREATE INDEX IF NOT EXISTS subscriptions_user_id_status_idx ON subscriptions(user_id, status);

-- Payments indexes
CREATE INDEX IF NOT EXISTS payments_user_id_idx ON payments(user_id);
CREATE INDEX IF NOT EXISTS payments_status_idx ON payments(status);
CREATE INDEX IF NOT EXISTS payments_created_at_idx ON payments(created_at);

-- Business Inquiries indexes
CREATE INDEX IF NOT EXISTS business_inquiries_user_id_idx ON business_inquiries(user_id);
CREATE INDEX IF NOT EXISTS business_inquiries_status_idx ON business_inquiries(status);
CREATE INDEX IF NOT EXISTS business_inquiries_created_at_idx ON business_inquiries(created_at);

-- Business Registrations indexes
CREATE INDEX IF NOT EXISTS business_registrations_user_id_idx ON business_registrations(user_id);
CREATE INDEX IF NOT EXISTS business_registrations_status_idx ON business_registrations(status);
CREATE INDEX IF NOT EXISTS business_registrations_category_id_idx ON business_registrations(category_id);
CREATE INDEX IF NOT EXISTS business_registrations_business_origin_idx ON business_registrations(business_origin);
CREATE INDEX IF NOT EXISTS business_registrations_created_at_idx ON business_registrations(created_at);
CREATE INDEX IF NOT EXISTS business_registrations_status_category_idx ON business_registrations(status, category_id);
CREATE INDEX IF NOT EXISTS business_registrations_status_origin_idx ON business_registrations(status, business_origin);

-- Premium Guides indexes
CREATE INDEX IF NOT EXISTS premium_guides_guide_type_idx ON premium_guides(guide_type);
CREATE INDEX IF NOT EXISTS premium_guides_is_active_idx ON premium_guides(is_active);
CREATE INDEX IF NOT EXISTS premium_guides_category_id_idx ON premium_guides(category_id);
CREATE INDEX IF NOT EXISTS premium_guides_guide_type_active_idx ON premium_guides(guide_type, is_active);

-- Categories indexes
CREATE INDEX IF NOT EXISTS categories_parent_id_idx ON categories(parent_id);
CREATE INDEX IF NOT EXISTS categories_business_origin_idx ON categories(business_origin);
CREATE INDEX IF NOT EXISTS categories_level_idx ON categories(level);
