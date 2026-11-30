import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/property_model.dart';

/// Bilingual Arabic RTL ('ar') / English LTR ('en')
final localeProvider = StateProvider<String>((ref) => 'en');

/// Search & Filter states
final searchQueryProvider = StateProvider<String>((ref) => '');
final listingModeProvider = StateProvider<String>((ref) => 'all'); // all | sale | rent
final selectedCategoryProvider = StateProvider<String>((ref) => 'all');

/// Auth revision counter (bump on sign-in / sign-out to refresh user-scoped data)
final authRevisionProvider = StateProvider<int>((ref) => 0);

/// Live Properties from Supabase with REAL `property_media` & `broker` joins
final propertiesProvider = FutureProvider<List<DaryxProperty>>((ref) async {
  final client = Supabase.instance.client;
  final rows = await client
      .from('properties')
      .select(
        '*, media:property_media(public_url, is_cover, sort_order), broker:profiles(full_name, full_name_ar, agency_name, phone, whatsapp)',
      )
      .eq('status', 'published')
      .order('is_featured', ascending: false)
      .order('created_at', ascending: false);

  return (rows as List)
      .map((r) => DaryxProperty.fromMap(Map<String, dynamic>.from(r as Map)))
      .toList();
});

/// Favorites synced with Supabase `public.favorites` (composite key: user_id, property_id)
class FavoritesNotifier extends StateNotifier<Set<String>> {
  FavoritesNotifier() : super({});

  Future<void> syncFromSupabase() async {
    final user = Supabase.instance.client.auth.currentUser;
    if (user == null) {
      state = {};
      return;
    }
    try {
      final rows = await Supabase.instance.client
          .from('favorites')
          .select('property_id')
          .eq('user_id', user.id);
      state = (rows as List).map((r) => r['property_id'].toString()).toSet();
    } catch (_) {
      // Keep current state safely
    }
  }

  Future<bool> toggle(String propertyId) async {
    final isSaved = state.contains(propertyId);
    if (isSaved) {
      state = {...state}..remove(propertyId);
    } else {
      state = {...state, propertyId};
    }

    final user = Supabase.instance.client.auth.currentUser;
    if (user != null) {
      try {
        if (isSaved) {
          await Supabase.instance.client
              .from('favorites')
              .delete()
              .eq('user_id', user.id)
              .eq('property_id', propertyId);
        } else {
          await Supabase.instance.client.from('favorites').upsert(
            {'user_id': user.id, 'property_id': propertyId},
            onConflict: 'user_id,property_id',
          );
        }
      } catch (_) {
        // Optimistic state retained
      }
    }
    return !isSaved;
  }
}

final favoritesProvider =
    StateNotifierProvider<FavoritesNotifier, Set<String>>(
  (ref) => FavoritesNotifier(),
);

/// User's Viewing Appointments (Rock-solid FutureProvider, NO Realtime crash!)
final appointmentsProvider =
    FutureProvider<List<Map<String, dynamic>>>((ref) async {
  ref.watch(authRevisionProvider);
  final client = Supabase.instance.client;
  final user = client.auth.currentUser;
  if (user == null || user.email == null) return [];

  final rows = await client
      .from('appointments')
      .select('*')
      .eq('customer_email', user.email!)
      .order('scheduled_at', ascending: true);

  return (rows as List)
      .map((r) => Map<String, dynamic>.from(r as Map))
      .toList();
});

/// User's Saved Search Alerts (Rock-solid FutureProvider, NO Realtime crash!)
final savedSearchesProvider =
    FutureProvider<List<Map<String, dynamic>>>((ref) async {
  ref.watch(authRevisionProvider);
  final client = Supabase.instance.client;
  final user = client.auth.currentUser;
  if (user == null || user.email == null) return [];

  final rows = await client
      .from('saved_searches')
      .select('*')
      .eq('user_email', user.email!)
      .order('created_at', ascending: false);

  return (rows as List)
      .map((r) => Map<String, dynamic>.from(r as Map))
      .toList();
});

/// User's Customer Profile from `public.profiles`
final userProfileProvider =
    FutureProvider<Map<String, dynamic>?>((ref) async {
  ref.watch(authRevisionProvider);
  final client = Supabase.instance.client;
  final user = client.auth.currentUser;
  if (user == null) return null;

  try {
    final row = await client
        .from('profiles')
        .select('id, user_id, full_name, email, phone, account_type')
        .eq('user_id', user.id)
        .maybeSingle();
    if (row != null) return Map<String, dynamic>.from(row);
  } catch (_) {}

  return {
    'full_name': user.email?.split('@').first ?? 'Customer',
    'email': user.email ?? '',
    'phone': '',
    'account_type': 'customer',
  };
});
