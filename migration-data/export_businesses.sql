COPY (
  SELECT 
    id, user_id, name, name_vi, category_id, subcategory_id, business_origin,
    description, description_vi, phone, kakao_id, website, address, address_vi,
    map_url, latitude, longitude, district, main_image, 
    gallery_images, menu_images, menu_title, price_range, representative_menu, 
    tags, special_note, special_note_vi, operating_hours, closed_days, alerts,
    ownership_type, reservation_required, parking_available, is_featured, is_premium,
    view_count, status, approved_at, rejection_reason, created_at, updated_at
  FROM business_registrations
) TO STDOUT WITH (FORMAT CSV, HEADER true);
