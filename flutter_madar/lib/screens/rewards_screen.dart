import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';

class RewardsScreen extends StatelessWidget {
  final int stars;
  final Set<String> completedGames;
  const RewardsScreen({super.key, required this.stars, required this.completedGames});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('جوائزي')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(color: MadarColors.surface, borderRadius: BorderRadius.circular(24)),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: const [
                Icon(Icons.emoji_events_rounded, color: MadarColors.blue, size: 42),
                Icon(Icons.emoji_events_rounded, color: MadarColors.yellow, size: 42),
                Icon(Icons.emoji_events_rounded, color: MadarColors.pink, size: 42),
                Icon(Icons.emoji_events_rounded, color: MadarColors.green, size: 42),
              ],
            ),
          ),
          const SizedBox(height: 20),
          _MissionTile(title: 'تتبّع حرف الجيم', reward: 5, color: MadarColors.blue),
          _MissionTile(title: 'طابق ظل الأسد', reward: 7, color: MadarColors.blue),
          _MissionTile(title: 'ركّب كلمة ضفدع', reward: 8, color: MadarColors.orange),
        ],
      ),
    );
  }
}

class _MissionTile extends StatelessWidget {
  final String title;
  final int reward;
  final Color color;
  const _MissionTile({required this.title, required this.reward, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
      decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(18)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
          Text('+$reward ★', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }
}
