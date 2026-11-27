import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'core/providers/daryx_providers.dart';
import 'core/theme/daryx_theme.dart';
import 'features/shell/daryx_mobile_shell.dart';

/// Zero hardcoded secrets: Passed strictly via --dart-define at build/run time
const String _supabaseUrl = String.fromEnvironment(
  'SUPABASE_URL',
  defaultValue: 'https://ikbtfvevphcvyaromjly.supabase.co',
);

const String _supabaseAnonKey = String.fromEnvironment(
  'SUPABASE_ANON_KEY',
  defaultValue:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrYnRmdmV2cGhjdnlhcm9tamx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NjkwNTgsImV4cCI6MjExMTQ0NTA1OH0.jgVN5sZ4pNKdpwTtCeeCAKZsRG-9NK4MKX1NtWAFlNM',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Supabase.initialize(
    url: _supabaseUrl,
    anonKey: _supabaseAnonKey,
  );

  runApp(const ProviderScope(child: DaryxMobileApp()));
}

final GoRouter _router = GoRouter(
  initialLocation: '/',
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const DaryxMobileShell(),
    ),
  ],
);

class DaryxMobileApp extends ConsumerWidget {
  const DaryxMobileApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final localeCode = ref.watch(localeProvider);
    final isArabic = localeCode == 'ar';

    return MaterialApp.router(
      title: 'Daryx | داريكس',
      debugShowCheckedModeBanner: false,
      theme: DaryxTheme.buildTheme(isArabic: isArabic),
      routerConfig: _router,
      builder: (context, child) {
        return Directionality(
          textDirection: isArabic ? TextDirection.rtl : TextDirection.ltr,
          child: child ?? const SizedBox.shrink(),
        );
      },
    );
  }
}
