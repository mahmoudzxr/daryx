import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:latlong2/latlong.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/models/property_model.dart';
import '../../core/providers/daryx_providers.dart';
import '../../core/theme/daryx_theme.dart';

class DaryxMobileShell extends ConsumerStatefulWidget {
  const DaryxMobileShell({super.key});

  @override
  ConsumerState<DaryxMobileShell> createState() => _DaryxMobileShellState();
}

class _DaryxMobileShellState extends ConsumerState<DaryxMobileShell> {
  int _currentIndex = 0;
  final TextEditingController _chatController = TextEditingController();
  static const String _defaultLeadId = '44444444-4444-4444-8444-444444444401';

  String _formatEgp(int amount, bool isAr) {
    final fmt = NumberFormat.decimalPattern(isAr ? 'ar_EG' : 'en_US');
    return isAr ? '${fmt.format(amount)} ج.م' : '${fmt.format(amount)} EGP';
  }

  Future<void> _submitInstantViewingLead(
    DaryxProperty property,
    bool isAr,
  ) async {
    await Supabase.instance.client.from('leads').insert({
      'property_id': property.id,
      'broker_id': property.brokerId,
      'name': 'Mobile App Client',
      'phone': '+201099887766',
      'inquiry_type': 'viewing',
      'message':
          'Instant viewing request from Daryx Flutter App for ${property.titleEn}',
      'stage': 'new',
      'source': 'mobile',
    });

    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: DaryxColors.deepTeal,
        content: Text(
          isAr
              ? '⚡ تم إرسال طلب المعاينة لحظياً إلى لوحة CRM الوسيط (<300ms)'
              : '⚡ Viewing synced to Broker Web CRM in <300ms via Supabase Realtime!',
        ),
      ),
    );
  }

  void _openAdvancedFilterSheet(BuildContext context, bool isAr) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: DaryxColors.opticWhite,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return Consumer(
          builder: (context, ref, _) {
            final radius = ref.watch(gpsRadiusKmProvider);
            final category = ref.watch(selectedCategoryProvider);
            return Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    isAr
                        ? 'فلترة معمارية متقدمة ونطاق GPS'
                        : 'Architectural Filter & GPS Radar Radius',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: DaryxColors.darkCharcoal,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    isAr
                        ? 'نطاق البحث الجغرافي: ${radius.toStringAsFixed(0)} كم'
                        : 'Live GPS Discovery Radius: ${radius.toStringAsFixed(0)} km',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: DaryxColors.deepTeal,
                    ),
                  ),
                  Slider(
                    value: radius,
                    min: 1,
                    max: 25,
                    divisions: 24,
                    activeColor: DaryxColors.deepTeal,
                    onChanged: (v) =>
                        ref.read(gpsRadiusKmProvider.notifier).state = v,
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children: [
                      'all',
                      'villa',
                      'penthouse',
                      'chalet',
                      'apartment',
                      'commercial',
                    ].map((type) {
                      final active = category == type;
                      return ChoiceChip(
                        label: Text(type.toUpperCase()),
                        selected: active,
                        selectedColor: DaryxColors.deepTeal,
                        labelStyle: TextStyle(
                          color: active
                              ? DaryxColors.opticWhite
                              : DaryxColors.darkCharcoal,
                          fontWeight: FontWeight.w700,
                          fontSize: 12,
                        ),
                        onSelected: (_) => ref
                            .read(selectedCategoryProvider.notifier)
                            .state = type,
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 16),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final locale = ref.watch(localeProvider);
    final isAr = locale == 'ar';
    final propertiesAsync = ref.watch(livePropertiesStreamProvider);
    final favorites = ref.watch(favoritesProvider);
    final selectedCat = ref.watch(selectedCategoryProvider);

    return Scaffold(
      appBar: AppBar(
        title: const DaryxBrandLockup(reversed: true, size: 32),
        actions: [
          IconButton(
            tooltip: isAr ? 'فلترة متقدمة' : 'Advanced Filters',
            onPressed: () => _openAdvancedFilterSheet(context, isAr),
            icon: const Icon(Icons.tune_rounded, color: DaryxColors.warmGold),
          ),
          TextButton(
            onPressed: () {
              ref.read(localeProvider.notifier).state = isAr ? 'en' : 'ar';
            },
            child: Text(
              isAr ? 'EN' : 'عربي',
              style: const TextStyle(
                color: DaryxColors.warmGold,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
      body: propertiesAsync.when(
        loading: () => const Center(
          child: CircularProgressIndicator(color: DaryxColors.deepTeal),
        ),
        error: (err, _) => Center(child: Text('Realtime error: $err')),
        data: (allProps) {
          final filtered = allProps.where((p) {
            if (selectedCat != 'all' && p.propertyType != selectedCat) {
              return false;
            }
            return true;
          }).toList();

          switch (_currentIndex) {
            case 0:
              return _buildHomeDiscovery(filtered, favorites, isAr);
            case 1:
              return _buildLiveGpsMap(filtered, isAr);
            case 2:
              return _buildFavoritesTab(allProps, favorites, isAr);
            case 3:
              return _buildLiveBrokerChat(isAr);
            case 4:
            default:
              return _buildProfileAndRoleSelect(isAr);
          }
        },
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        backgroundColor: DaryxColors.opticWhite,
        indicatorColor: DaryxColors.deepTeal.withValues(alpha: 0.15),
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.villa_outlined),
            selectedIcon: const Icon(
              Icons.villa_rounded,
              color: DaryxColors.deepTeal,
            ),
            label: isAr ? 'الرئيسية' : 'Discover',
          ),
          NavigationDestination(
            icon: const Icon(Icons.radar_rounded),
            selectedIcon: const Icon(
              Icons.radar_rounded,
              color: DaryxColors.deepTeal,
            ),
            label: isAr ? 'رادار GPS' : 'GPS Map',
          ),
          NavigationDestination(
            icon: const Icon(Icons.favorite_border_rounded),
            selectedIcon: const Icon(
              Icons.favorite_rounded,
              color: DaryxColors.deepTeal,
            ),
            label: isAr ? 'المفضلة' : 'Saved',
          ),
          NavigationDestination(
            icon: const Icon(Icons.chat_bubble_outline_rounded),
            selectedIcon: const Icon(
              Icons.chat_bubble_rounded,
              color: DaryxColors.deepTeal,
            ),
            label: isAr ? 'محادثة فورية' : 'Live Chat',
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline_rounded),
            selectedIcon: const Icon(
              Icons.person_rounded,
              color: DaryxColors.deepTeal,
            ),
            label: isAr ? 'حسابي' : 'Profile',
          ),
        ],
      ),
    );
  }

  /// Screen 1 & 2: Home Discovery Feed + Property Detail Modal
  Widget _buildHomeDiscovery(
    List<DaryxProperty> properties,
    Set<String> favorites,
    bool isAr,
  ) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: properties.length,
      itemBuilder: (context, index) {
        final prop = properties[index];
        final isFav = favorites.contains(prop.id);
        final title = isAr ? prop.titleAr : prop.titleEn;
        final city = isAr ? prop.cityAr : prop.city;

        return Card(
          margin: const EdgeInsets.only(bottom: 16),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Stack(
                children: [
                  CachedNetworkImage(
                    imageUrl: prop.coverImageUrl,
                    height: 210,
                    width: double.infinity,
                    fit: BoxFit.cover,
                  ),
                  Positioned(
                    top: 12,
                    left: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color: DaryxColors.darkCharcoal,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: DaryxColors.warmGold),
                      ),
                      child: Text(
                        prop.propertyType.toUpperCase(),
                        style: const TextStyle(
                          color: DaryxColors.warmGold,
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
                  Positioned(
                    top: 12,
                    right: 12,
                    child: IconButton.filled(
                      style: IconButton.styleFrom(
                        backgroundColor: DaryxColors.darkCharcoal,
                      ),
                      onPressed: () =>
                          ref.read(favoritesProvider.notifier).toggle(prop.id),
                      icon: Icon(
                        isFav ? Icons.favorite : Icons.favorite_border,
                        color: isFav
                            ? DaryxColors.warmGold
                            : DaryxColors.opticWhite,
                      ),
                    ),
                  ),
                ],
              ),
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      _formatEgp(prop.priceEgp, isAr),
                      style: const TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: DaryxColors.deepTeal,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: DaryxColors.darkCharcoal,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      '$city • ${prop.areaSqm} m² • ${prop.bedrooms} Beds • ${prop.bathrooms} Baths',
                      style: const TextStyle(
                        fontSize: 12,
                        color: DaryxColors.mutedSlate,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton.icon(
                            style: FilledButton.styleFrom(
                              backgroundColor: DaryxColors.deepTeal,
                            ),
                            onPressed: () =>
                                _submitInstantViewingLead(prop, isAr),
                            icon: const Icon(Icons.calendar_today, size: 15),
                            label: Text(
                              isAr ? 'حجز معاينة فورية' : 'Instant Viewing',
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        IconButton.outlined(
                          onPressed: () => launchUrl(
                            Uri.parse('https://wa.me/201009876543'),
                          ),
                          icon: const Icon(
                            Icons.chat_rounded,
                            color: DaryxColors.deepTeal,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  /// Screen 3: Live GPS Nearby Properties Map (flutter_map + OpenStreetMap)
  Widget _buildLiveGpsMap(List<DaryxProperty> properties, bool isAr) {
    final radiusKm = ref.watch(gpsRadiusKmProvider);
    const userCenter = LatLng(30.0192, 31.4945); // Fifth Settlement, New Cairo

    return Stack(
      children: [
        FlutterMap(
          options: const MapOptions(
            initialCenter: userCenter,
            initialZoom: 11.0,
          ),
          children: [
            TileLayer(
              urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              userAgentPackageName: 'com.daryx.realestate',
            ),
            MarkerLayer(
              markers: properties.map((p) {
                return Marker(
                  point: LatLng(p.lat, p.lng),
                  width: 115,
                  height: 36,
                  child: GestureDetector(
                    onTap: () => _submitInstantViewingLead(p, isAr),
                    child: Container(
                      alignment: Alignment.center,
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: DaryxColors.darkCharcoal,
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(
                          color: DaryxColors.warmGold,
                          width: 1.5,
                        ),
                      ),
                      child: Text(
                        '${(p.priceEgp / 1000000).toStringAsFixed(1)}M EGP',
                        style: const TextStyle(
                          color: DaryxColors.opticWhite,
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ),
        Positioned(
          top: 16,
          left: 16,
          right: 16,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: DaryxColors.darkCharcoal,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: DaryxColors.warmGold),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  isAr
                      ? 'رادار GPS نشط • نطاق ${radiusKm.toStringAsFixed(0)} كم'
                      : 'Live GPS Radar • ${radiusKm.toStringAsFixed(0)} km Radius',
                  style: const TextStyle(
                    color: DaryxColors.opticWhite,
                    fontWeight: FontWeight.w700,
                    fontSize: 12,
                  ),
                ),
                Text(
                  '${properties.length} Units',
                  style: const TextStyle(
                    color: DaryxColors.warmGold,
                    fontWeight: FontWeight.w800,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  /// Screen 6: Favorites & Saved Alerts
  Widget _buildFavoritesTab(
    List<DaryxProperty> allProps,
    Set<String> favorites,
    bool isAr,
  ) {
    final saved = allProps.where((p) => favorites.contains(p.id)).toList();
    if (saved.isEmpty) {
      return Center(
        child: Text(
          isAr ? 'لا توجد وحدات محفوظة بعد.' : 'No saved residences yet.',
        ),
      );
    }
    return _buildHomeDiscovery(saved, favorites, isAr);
  }

  /// Screen 7: Real-Time Broker Chat (<300ms Web <-> Flutter sync)
  Widget _buildLiveBrokerChat(bool isAr) {
    final messagesAsync =
        ref.watch(liveMessagesStreamProvider(_defaultLeadId));

    return Column(
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(14),
          color: DaryxColors.darkCharcoal,
          child: Text(
            isAr
                ? 'محادثة فورية مع كريم المنصوري (داريكس للاستشارات) • تزامن <300ms'
                : 'Live Chat • Karim El-Mansoury (Daryx Advisory) • <300ms Sync',
            style: const TextStyle(
              color: DaryxColors.warmGold,
              fontWeight: FontWeight.w700,
              fontSize: 12,
            ),
          ),
        ),
        Expanded(
          child: messagesAsync.when(
            loading: () => const Center(child: CircularProgressIndicator()),
            error: (e, _) => Center(child: Text('$e')),
            data: (msgs) => ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: msgs.length,
              itemBuilder: (ctx, i) {
                final m = msgs[i];
                final isBuyer = m['sender_role'] == 'buyer';
                return Align(
                  alignment:
                      isBuyer ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: isBuyer
                          ? DaryxColors.deepTeal
                          : DaryxColors.opticWhite,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: DaryxColors.warmBorder),
                    ),
                    child: Text(
                      (m['body'] ?? '').toString(),
                      style: TextStyle(
                        color: isBuyer
                            ? DaryxColors.opticWhite
                            : DaryxColors.onyxBlack,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _chatController,
                  decoration: InputDecoration(
                    hintText: isAr
                        ? 'اكتب رسالة فورية للوسيط...'
                        : 'Message broker CRM in real time...',
                    filled: true,
                    fillColor: DaryxColors.opticWhite,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                style: IconButton.styleFrom(
                  backgroundColor: DaryxColors.deepTeal,
                ),
                onPressed: () async {
                  final text = _chatController.text.trim();
                  if (text.isEmpty) return;
                  _chatController.clear();
                  await Supabase.instance.client.from('messages').insert({
                    'lead_id': _defaultLeadId,
                    'sender_role': 'buyer',
                    'sender_name': 'Omar El-Saeed (Flutter Mobile)',
                    'body': text,
                  });
                },
                icon: const Icon(Icons.send_rounded),
              ),
            ],
          ),
        ),
      ],
    );
  }

  /// Screen 1 & 8: Onboarding Role Select + Bilingual Switcher & Profile
  Widget _buildProfileAndRoleSelect(bool isAr) {
    final role = ref.watch(userRoleProvider);
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: DaryxColors.darkCharcoal,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: DaryxColors.warmGold),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const DaryxBrandLockup(reversed: true, size: 42),
              const SizedBox(height: 12),
              Text(
                isAr
                    ? 'العقار برؤية معمارية واضحة.'
                    : 'Where Architecture Meets Clarity.',
                style: const TextStyle(
                  color: DaryxColors.opticWhite,
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 16),
              SegmentedButton<String>(
                segments: [
                  ButtonSegment(
                    value: 'buyer',
                    label: Text(isAr ? 'مشتري / مستثمر' : 'Buyer / Investor'),
                  ),
                  ButtonSegment(
                    value: 'broker',
                    label: Text(isAr ? 'مستشار عقاري' : 'Verified Broker'),
                  ),
                ],
                selected: {role},
                onSelectionChanged: (s) =>
                    ref.read(userRoleProvider.notifier).state = s.first,
              ),
            ],
          ),
        ),
      ],
    );
  }
}
