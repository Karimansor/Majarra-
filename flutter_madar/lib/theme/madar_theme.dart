import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class MadarColors {
  static const Color navy = Color(0xFF0D0A6E);
  static const Color navyDeep = Color(0xFF070B78);
  static const Color navySoft = Color(0xFF1C198D);
  static const Color pink = Color(0xFFEE56CB);
  static const Color pinkLight = Color(0xFFFF8BE0);
  static const Color blue = Color(0xFF28ACE4);
  static const Color blueDark = Color(0xFF1587BC);
  static const Color green = Color(0xFF13BF5B);
  static const Color greenDark = Color(0xFF0C9445);
  static const Color yellow = Color(0xFFFACC13);
  static const Color orange = Color(0xFFF46C0D);
  static const Color orangeDark = Color(0xFFC95200);
  static const Color surface = Color(0xFFF4F5FB);
}

ThemeData buildMadarTheme() {
  final base = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: MadarColors.pink,
      primary: MadarColors.pink,
      secondary: MadarColors.blue,
      surface: Colors.white,
    ),
    scaffoldBackgroundColor: Colors.white,
  );
  return base.copyWith(
    textTheme: GoogleFonts.rubikTextTheme(base.textTheme).apply(
      bodyColor: MadarColors.navy,
      displayColor: MadarColors.navy,
    ),
  );
}
