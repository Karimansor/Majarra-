import 'package:flutter/material.dart';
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
