-- ============================================================================
-- Daryx (داريكس) | 003 — Egyptian Luxury Real Estate Seed Data
-- ============================================================================

-- Seed Verified Brokers
INSERT INTO public.profiles (
  id, full_name, full_name_ar, role, phone, whatsapp, avatar_url,
  agency_name, agency_name_ar, bio_en, bio_ar, years_experience, verified
) VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Karim El-Mansoury', 'كريم المنصوري', 'broker', '+201009876543', '201009876543',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    'Daryx Private Advisory', 'داريكس للاستشارات العقارية الخاصة',
    'Senior luxury property advisor specializing in New Cairo Fifth Settlement villas and waterfront North Coast residences.',
    'مستشار عقاري أول متخصص في فيلات التجمع الخامس بالقاهرة الجديدة والوحدات الساحلية الفاخرة بالساحل الشمالي.',
    11, true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'Nadia El-Shazly', 'نادية الشاذلي', 'broker', '+201112345678', '201112345678',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    'Solera West Estates', 'سوليرا ويست العقارية',
    'Architectural real estate consultant focused on Sheikh Zayed, New Zayed, and high-yield commercial offices in New Capital.',
    'مستشارة عقارية معمارية متخصصة في الشيخ زايد وزايد الجديدة والمكاتب التجارية عالية العائد بالعاصمة الإدارية.',
    9, true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Tarek Abdelrahman', 'طارق عبد الرحمن', 'broker', '+201223456789', '201223456789',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    'Nile Horizon Realty', 'نايل هورايزون العقارية',
    'Specialist in Zamalek heritage residences, Maadi diplomatic villas, and Ras El Hekma signature beachfront homes.',
    'متخصص في شقق الزمالك التراثية وفيلات المعادي الدبلوماسية ومنازل الشاطئ الفاخرة في رأس الحكمة.',
    14, true
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Premier Egyptian Compounds
INSERT INTO public.compounds (
  id, slug, name_en, name_ar, developer_en, developer_ar,
  governorate, city, city_ar, description_en, description_ar,
  cover_image, min_price_egp, min_down_payment_pct, max_installment_years,
  delivery_year, lat, lng, is_featured
) VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    'mivida-gardens-new-cairo',
    'Mivida Architectural Gardens', 'ميفيدا جاردنز المعمارية',
    'Emaar Misr', 'إعمار مصر',
    'Cairo', 'New Cairo', 'القاهرة الجديدة',
    'An iconic eco-luxury masterplan in Fifth Settlement featuring Santa Barbara architectural courtyards, botanical trails, and private clubhouses.',
    'مجتمع سكني فاخر صديق للبيئة في التجمع الخامس يتميز بطراز معماري مستوحى من سانتا باربرا ومسارات خضراء ونوادٍ خاصة.',
    'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80',
    11500000, 10, 8, 2027, 30.0176, 31.4913, true
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'zed-west-sheikh-zayed',
    'ZED Signature Park', 'زد سيجنتشر بارك',
    'Ora Developers', 'أورا للتطوير العقاري',
    'Giza', 'Sheikh Zayed', 'الشيخ زايد',
    'Elevated park-front residences overlooking 65 acres of landscaped central park with curated dining and architectural skyline towers.',
    'وحدات سكنية فاخرة تطل مباشرة على ٦٥ فداناً من الحدائق المركزية مع مطاعم راقية وأبراج معمارية حديثة.',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
    9800000, 10, 9, 2028, 30.0444, 30.9858, true
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'marassi-bay-north-coast',
    'Marassi Lagoon Sanctuary', 'مراسي لاجون سانكتشواري',
    'Emaar Misr', 'إعمار مصر',
    'Matrouh', 'North Coast', 'الساحل الشمالي',
    'Mediterranean beachfront living on Sidi Abdelrahman Bay with crystal lagoons, international yacht marina, and travertine villas.',
    'حياة متوسطية فاخرة على خليج سيدي عبد الرحمن مع بحيرات كريستالية ومرسى يخوت دولي وفيلات من حجر الترافرتين.',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
    16200000, 5, 8, 2027, 30.9718, 28.7582, true
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'il-bosco-new-capital',
    'IL Bosco Vertical Forest', 'إل بوسكو الغابة العمودية',
    'Misr Italia', 'مصر إيطاليا',
    'Cairo', 'New Administrative Capital', 'العاصمة الإدارية الجديدة',
    'Pioneering biophilic architecture in the heart of New Capital with sky-bridge residences, creek valleys, and smart infrastructure.',
    'عمارة بيوفيلية رائدة في قلب العاصمة الإدارية الجديدة مع جسور سماوية ووديان خضراء وبنية تحتية ذكية.',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80',
    7400000, 10, 10, 2028, 30.0131, 31.7325, true
  )
