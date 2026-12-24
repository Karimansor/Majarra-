import React, { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
}

export const ConfettiStars: React.FC<{ active: boolean }> = ({ active }) => {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (!active) {
      setPieces([]);
      return;
    }

    const colors = ['#FACC13', '#EE56CB', '#13BF5B', '#28ACE4', '#F46C0D', '#FFFFFF'];
    const initial: ConfettiPiece[] = Array.from({ length: 32 }, (_, i) => ({
      id: i,
      x: 50 + (Math.random() * 20 - 10),
      y: 40 + (Math.random() * 10 - 5),
      size: 14 + Math.random() * 16,
      color: colors[i % colors.length],
      vx: (Math.random() - 0.5) * 14,
      vy: -12 - Math.random() * 10,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 20,
    }));

    setPieces(initial);

    let animationFrameId: number;
    let startTime = performance.now();

    const update = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed > 2200) {
        setPieces([]);
        return;
      }

      setPieces((prev) =>
        prev.map((p) => ({
          ...p,
          x: p.x + p.vx * 0.35,
          y: p.y + p.vy * 0.35 + 0.35 * (elapsed / 100),
          vy: p.vy + 0.45,
          rotation: p.rotation + p.vRot,
        }))
      );

      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [active]);

  if (!active || pieces.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute flex items-center justify-center font-extrabold"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            color: p.color,
            transform: `rotate(${p.rotation}deg)`,
            textShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          ★
        </div>
      ))}
    </div>
  );
};
