import 'package:flutter/material.dart';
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
