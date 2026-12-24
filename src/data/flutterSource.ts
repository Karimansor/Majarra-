import { FlutterFileEntry } from '../types/madar';

export const FLUTTER_FILES: FlutterFileEntry[] = [
  {
    path: 'pubspec.yaml',
    label: 'pubspec.yaml',
    description: 'Flutter 3 dependencies: Google Fonts (Rubik) and Shared Preferences for local progress persistence.',
    code: `name: madar_kids_app
description: Arabic kids educational learning app inspired by the Madar UI system.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter
  google_fonts: ^6.2.1
  shared_preferences: ^2.3.2

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0

flutter:
  uses-material-design: true
`,
  },
  {
    path: 'lib/theme/madar_theme.dart',
    label: 'madar_theme.dart',
    description: 'Exact Madar color tokens and Rubik typography theme.',
    code: `import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'lib/main.dart',
    label: 'main.dart',
    description: 'App entry point with RTL Arabic localization, state controller, and route navigation.',
    relatedScreen: 'welcome',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'theme/madar_theme.dart';
import 'screens/welcome_screen.dart';
import 'screens/home_worlds_screen.dart';
import 'screens/rewards_screen.dart';
import 'screens/profile_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MadarApp());
}

class MadarApp extends StatefulWidget {
  const MadarApp({super.key});

  @override
  State<MadarApp> createState() => _MadarAppState();
}

class _MadarAppState extends State<MadarApp> {
  String _childName = 'سارة';
  int _childAge = 5;
  int _stars = 0;
  final Set<String> _completedGames = {};

  void _completeGame(String id, int reward) {
    setState(() {
      if (_completedGames.add(id)) {
        _stars += reward;
      } else {
        _stars += (reward ~/ 2).clamp(2, reward);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'مجرة - تطبيق تعليمي للأطفال',
      debugShowCheckedModeBanner: false,
      theme: buildMadarTheme(),
      locale: const Locale('ar'),
      supportedLocales: const [Locale('ar'), Locale('en')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: WelcomeScreen(
        onStart: (nav) => nav.pushReplacement(
          MaterialPageRoute(
            builder: (_) => HomeWorldsScreen(
              childName: _childName,
              stars: _stars,
              completedGames: _completedGames,
              onCompleteGame: _completeGame,
            ),
          ),
        ),
      ),
      routes: {
        '/rewards': (_) => RewardsScreen(stars: _stars, completedGames: _completedGames),
        '/profile': (_) => ProfileScreen(
              childName: _childName,
              childAge: _childAge,
              stars: _stars,
              onUpdateProfile: (name, age) => setState(() {
                _childName = name;
                _childAge = age;
              }),
            ),
      },
    );
  }
}
`,
  },
  {
    path: 'lib/widgets/madar_planet.dart',
    label: 'madar_planet.dart',
    description: 'CustomPainter widget rendering the smiling pink striped Planet Madar mascot.',
    relatedScreen: 'welcome',
    code: `import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';

class MadarPlanetMascot extends StatelessWidget {
  final double size;
  const MadarPlanetMascot({super.key, this.size = 150});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(painter: _MadarPlanetPainter()),
    );
  }
}

class _MadarPlanetPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height * 0.48);
    final r = size.width * 0.34;

    // Soft pink glow
    canvas.drawCircle(c, r * 1.15, Paint()..color = MadarColors.pink.withOpacity(0.18));

    // Planet body clipped for stripes
    canvas.save();
    canvas.clipPath(Path()..addOval(Rect.fromCircle(center: c, radius: r)));
    canvas.drawCircle(c, r, Paint()..color = MadarColors.pink);
    final stripePaint = Paint()..color = MadarColors.pinkLight;
    canvas.drawRect(Rect.fromLTWH(c.dx - r, c.dy - r * 0.25, r * 2, r * 0.32), stripePaint);
    canvas.drawRect(Rect.fromLTWH(c.dx - r, c.dy + r * 0.28, r * 2, r * 0.3), stripePaint);
    canvas.restore();

    // Big oval eyes
    final eyePaint = Paint()..color = Colors.white;
    final pupilPaint = Paint()..color = MadarColors.navy;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(c.dx - r * 0.24, c.dy - r * 0.22), width: r * 0.38, height: r * 0.5),
        Radius.circular(r * 0.2),
      ),
      eyePaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(c.dx + r * 0.24, c.dy - r * 0.22), width: r * 0.38, height: r * 0.5),
        Radius.circular(r * 0.2),
      ),
      eyePaint,
    );
    canvas.drawCircle(Offset(c.dx - r * 0.22, c.dy - r * 0.2), r * 0.11, pupilPaint);
    canvas.drawCircle(Offset(c.dx + r * 0.22, c.dy - r * 0.2), r * 0.11, pupilPaint);

    // Smile
    final smile = Path()
      ..moveTo(c.dx - r * 0.28, c.dy + r * 0.12)
      ..quadraticBezierTo(c.dx, c.dy + r * 0.48, c.dx + r * 0.28, c.dy + r * 0.12)
      ..close();
    canvas.drawPath(smile, pupilPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
`,
  },
  {
    path: 'lib/screens/welcome_screen.dart',
    label: 'welcome_screen.dart',
    description: 'Curved deep-space hero welcome screen with Planet Madar and pink primary CTA.',
    relatedScreen: 'welcome',
    code: `import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'lib/screens/home_worlds_screen.dart',
    label: 'home_worlds_screen.dart',
    description: 'Home starry worlds screen with floating Green & Blue planet hubs and bottom navigation.',
    relatedScreen: 'home',
    code: `import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'lib/screens/trace_game_screen.dart',
    label: 'trace_game_screen.dart',
    description: 'Interactive Arabic letter & number tracing game built with GestureDetector + CustomPainter.',
    relatedScreen: 'game',
    code: `import 'package:flutter/material.dart';
import '../theme/madar_theme.dart';

class TraceGameScreen extends StatefulWidget {
  final String glyph;
  final String prompt;
  final VoidCallback onWin;

  const TraceGameScreen({
    super.key,
    required this.glyph,
    required this.prompt,
    required this.onWin,
  });

  @override
  State<TraceGameScreen> createState() => _TraceGameScreenState();
}

class _TraceGameScreenState extends State<TraceGameScreen> {
  final List<Offset?> _points = [];
  Color _brushColor = MadarColors.orange;

  static const _palette = [
    MadarColors.green,
    MadarColors.blue,
    MadarColors.pink,
    MadarColors.yellow,
    MadarColors.orange,
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.prompt)),
      body: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 260,
            height: 260,
            decoration: BoxDecoration(
              color: MadarColors.surface,
              borderRadius: BorderRadius.circular(28),
              border: Border.all(color: Colors.black12, width: 2),
            ),
            child: Stack(
              alignment: Alignment.center,
              children: [
                Text(
                  widget.glyph,
                  style: TextStyle(fontSize: 160, fontWeight: FontWeight.w900, color: Colors.grey.shade300),
                ),
                GestureDetector(
                  onPanUpdate: (d) => setState(() => _points.add(d.localPosition)),
                  onPanEnd: (_) => setState(() => _points.add(null)),
                  child: CustomPaint(
                    size: const Size(260, 260),
                    painter: _StrokePainter(_points, _brushColor),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: _palette.map((c) => GestureDetector(
              onTap: () => setState(() => _brushColor = c),
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 6),
                width: 38,
                height: 38,
                decoration: BoxDecoration(
                  color: c,
                  shape: BoxShape.circle,
                  border: Border.all(color: _brushColor == c ? MadarColors.navy : Colors.transparent, width: 3),
                ),
              ),
            )).toList(),
          ),
          const SizedBox(height: 24),
          ElevatedButton(
            onPressed: () {
              widget.onWin();
              Navigator.of(context).pop();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: MadarColors.green,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(horizontal: 40, vertical: 14),
            ),
            child: const Text('أحسنت! استلم النجوم'),
          ),
        ],
      ),
    );
  }
}

class _StrokePainter extends CustomPainter {
  final List<Offset?> points;
  final Color color;
  _StrokePainter(this.points, this.color);

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..strokeWidth = 20
      ..strokeCap = StrokeCap.round;
    for (int i = 0; i < points.length - 1; i++) {
      if (points[i] != null && points[i + 1] != null) {
        canvas.drawLine(points[i]!, points[i + 1]!, p);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _StrokePainter oldDelegate) => true;
}
`,
  },
  {
    path: 'lib/screens/rewards_screen.dart',
    label: 'rewards_screen.dart',
    description: 'Trophies shelf and colorful daily missions matching the Madar Rewards UI.',
    relatedScreen: 'rewards',
    code: `import 'package:flutter/material.dart';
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
`,
  },
  {
    path: 'lib/screens/profile_screen.dart',
    label: 'profile_screen.dart',
    description: 'Child profile screen with avatar, age, and category progress bars.',
    relatedScreen: 'profile',
    code: `import 'package:flutter/material.dart';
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
`,
  },
];
