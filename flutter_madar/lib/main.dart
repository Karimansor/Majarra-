import 'package:flutter/material.dart';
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
