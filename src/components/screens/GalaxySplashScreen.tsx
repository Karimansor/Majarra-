import React, { useEffect, useRef, useState } from 'react';
import { AppLanguage } from '../../types/madar';
import { MadarPlanetMascot, StarCompanion } from '../MadarArtwork';

interface GalaxySplashScreenProps {
  language: AppLanguage;
  onFinish: () => void;
  durationMs?: number;
}

const STAR_PARTICLES: Array<{ x: number; y: number; r: number; fill: string; delay: string }> = [
  { x: 26, y: 62, r: 1.9, fill: '#FFFFFF', delay: '0s' },
  { x: 74, y: 118, r: 2.3, fill: '#FACC13', delay: '0.4s' },
  { x: 142, y: 54, r: 1.7, fill: '#28ACE4', delay: '0.8s' },
  { x: 248, y: 72, r: 2.5, fill: '#EE56CB', delay: '0.2s' },
  { x: 332, y: 48, r: 1.8, fill: '#FFFFFF', delay: '1.1s' },
  { x: 360, y: 156, r: 2.2, fill: '#FACC13', delay: '0.6s' },
  { x: 42, y: 230, r: 2.0, fill: '#28ACE4', delay: '1.4s' },
  { x: 318, y: 248, r: 1.6, fill: '#FFFFFF', delay: '0.9s' },
  { x: 64, y: 548, r: 2.4, fill: '#EE56CB', delay: '0.3s' },
  { x: 122, y: 642, r: 1.8, fill: '#FFFFFF', delay: '1.2s' },
  { x: 294, y: 612, r: 2.6, fill: '#FACC13', delay: '0.7s' },
  { x: 356, y: 528, r: 1.9, fill: '#13BF5B', delay: '1.5s' },
  { x: 32, y: 690, r: 2.1, fill: '#28ACE4', delay: '0.5s' },
  { x: 214, y: 706, r: 2.0, fill: '#FFFFFF', delay: '1.0s' },
  { x: 344, y: 722, r: 1.7, fill: '#EE56CB', delay: '0.1s' },
  { x: 184, y: 132, r: 1.5, fill: '#FFFFFF', delay: '1.6s' },
  { x: 96, y: 410, r: 1.6, fill: '#FACC13', delay: '1.3s' },
  { x: 328, y: 392, r: 1.8, fill: '#28ACE4', delay: '0.45s' },
  { x: 156, y: 560, r: 1.5, fill: '#13BF5B', delay: '0.95s' },
  { x: 242, y: 524, r: 1.6, fill: '#F46C0D', delay: '0.35s' },
];

const LOADING_MESSAGES_AR = [
  'نُضيء نجوم المجرة...',
  'نُجهّز الكواكب والألعاب...',
  'رحلتك جاهزة للانطلاق!',
];

const LOADING_MESSAGES_EN = [
  'Lighting up the galaxy...',
  'Preparing planets & games...',
  'Ready for liftoff!',
];

