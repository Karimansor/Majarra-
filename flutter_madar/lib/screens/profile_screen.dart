import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';

class ProfileScreen extends StatelessWidget {
  final String childName;
  final int childAge;
  final int stars;
  final void Function(String name, int age) onUpdateProfile;

  const ProfileScreen({
    super.key,
    required this.childName,
    required this.childAge,
    required this.stars,
    required this.onUpdateProfile,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('ملف الطفل')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            const CircleAvatar(radius: 44, backgroundColor: MadarColors.orange, child: Icon(Icons.face, color: Colors.white, size: 48)),
            const SizedBox(height: 12),
            Text(childName, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
            Text('$childAge سنوات · $stars نجمة', style: const TextStyle(color: Colors.black54)),
            const SizedBox(height: 24),
            _ProgressRow(label: 'الحروف الهجائية', value: 0.65, color: MadarColors.blue),
            _ProgressRow(label: 'الأرقام والعدّ', value: 0.40, color: MadarColors.orange),
            _ProgressRow(label: 'عالم الحيوانات', value: 0.80, color: MadarColors.green),
            _ProgressRow(label: 'الأشكال والألوان', value: 0.50, color: MadarColors.pink),
          ],
        ),
      ),
    );
  }
}

class _ProgressRow extends StatelessWidget {
  final String label;
  final double value;
  final Color color;
  const _ProgressRow({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: LinearProgressIndicator(value: value, minHeight: 10, color: color, backgroundColor: MadarColors.surface),
          ),
        ],
      ),
    );
  }
}