ON CONFLICT (id) DO NOTHING;

-- Seed 8 Architectural Luxury Properties across Egypt
INSERT INTO public.properties (
  id, broker_id, compound_id, slug,
  title_en, title_ar, description_en, description_ar,
  listing_type, property_type, price_egp, down_payment_egp, installment_years,
  area_sqm, bedrooms, bathrooms, delivery_year, finishing, finishing_ar,
  governorate, governorate_ar, city, city_ar, address_en, address_ar,
  lat, lng, amenities, status, is_featured, views_count
) VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'travertine-courtyard-villa-mivida-new-cairo',
    'Travertine Courtyard Villa in Mivida', 'فيلا فناء الترافرتين في ميفيدا',
    'A serene standalone villa sculpted in natural travertine limestone and floor-to-ceiling bronze glazing. Features a private heated plunge pool, double-height reception overlooking manicured gardens, smart KNX climate automation, and a dedicated maid & driver suite.',
    'فيلا مستقلة هادئة مصممة من حجر الترافرتين الطبيعي وواجهات زجاجية كاملة. تضم مسبحاً خاصاً مدفأ وريسبشن مزدوج الارتفاع مطل على الحدائق ونظام تحكم ذكي كامل وغرفة مربية وسائق.',
    'sale', 'villa', 34500000, 3450000, 8,
    420, 5, 6, 2027, 'Ultra Super Lux', 'ألترا سوبر لوكس',
    'Cairo', 'القاهرة', 'New Cairo', 'القاهرة الجديدة',
    'Parcel 14, South 90th Axis, Fifth Settlement', 'قطعة ١٤، محور التسعين الجنوبي، التجمع الخامس',
    30.0192, 31.4945,
    ARRAY['Private Pool', 'Smart Home', 'Landscape View', 'Clubhouse', '24/7 Security', 'Covered Parking'],
    'published', true, 412
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222202',
    'park-view-sky-penthouse-zed-sheikh-zayed',
    'Park-View Sky Penthouse at ZED West', 'بنتهاوس بإطلالة على الحديقة في زد ويست',
    'Elevated duplex penthouse commanding unobstructed 270-degree views of ZED Central Park. Includes a 95m² landscaped roof terrace, Italian marble kitchen island, private elevator lobby, and flexible 9-year developer installments.',
    'بنتهاوس دوبلكس فاخر بإطلالة بانورامية ٢٧٠ درجة على حديقة زد المركزية. يشمل روف جاردن بمساحة ٩٥ متر مربع ومطبخ رخام إيطالي ومصعد خاص مع تقسيط مرن حتى ٩ سنوات.',
    'sale', 'penthouse', 19800000, 1980000, 9,
    275, 4, 4, 2028, 'Fully Finished + ACs', 'تشطيب كامل بالتكييفات',
    'Giza', 'الجيزة', 'Sheikh Zayed', 'الشيخ زايد',
    'ZED Towers Precinct, Al Nozha Road, Sheikh Zayed', 'أبراج زد، طريق النزهة، الشيخ زايد',
    30.0468, 30.9891,
    ARRAY['Central Park View', 'Roof Terrace', 'Private Elevator', 'Concierge', 'Gym & Spa'],
    'published', true, 329
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222203',
    'lagoon-front-signature-chalet-marassi',
    'Lagoon-Front Signature Chalet in Marassi', 'شاليه فاخر مطل على اللاجون في مراسي',
    'Direct swimmable lagoon frontage in Sidi Abdelrahman. Designed with whitewashed Mediterranean geometry, shaded pergola lounge, three en-suite bedrooms, and immediate access to the private beach club and yacht marina.',
    'إطلالة مباشرة على اللاجون القابل للسباحة في سيدي عبد الرحمن. تصميم متوسطي راقٍ مع برجولة خارجية وثلاث غرف نوم ماستر ودخول مباشر للنادي الشاطئي ومرسى اليخوت.',
    'sale', 'chalet', 17600000, 1760000, 7,
    185, 3, 3, 2027, 'Fully Furnished', 'مفروش بالكامل',
    'Matrouh', 'مطروح', 'North Coast', 'الساحل الشمالي',
    'Sidi Abdelrahman Bay, KM 129, North Coast', 'خليج سيدي عبد الرحمن، الكيلو ١٢٩، الساحل الشمالي',
    30.9735, 28.7610,
    ARRAY['Lagoon Front', 'Beach Access', 'Yacht Marina', 'Furnished', 'Golf Course'],
    'published', true, 518
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    '11111111-1111-4111-8111-111111111103',
    NULL,
    'nile-panorama-residence-zamalek-cairo',
    'Nile Panorama Heritage Residence — Zamalek', 'شقة بانوراما النيل التراثية — الزمالك',
    'Rare full-floor Nile view residence in Zamalek. Meticulously restored herringbone oak flooring, 3.6m high ceilings, bespoke walnut library, expansive sunset balcony directly facing the Nile River, and two underground parking bays.',
    'شقة نادرة بدور كامل وإطلالة مباشرة على النيل في قلب الزمالك. أرضيات باركيه بلوط طبيعي، أسقف بارتفاع ٣.٦ متر، تراس واسع لغروب الشمس، وجراج خاص لسيارتين.',
    'rent', 'apartment', 145000, 0, 0,
    310, 3, 4, 2024, 'Designer Furnished', 'تشطيب ديزاينر مفروش',
    'Cairo', 'القاهرة', 'Zamalek', 'الزمالك',
    'Abu El Feda Street, Zamalek Island', 'شارع أبو الفدا، جزيرة الزمالك',
    30.0626, 31.2197,
    ARRAY['Direct Nile View', 'High Ceilings', 'Concierge', 'Underground Parking', 'Fiber Internet'],
    'published', true, 287
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222204',
    'biophilic-twin-house-il-bosco-new-capital',
    'Biophilic Creek Twin House — IL Bosco', 'توين هاوس مطل على الوادي الأخضر — إل بوسكو',
    'Modern twin house integrated seamlessly into the green creek valley of New Capital R7. Generous sunlit living pavilion, private garden wrap-around, nanny quarters, and 10-year zero-interest installment structure.',
    'توين هاوس عصري مدمج في الوادي الأخضر بمنطقة R7 بالعاصمة الإدارية الجديدة. صالة معيشة مشمسة، حديقة خاصة محيطة، وتقسيط حتى ١٠ سنوات بدون فوائد.',
    'sale', 'twin_house', 14200000, 1420000, 10,
    260, 4, 4, 2028, 'Core & Shell', 'نصف تشطيب',
    'Cairo', 'القاهرة', 'New Administrative Capital', 'العاصمة الإدارية الجديدة',
    'District R7, Mohammed Bin Zayed South Axis', 'الحي السابع R7، محور محمد بن زايد الجنوبي',
    30.0150, 31.7362,
    ARRAY['Private Garden', 'Biophilic Park', 'Smart Grid', 'Clubhouse', 'Cycling Track'],
    'published', false, 194
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222201',
    'garden-corner-apartment-golden-square',
    'Garden Corner Residence — Golden Square', 'شقة بحديقة خاصة في المربع الذهبي',
    'Ground-floor architectural residence with 80m² private walled garden in New Cairo Golden Square. Open-plan Scandinavian kitchen, travertine bath suites, and steps from the boulevard retail promenade.',
    'شقة أرضية بحديقة خاصة مسورة ٨٠ متر مربع في المربع الذهبي بالتجمع الخامس. مطبخ مفتوح بتصميم اسكندنافي وحمامات ترافرتين على بُعد خطوات من الممشى التجاري.',
    'sale', 'apartment', 9400000, 940000, 8,
    178, 3, 3, 2026, 'Fully Finished', 'تشطيب كامل',
    'Cairo', 'القاهرة', 'New Cairo', 'القاهرة الجديدة',
    'Golden Square, Fifth Settlement, New Cairo', 'المربع الذهبي، التجمع الخامس، القاهرة الجديدة',
    30.0281, 31.5062,
    ARRAY['Private Garden', 'Clubhouse', 'Kids Area', '24/7 Security', 'Underground Parking'],
    'published', false, 246
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    '11111111-1111-4111-8111-111111111102',
    NULL,
    'grade-a-executive-office-new-capital-cbd',
    'Grade-A Executive Office — New Capital CBD', 'مكتب تنفيذي فئة A — الحي المالي بالعاصمة',
    'LEED-certified corner executive office facing the Iconic Tower in the Central Business District. High-speed fiber backbone, double-glazed acoustic facade, executive boardroom, and guaranteed corporate rental yield.',
    'مكتب تنفيذي بواجهة زجاجية عازلة للصوت معتمد بيئياً LEED ويطل مباشرة على البرج الأيقوني في الحي المالي. مثالي للاستثمار التجاري بعائد إيجاري مرتفع.',
    'sale', 'commercial', 11200000, 1680000, 7,
    142, 0, 2, 2027, 'Finished + Central AC', 'تشطيب كامل وتكييف مركزي',
    'Cairo', 'القاهرة', 'New Administrative Capital', 'العاصمة الإدارية الجديدة',
    'Central Business District, Iconic Tower Plaza', 'منطقة الأعمال المركزية، ساحة البرج الأيقوني',
    30.0074, 31.7418,
    ARRAY['Iconic Tower View', 'LEED Certified', 'Central AC', 'Smart Access', 'Meeting Lounges'],
    'published', true, 165
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    '11111111-1111-4111-8111-111111111103',
    NULL,
    'diplomatic-garden-villa-degla-maadi',
    'Diplomatic Garden Villa — Degla Maadi', 'فيلا الحديقة الدبلوماسية — دجلة المعادي',
    'Quiet tree-lined residential villa in Degla Maadi favored by international executives and embassies. Mature mango & palm garden, sunlit veranda, five bedrooms, and full backup power generator.',
    'فيلا سكنية هادئة وسط الأشجار في دجلة المعادي مثالية للدبلوماسيين والتنفيذيين. حديقة ناضجة مثمرة، شرفة مشمسة، خمس غرف نوم، ومولد كهرباء احتياطي كامل.',
    'rent', 'villa', 240000, 0, 0,
    510, 5, 5, 2023, 'Luxury Semi-Furnished', 'تشطيب فاخر نصف مفروش',
    'Cairo', 'القاهرة', 'Maadi', 'المعادي',
    'Street 213, Degla, Maadi', 'شارع ٢١٣، دجلة، المعادي',
    29.9598, 31.2775,
    ARRAY['Mature Garden', 'Private Pool', 'Security Gate', 'Staff Suite', 'Backup Generator'],
    'published', false, 203
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Property Media (high-res architectural photography)
INSERT INTO public.property_media (property_id, storage_path, public_url, alt_en, alt_ar, sort_order, is_cover) VALUES
  ('33333333-3333-4333-8333-333333333301', 'seed/villa-1-cover.jpg', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80', 'Travertine Courtyard Villa exterior with pool', 'الواجهة الخارجية لفيلا الترافرتين مع المسبح', 0, true),
  ('33333333-3333-4333-8333-333333333301', 'seed/villa-1-living.jpg', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80', 'Double-height travertine living room', 'صالة معيشة مزدوجة الارتفاع من الترافرتين', 1, false),
  ('33333333-3333-4333-8333-333333333301', 'seed/villa-1-kitchen.jpg', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1400&q=80', 'Architectural kitchen and dining', 'مطبخ وغرفة طعام معمارية', 2, false),

  ('33333333-3333-4333-8333-333333333302', 'seed/penthouse-cover.jpg', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80', 'ZED West Sky Penthouse terrace', 'تراس بنتهاوس زد ويست', 0, true),
  ('33333333-3333-4333-8333-333333333302', 'seed/penthouse-interior.jpg', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=80', 'Panoramic living salon', 'صالة معيشة بانورامية', 1, false),

  ('33333333-3333-4333-8333-333333333303', 'seed/marassi-cover.jpg', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80', 'Marassi Lagoon Chalet waterfront', 'شاليه مراسي المطل على اللاجون', 0, true),
  ('33333333-3333-4333-8333-333333333303', 'seed/marassi-pool.jpg', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80', 'Mediterranean lounge terrace', 'تراس متوسطي هادئ', 1, false),

  ('33333333-3333-4333-8333-333333333304', 'seed/zamalek-cover.jpg', 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1400&q=80', 'Zamalek Nile Panorama Living', 'صالة بانوراما النيل في الزمالك', 0, true),
  ('33333333-3333-4333-8333-333333333305', 'seed/ilbosco-cover.jpg', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80', 'IL Bosco Biophilic Twin House', 'توين هاوس إل بوسكو البيوفيلي', 0, true),
  ('33333333-3333-4333-8333-333333333306', 'seed/golden-cover.jpg', 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1400&q=80', 'Golden Square Garden Apartment', 'شقة المربع الذهبي بحديقة', 0, true),
  ('33333333-3333-4333-8333-333333333307', 'seed/cbd-cover.jpg', 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80', 'New Capital CBD Executive Office', 'مكتب الحي المالي بالعاصمة الإدارية', 0, true),
  ('33333333-3333-4333-8333-333333333308', 'seed/maadi-cover.jpg', 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=80', 'Degla Maadi Diplomatic Villa', 'فيلا دجلة المعادي الدبلوماسية', 0, true)
ON CONFLICT DO NOTHING;

-- Seed Initial Broker CRM Leads for Demo Pipeline
INSERT INTO public.leads (
  id, property_id, broker_id, name, phone, email, message, inquiry_type, viewing_date, stage, source
) VALUES
  (
    '44444444-4444-4444-8444-444444444401',
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111101',
    'Omar El-Saeed', '+201012349876', 'omar.saeed@example.com',
    'Interested in the Mivida Travertine Villa. Would like to review the 8-year installment schedule and schedule a private site tour.',
    'viewing', NOW() + INTERVAL '2 days', 'new', 'mobile'
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    '33333333-3333-4333-8333-333333333302',
    '11111111-1111-4111-8111-111111111102',
    'Salma Hossam', '+201144556677', 'salma.h@example.com',
    'Looking for immediate callback regarding ZED West penthouse down payment flexibility.',
    'callback', NOW() + INTERVAL '1 day', 'contacted', 'web'
  ),
  (
    '44444444-4444-4444-8444-444444444403',
    '33333333-3333-4333-8333-333333333303',
    '11111111-1111-4111-8111-111111111101',
    'Youssef Al-Harbi', '+966501234567', 'y.harbi@example.com',
    'Flying into Cairo from Riyadh next Thursday to inspect the Marassi lagoon chalet.',
    'viewing', NOW() + INTERVAL '4 days', 'viewing_scheduled', 'mobile'
  ),
  (
    '44444444-4444-4444-8444-444444444404',
    '33333333-3333-4333-8333-333333333307',
    '11111111-1111-4111-8111-111111111102',
    'Rania Mansour', '+201277889900', 'rania.m@example.com',
    'Reservation deposit confirmed for the CBD executive office suite.',
    'mortgage', NOW() - INTERVAL '1 day', 'closed', 'web'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Initial Messages
INSERT INTO public.messages (id, lead_id, sender_role, sender_name, body) VALUES
  (
    '55555555-5555-4555-8555-555555555501',
    '44444444-4444-4444-8444-444444444401',
    'buyer', 'Omar El-Saeed',
    'Hello Karim, is the Mivida Travertine Courtyard Villa available for viewing this Friday at 4 PM?'
  ),
  (
    '55555555-5555-4555-8555-555555555502',
    '44444444-4444-4444-8444-444444444401',
    'broker', 'Karim El-Mansoury',
    'Welcome Omar! Friday at 4:00 PM works perfectly. I will also prepare the complete 8-year installment breakdown and floorplan PDF.'
  )
ON CONFLICT (id) DO NOTHING;
