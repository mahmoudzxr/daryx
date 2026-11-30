import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' as intl;
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/models/property_model.dart';
import '../../core/providers/daryx_providers.dart';
import '../../core/theme/daryx_theme.dart';

/// Full-screen Luxury Property Detail Page with Photo Gallery & Live Viewing Booking
class PropertyDetailScreen extends ConsumerStatefulWidget {
  final DaryxProperty property;

  const PropertyDetailScreen({super.key, required this.property});

  @override
  ConsumerState<PropertyDetailScreen> createState() =>
      _PropertyDetailScreenState();
}

class _PropertyDetailScreenState extends ConsumerState<PropertyDetailScreen> {
  int _photoIndex = 0;

  String _formatPrice(int egp, bool isAr) {
    final formatted =
        intl.NumberFormat('#,###', isAr ? 'ar_EG' : 'en_US').format(egp);
    return isAr ? '$formatted ج.م' : 'EGP $formatted';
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

  void _openBookingSheet(bool isAr) {
    final user = Supabase.instance.client.auth.currentUser;
    final nameCtrl = TextEditingController(
      text: user?.email?.split('@').first ?? '',
    );
    final phoneCtrl = TextEditingController(text: '+20 ');
    final emailCtrl = TextEditingController(text: user?.email ?? '');
    final notesCtrl = TextEditingController();
    bool submitting = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: DaryxColors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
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
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: DaryxColors.border,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  isAr ? 'احجز موعد معاينة' : 'Schedule a Private Viewing',
                  style: const TextStyle(
                    fontSize: 19,
                    fontWeight: FontWeight.w800,
                    color: DaryxColors.dark,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  isAr ? widget.property.titleAr : widget.property.titleEn,
                  style: const TextStyle(
                    fontSize: 13,
                    color: DaryxColors.secondaryText,
                  ),
                ),
                const SizedBox(height: 16),
                TextField(
                  controller: nameCtrl,
                  decoration: InputDecoration(
                    labelText: isAr ? 'الاسم الكامل *' : 'Full Name *',
                    filled: true,
                    fillColor: DaryxColors.cream,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: DaryxColors.border),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: InputDecoration(
                    labelText: isAr ? 'رقم الهاتف *' : 'Phone Number *',
                    filled: true,
                    fillColor: DaryxColors.cream,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: DaryxColors.border),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  decoration: InputDecoration(
                    labelText: isAr ? 'البريد الإلكتروني' : 'Email Address',
                    filled: true,
                    fillColor: DaryxColors.cream,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: DaryxColors.border),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: notesCtrl,
                  maxLines: 2,
                  decoration: InputDecoration(
                    labelText: isAr ? 'ملاحظات إضافية' : 'Notes (optional)',
                    filled: true,
                    fillColor: DaryxColors.cream,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(14),
                      borderSide: const BorderSide(color: DaryxColors.border),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  height: 50,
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
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                      onPressed: submitting
                          ? null
                          : () async {
                              if (nameCtrl.text.trim().isEmpty ||
                                  phoneCtrl.text.trim().length < 6) {
                                _showSnack(isAr
                                    ? 'يرجى إدخال الاسم ورقم الهاتف'
                                    : 'Please enter your name and phone number');
                                return;
                              }
                              setModalState(() => submitting = true);
                              try {
                                final client = Supabase.instance.client;
                                final resolvedEmail =
                                    emailCtrl.text.trim().isNotEmpty
                                        ? emailCtrl.text.trim()
                                        : (user?.email ?? 'guest@daryx.eg');
                                final scheduledAt = DateTime.now()
                                    .add(const Duration(days: 2))
                                    .toIso8601String();

                                await client.from('leads').insert({
                                  'property_id': widget.property.id,
                                  'broker_id': widget.property.brokerId,
                                  'name': nameCtrl.text.trim(),
                                  'phone': phoneCtrl.text.trim(),
                                  'email': resolvedEmail,
                                  'inquiry_type': 'viewing',
                                  'stage': 'new',
                                  'source': 'mobile',
                                  'message': notesCtrl.text.trim().isNotEmpty
                                      ? notesCtrl.text.trim()
                                      : 'Mobile viewing request for ${widget.property.titleEn}',
                                });

                                // Uses EXACT public.appointments columns
                                await client.from('appointments').insert({
                                  'property_id': widget.property.id,
                                  'customer_name': nameCtrl.text.trim(),
                                  'customer_email': resolvedEmail,
                                  'supplier_profile_id':
                                      widget.property.brokerId,
                                  'scheduled_at': scheduledAt,
                                  'status': 'requested',
                                  'location_note': widget.property.titleEn,
                                  'notes':
                                      '${notesCtrl.text.trim()} (Phone: ${phoneCtrl.text.trim()})'
                                          .trim(),
                                });

                                ref.invalidate(appointmentsProvider);
                                if (ctx.mounted) Navigator.pop(ctx);
                                _showSnack(isAr
                                    ? 'تم تأكيد طلب المعاينة وإضافته لقائمة النشاط!'
                                    : 'Viewing request confirmed & added to Activity!');
                              } catch (e) {
                                _showSnack('Error: $e');
                              } finally {
                                if (ctx.mounted) {
                                  setModalState(() => submitting = false);
                                }
                              }
                            },
                      child: submitting
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: DaryxColors.white,
                              ),
                            )
                          : Text(
                              isAr ? 'تأكيد طلب المعاينة' : 'Confirm Viewing',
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
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isAr = ref.watch(localeProvider) == 'ar';
    final favorites = ref.watch(favoritesProvider);
    final isSaved = favorites.contains(widget.property.id);
    final prop = widget.property;
    final pricePerSqm =
        prop.areaSqm > 0 ? (prop.priceEgp / prop.areaSqm).round() : 0;

    return Scaffold(
      backgroundColor: DaryxColors.cream,
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 300,
            pinned: true,
            backgroundColor: DaryxColors.cream,
            leading: Padding(
              padding: const EdgeInsets.all(8),
              child: CircleAvatar(
                backgroundColor: DaryxColors.white.withValues(alpha: 0.92),
                child: IconButton(
                  icon: const Icon(Icons.arrow_back, color: DaryxColors.dark),
                  onPressed: () => Navigator.pop(context),
                ),
              ),
            ),
            actions: [
              Padding(
                padding: const EdgeInsets.all(8),
                child: CircleAvatar(
                  backgroundColor: isSaved
                      ? DaryxColors.error
                      : DaryxColors.white.withValues(alpha: 0.92),
                  child: IconButton(
                    icon: Icon(
                      isSaved ? Icons.favorite : Icons.favorite_border,
                      color: isSaved ? DaryxColors.white : DaryxColors.dark,
                    ),
                    onPressed: () async {
                      final nowSaved = await ref
                          .read(favoritesProvider.notifier)
                          .toggle(prop.id);
                      _showSnack(nowSaved
                          ? (isAr ? 'تم الحفظ في المحفوظات' : 'Saved to Favorites')
                          : (isAr ? 'تمت الإزالة من المحفوظات' : 'Removed from Favorites'));
                    },
                  ),
                ),
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                fit: StackFit.expand,
                children: [
                  PageView.builder(
                    itemCount: prop.galleryUrls.length,
                    onPageChanged: (i) => setState(() => _photoIndex = i),
                    itemBuilder: (_, idx) => Image.network(
                      prop.galleryUrls[idx],
                      fit: BoxFit.cover,
                      errorBuilder: (_, __, ___) => Container(
                        color: DaryxColors.softCream,
                        child: const Icon(
                          Icons.villa_outlined,
                          size: 64,
                          color: DaryxColors.teal,
                        ),
                      ),
                    ),
                  ),
                  Positioned(
                    bottom: 14,
                    right: 16,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 5,
                      ),
                      decoration: BoxDecoration(
                        color: DaryxColors.dark.withValues(alpha: 0.78),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        '${_photoIndex + 1} / ${prop.galleryUrls.length}',
                        style: const TextStyle(
                          color: DaryxColors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Badges row
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      _badge(
                        prop.listingType == 'rent'
                            ? (isAr ? 'للإيجار' : 'For Rent')
                            : (isAr ? 'للبيع' : 'For Sale'),
                        DaryxColors.dark,
                        DaryxColors.white,
                      ),
                      _badge(
                        prop.sourceLabel(isAr),
                        DaryxColors.softCream,
                        DaryxColors.teal,
                      ),
                      _badge(
                        isAr ? 'موثق الإتاحة' : 'Verified Availability',
                        DaryxColors.success.withValues(alpha: 0.12),
                        DaryxColors.success,
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  // Price
                  Text(
                    _formatPrice(prop.priceEgp, isAr),
                    style: const TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w800,
                      color: DaryxColors.teal,
                    ),
                  ),
                  if (pricePerSqm > 0)
                    Text(
                      '${_formatPrice(pricePerSqm, isAr)} / m²',
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: DaryxColors.secondaryText,
                      ),
                    ),
                  const SizedBox(height: 10),
                  // Title & Location
                  Text(
                    isAr ? prop.titleAr : prop.titleEn,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                      color: DaryxColors.dark,
                      height: 1.25,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      const Icon(
                        Icons.location_on_outlined,
                        size: 16,
                        color: DaryxColors.teal,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '${isAr ? prop.cityAr : prop.city}, ${isAr ? prop.governorateAr : prop.governorate}',
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: DaryxColors.secondaryText,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  // Specs Card
                  Container(
                    padding: const EdgeInsets.symmetric(
                      vertical: 16,
                      horizontal: 12,
                    ),
                    decoration: BoxDecoration(
                      color: DaryxColors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: DaryxColors.border),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        _specItem(
                          Icons.bed_outlined,
                          '${prop.bedrooms}',
                          isAr ? 'غرف' : 'Beds',
                        ),
                        _specItem(
                          Icons.bathtub_outlined,
                          '${prop.bathrooms}',
                          isAr ? 'حمام' : 'Baths',
                        ),
                        _specItem(
                          Icons.square_foot_outlined,
                          '${prop.areaSqm} m²',
                          isAr ? 'المساحة' : 'Area',
                        ),
                      ],
                    ),
                  ),
                  if (prop.downPaymentEgp != null &&
                      prop.installmentYears != null) ...[
                    const SizedBox(height: 14),
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: DaryxColors.white,
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(color: DaryxColors.border),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isAr ? 'المقدم' : 'Down Payment',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: DaryxColors.secondaryText,
                                ),
                              ),
                              Text(
                                _formatPrice(prop.downPaymentEgp!, isAr),
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w800,
                                  color: DaryxColors.dark,
                                ),
                              ),
                            ],
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text(
                                isAr ? 'التقسيط' : 'Installments',
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: DaryxColors.secondaryText,
                                ),
                              ),
                              Text(
                                '${prop.installmentYears} ${isAr ? "سنوات" : "Years"}',
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w800,
                                  color: DaryxColors.teal,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                  const SizedBox(height: 20),
                  Text(
                    isAr ? 'عن الوحدة' : 'About this residence',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: DaryxColors.dark,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    isAr ? prop.descriptionAr : prop.descriptionEn,
                    style: const TextStyle(
                      fontSize: 14,
                      height: 1.6,
                      color: DaryxColors.secondaryText,
                    ),
                  ),
                  const SizedBox(height: 20),
                  // Advisor Card
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: DaryxColors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: DaryxColors.border),
                    ),
                    child: Row(
                      children: [
                        const CircleAvatar(
                          radius: 22,
                          backgroundColor: DaryxColors.teal,
                          child: Icon(Icons.verified_user_outlined,
                              color: DaryxColors.white),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isAr ? prop.brokerNameAr : prop.brokerName,
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 14,
                                ),
                              ),
                              Text(
                                prop.agencyName,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: DaryxColors.secondaryText,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 96),
                ],
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 20),
        decoration: const BoxDecoration(
          color: DaryxColors.white,
          border: Border(top: BorderSide(color: DaryxColors.border)),
        ),
        child: SafeArea(
          top: false,
          child: SizedBox(
            height: 52,
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: DaryxColors.tealGradient,
                borderRadius: BorderRadius.circular(16),
              ),
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.transparent,
                  shadowColor: Colors.transparent,
                  foregroundColor: DaryxColors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                  ),
                ),
                onPressed: () => _openBookingSheet(isAr),
                icon: const Icon(Icons.calendar_month_outlined),
                label: Text(
                  isAr ? 'احجز موعد معاينة الآن' : 'Book a Private Viewing',
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 15,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _badge(String text, Color bg, Color fg) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        text,
        style: TextStyle(color: fg, fontSize: 11, fontWeight: FontWeight.w700),
      ),
    );
  }

  Widget _specItem(IconData icon, String value, String label) {
    return Column(
      children: [
        Icon(icon, color: DaryxColors.teal, size: 22),
        const SizedBox(height: 4),
        Text(
          value,
          style: const TextStyle(
            fontWeight: FontWeight.w800,
            fontSize: 15,
            color: DaryxColors.dark,
          ),
        ),
        Text(
          label,
          style: const TextStyle(
            fontSize: 11,
            color: DaryxColors.secondaryText,
          ),
        ),
      ],
    );
  }
}
