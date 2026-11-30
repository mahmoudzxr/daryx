import 'dart:math' as math;

class DaryxProperty {
  final String id;
  final String brokerId;
  final String slug;
  final String titleEn;
  final String titleAr;
  final String descriptionEn;
  final String descriptionAr;
  final String listingType; // 'sale' | 'rent'
  final String propertyType;
  final int priceEgp;
  final String currencyCode;
  final String listingSource;
  final String verificationLevel;
  final String deliveryStatus;
  final int? downPaymentEgp;
  final int? installmentYears;
  final int areaSqm;
  final int bedrooms;
  final int bathrooms;
  final int? deliveryYear;
  final String governorate;
  final String governorateAr;
  final String city;
  final String cityAr;
  final double lat;
  final double lng;
  final String status;
  final bool isFeatured;
  final String coverImageUrl;
  final List<String> galleryUrls;
  final String brokerName;
  final String brokerNameAr;
  final String agencyName;
  final String brokerPhone;

  const DaryxProperty({
    required this.id,
    required this.brokerId,
    required this.slug,
    required this.titleEn,
    required this.titleAr,
    required this.descriptionEn,
    required this.descriptionAr,
    required this.listingType,
    required this.propertyType,
    required this.priceEgp,
    this.currencyCode = 'EGP',
    this.listingSource = 'agency_listed',
    this.verificationLevel = 'availability_recently_confirmed',
    this.deliveryStatus = 'ready',
    this.downPaymentEgp,
    this.installmentYears,
    required this.areaSqm,
    required this.bedrooms,
    required this.bathrooms,
    this.deliveryYear,
    required this.governorate,
    required this.governorateAr,
    required this.city,
    required this.cityAr,
    required this.lat,
    required this.lng,
    required this.status,
    required this.isFeatured,
    required this.coverImageUrl,
    this.galleryUrls = const [],
    this.brokerName = 'DARYX Private Advisory',
    this.brokerNameAr = 'استشارات داريكس',
    this.agencyName = 'DARYX Verified Partner',
    this.brokerPhone = '+201009876543',
  });

  factory DaryxProperty.fromMap(Map<String, dynamic> map) {
    // Extract real photos from joined `property_media` table
    final List<String> urls = [];
    String? coverUrl;
    final rawMedia = map['media'];
    if (rawMedia is List) {
      final sorted = List<Map<String, dynamic>>.from(
        rawMedia.whereType<Map>().map((e) => Map<String, dynamic>.from(e)),
      )..sort((a, b) => ((a['sort_order'] ?? 0) as num)
          .compareTo((b['sort_order'] ?? 0) as num));
      for (final item in sorted) {
        final u = (item['public_url'] ?? '').toString().trim();
        if (u.isNotEmpty) {
          urls.add(u);
          if (item['is_cover'] == true && coverUrl == null) {
            coverUrl = u;
          }
        }
      }
    }
    const fallbackUrl =
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80';
    final resolvedCover =
        coverUrl ?? (urls.isNotEmpty ? urls.first : fallbackUrl);
    if (urls.isEmpty) urls.add(resolvedCover);

    // Extract real broker profile if joined
    final broker = map['broker'] is Map
        ? Map<String, dynamic>.from(map['broker'] as Map)
        : null;

    return DaryxProperty(
      id: map['id'].toString(),
      brokerId:
          (map['broker_id'] ?? '11111111-1111-4111-8111-111111111101').toString(),
      slug: (map['slug'] ?? '').toString(),
      titleEn: (map['title_en'] ?? '').toString(),
      titleAr: (map['title_ar'] ?? map['title_en'] ?? '').toString(),
      descriptionEn: (map['description_en'] ?? '').toString(),
      descriptionAr:
          (map['description_ar'] ?? map['description_en'] ?? '').toString(),
      listingType: (map['listing_type'] ?? 'sale').toString(),
      propertyType: (map['property_type'] ?? 'villa').toString(),
      priceEgp: int.tryParse(map['price_egp'].toString()) ?? 0,
      currencyCode: (map['currency_code'] ?? 'EGP').toString(),
      listingSource: (map['listing_source'] ?? 'agency_listed').toString(),
      verificationLevel:
          (map['verification_level'] ?? 'availability_recently_confirmed')
              .toString(),
      deliveryStatus: (map['delivery_status'] ?? 'ready').toString(),
      downPaymentEgp: map['down_payment_egp'] != null
          ? int.tryParse(map['down_payment_egp'].toString())
          : null,
      installmentYears: map['installment_years'] != null
          ? int.tryParse(map['installment_years'].toString())
          : null,
      areaSqm: int.tryParse(map['area_sqm'].toString()) ?? 200,
      bedrooms: int.tryParse(map['bedrooms'].toString()) ?? 3,
      bathrooms: int.tryParse(map['bathrooms'].toString()) ?? 3,
      deliveryYear: map['delivery_year'] != null
          ? int.tryParse(map['delivery_year'].toString())
          : null,
      governorate: (map['governorate'] ?? 'Cairo').toString(),
      governorateAr: (map['governorate_ar'] ?? 'القاهرة').toString(),
      city: (map['city'] ?? 'New Cairo').toString(),
      cityAr: (map['city_ar'] ?? 'القاهرة الجديدة').toString(),
      lat: double.tryParse(map['lat'].toString()) ?? 30.0192,
      lng: double.tryParse(map['lng'].toString()) ?? 31.4945,
      status: (map['status'] ?? 'published').toString(),
      isFeatured: map['is_featured'] == true,
      coverImageUrl: resolvedCover,
      galleryUrls: urls,
      brokerName: (broker?['full_name'] ?? 'DARYX Private Advisory').toString(),
      brokerNameAr: (broker?['full_name_ar'] ??
              broker?['full_name'] ??
              'استشارات داريكس')
          .toString(),
      agencyName:
          (broker?['agency_name'] ?? 'DARYX Verified Partner').toString(),
      brokerPhone: (broker?['phone'] ?? '+201009876543').toString(),
    );
  }

  String sourceLabel(bool isAr) {
    switch (listingSource) {
      case 'owner_listed':
      case 'owner':
        return isAr ? 'من المالك مباشرة' : 'Direct Owner';
      case 'developer_listed':
      case 'developer':
        return isAr ? 'من المطور العقاري' : 'Developer Listed';
      case 'broker_listed':
      case 'broker':
        return isAr ? 'وسيط معتمد' : 'Verified Broker';
      default:
        return isAr ? 'وكالة عقارية معتمدة' : 'Verified Agency';
    }
  }

  double distanceFromKm(double userLat, double userLng) {
    const double earthRadiusKm = 6371.0;
    final double dLat = _degToRad(lat - userLat);
    final double dLng = _degToRad(lng - userLng);
    final double a = math.sin(dLat / 2) * math.sin(dLat / 2) +
        math.cos(_degToRad(userLat)) *
            math.cos(_degToRad(lat)) *
            math.sin(dLng / 2) *
            math.sin(dLng / 2);
    final double c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
    return earthRadiusKm * c;
  }

  static double _degToRad(double deg) => deg * (math.pi / 180.0);
}
