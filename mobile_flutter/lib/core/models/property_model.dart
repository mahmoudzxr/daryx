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
  final String listingSource; // 'developer_listed' | 'agency_listed' | 'broker_listed' | 'owner_listed'
  final String verificationLevel; // 'availability_recently_confirmed' | 'developer_project_checked' | ...
  final String deliveryStatus; // 'ready' | 'under_construction' | 'off_plan'
  final int qualityScore;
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
  final String brokerName;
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
    this.qualityScore = 95,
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
    this.brokerName = 'Karim El-Mansoury',
    this.brokerPhone = '+201009876543',
  });

  factory DaryxProperty.fromMap(Map<String, dynamic> map) {
    return DaryxProperty(
      id: map['id'].toString(),
      brokerId: (map['broker_id'] ?? '11111111-1111-4111-8111-111111111101').toString(),
      slug: (map['slug'] ?? '').toString(),
      titleEn: (map['title_en'] ?? '').toString(),
      titleAr: (map['title_ar'] ?? '').toString(),
      descriptionEn: (map['description_en'] ?? '').toString(),
      descriptionAr: (map['description_ar'] ?? '').toString(),
      listingType: (map['listing_type'] ?? 'sale').toString(),
      propertyType: (map['property_type'] ?? 'villa').toString(),
      priceEgp: int.tryParse(map['price_egp'].toString()) ?? 0,
      currencyCode: (map['currency_code'] ?? 'EGP').toString(),
      listingSource: (map['listing_source'] ?? 'agency_listed').toString(),
      verificationLevel:
          (map['verification_level'] ?? 'availability_recently_confirmed')
              .toString(),
      deliveryStatus: (map['delivery_status'] ?? 'ready').toString(),
      qualityScore: int.tryParse((map['quality_score'] ?? '94').toString()) ?? 94,
      downPaymentEgp: map['down_payment_egp'] != null
          ? int.tryParse(map['down_payment_egp'].toString())
          : null,
      installmentYears: map['installment_years'] != null
          ? int.tryParse(map['installment_years'].toString())
          : 8,
      areaSqm: int.tryParse(map['area_sqm'].toString()) ?? 200,
      bedrooms: int.tryParse(map['bedrooms'].toString()) ?? 3,
      bathrooms: int.tryParse(map['bathrooms'].toString()) ?? 3,
      deliveryYear: map['delivery_year'] != null
          ? int.tryParse(map['delivery_year'].toString())
          : 2027,
      governorate: (map['governorate'] ?? 'Cairo').toString(),
      governorateAr: (map['governorate_ar'] ?? 'القاهرة').toString(),
      city: (map['city'] ?? 'New Cairo').toString(),
      cityAr: (map['city_ar'] ?? 'القاهرة الجديدة').toString(),
      lat: double.tryParse(map['lat'].toString()) ?? 30.0192,
      lng: double.tryParse(map['lng'].toString()) ?? 31.4945,
      status: (map['status'] ?? 'published').toString(),
      isFeatured: map['is_featured'] == true,
      coverImageUrl: (map['cover_image_url'] ??
              'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80')
          .toString(),
    );
  }

  /// Haversine distance in kilometers for Live GPS Nearby Search (1km - 25km)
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
