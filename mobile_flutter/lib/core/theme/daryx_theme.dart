import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// DARYX (داريكس) Official Brand Palette — Specification Sheets 01 & 02
/// Clean Apple-inspired luxury aesthetic: 75% Warm Cream & White, Dark Ink, Deep Teal Gradient accents.
class DaryxColors {
  static const Color dark = Color(0xFF0C1014); // RGB(12, 16, 20)
  static const Color teal = Color(0xFF054C4B); // RGB(5, 76, 75)
  static const Color tealLuminous = Color(0xFF0C6F6D);
  static const Color cream = Color(0xFFF7F4EC); // RGB(247, 244, 236)
  static const Color softCream = Color(0xFFF1EEE6);
  static const Color white = Color(0xFFFFFFFF);
  static const Color border = Color(0xFFDDD9CF);
  static const Color secondaryText = Color(0xFF626A68);
  static const Color success = Color(0xFF247A55);
  static const Color warning = Color(0xFFA96C18);
  static const Color error = Color(0xFFB43A36);

  static const LinearGradient tealGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [teal, tealLuminous],
  );

  static const LinearGradient darkTealGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [dark, Color(0xFF0A2A2B), teal],
  );
}

class DaryxTheme {
  static ThemeData buildTheme({required bool isArabic}) {
    final baseTextTheme = isArabic
        ? GoogleFonts.ibmPlexSansArabicTextTheme()
        : GoogleFonts.plusJakartaSansTextTheme();

    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: DaryxColors.cream,
      primaryColor: DaryxColors.teal,
      colorScheme: const ColorScheme.light(
        primary: DaryxColors.teal,
        secondary: DaryxColors.tealLuminous,
        tertiary: DaryxColors.dark,
        surface: DaryxColors.white,
        onPrimary: DaryxColors.white,
        onSecondary: DaryxColors.white,
        onSurface: DaryxColors.dark,
      ),
      textTheme: baseTextTheme.apply(
        bodyColor: DaryxColors.dark,
        displayColor: DaryxColors.dark,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: DaryxColors.cream,
        foregroundColor: DaryxColors.dark,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: DaryxColors.white,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: DaryxColors.border, width: 1),
        ),
      ),
    );
  }
}

/// Official DARYX (داريكس) Brand Lockup — Clean Dark & Deep Teal (No Gold)
class DaryxBrandLockup extends StatelessWidget {
  final bool darkBg;
  final double size;

  const DaryxBrandLockup({
    super.key,
    this.darkBg = false,
    this.size = 32,
  });

  @override
  Widget build(BuildContext context) {
    final mainColor = darkBg ? DaryxColors.white : DaryxColors.dark;
    final accentColor = darkBg ? DaryxColors.cream : DaryxColors.teal;

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(9),
            gradient: DaryxColors.tealGradient,
            boxShadow: [
              BoxShadow(
                color: DaryxColors.teal.withValues(alpha: 0.22),
                blurRadius: 8,
                offset: const Offset(0, 3),
              ),
            ],
          ),
          alignment: Alignment.center,
          child: const Icon(
            Icons.location_on_rounded,
            size: 18,
            color: DaryxColors.white,
          ),
        ),
        const SizedBox(width: 10),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                Text(
                  'DARYX',
                  style: TextStyle(
                    color: mainColor,
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                    letterSpacing: 1.5,
                  ),
                ),
                const SizedBox(width: 6),
                Text(
                  'داريكس',
                  style: TextStyle(
                    color: accentColor,
                    fontWeight: FontWeight.w700,
                    fontSize: 15,
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    );
  }
}
