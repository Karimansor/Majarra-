import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';
import '../widgets/madar_planet.dart';

class WelcomeScreen extends StatelessWidget {
  final void Function(NavigatorState navigator) onStart;
  const WelcomeScreen({super.key, required this.onStart});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.only(top: 64, bottom: 44),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [MadarColors.navy, MadarColors.navyDeep],
              ),
              borderRadius: BorderRadius.vertical(bottom: Radius.elliptical(240, 80)),
            ),
            child: Column(
              children: const [
                Text(
                  'مرحباً',
                  style: TextStyle(fontSize: 32, fontWeight: FontWeight.w800, color: Colors.white),
                ),
                SizedBox(height: 12),
                MadarPlanetMascot(size: 170),
              ],
            ),
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.all(28),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    children: const [
                      Text(
                        'رحلة ممتعة للتعلّم واللعب',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: MadarColors.navy),
                      ),
                      SizedBox(height: 10),
                      Text(
                        'اكتشف الحروف والأرقام وعالم الحيوانات في مغامرة تفاعلية مليئة بالنجوم.',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 14, color: Colors.black54, height: 1.6),
                      ),
                    ],
                  ),
                  SizedBox(
                    width: double.infinity,
                    height: 54,
                    child: ElevatedButton(
                      onPressed: () => onStart(Navigator.of(context)),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: MadarColors.pink,
                        foregroundColor: Colors.white,
                        elevation: 4,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                      ),
                      child: const Text('ابدأ المغامرة', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