export const GalaxySplashScreen: React.FC<GalaxySplashScreenProps> = ({
  language,
  onFinish,
  durationMs = 2600,
}) => {
  const isAr = language === 'ar';
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);
  const onFinishRef = useRef(onFinish);
  const exitTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const triggerExit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onFinishRef.current();
    }, 420);
  };

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (finishedRef.current) return;
      const elapsed = Math.max(0, now - start);
      const ratio = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        triggerExit();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, [durationMs]);

  const msgIndex = progress < 40 ? 0 : progress < 88 ? 1 : 2;
  const statusText = isAr ? LOADING_MESSAGES_AR[msgIndex] : LOADING_MESSAGES_EN[msgIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isAr ? 'جاري تحميل مجرة' : 'Loading Majarra'}
      data-testid="galaxy-splash"
      className={`absolute inset-0 z-50 flex flex-col items-center justify-between overflow-hidden px-6 py-7 text-white select-none ${
        exiting ? 'animate-splash-exit pointer-events-none' : ''
      }`}
      style={{
        backgroundColor: '#050854',
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(238, 86, 203, 0.28) 0%, rgba(28, 25, 141, 0.85) 40%, rgba(5, 8, 84, 1) 78%)',
      }}
    >
      {/* Drifting Nebula Halos */}
      <div
        className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full animate-nebula-pulse"
        style={{ background: 'radial-gradient(circle, rgba(238,86,203,0.38) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full animate-nebula-pulse"
        style={{
          background: 'radial-gradient(circle, rgba(40,172,228,0.32) 0%, transparent 70%)',
          animationDelay: '1.2s',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-20 left-1/4 h-72 w-72 rounded-full animate-nebula-pulse"
        style={{
          background: 'radial-gradient(circle, rgba(250,204,19,0.22) 0%, transparent 70%)',
          animationDelay: '2.1s',
        }}
        aria-hidden="true"
      />

      {/* Starfield + Shooting Stars */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 390 780"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="comet-trail-pink" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="40%" stopColor="#EE56CB" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#EE56CB" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="comet-trail-blue" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="45%" stopColor="#28ACE4" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#28ACE4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {STAR_PARTICLES.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={s.fill}
            className="animate-twinkle"
            style={{ animationDelay: s.delay }}
          />
        ))}

        {/* Shooting Star 1 */}
        <g className="animate-comet-1">
          <g transform="translate(310, 120) rotate(-45)">
            <rect x="0" y="-2" width="76" height="4" rx="2" fill="url(#comet-trail-pink)" />
            <circle cx="0" cy="0" r="3.6" fill="#FFFFFF" />
          </g>
        </g>

        {/* Shooting Star 2 */}
        <g className="animate-comet-2">
          <g transform="translate(240, 220) rotate(-45)">
            <rect x="0" y="-1.5" width="60" height="3" rx="1.5" fill="url(#comet-trail-blue)" />
            <circle cx="0" cy="0" r="2.8" fill="#FACC13" />
          </g>
        </g>
      </svg>

      {/* Top Spacer */}
      <div className="relative z-10 h-6 w-full" aria-hidden="true" />

      {/* Centerpiece Animated Spiral Galaxy Graphic */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        <div className="relative flex h-[272px] w-[272px] items-center justify-center">
          {/* Glowing Galactic Core Aura */}
          <div
            className="pointer-events-none absolute h-40 w-40 rounded-full animate-core-glow"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.5) 0%, rgba(238,86,203,0.45) 36%, rgba(40,172,228,0.18) 65%, transparent 100%)',
            }}
            aria-hidden="true"
          />

          {/* Tilted Spiral Galaxy SVG */}
          <svg
            viewBox="0 0 320 320"
            className="h-full w-full"
            aria-hidden="true"
            style={{ transform: 'perspective(520px) rotateX(22deg)' }}
          >
            <defs>
              <linearGradient id="spiral-arm-pink" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#FF8BE0" stopOpacity="0.85" />
                <stop offset="75%" stopColor="#EE56CB" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#EE56CB" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="spiral-arm-blue" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                <stop offset="38%" stopColor="#52C4F4" stopOpacity="0.82" />
                <stop offset="75%" stopColor="#28ACE4" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#28ACE4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="spiral-arm-gold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFF6B3" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#FACC13" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F46C0D" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="orbit-ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#EE56CB" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#28ACE4" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FACC13" stopOpacity="0.6" />
              </linearGradient>
            </defs>

            {/* Outer Dashed Orbit Ring + Orbiting Planets (Clockwise) */}
            <g className="animate-galaxy-spin">
              <circle
                cx="160"
                cy="160"
                r="138"
                fill="none"
                stroke="url(#orbit-ring-grad)"
                strokeWidth="2"
                strokeDasharray="6 10"
              />
              {/* Green Mini Planet */}
              <g transform="translate(160, 22)">
                <circle r="11" fill="#13BF5B" />
                <circle cx="-3" cy="-3" r="3.5" fill="#6BF0A2" opacity="0.7" />
              </g>
              {/* Blue Mini Planet */}
              <g transform="translate(160, 298)">
                <circle r="9.5" fill="#28ACE4" />
                <ellipse
                  rx="16"
                  ry="4"
                  fill="none"
                  stroke="#FACC13"
                  strokeWidth="2.2"
                  transform="rotate(-18)"
                />
              </g>
              {/* Tiny Stardust Nodes */}
              <circle cx="298" cy="160" r="4" fill="#FACC13" />
              <circle cx="22" cy="160" r="3.5" fill="#FF8BE0" />
            </g>

            {/* Middle Spiral Galaxy Arms (Counter-Clockwise) */}
            <g className="animate-galaxy-spin-reverse">
              <circle
                cx="160"
                cy="160"
                r="102"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeOpacity="0.22"
                strokeDasharray="3 8"
              />
              {/* 4 sweeping curved galactic spiral arms */}
              <path
                d="M160 160 C186 116, 240 100, 272 132 C292 152, 286 196, 254 222"
                fill="none"
                stroke="url(#spiral-arm-pink)"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.78"
              />
              <path
                d="M160 160 C134 204, 80 220, 48 188 C28 168, 34 124, 66 98"
                fill="none"
                stroke="url(#spiral-arm-blue)"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.78"
              />
              <path
                d="M160 160 C206 184, 224 238, 192 270 C172 288, 128 282, 104 252"
                fill="none"
                stroke="url(#spiral-arm-gold)"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M160 160 C114 136, 96 82, 128 50 C148 32, 192 38, 216 68"
                fill="none"
                stroke="url(#spiral-arm-pink)"
                strokeWidth="6.5"
                strokeLinecap="round"
                opacity="0.62"
              />

              {/* Sparkling Dust Along Spiral Arms */}
              <circle cx="242" cy="126" r="3" fill="#FFFFFF" />
              <circle cx="268" cy="184" r="2.2" fill="#FACC13" />
              <circle cx="76" cy="196" r="3" fill="#FFFFFF" />
              <circle cx="52" cy="138" r="2.4" fill="#52C4F4" />
              <circle cx="192" cy="252" r="2.6" fill="#FF8BE0" />
              <circle cx="132" cy="68" r="2.6" fill="#FACC13" />
            </g>

            {/* Fast Inner Sparkle Ring */}
            <g className="animate-galaxy-spin-fast">
              <circle cx="160" cy="84" r="4.5" fill="#FACC13" />
              <circle cx="236" cy="160" r="3.8" fill="#FFFFFF" />
              <circle cx="160" cy="236" r="4" fill="#F46C0D" />
              <circle cx="84" cy="160" r="3.5" fill="#52C4F4" />
            </g>
          </svg>

          {/* Center Mascot Emerging Out of the Galaxy */}
          <div className="pointer-events-none absolute animate-mascot-arrive">
            <div className="animate-float-gentle">
              <MadarPlanetMascot size={110} withLimbs={false} />
            </div>
          </div>

          {/* Cute Floating Corner Stars */}
          <div
            className="pointer-events-none absolute top-3 right-3 animate-float-slow"
            aria-hidden="true"
          >
            <StarCompanion color="#FACC13" size={32} withLimbs={false} />
          </div>
          <div
            className="pointer-events-none absolute bottom-4 left-3 animate-float-slow"
            style={{ animationDelay: '0.8s' }}
            aria-hidden="true"
          >
            <StarCompanion color="#28ACE4" size={26} withLimbs={false} />
          </div>
        </div>

        {/* Colorful Majarra Wordmark */}
        <div className="mt-7 flex flex-col items-center animate-wordmark-rise" dir="rtl">
          <h1
            className="text-5xl font-black tracking-tight flex items-center gap-0.5"
            style={{
              textShadow:
                '0 4px 0 #0D0A6E, 0 -2px 0 #0D0A6E, 2px 0 0 #0D0A6E, -2px 0 0 #0D0A6E, 0 10px 24px rgba(238,86,203,0.45)',
              lineHeight: 1.05,
            }}
          >
            <span style={{ color: '#FACC13' }}>م</span>
            <span style={{ color: '#13BF5B' }}>ج</span>
            <span style={{ color: '#F46C0D' }}>ر</span>
            <span style={{ color: '#28ACE4' }}>ة</span>
          </h1>
          <p className="mt-2 text-sm font-semibold text-white/85">
            {isAr ? 'كوكب التعلم والمرح للأطفال' : 'A Planet of Kids Learning & Fun'}
          </p>
        </div>
      </div>

      {/* Bottom Cosmic Progress Bar */}
      <div className="relative z-10 w-full max-w-[270px] space-y-2.5 pb-2">
        <div className="flex items-center justify-between text-xs font-bold text-white/90">
          <span>{statusText}</span>
          <span dir="ltr" className="tabular-nums text-[#FACC13]">
            {progress}%
          </span>
        </div>
        <div
          dir="ltr"
          className="relative h-3.5 w-full overflow-hidden rounded-full bg-white/15 p-0.5 ring-1 ring-white/20"
        >
          <div
            className="h-full rounded-full transition-[width] duration-100 ease-out"
            style={{
              width: `${progress}%`,
              background:
                'linear-gradient(90deg, #EE56CB 0%, #28ACE4 50%, #FACC13 100%)',
              boxShadow: '0 0 14px rgba(250, 204, 19, 0.65)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
