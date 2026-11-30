import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// DARYX (داريكس) v3.0 Official Modern Gradient Brand Palette
/// Specification Sheets 01 & 02 — Strictly NO gold clutter
class DaryxColors {
  static const Color dark = Color(0xFF0C1014); // RGB(12, 16, 20)
  static const Color teal = Color(0xFF054C4B); // RGB(5, 76, 75)
  static const Color tealLuminous = Color(0xFF0C6F6D);
  static const Color tealHover = Color(0xFF043B3A);
  static const Color cream = Color(0xFFF7F4EC); // RGB(247, 244, 236)
  static const Color softCream = Color(0xFFF1EEE6);
  static const Color white = Color(0xFFFFFFFF);
  static const Color border = Color(0xFFDDD9CF);
  static const Color secondaryText = Color(0xFF626A68);
  static const Color success = Color(0xFF247A55);
  static const Color warning = Color(0xFFA96C18);
  static const Color error = Color(0xFFB43A36);

  static const LinearGradient heroGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [dark, Color(0xFF092627), teal],
  );

  static const LinearGradient tealGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [teal, tealLuminous],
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
        backgroundColor: DaryxColors.dark,
        foregroundColor: DaryxColors.white,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: DaryxColors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: DaryxColors.border, width: 1),
        ),
      ),
    );
  }
}

/// Official DARYX (داريكس) Geometric "D" + Archway + Location Pin Monogram Widget
class DaryxBrandLockup extends StatelessWidget {
  final bool reversed;
  final double size;

  const DaryxBrandLockup({
    super.key,
    this.reversed = true,
    this.size = 32,
  });

  @override
  Widget build(BuildContext context) {
    final outerColor = reversed ? DaryxColors.white : DaryxColors.dark;
    final innerColor =
        reversed ? const Color(0xFF5EEAD4) : DaryxColors.teal;
    final latinColor = reversed ? DaryxColors.white : DaryxColors.dark;
    final subColor = reversed
        ? DaryxColors.white.withValues(alpha: 0.72)
        : DaryxColors.secondaryText;

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(9),
            gradient: reversed ? DaryxColors.tealGradient : null,
            border: Border.all(color: outerColor.withValues(alpha: 0.85), width: 2),
          ),
          alignment: Alignment.center,
          child: Icon(
            Icons.location_on_rounded,
            size: size * 0.56,
            color: innerColor,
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
                    color: latinColor,
                    fontWeight: FontWeight.w800,
                    fontSize: 16,
                    letterSpacing: 1.6,
                  ),
                ),
                const SizedBox(width: 6),
                Text(
                  'داريكس',
                  style: TextStyle(
                    color: innerColor,
                    fontWeight: FontWeight.w700,
                    fontSize: 15,
                  ),
                ),
              ],
            ),
            Text(
              'PROPTECH PLATFORM',
              style: TextStyle(
                color: subColor,
                fontWeight: FontWeight.w600,
                fontSize: 8,
                letterSpacing: 1.9,
              ),
            ),
          ],
        ),
      ],
    );
  }
}
