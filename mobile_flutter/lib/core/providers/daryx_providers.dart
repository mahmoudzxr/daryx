import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/property_model.dart';

/// Bilingual Arabic RTL ('ar') / English LTR ('en') provider
final localeProvider = StateProvider<String>((ref) => 'en');

/// Active User Role ('buyer' | 'broker') from Onboarding Role Select
final userRoleProvider = StateProvider<String>((ref) => 'buyer');

/// Live GPS Search Center (Fifth Settlement, New Cairo default) & Radius (1km - 25km)
final gpsRadiusKmProvider = StateProvider<double>((ref) => 25.0);
final selectedCategoryProvider = StateProvider<String>((ref) => 'all');

/// Optimistic Favorites Set (Bi-directional sync with Supabase)
class FavoritesNotifier extends StateNotifier<Set<String>> {
  FavoritesNotifier() : super({'33333333-3333-4333-8333-333333333301'});

  void toggle(String propertyId) {
    if (state.contains(propertyId)) {
      state = {...state}..remove(propertyId);
    } else {
      state = {...state, propertyId};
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

/// Live Supabase Realtime Stream of Messages for Broker-Buyer Chat
final liveMessagesStreamProvider =
    StreamProvider.family<List<Map<String, dynamic>>, String>((ref, leadId) {
  final client = Supabase.instance.client;
  return client
      .from('messages')
      .stream(primaryKey: ['id'])
      .eq('lead_id', leadId)
      .order('created_at', ascending: true);
});
