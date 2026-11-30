import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' as intl;
import 'package:latlong2/latlong.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/models/property_model.dart';
import '../../core/providers/daryx_providers.dart';
import '../../core/theme/daryx_theme.dart';

/// DARYX v3.0 Customer Mobile App Shell
/// Strictly 5 Customer Bottom Tabs: Explore, Saved, Activity, Inbox, Me
/// 100% live Supabase data, real Supabase Auth, zero dead buttons, zero Pro/Ops links.
class DaryxMobileShell extends ConsumerStatefulWidget {
  const DaryxMobileShell({super.key});

  @override
  ConsumerState<DaryxMobileShell> createState() => _DaryxMobileShellState();
}

class _DaryxMobileShellState extends ConsumerState<DaryxMobileShell> {
  int _tabIndex = 0;
  bool _showMap = false;
  DaryxProperty? _mapSelected;

  final _searchCtrl = TextEditingController();
  final _chatCtrl = TextEditingController();
  final _emailCtrl = TextEditingController(text: 'buyer@daryx.eg');
  final _passCtrl = TextEditingController(text: 'Daryx@2026');
  bool _authBusy = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      ref.read(favoritesProvider.notifier).syncFromSupabase();
    });
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    _chatCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  String _formatPrice(int egp, bool isAr) {
    final compact = intl.NumberFormat.compact(locale: isAr ? 'ar_EG' : 'en_US')
        .format(egp);
    return isAr ? '$compact ج.م' : 'EGP $compact';
  }

  void _showSnack(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor: DaryxColors.teal,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final locale = ref.watch(localeProvider);
    final isAr = locale == 'ar';
    final propsAsync = ref.watch(livePropertiesStreamProvider);

    return Scaffold(
      backgroundColor: DaryxColors.cream,
      body: IndexedStack(
        index: _tabIndex,
        children: [
          _buildExploreTab(isAr, propsAsync),
          _buildSavedTab(isAr, propsAsync),
          _buildActivityTab(isAr),
          _buildInboxTab(isAr),
          _buildMeTab(isAr),
        ],
      ),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: DaryxColors.white,
          border: Border(top: BorderSide(color: DaryxColors.border, width: 1)),
        ),
        child: NavigationBar(
          selectedIndex: _tabIndex,
          backgroundColor: DaryxColors.white,
          indicatorColor: DaryxColors.teal.withValues(alpha: 0.14),
          onDestinationSelected: (i) => setState(() => _tabIndex = i),
          destinations: [
            NavigationDestination(
              icon: const Icon(Icons.explore_outlined),
              selectedIcon: const Icon(Icons.explore, color: DaryxColors.teal),
              label: isAr ? 'استكشف' : 'Explore',
            ),
            NavigationDestination(
              icon: const Icon(Icons.favorite_border),
              selectedIcon: const Icon(Icons.favorite, color: DaryxColors.teal),
              label: isAr ? 'المحفوظات' : 'Saved',
            ),
            NavigationDestination(
              icon: const Icon(Icons.calendar_today_outlined),
              selectedIcon:
                  const Icon(Icons.calendar_today, color: DaryxColors.teal),
              label: isAr ? 'النشاط' : 'Activity',
            ),
            NavigationDestination(
              icon: const Icon(Icons.chat_bubble_outline),
              selectedIcon:
                  const Icon(Icons.chat_bubble, color: DaryxColors.teal),
              label: isAr ? 'الرسائل' : 'Inbox',
            ),
            NavigationDestination(
              icon: const Icon(Icons.person_outline),
              selectedIcon: const Icon(Icons.person, color: DaryxColors.teal),
              label: isAr ? 'حسابي' : 'Me',
            ),
          ],
        ),
      ),
    );
  }

  // ==================== TAB 1: EXPLORE (LIST + INTERACTIVE MAP) ====================
  Widget _buildExploreTab(
    bool isAr,
    AsyncValue<List<DaryxProperty>> propsAsync,
  ) {
    final query = ref.watch(searchQueryProvider).toLowerCase();
    final mode = ref.watch(listingModeProvider);
    final category = ref.watch(selectedCategoryProvider);
    final favorites = ref.watch(favoritesProvider);

    return Column(
      children: [
        // Modern Gradient Hero AppBar
        Container(
          width: double.infinity,
          padding: EdgeInsets.only(
            top: MediaQuery.of(context).padding.top + 12,
            left: 16,
            right: 16,
            bottom: 16,
          ),
          decoration: const BoxDecoration(gradient: DaryxColors.heroGradient),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const DaryxBrandLockup(reversed: true, size: 30),
                  Row(
                    children: [
                      TextButton(
                        onPressed: () {
                          ref.read(localeProvider.notifier).state =
                              isAr ? 'en' : 'ar';
                        },
                        style: TextButton.styleFrom(
                          foregroundColor: DaryxColors.white,
                          backgroundColor:
                              DaryxColors.white.withValues(alpha: 0.12),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                        child: Text(
                          isAr ? 'EN' : 'عربي',
                          style: const TextStyle(
                            fontWeight: FontWeight.w700,
                            fontSize: 12,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      IconButton.filled(
                        onPressed: () => setState(() => _showMap = !_showMap),
                        style: IconButton.styleFrom(
                          backgroundColor: DaryxColors.tealLuminous,
                          foregroundColor: DaryxColors.white,
                        ),
                        icon: Icon(_showMap ? Icons.list_alt : Icons.map_outlined),
                        tooltip: _showMap
                            ? (isAr ? 'عرض القائمة' : 'List View')
                            : (isAr ? 'عرض الخريطة' : 'Map View'),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Frosted Search Bar
              TextField(
                controller: _searchCtrl,
                onChanged: (v) =>
                    ref.read(searchQueryProvider.notifier).state = v,
                style: const TextStyle(fontSize: 13, color: DaryxColors.dark),
                decoration: InputDecoration(
                  hintText: isAr
                      ? 'ابحث بالمدينة أو الكمبوند (ميفيدا، زايد، مراسي)...'
                      : 'Search city or compound (Mivida, Zayed, Marassi)...',
                  prefixIcon: const Icon(Icons.search, color: DaryxColors.teal),
                  suffixIcon: query.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close, size: 18),
                          onPressed: () {
                            _searchCtrl.clear();
                            ref.read(searchQueryProvider.notifier).state = '';
                          },
                        )
                      : null,
                  filled: true,
                  fillColor: DaryxColors.white,
                  contentPadding: const EdgeInsets.symmetric(vertical: 10),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
              const SizedBox(height: 10),
              // Buy / Rent / Category Filter Chips
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _modeChip('all', isAr ? 'الكل' : 'All', mode),
                    const SizedBox(width: 6),
                    _modeChip('sale', isAr ? 'شراء' : 'Buy', mode),
                    const SizedBox(width: 6),
                    _modeChip('rent', isAr ? 'إيجار' : 'Rent', mode),
                    const SizedBox(width: 12),
                    _catChip('all', isAr ? 'كل الأنواع' : 'All Types', category),
                    const SizedBox(width: 6),
                    _catChip('villa', isAr ? 'فيلا' : 'Villa', category),
                    const SizedBox(width: 6),
                    _catChip('apartment', isAr ? 'شقة' : 'Apartment', category),
                    const SizedBox(width: 6),
                    _catChip('chalet', isAr ? 'شاليه' : 'Chalet', category),
                  ],
                ),
              ),
            ],
          ),
        ),

        // Body: Live Properties List or Interactive Map
        Expanded(
          child: propsAsync.when(
            loading: () => const Center(
              child: CircularProgressIndicator(color: DaryxColors.teal),
            ),
            error: (err, _) => Center(child: Text('Error: $err')),
            data: (allProps) {
              final filtered = allProps.where((p) {
                if (mode != 'all' && p.listingType != mode) return false;
                if (category != 'all' && p.propertyType != category) {
                  return false;
                }
                if (query.isNotEmpty) {
                  final hay =
                      '${p.titleEn} ${p.titleAr} ${p.city} ${p.cityAr}'.toLowerCase();
                  if (!hay.contains(query)) return false;
                }
                return true;
              }).toList();

              if (_showMap) {
                return _buildMapView(isAr, filtered, favorites);
              }

              if (filtered.isEmpty) {
                return Center(
                  child: Text(
                    isAr ? 'لا توجد وحدات مطابقة' : 'No matching residences found',
                    style: const TextStyle(color: DaryxColors.secondaryText),
                  ),
                );
              }

              return ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: filtered.length,
                separatorBuilder: (_, __) => const SizedBox(height: 14),
                itemBuilder: (context, idx) =>
                    _buildPropertyCard(isAr, filtered[idx], favorites),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _modeChip(String id, String label, String current) {
    final active = current == id;
    return ChoiceChip(
      label: Text(
        label,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          color: active ? DaryxColors.white : DaryxColors.dark,
        ),
      ),
      selected: active,
      selectedColor: DaryxColors.tealLuminous,
      backgroundColor: DaryxColors.white.withValues(alpha: 0.9),
      side: BorderSide.none,
      onSelected: (_) => ref.read(listingModeProvider.notifier).state = id,
    );
  }

  Widget _catChip(String id, String label, String current) {
    final active = current == id;
    return ChoiceChip(
      label: Text(
        label,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w600,
          color: active ? DaryxColors.dark : DaryxColors.white,
        ),
      ),
      selected: active,
      selectedColor: const Color(0xFF5EEAD4),
      backgroundColor: DaryxColors.white.withValues(alpha: 0.14),
      side: BorderSide.none,
      onSelected: (_) => ref.read(selectedCategoryProvider.notifier).state = id,
    );
  }

  Widget _buildMapView(
    bool isAr,
    List<DaryxProperty> props,
    Set<String> favorites,
  ) {
    return Stack(
      children: [
        FlutterMap(
          options: MapOptions(
            initialCenter: props.isNotEmpty
                ? LatLng(props.first.lat, props.first.lng)
                : const LatLng(30.0192, 31.4945),
            initialZoom: 10.5,
          ),
          children: [
            TileLayer(
              urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              userAgentPackageName: 'eg.daryx.app',
            ),
            MarkerLayer(
              markers: props.map((p) {
                final selected = _mapSelected?.id == p.id;
                return Marker(
                  point: LatLng(p.lat, p.lng),
                  width: 112,
                  height: 36,
                  child: GestureDetector(
                    onTap: () => setState(() => _mapSelected = p),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        gradient: selected
                            ? DaryxColors.tealGradient
                            : const LinearGradient(
                                colors: [DaryxColors.dark, Color(0xFF1A2528)],
                              ),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: DaryxColors.white, width: 1.5),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _formatPrice(p.priceEgp, isAr),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          color: DaryxColors.white,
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
        if (_mapSelected != null)
          Positioned(
            left: 16,
            right: 16,
            bottom: 16,
            child: _buildPropertyCard(isAr, _mapSelected!, favorites),
          ),
      ],
    );
  }

  Widget _buildPropertyCard(
    bool isAr,
    DaryxProperty prop,
    Set<String> favorites,
  ) {
    final saved = favorites.contains(prop.id);
    return GestureDetector(
      onTap: () => _openPropertyDetailSheet(isAr, prop),
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                SizedBox(
                  height: 176,
                  width: double.infinity,
                  child: Image.network(
                    prop.coverImageUrl,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      color: DaryxColors.softCream,
                      child: const Icon(
                        Icons.villa_outlined,
                        size: 48,
                        color: DaryxColors.teal,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: 10,
                  left: 10,
                  child: Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: DaryxColors.dark.withValues(alpha: 0.85),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      prop.listingType == 'rent'
                          ? (isAr ? 'للإيجار' : 'For Rent')
                          : (isAr ? 'للبيع' : 'For Sale'),
                      style: const TextStyle(
                        color: DaryxColors.white,
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: 10,
                  right: 10,
                  child: InkWell(
                    onTap: () async {
                      await ref.read(favoritesProvider.notifier).toggle(prop.id);
                      _showSnack(
                        saved
                            ? (isAr ? 'تمت الإزالة من المحفوظات' : 'Removed from Saved')
                            : (isAr ? 'تم الحفظ في قائمتك' : 'Saved to Favorites'),
                      );
                    },
                    child: CircleAvatar(
                      radius: 18,
                      backgroundColor: saved
                          ? DaryxColors.error
                          : DaryxColors.white.withValues(alpha: 0.92),
                      child: Icon(
                        saved ? Icons.favorite : Icons.favorite_border,
                        size: 18,
                        color: saved ? DaryxColors.white : DaryxColors.dark,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _formatPrice(prop.priceEgp, isAr),
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                      color: DaryxColors.teal,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    isAr ? prop.titleAr : prop.titleEn,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: DaryxColors.dark,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(
                        Icons.location_on_outlined,
                        size: 14,
                        color: DaryxColors.secondaryText,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        isAr ? prop.cityAr : prop.city,
                        style: const TextStyle(
                          fontSize: 12,
                          color: DaryxColors.secondaryText,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${prop.bedrooms} ${isAr ? "غرف" : "Beds"} · ${prop.bathrooms} ${isAr ? "حمام" : "Baths"} · ${prop.areaSqm} m²',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: DaryxColors.secondaryText,
                        ),
                      ),
                      const Icon(
                        Icons.verified_outlined,
                        size: 16,
                        color: DaryxColors.success,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _openPropertyDetailSheet(bool isAr, DaryxProperty prop) {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: DaryxColors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: EdgeInsets.only(
          left: 20,
          right: 20,
          top: 20,
          bottom: MediaQuery.of(ctx).viewInsets.bottom + 24,
        ),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                _formatPrice(prop.priceEgp, isAr),
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                  color: DaryxColors.teal,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                isAr ? prop.titleAr : prop.titleEn,
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                isAr ? prop.descriptionAr : prop.descriptionEn,
                style: const TextStyle(
                  fontSize: 13,
                  color: DaryxColors.secondaryText,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                isAr ? 'احجز موعد معاينة مباشر' : 'Book a Live Viewing',
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: nameCtrl,
                decoration: InputDecoration(
                  hintText: isAr ? 'الاسم الكامل' : 'Full Name',
                  filled: true,
                  fillColor: DaryxColors.cream,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: phoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(
                  hintText: isAr ? 'رقم الهاتف (+20...)' : 'Phone (+20...)',
                  filled: true,
                  fillColor: DaryxColors.cream,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: BorderSide.none,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: DaryxColors.teal,
                    foregroundColor: DaryxColors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  onPressed: () async {
                    final user = Supabase.instance.client.auth.currentUser;
                    final customerName = nameCtrl.text.trim().isNotEmpty
                        ? nameCtrl.text.trim()
                        : (user?.email?.split('@').first ?? 'Daryx Guest');
                    final customerPhone = phoneCtrl.text.trim().isNotEmpty
                        ? phoneCtrl.text.trim()
                        : '+201000000000';

                    await Supabase.instance.client.from('leads').insert({
                      'property_id': prop.id,
                      'broker_id': prop.brokerId,
                      'name': customerName,
                      'phone': customerPhone,
                      'email': user?.email,
                      'inquiry_type': 'viewing',
                      'stage': 'new',
                      'source': 'mobile_flutter',
                      'message': 'Mobile viewing request for ${prop.titleEn}',
                    });

                    await Supabase.instance.client.from('appointments').insert({
                      'property_id': prop.id,
                      'customer_id': user?.id,
                      'customer_name': customerName,
                      'customer_email': user?.email ?? 'guest@daryx.eg',
                      'customer_phone': customerPhone,
                      'scheduled_at': DateTime.now()
                          .add(const Duration(days: 2))
                          .toIso8601String(),
                      'status': 'requested',
                      'location_note': prop.titleEn,
                    });

                    if (ctx.mounted) Navigator.pop(ctx);
                    _showSnack(
                      isAr
                          ? 'تم إرسال طلب المعاينة وتحديث جدولك!'
                          : 'Viewing booked & synced to Activity!',
                    );
                  },
                  child: Text(
                    isAr ? 'تأكيد طلب المعاينة' : 'Confirm Viewing Request',
                    style: const TextStyle(fontWeight: FontWeight.w800),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ==================== TAB 2: SAVED (HOMES + SEARCH ALERTS) ====================
  Widget _buildSavedTab(
    bool isAr,
    AsyncValue<List<DaryxProperty>> propsAsync,
  ) {
    final favorites = ref.watch(favoritesProvider);
    final searchesAsync = ref.watch(liveSavedSearchesStreamProvider);

    return Scaffold(
      backgroundColor: DaryxColors.cream,
      appBar: AppBar(
        title: Text(isAr ? 'المحفوظات والتنبيهات' : 'Saved & Alerts'),
        flexibleSpace:
            Container(decoration: const BoxDecoration(gradient: DaryxColors.heroGradient)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            isAr ? 'العقارات المحفوظة' : 'Saved Residences',
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 10),
          propsAsync.when(
            loading: () => const LinearProgressIndicator(),
            error: (e, _) => Text('$e'),
            data: (all) {
              final savedProps =
                  all.where((p) => favorites.contains(p.id)).toList();
              if (savedProps.isEmpty) {
                return Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Text(
                      isAr
                          ? 'اضغط على القلب في أي وحدة لحفظها هنا ومزامنتها مع الموقع.'
                          : 'Tap the heart on any residence to sync it across Web & Mobile.',
                      style: const TextStyle(color: DaryxColors.secondaryText),
                    ),
                  ),
                );
              }
              return Column(
                children: savedProps
                    .map((p) => Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: _buildPropertyCard(isAr, p, favorites),
                        ))
                    .toList(),
              );
            },
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                isAr ? 'تنبيهات البحث' : 'Saved Search Alerts',
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
              ),
              TextButton.icon(
                onPressed: () async {
                  final user = Supabase.instance.client.auth.currentUser;
                  await Supabase.instance.client.from('saved_searches').insert({
                    'user_id': user?.id,
                    'user_email': user?.email ?? 'buyer@daryx.eg',
                    'name': isAr ? 'فيلات القاهرة الجديدة' : 'New Cairo Villas',
                    'mode': 'buy',
                    'city': 'New Cairo',
                    'alert_frequency': 'daily',
                  });
                  _showSnack(isAr ? 'تم إنشاء تنبيه بحث جديد' : 'Search alert created');
                },
                icon: const Icon(Icons.add, size: 18),
                label: Text(isAr ? 'تنبيه جديد' : 'New Alert'),
              ),
            ],
          ),
          searchesAsync.when(
            loading: () => const LinearProgressIndicator(),
            error: (e, _) => Text('$e'),
            data: (rows) => Column(
              children: rows.map((s) {
                return Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    leading: const Icon(Icons.notifications_active_outlined,
                        color: DaryxColors.teal),
                    title: Text(
                      (s['name'] ?? 'Saved Search').toString(),
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    subtitle: Text(
                      '${s['city'] ?? 'Egypt'} · ${s['alert_frequency'] ?? 'daily'}',
                    ),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline,
                          color: DaryxColors.error),
                      onPressed: () async {
                        await Supabase.instance.client
                            .from('saved_searches')
                            .delete()
                            .eq('id', s['id']);
                        _showSnack(isAr ? 'تم حذف التنبيه' : 'Alert removed');
                      },
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  // ==================== TAB 3: ACTIVITY (LIVE VIEWINGS) ====================
  Widget _buildActivityTab(bool isAr) {
    final apptsAsync = ref.watch(liveAppointmentsStreamProvider);
    return Scaffold(
      backgroundColor: DaryxColors.cream,
      appBar: AppBar(
        title: Text(isAr ? 'النشاط ومواعيد المعاينة' : 'Activity & Viewings'),
        flexibleSpace:
            Container(decoration: const BoxDecoration(gradient: DaryxColors.heroGradient)),
      ),
      body: apptsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('$e')),
        data: (appts) {
          if (appts.isEmpty) {
            return Center(
              child: Text(
                isAr ? 'لا توجد مواعيد معاينة بعد' : 'No viewing appointments yet',
                style: const TextStyle(color: DaryxColors.secondaryText),
              ),
            );
          }
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: appts.length,
            separatorBuilder: (_, __) => const SizedBox(height: 10),
            itemBuilder: (_, i) {
              final a = appts[i];
              final status = (a['status'] ?? 'requested').toString();
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text(
                              (a['location_note'] ??
                                      a['notes'] ??
                                      'Property Viewing')
                                  .toString(),
                              style: const TextStyle(
                                fontWeight: FontWeight.w800,
                                fontSize: 14,
                              ),
                            ),
                          ),
                          Chip(
                            label: Text(
                              status.toUpperCase(),
                              style: const TextStyle(
                                color: DaryxColors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            backgroundColor: status == 'cancelled'
                                ? DaryxColors.error
                                : DaryxColors.teal,
                          ),
                        ],
                      ),
                      Text(
                        (a['scheduled_at'] ?? '').toString(),
                        style: const TextStyle(
                          fontSize: 12,
                          color: DaryxColors.secondaryText,
                        ),
                      ),
                      if (status != 'cancelled') ...[
                        const SizedBox(height: 8),
                        Row(
                          children: [
                            OutlinedButton(
                              onPressed: () async {
                                await Supabase.instance.client
                                    .from('appointments')
                                    .update({
                                  'status': 'rescheduled',
                                  'scheduled_at': DateTime.now()
                                      .add(const Duration(days: 3))
                                      .toIso8601String(),
                                }).eq('id', a['id']);
                                _showSnack(isAr ? 'تم تأجيل الموعد' : 'Viewing rescheduled');
                              },
                              child: Text(isAr ? 'تأجيل' : 'Reschedule'),
                            ),
                            const SizedBox(width: 8),
                            TextButton(
                              onPressed: () async {
                                await Supabase.instance.client
                                    .from('appointments')
                                    .update({'status': 'cancelled'})
                                    .eq('id', a['id']);
                                _showSnack(isAr ? 'تم إلغاء الموعد' : 'Viewing cancelled');
                              },
                              child: Text(
                                isAr ? 'إلغاء' : 'Cancel',
                                style: const TextStyle(color: DaryxColors.error),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }

  // ==================== TAB 4: INBOX (LIVE SUPABASE CHAT) ====================
  Widget _buildInboxTab(bool isAr) {
    final msgsAsync = ref.watch(liveInboxMessagesStreamProvider);
    return Scaffold(
      backgroundColor: DaryxColors.cream,
      appBar: AppBar(
        title: Text(isAr ? 'الرسائل والمستشارين' : 'Direct Inbox'),
        flexibleSpace:
            Container(decoration: const BoxDecoration(gradient: DaryxColors.heroGradient)),
      ),
      body: Column(
        children: [
          Expanded(
            child: msgsAsync.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('$e')),
              data: (msgs) => ListView.separated(
                padding: const EdgeInsets.all(16),
                reverse: true,
                itemCount: msgs.length,
                separatorBuilder: (_, __) => const SizedBox(height: 8),
                itemBuilder: (_, i) {
                  final m = msgs[i];
                  final isBuyer = m['sender_role'] == 'buyer';
                  return Align(
                    alignment:
                        isBuyer ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      constraints: const BoxConstraints(maxWidth: 300),
                      decoration: BoxDecoration(
                        gradient: isBuyer ? DaryxColors.tealGradient : null,
                        color: isBuyer ? null : DaryxColors.white,
                        borderRadius: BorderRadius.circular(14),
                        border: isBuyer
                            ? null
                            : Border.all(color: DaryxColors.border),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            (m['sender_name'] ?? 'DARYX').toString(),
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w800,
                              color: isBuyer
                                  ? const Color(0xFF5EEAD4)
                                  : DaryxColors.teal,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            (m['body'] ?? '').toString(),
                            style: TextStyle(
                              fontSize: 13,
                              color:
                                  isBuyer ? DaryxColors.white : DaryxColors.dark,
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
          Container(
            padding: const EdgeInsets.all(12),
            color: DaryxColors.white,
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _chatCtrl,
                    decoration: InputDecoration(
                      hintText: isAr ? 'اكتب رسالتك...' : 'Write a message...',
                      filled: true,
                      fillColor: DaryxColors.cream,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  style: IconButton.styleFrom(
                    backgroundColor: DaryxColors.teal,
                    foregroundColor: DaryxColors.white,
                  ),
                  icon: const Icon(Icons.send_rounded),
                  onPressed: () async {
                    if (_chatCtrl.text.trim().isEmpty) return;
                    final user = Supabase.instance.client.auth.currentUser;
                    await Supabase.instance.client.from('messages').insert({
                      'sender_name': user?.email?.split('@').first ?? 'Daryx Buyer',
                      'sender_role': 'buyer',
                      'body': _chatCtrl.text.trim(),
                    });
                    _chatCtrl.clear();
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  // ==================== TAB 5: ME (CUSTOMER ACCOUNT & AUTH) ====================
  Widget _buildMeTab(bool isAr) {
    final user = Supabase.instance.client.auth.currentUser;
    return Scaffold(
      backgroundColor: DaryxColors.cream,
      appBar: AppBar(
        title: Text(isAr ? 'حسابي وإعداداتي' : 'My DARYX Account'),
        flexibleSpace:
            Container(decoration: const BoxDecoration(gradient: DaryxColors.heroGradient)),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (user == null)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      isAr ? 'تسجيل دخول العميل' : 'Customer Sign In',
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      isAr
                          ? 'سجل دخولك لمزامنة المحفوظات والمعاينات مع موقع داريكس.'
                          : 'Sign in to sync your saved homes, viewings, and messages with DARYX Web.',
                      style: const TextStyle(
                        fontSize: 12,
                        color: DaryxColors.secondaryText,
                      ),
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _emailCtrl,
                      decoration: const InputDecoration(
                        labelText: 'Email',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _passCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Password',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 14),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: DaryxColors.teal,
                          foregroundColor: DaryxColors.white,
                          padding: const EdgeInsets.symmetric(vertical: 14),
                        ),
                        onPressed: _authBusy
                            ? null
                            : () async {
                                setState(() => _authBusy = true);
                                try {
                                  await Supabase.instance.client.auth
                                      .signInWithPassword(
                                    email: _emailCtrl.text.trim(),
                                    password: _passCtrl.text,
                                  );
                                  await ref
                                      .read(favoritesProvider.notifier)
                                      .syncFromSupabase();
                                  _showSnack(isAr ? 'تم تسجيل الدخول بنجاح' : 'Signed in successfully');
                                } catch (e) {
                                  _showSnack('Auth error: $e');
                                } finally {
                                  if (mounted) setState(() => _authBusy = false);
                                }
                              },
                        child: Text(
                          _authBusy
                              ? '...'
                              : (isAr ? 'تسجيل الدخول' : 'Sign In'),
                          style: const TextStyle(fontWeight: FontWeight.w800),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            )
          else
            Card(
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const CircleAvatar(
                          radius: 24,
                          backgroundColor: DaryxColors.teal,
                          child: Icon(Icons.person, color: DaryxColors.white),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                user.email ?? 'Daryx Customer',
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 15,
                                ),
                              ),
                              Text(
                                isAr ? 'حساب عميل DARYX' : 'DARYX Customer Account',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: DaryxColors.teal,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    OutlinedButton.icon(
                      onPressed: () async {
                        await Supabase.instance.client.auth.signOut();
                        setState(() {});
                        _showSnack(isAr ? 'تم تسجيل الخروج' : 'Signed out');
                      },
                      icon: const Icon(Icons.logout, color: DaryxColors.error),
                      label: Text(
                        isAr ? 'تسجيل الخروج' : 'Sign Out',
                        style: const TextStyle(color: DaryxColors.error),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          const SizedBox(height: 12),
          Card(
            child: ListTile(
              leading: const Icon(Icons.language, color: DaryxColors.teal),
              title: Text(isAr ? 'اللغة' : 'Language'),
              subtitle: Text(isAr ? 'العربية (RTL)' : 'English (LTR)'),
              trailing: Switch(
                value: isAr,
                activeThumbColor: DaryxColors.teal,
                onChanged: (v) =>
                    ref.read(localeProvider.notifier).state = v ? 'ar' : 'en',
              ),
            ),
          ),
        ],
      ),
    );
  }
}
