import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Daryx (داريكس) Official Brand Palette — Specification Sheet 03
class DaryxColors {
  static const Color deepTeal = Color(0xFF0B4A3A); // RGB(11, 74, 58)
  static const Color darkCharcoal = Color(0xFF12191B); // RGB(18, 25, 27)
  static const Color warmGold = Color(0xFFC59F53); // RGB(197, 159, 83)
  static const Color warmOffWhite = Color(0xFFF4F2E9); // RGB(244, 242, 233)
  static const Color onyxBlack = Color(0xFF0C0E10); // RGB(12, 14, 16)
  static const Color opticWhite = Color(0xFFFFFFFF); // RGB(255, 255, 255)
  static const Color warmBorder = Color(0xFFE4E0D2);
  static const Color darkBorder = Color(0xFF222B2E);
  static const Color mutedSlate = Color(0xFF4A5558);
}

class DaryxTheme {
  static ThemeData buildTheme({required bool isArabic}) {
    final baseTextTheme = isArabic
        ? GoogleFonts.ibmPlexSansArabicTextTheme()
        : GoogleFonts.plusJakartaSansTextTheme();

    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: DaryxColors.warmOffWhite,
      primaryColor: DaryxColors.deepTeal,
      colorScheme: const ColorScheme.light(
        primary: DaryxColors.deepTeal,
        secondary: DaryxColors.warmGold,
        tertiary: DaryxColors.darkCharcoal,
        surface: DaryxColors.opticWhite,
        onPrimary: DaryxColors.opticWhite,
        onSecondary: DaryxColors.onyxBlack,
        onSurface: DaryxColors.onyxBlack,
      ),
      textTheme: baseTextTheme.apply(
        bodyColor: DaryxColors.onyxBlack,
        displayColor: DaryxColors.darkCharcoal,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: DaryxColors.darkCharcoal,
        foregroundColor: DaryxColors.opticWhite,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: DaryxColors.opticWhite,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: DaryxColors.warmBorder, width: 1),
        ),
      ),
    );
  }
}

/// Official Daryx (داريكس) Geometric "D" + Archway + Location Pin Monogram Widget
class DaryxBrandLockup extends StatelessWidget {
  final bool reversed;
  final double size;

  const DaryxBrandLockup({
    super.key,
    this.reversed = true,
    this.size = 34,
  });

  @override
  Widget build(BuildContext context) {
    final outerColor = reversed ? DaryxColors.warmGold : DaryxColors.darkCharcoal;
    final innerColor = reversed ? DaryxColors.warmGold : DaryxColors.deepTeal;
    final latinColor = reversed ? DaryxColors.opticWhite : DaryxColors.darkCharcoal;
    final arabicColor = reversed ? DaryxColors.warmGold : DaryxColors.darkCharcoal;

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: outerColor, width: 2.6),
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
                    letterSpacing: 1.8,
                  ),
                ),
                const SizedBox(width: 6),
                Text(
                  'داريكس',
                  style: TextStyle(
                    color: arabicColor,
                    fontWeight: FontWeight.w700,
                    fontSize: 16,
                  ),
                ),
              ],
            ),
            Text(
              'PROPTECH PLATFORM',
              style: TextStyle(
                color: arabicColor.withValues(alpha: 0.85),
                fontWeight: FontWeight.w600,
                fontSize: 8,
                letterSpacing: 2.1,
              ),
            ),
          ],
        ),
      ],
    );
  }
}
