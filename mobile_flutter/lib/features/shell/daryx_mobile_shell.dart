import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' as intl;
import 'package:latlong2/latlong.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/models/property_model.dart';
import '../../core/providers/daryx_providers.dart';
import '../../core/theme/daryx_theme.dart';
import '../detail/property_detail_screen.dart';

/// DARYX v3.1 Clean Luxury 4-Tab Mobile App
/// Tabs: Explore, Saved, Activity, Account (ZERO Inbox, ZERO neon colors, ZERO Realtime crashes)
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
  final _emailCtrl = TextEditingController(text: 'buyer@daryx.eg');
  final _passCtrl = TextEditingController(text: 'Daryx@2026');
  final _signupNameCtrl = TextEditingController();
  bool _isSignUpMode = false;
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
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _signupNameCtrl.dispose();
    super.dispose();
  }

  String _formatCompactPrice(int egp, bool isAr) {
    final compact =
        intl.NumberFormat.compact(locale: isAr ? 'ar_EG' : 'en_US').format(egp);
    return isAr ? '$compact ج.م' : 'EGP $compact';
  }

  void _showSnack(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(msg),
        backgroundColor: DaryxColors.teal,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final locale = ref.watch(localeProvider);
    final isAr = locale == 'ar';
    final propsAsync = ref.watch(propertiesProvider);

    return Scaffold(
      backgroundColor: DaryxColors.cream,
      body: SafeArea(
        bottom: false,
        child: IndexedStack(
          index: _tabIndex,
          children: [
            _buildExploreTab(isAr, propsAsync),
            _buildSavedTab(isAr, propsAsync),
            _buildActivityTab(isAr),
            _buildAccountTab(isAr),
          ],
        ),
      ),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: DaryxColors.white,
          border: Border(top: BorderSide(color: DaryxColors.border, width: 1)),
        ),
        child: NavigationBar(
          height: 66,
          selectedIndex: _tabIndex,
          backgroundColor: DaryxColors.white,
          surfaceTintColor: Colors.transparent,
          indicatorColor: DaryxColors.teal.withValues(alpha: 0.12),
          onDestinationSelected: (i) => setState(() => _tabIndex = i),
          destinations: [
            NavigationDestination(
              icon: const Icon(Icons.explore_outlined, color: DaryxColors.secondaryText),
              selectedIcon: const Icon(Icons.explore, color: DaryxColors.teal),
              label: isAr ? 'استكشف' : 'Explore',
            ),
            NavigationDestination(
              icon: const Icon(Icons.favorite_border, color: DaryxColors.secondaryText),
              selectedIcon: const Icon(Icons.favorite, color: DaryxColors.teal),
              label: isAr ? 'المحفوظات' : 'Saved',
            ),
            NavigationDestination(
              icon: const Icon(Icons.calendar_today_outlined, color: DaryxColors.secondaryText),
              selectedIcon: const Icon(Icons.calendar_today, color: DaryxColors.teal),
              label: isAr ? 'النشاط' : 'Activity',
            ),
            NavigationDestination(
              icon: const Icon(Icons.person_outline, color: DaryxColors.secondaryText),
              selectedIcon: const Icon(Icons.person, color: DaryxColors.teal),
              label: isAr ? 'حسابي' : 'Account',
            ),
          ],
        ),
      ),
    );
  }

  // ==================== TAB 1: EXPLORE (CLEAN CREAM LUXURY UI) ====================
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
        // Clean Light Cream Editorial Header (Airbnb / Apple Luxury Style)
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 10),
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const DaryxBrandLockup(darkBg: false, size: 32),
                  Row(
                    children: [
                      InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: () {
                          ref.read(localeProvider.notifier).state =
                              isAr ? 'en' : 'ar';
                        },
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 7,
                          ),
                          decoration: BoxDecoration(
                            color: DaryxColors.white,
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: DaryxColors.border),
                          ),
                          child: Text(
                            isAr ? 'EN' : 'عربي',
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              fontSize: 12,
                              color: DaryxColors.dark,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: () => setState(() => _showMap = !_showMap),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 7,
                          ),
                          decoration: BoxDecoration(
                            gradient: DaryxColors.tealGradient,
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                _showMap ? Icons.view_agenda_outlined : Icons.map_outlined,
                                size: 15,
                                color: DaryxColors.white,
                              ),
                              const SizedBox(width: 5),
                              Text(
                                _showMap
                                    ? (isAr ? 'القائمة' : 'List')
                                    : (isAr ? 'الخريطة' : 'Map'),
                                style: const TextStyle(
                                  color: DaryxColors.white,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 14),
              // Clean Floating Pill Search Bar
              Container(
                decoration: BoxDecoration(
                  color: DaryxColors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: DaryxColors.border),
                  boxShadow: [
                    BoxShadow(
                      color: DaryxColors.dark.withValues(alpha: 0.04),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: TextField(
                  controller: _searchCtrl,
                  onChanged: (v) =>
                      ref.read(searchQueryProvider.notifier).state = v,
                  style: const TextStyle(fontSize: 13.5, color: DaryxColors.dark),
                  decoration: InputDecoration(
                    hintText: isAr
                        ? 'ابحث بالمدينة أو الكمبوند (ميفيدا، زايد، مراسي)...'
                        : 'Search city or compound (Mivida, Zayed, Marassi)...',
                    hintStyle: const TextStyle(
                      fontSize: 13,
                      color: DaryxColors.secondaryText,
                    ),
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
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              // Clean Horizontal Filter Pills
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _filterPill(
                      isAr ? 'الكل' : 'All',
                      mode == 'all' && category == 'all',
                      () {
                        ref.read(listingModeProvider.notifier).state = 'all';
                        ref.read(selectedCategoryProvider.notifier).state = 'all';
                      },
                    ),
                    _filterPill(
                      isAr ? 'شراء' : 'Buy',
                      mode == 'sale',
                      () => ref.read(listingModeProvider.notifier).state =
                          mode == 'sale' ? 'all' : 'sale',
                    ),
                    _filterPill(
                      isAr ? 'إيجار' : 'Rent',
                      mode == 'rent',
                      () => ref.read(listingModeProvider.notifier).state =
                          mode == 'rent' ? 'all' : 'rent',
                    ),
                    _filterPill(
                      isAr ? 'فيلا' : 'Villas',
                      category == 'villa',
                      () => ref.read(selectedCategoryProvider.notifier).state =
                          category == 'villa' ? 'all' : 'villa',
                    ),
                    _filterPill(
                      isAr ? 'شقق' : 'Apartments',
                      category == 'apartment',
                      () => ref.read(selectedCategoryProvider.notifier).state =
                          category == 'apartment' ? 'all' : 'apartment',
                    ),
                    _filterPill(
                      isAr ? 'شاليهات' : 'Chalets',
                      category == 'chalet',
                      () => ref.read(selectedCategoryProvider.notifier).state =
                          category == 'chalet' ? 'all' : 'chalet',
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const Divider(height: 1, color: DaryxColors.border),

        // Body: Properties Feed or Map
        Expanded(
          child: propsAsync.when(
            loading: () => const Center(
              child: CircularProgressIndicator(color: DaryxColors.teal),
            ),
            error: (err, _) => Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.wifi_off_rounded,
                        size: 44, color: DaryxColors.secondaryText),
                    const SizedBox(height: 10),
                    Text(
                      isAr
                          ? 'تعذر تحميل العقارات حالياً'
                          : 'Unable to load properties',
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 8),
                    ElevatedButton(
                      onPressed: () => ref.invalidate(propertiesProvider),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: DaryxColors.teal,
                        foregroundColor: DaryxColors.white,
                      ),
                      child: Text(isAr ? 'إعادة المحاولة' : 'Retry'),
                    ),
                  ],
                ),
              ),
            ),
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
                    isAr ? 'لا توجد وحدات مطابقة لبحثك' : 'No matching residences found',
                    style: const TextStyle(color: DaryxColors.secondaryText),
                  ),
                );
              }

              return RefreshIndicator(
                color: DaryxColors.teal,
                onRefresh: () async => ref.invalidate(propertiesProvider),
                child: ListView.separated(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
                  itemCount: filtered.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 16),
                  itemBuilder: (_, idx) =>
                      _buildPropertyCard(isAr, filtered[idx], favorites),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _filterPill(String label, bool active, VoidCallback onTap) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            gradient: active ? DaryxColors.tealGradient : null,
            color: active ? null : DaryxColors.white,
            borderRadius: BorderRadius.circular(20),
            border: active ? null : Border.all(color: DaryxColors.border),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: active ? DaryxColors.white : DaryxColors.dark,
            ),
          ),
        ),
      ),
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
            initialZoom: 10.2,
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
                        _formatCompactPrice(p.priceEgp, isAr),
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
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => PropertyDetailScreen(property: prop),
          ),
        );
      },
      child: Card(
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                SizedBox(
                  height: 196,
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
                  top: 12,
                  left: 12,
                  child: Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: DaryxColors.dark.withValues(alpha: 0.85),
                      borderRadius: BorderRadius.circular(10),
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
                  top: 12,
                  right: 12,
                  child: InkWell(
                    onTap: () async {
                      final nowSaved = await ref
                          .read(favoritesProvider.notifier)
                          .toggle(prop.id);
                      _showSnack(
                        nowSaved
                            ? (isAr ? 'تم الحفظ في المحفوظات' : 'Saved to Favorites')
                            : (isAr ? 'تمت الإزالة من المحفوظات' : 'Removed from Saved'),
                      );
                    },
                    child: CircleAvatar(
                      radius: 19,
                      backgroundColor: saved
                          ? DaryxColors.error
                          : DaryxColors.white.withValues(alpha: 0.94),
                      child: Icon(
                        saved ? Icons.favorite : Icons.favorite_border,
                        size: 19,
                        color: saved ? DaryxColors.white : DaryxColors.dark,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.all(15),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        _formatCompactPrice(prop.priceEgp, isAr),
                        style: const TextStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w800,
                          color: DaryxColors.teal,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: DaryxColors.softCream,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          prop.sourceLabel(isAr),
                          style: const TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: DaryxColors.teal,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    isAr ? prop.titleAr : prop.titleEn,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 15.5,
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
                          fontSize: 12.5,
                          color: DaryxColors.secondaryText,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Divider(height: 1, color: DaryxColors.border),
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${prop.bedrooms} ${isAr ? "غرف" : "Beds"}  ·  ${prop.bathrooms} ${isAr ? "حمام" : "Baths"}  ·  ${prop.areaSqm} m²',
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

  // ==================== TAB 2: SAVED (HOMES + SEARCH ALERTS) ====================
  Widget _buildSavedTab(
    bool isAr,
    AsyncValue<List<DaryxProperty>> propsAsync,
  ) {
    final user = Supabase.instance.client.auth.currentUser;
    final favorites = ref.watch(favoritesProvider);
    final searchesAsync = ref.watch(savedSearchesProvider);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
          child: Text(
            isAr ? 'المحفوظات والتنبيهات' : 'Saved & Alerts',
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: DaryxColors.dark,
            ),
          ),
        ),
        const Divider(height: 1, color: DaryxColors.border),
        Expanded(
          child: RefreshIndicator(
            color: DaryxColors.teal,
            onRefresh: () async {
              await ref.read(favoritesProvider.notifier).syncFromSupabase();
              ref.invalidate(savedSearchesProvider);
            },
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(
                  isAr ? 'العقارات المحفوظة' : 'Saved Residences',
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: DaryxColors.dark,
                  ),
                ),
                const SizedBox(height: 10),
                propsAsync.when(
                  loading: () => const LinearProgressIndicator(color: DaryxColors.teal),
                  error: (_, __) => const SizedBox.shrink(),
                  data: (all) {
                    final savedProps =
                        all.where((p) => favorites.contains(p.id)).toList();
                    if (savedProps.isEmpty) {
                      return Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: DaryxColors.white,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: DaryxColors.border),
                        ),
                        child: Text(
                          isAr
                              ? 'اضغط على القلب في أي وحدة لحفظها هنا ومزامنتها مع الموقع.'
                              : 'Tap the heart on any residence to save and sync it across Web & Mobile.',
                          style: const TextStyle(
                            fontSize: 13,
                            color: DaryxColors.secondaryText,
                          ),
                        ),
                      );
                    }
                    return Column(
                      children: savedProps
                          .map((p) => Padding(
                                padding: const EdgeInsets.only(bottom: 14),
                                child: _buildPropertyCard(isAr, p, favorites),
                              ))
                          .toList(),
                    );
                  },
                ),
                const SizedBox(height: 22),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      isAr ? 'تنبيهات البحث' : 'Saved Search Alerts',
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w800,
                        color: DaryxColors.dark,
                      ),
                    ),
                    if (user != null)
                      TextButton.icon(
                        onPressed: () => _openCreateAlertDialog(isAr),
                        icon: const Icon(Icons.add, size: 18, color: DaryxColors.teal),
                        label: Text(
                          isAr ? 'تنبيه جديد' : 'New Alert',
                          style: const TextStyle(
                            color: DaryxColors.teal,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                if (user == null)
                  _signInPromptCard(isAr)
                else
                  searchesAsync.when(
                    loading: () =>
                        const LinearProgressIndicator(color: DaryxColors.teal),
                    error: (_, __) => Text(
                      isAr ? 'تعذر تحميل التنبيهات' : 'Unable to load search alerts',
                      style: const TextStyle(color: DaryxColors.secondaryText),
                    ),
                    data: (rows) {
                      if (rows.isEmpty) {
                        return Container(
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: DaryxColors.white,
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(color: DaryxColors.border),
                          ),
                          child: Text(
                            isAr
                                ? 'لا توجد تنبيهات بحث بعد. اضغط "تنبيه جديد" لإنشاء تنبيه.'
                                : 'No search alerts yet. Tap "New Alert" to create one.',
                            style: const TextStyle(
                              fontSize: 13,
                              color: DaryxColors.secondaryText,
                            ),
                          ),
                        );
                      }
                      return Column(
                        children: rows.map((s) {
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Card(
                              child: ListTile(
                                leading: const CircleAvatar(
                                  backgroundColor: DaryxColors.softCream,
                                  child: Icon(
                                    Icons.notifications_active_outlined,
                                    color: DaryxColors.teal,
                                    size: 20,
                                  ),
                                ),
                                title: Text(
                                  (s['name'] ?? 'Saved Search').toString(),
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 14,
                                  ),
                                ),
                                subtitle: Text(
                                  '${s['city'] ?? 'Egypt'} · ${s['alert_frequency'] ?? 'daily'}',
                                  style: const TextStyle(fontSize: 12),
                                ),
                                trailing: IconButton(
                                  icon: const Icon(Icons.delete_outline,
                                      color: DaryxColors.error),
                                  onPressed: () async {
                                    await Supabase.instance.client
                                        .from('saved_searches')
                                        .delete()
                                        .eq('id', s['id']);
                                    ref.invalidate(savedSearchesProvider);
                                    _showSnack(isAr ? 'تم حذف التنبيه' : 'Alert removed');
                                  },
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      );
                    },
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  void _openCreateAlertDialog(bool isAr) {
    final nameCtrl = TextEditingController();
    String selectedCity = 'New Cairo';
    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDlg) => AlertDialog(
          backgroundColor: DaryxColors.white,
          title: Text(isAr ? 'إنشاء تنبيه بحث جديد' : 'Create Search Alert'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: nameCtrl,
                decoration: InputDecoration(
                  labelText: isAr ? 'اسم التنبيه' : 'Alert Name',
                  hintText: isAr ? 'مثال: فيلات التجمع' : 'e.g. New Cairo Villas',
                ),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                initialValue: selectedCity,
                items: const [
                  DropdownMenuItem(value: 'New Cairo', child: Text('New Cairo')),
                  DropdownMenuItem(value: 'Sheikh Zayed', child: Text('Sheikh Zayed')),
                  DropdownMenuItem(value: 'North Coast', child: Text('North Coast')),
                  DropdownMenuItem(
                      value: 'New Administrative Capital',
                      child: Text('New Capital')),
                ],
                onChanged: (v) {
                  if (v != null) setDlg(() => selectedCity = v);
                },
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: Text(isAr ? 'إلغاء' : 'Cancel'),
            ),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: DaryxColors.teal,
                foregroundColor: DaryxColors.white,
              ),
              onPressed: () async {
                final user = Supabase.instance.client.auth.currentUser;
                if (user == null || nameCtrl.text.trim().isEmpty) return;
                await Supabase.instance.client.from('saved_searches').insert({
                  'user_id': user.id,
                  'user_email': user.email,
                  'name': nameCtrl.text.trim(),
                  'mode': 'buy',
                  'city': selectedCity,
                  'alert_frequency': 'daily',
                });
                ref.invalidate(savedSearchesProvider);
                if (ctx.mounted) Navigator.pop(ctx);
                _showSnack(isAr ? 'تم حفظ التنبيه' : 'Search alert created');
              },
              child: Text(isAr ? 'حفظ' : 'Save'),
            ),
          ],
        ),
      ),
    );
  }

  // ==================== TAB 3: ACTIVITY (SCHEDULED VIEWINGS) ====================
  Widget _buildActivityTab(bool isAr) {
    final user = Supabase.instance.client.auth.currentUser;
    final apptsAsync = ref.watch(appointmentsProvider);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
          child: Text(
            isAr ? 'النشاط ومواعيد المعاينة' : 'Activity & Viewings',
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: DaryxColors.dark,
            ),
          ),
        ),
        const Divider(height: 1, color: DaryxColors.border),
        Expanded(
          child: user == null
              ? Padding(
                  padding: const EdgeInsets.all(16),
                  child: _signInPromptCard(isAr),
                )
              : RefreshIndicator(
                  color: DaryxColors.teal,
                  onRefresh: () async => ref.invalidate(appointmentsProvider),
                  child: apptsAsync.when(
                    loading: () => const Center(
                      child: CircularProgressIndicator(color: DaryxColors.teal),
                    ),
                    error: (_, __) => Center(
                      child: Text(
                        isAr ? 'تعذر تحميل المواعيد' : 'Unable to load viewings',
                        style: const TextStyle(color: DaryxColors.secondaryText),
                      ),
                    ),
                    data: (appts) {
                      if (appts.isEmpty) {
                        return ListView(
                          padding: const EdgeInsets.all(24),
                          children: [
                            Container(
                              padding: const EdgeInsets.all(24),
                              decoration: BoxDecoration(
                                color: DaryxColors.white,
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(color: DaryxColors.border),
                              ),
                              child: Column(
                                children: [
                                  const Icon(Icons.calendar_month_outlined,
                                      size: 40, color: DaryxColors.teal),
                                  const SizedBox(height: 10),
                                  Text(
                                    isAr
                                        ? 'لا توجد مواعيد معاينة مجدولة حالياً'
                                        : 'No viewing appointments yet',
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 15,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    isAr
                                        ? 'افتح أي وحدة من تبويب استكشف واحجز موعد معاينة ليظهر هنا فوراً.'
                                        : 'Open any residence in Explore and book a private viewing to track it here.',
                                    textAlign: TextAlign.center,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      color: DaryxColors.secondaryText,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        );
                      }
                      return ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: appts.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 12),
                        itemBuilder: (_, i) {
                          final a = appts[i];
                          final status = (a['status'] ?? 'requested').toString();
                          final parsedDate = DateTime.tryParse(
                                  (a['scheduled_at'] ?? '').toString())
                              ?.toLocal();
                          final formattedDate = parsedDate != null
                              ? intl.DateFormat('EEE, d MMM · h:mm a')
                                  .format(parsedDate)
                              : '';

                          return Card(
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment:
                                        MainAxisAlignment.spaceBetween,
                                    children: [
                                      Expanded(
                                        child: Text(
                                          (a['location_note'] ??
                                                  a['notes'] ??
                                                  'Property Viewing')
                                              .toString(),
                                          style: const TextStyle(
                                            fontWeight: FontWeight.w800,
                                            fontSize: 15,
                                            color: DaryxColors.dark,
                                          ),
                                        ),
                                      ),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 10,
                                          vertical: 4,
                                        ),
                                        decoration: BoxDecoration(
                                          color: status == 'cancelled'
                                              ? DaryxColors.error.withValues(alpha: 0.12)
                                              : DaryxColors.teal.withValues(alpha: 0.12),
                                          borderRadius:
                                              BorderRadius.circular(12),
                                        ),
                                        child: Text(
                                          status.toUpperCase(),
                                          style: TextStyle(
                                            color: status == 'cancelled'
                                                ? DaryxColors.error
                                                : DaryxColors.teal,
                                            fontSize: 10,
                                            fontWeight: FontWeight.w800,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    formattedDate,
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w600,
                                      color: DaryxColors.secondaryText,
                                    ),
                                  ),
                                  if (status != 'cancelled') ...[
                                    const SizedBox(height: 12),
                                    Row(
                                      children: [
                                        OutlinedButton(
                                          style: OutlinedButton.styleFrom(
                                            foregroundColor: DaryxColors.teal,
                                            side: const BorderSide(
                                                color: DaryxColors.teal),
                                            shape: RoundedRectangleBorder(
                                              borderRadius:
                                                  BorderRadius.circular(12),
                                            ),
                                          ),
                                          onPressed: () async {
                                            await Supabase.instance.client
                                                .from('appointments')
                                                .update({
                                              'status': 'rescheduled',
                                              'scheduled_at': DateTime.now()
                                                  .add(const Duration(days: 3))
                                                  .toIso8601String(),
                                            }).eq('id', a['id']);
                                            ref.invalidate(appointmentsProvider);
                                            _showSnack(isAr
                                                ? 'تم تأجيل الموعد'
                                                : 'Viewing rescheduled');
                                          },
                                          child:
                                              Text(isAr ? 'تأجيل' : 'Reschedule'),
                                        ),
                                        const SizedBox(width: 10),
                                        TextButton(
                                          onPressed: () async {
                                            await Supabase.instance.client
                                                .from('appointments')
                                                .update({'status': 'cancelled'})
                                                .eq('id', a['id']);
                                            ref.invalidate(appointmentsProvider);
                                            _showSnack(isAr
                                                ? 'تم إلغاء الموعد'
                                                : 'Viewing cancelled');
                                          },
                                          child: Text(
                                            isAr ? 'إلغاء' : 'Cancel',
                                            style: const TextStyle(
                                              color: DaryxColors.error,
                                              fontWeight: FontWeight.w700,
                                            ),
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
                ),
        ),
      ],
    );
  }

  // ==================== TAB 4: ACCOUNT (AUTH + EDIT PROFILE + LANGUAGE) ====================
  Widget _buildAccountTab(bool isAr) {
    final user = Supabase.instance.client.auth.currentUser;
    final profileAsync = ref.watch(userProfileProvider);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
          child: Text(
            isAr ? 'حسابي وإعداداتي' : 'My Account',
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: DaryxColors.dark,
            ),
          ),
        ),
        const Divider(height: 1, color: DaryxColors.border),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (user == null)
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: _authModeTab(
                                isAr ? 'تسجيل الدخول' : 'Sign In',
                                !_isSignUpMode,
                                () => setState(() => _isSignUpMode = false),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: _authModeTab(
                                isAr ? 'حساب جديد' : 'Create Account',
                                _isSignUpMode,
                                () => setState(() => _isSignUpMode = true),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 18),
                        if (_isSignUpMode) ...[
                          TextField(
                            controller: _signupNameCtrl,
                            decoration: InputDecoration(
                              labelText: isAr ? 'الاسم الكامل' : 'Full Name',
                              filled: true,
                              fillColor: DaryxColors.cream,
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(14),
                                borderSide:
                                    const BorderSide(color: DaryxColors.border),
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],
                        TextField(
                          controller: _emailCtrl,
                          keyboardType: TextInputType.emailAddress,
                          decoration: InputDecoration(
                            labelText: isAr ? 'البريد الإلكتروني' : 'Email',
                            filled: true,
                            fillColor: DaryxColors.cream,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(14),
                              borderSide:
                                  const BorderSide(color: DaryxColors.border),
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _passCtrl,
                          obscureText: true,
                          decoration: InputDecoration(
                            labelText: isAr ? 'كلمة المرور' : 'Password',
                            filled: true,
                            fillColor: DaryxColors.cream,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(14),
                              borderSide:
                                  const BorderSide(color: DaryxColors.border),
                            ),
                          ),
                        ),
                        const SizedBox(height: 16),
                        SizedBox(
                          width: double.infinity,
                          height: 48,
                          child: DecoratedBox(
                            decoration: BoxDecoration(
                              gradient: DaryxColors.tealGradient,
                              borderRadius: BorderRadius.circular(14),
                            ),
                            child: ElevatedButton(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.transparent,
                                shadowColor: Colors.transparent,
                                foregroundColor: DaryxColors.white,
                              ),
                              onPressed: _authBusy
                                  ? null
                                  : () async {
                                      setState(() => _authBusy = true);
                                      try {
                                        if (_isSignUpMode) {
                                          await Supabase.instance.client.auth
                                              .signUp(
                                            email: _emailCtrl.text.trim(),
                                            password: _passCtrl.text,
                                            data: {
                                              'full_name': _signupNameCtrl.text
                                                      .trim()
                                                      .isNotEmpty
                                                  ? _signupNameCtrl.text.trim()
                                                  : _emailCtrl.text
                                                      .trim()
                                                      .split('@')
                                                      .first,
                                              'role': 'buyer',
                                            },
                                          );
                                        } else {
                                          await Supabase.instance.client.auth
                                              .signInWithPassword(
                                            email: _emailCtrl.text.trim(),
                                            password: _passCtrl.text,
                                          );
                                        }
                                        await ref
                                            .read(favoritesProvider.notifier)
                                            .syncFromSupabase();
                                        ref
                                            .read(authRevisionProvider.notifier)
                                            .state++;
                                        _showSnack(isAr
                                            ? 'تم تسجيل الدخول بنجاح'
                                            : 'Signed in successfully');
                                      } catch (e) {
                                        _showSnack('Auth error: $e');
                                      } finally {
                                        if (mounted) {
                                          setState(() => _authBusy = false);
                                        }
                                      }
                                    },
                              child: Text(
                                _authBusy
                                    ? '...'
                                    : (_isSignUpMode
                                        ? (isAr ? 'إنشاء الحساب' : 'Create Account')
                                        : (isAr ? 'تسجيل الدخول' : 'Sign In')),
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 15,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              else
                profileAsync.when(
                  loading: () =>
                      const LinearProgressIndicator(color: DaryxColors.teal),
                  error: (_, __) => const SizedBox.shrink(),
                  data: (prof) {
                    final fullName =
                        (prof?['full_name'] ?? user.email ?? 'Customer')
                            .toString();
                    return Card(
                      child: Padding(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  width: 50,
                                  height: 50,
                                  decoration: const BoxDecoration(
                                    gradient: DaryxColors.tealGradient,
                                    shape: BoxShape.circle,
                                  ),
                                  child: const Icon(Icons.person,
                                      color: DaryxColors.white, size: 26),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        fullName,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 16,
                                          color: DaryxColors.dark,
                                        ),
                                      ),
                                      Text(
                                        user.email ?? '',
                                        style: const TextStyle(
                                          fontSize: 12.5,
                                          color: DaryxColors.secondaryText,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 16),
                            SizedBox(
                              width: double.infinity,
                              child: OutlinedButton.icon(
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: DaryxColors.error,
                                  side: const BorderSide(color: DaryxColors.error),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  padding: const EdgeInsets.symmetric(vertical: 12),
                                ),
                                onPressed: () async {
                                  await Supabase.instance.client.auth.signOut();
                                  await ref
                                      .read(favoritesProvider.notifier)
                                      .syncFromSupabase();
                                  ref.read(authRevisionProvider.notifier).state++;
                                  setState(() {});
                                  _showSnack(isAr ? 'تم تسجيل الخروج' : 'Signed out');
                                },
                                icon: const Icon(Icons.logout, size: 18),
                                label: Text(
                                  isAr ? 'تسجيل الخروج' : 'Sign Out',
                                  style: const TextStyle(fontWeight: FontWeight.w700),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              const SizedBox(height: 14),
              Card(
                child: ListTile(
                  leading: const CircleAvatar(
                    backgroundColor: DaryxColors.softCream,
                    child: Icon(Icons.language, color: DaryxColors.teal),
                  ),
                  title: Text(
                    isAr ? 'لغة التطبيق' : 'App Language',
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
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
        ),
      ],
    );
  }

  Widget _authModeTab(String title, bool active, VoidCallback onTap) {
    return InkWell(
      borderRadius: BorderRadius.circular(12),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          gradient: active ? DaryxColors.tealGradient : null,
          color: active ? null : DaryxColors.softCream,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Text(
          title,
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w700,
            color: active ? DaryxColors.white : DaryxColors.secondaryText,
          ),
        ),
      ),
    );
  }

  Widget _signInPromptCard(bool isAr) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const Icon(Icons.lock_outline, size: 36, color: DaryxColors.teal),
            const SizedBox(height: 10),
            Text(
              isAr
                  ? 'سجل دخولك لعرض ومزامنة بياناتك'
                  : 'Sign in to sync your saved alerts & viewings',
              textAlign: TextAlign.center,
              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5),
            ),
            const SizedBox(height: 12),
            ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: DaryxColors.teal,
                foregroundColor: DaryxColors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              onPressed: () => setState(() => _tabIndex = 3),
              child: Text(isAr ? 'تسجيل الدخول الآن' : 'Go to Sign In'),
            ),
          ],
        ),
      ),
    );
  }
}
