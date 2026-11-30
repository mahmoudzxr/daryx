import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/property_model.dart';

/// Bilingual Arabic RTL ('ar') / English LTR ('en') provider
final localeProvider = StateProvider<String>((ref) => 'en');

/// Search query & listing mode ('all' | 'sale' | 'rent') & category filter
final searchQueryProvider = StateProvider<String>((ref) => '');
final listingModeProvider = StateProvider<String>((ref) => 'all');
final selectedCategoryProvider = StateProvider<String>((ref) => 'all');

/// Live Favorites synced with Supabase `public.favorites` when signed in
class FavoritesNotifier extends StateNotifier<Set<String>> {
  FavoritesNotifier() : super({});

  Future<void> syncFromSupabase() async {
    final user = Supabase.instance.client.auth.currentUser;
    if (user == null) return;
    final rows = await Supabase.instance.client
        .from('favorites')
        .select('property_id')
        .eq('user_id', user.id);
    state = (rows as List).map((r) => r['property_id'].toString()).toSet();
  }

  Future<void> toggle(String propertyId) async {
    final isSaved = state.contains(propertyId);
    if (isSaved) {
      state = {...state}..remove(propertyId);
    } else {
      state = {...state, propertyId};
    }

    final user = Supabase.instance.client.auth.currentUser;
    if (user != null) {
      if (isSaved) {
        await Supabase.instance.client
            .from('favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('property_id', propertyId);
      } else {
        await Supabase.instance.client
            .from('favorites')
            .upsert({'user_id': user.id, 'property_id': propertyId});
      }
    }
  }
}

final favoritesProvider =
    StateNotifierProvider<FavoritesNotifier, Set<String>>(
  (ref) => FavoritesNotifier(),
);

/// Live Supabase Realtime Stream of Published Properties (<300ms Web <-> Flutter sync)
final livePropertiesStreamProvider =
    StreamProvider<List<DaryxProperty>>((ref) {
  final client = Supabase.instance.client;
  return client
      .from('properties')
      .stream(primaryKey: ['id'])
      .eq('status', 'published')
      .order('created_at', ascending: false)
      .map((rows) => rows.map(DaryxProperty.fromMap).toList());
});

/// Live Supabase Stream of Viewing Appointments (Activity Tab)
final liveAppointmentsStreamProvider =
    StreamProvider<List<Map<String, dynamic>>>((ref) {
  final client = Supabase.instance.client;
  return client
      .from('appointments')
      .stream(primaryKey: ['id'])
      .order('scheduled_at', ascending: true);
});

/// Live Supabase Stream of Saved Searches (Saved Tab)
final liveSavedSearchesStreamProvider =
    StreamProvider<List<Map<String, dynamic>>>((ref) {
  final client = Supabase.instance.client;
  return client
      .from('saved_searches')
      .stream(primaryKey: ['id'])
      .order('created_at', ascending: false);
});

/// Live Supabase Realtime Stream of Direct Messages (Inbox Tab)
final liveInboxMessagesStreamProvider =
    StreamProvider<List<Map<String, dynamic>>>((ref) {
  final client = Supabase.instance.client;
  return client
      .from('messages')
      .stream(primaryKey: ['id'])
      .order('created_at', ascending: false);
});
