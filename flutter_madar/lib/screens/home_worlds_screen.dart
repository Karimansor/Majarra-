import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';
import 'trace_game_screen.dart';

class HomeWorldsScreen extends StatelessWidget {
  final String childName;
  final int stars;
  final Set<String> completedGames;
  final void Function(String id, int reward) onCompleteGame;

  const HomeWorldsScreen({
    super.key,
    required this.childName,
    required this.stars,
    required this.completedGames,
    required this.onCompleteGame,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MadarColors.navy,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text('أهلاً يا $childName', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
        actions: [
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: MadarColors.yellow,
              borderRadius: BorderRadius.circular(999),
            ),
            child: Row(
              children: [
                const Icon(Icons.star_rounded, color: MadarColors.navy, size: 18),
                const SizedBox(width: 4),
                Text('$stars', style: const TextStyle(color: MadarColors.navy, fontWeight: FontWeight.w800)),
              ],
            ),
          ),
        ],
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            _PlanetButton(
              label: 'عالم الألعاب',
              subtitle: 'الحروف · الأرقام · الحيوانات',
              color: MadarColors.green,
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => TraceGameScreen(
                    glyph: 'ج',
                    prompt: 'تتبّع حرف الجيم بإصبعك',
                    onWin: () => onCompleteGame('letter-jeem', 5),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 30),
            _PlanetButton(
              label: 'عالم الأشكال والألوان',
              subtitle: 'الألوان · الذاكرة · الظلال',
              color: MadarColors.blue,
              onTap: () => Navigator.of(context).pushNamed('/rewards'),
            ),
          ],
        ),
      ),
    );
  }
}

class _PlanetButton extends StatelessWidget {
  final String label;
  final String subtitle;
  final Color color;
  final VoidCallback onTap;
  const _PlanetButton({
    required this.label,
    required this.subtitle,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(999),
      child: Column(
        children: [
          Container(
            width: 148,
            height: 148,
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
              boxShadow: [BoxShadow(color: color.withOpacity(0.35), blurRadius: 24, spreadRadius: 4)],
            ),
          ),
          Transform.translate(
            offset: const Offset(0, -14),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 10),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(999)),
              child: Text(label, style: const TextStyle(color: MadarColors.navy, fontWeight: FontWeight.w800)),
            ),
          ),
          Text(subtitle, style: const TextStyle(color: Colors.white70, fontSize: 12)),
        ],
      ),
    );
  }
}
