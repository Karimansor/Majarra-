import React from 'react';
import { ArtworkSubject, ChildAvatar, WorldId } from '../types/madar';

const STAR_FIELD_DOTS: ReadonlyArray<readonly [number, number, number, string, string]> = [
  [28, 118, 2.2, '#FFFFFF', '0s'],
  [356, 134, 2.6, '#FACC13', '0.6s'],
  [88, 152, 1.8, '#28ACE4', '1.1s'],
  [310, 178, 2.1, '#EE56CB', '0.3s'],
  [42, 238, 2.5, '#13BF5B', '1.5s'],
  [352, 286, 1.9, '#FFFFFF', '0.9s'],
  [26, 410, 2.4, '#FACC13', '0.4s'],
  [362, 438, 2.6, '#28ACE4', '1.3s'],
  [74, 540, 1.9, '#FFFFFF', '0.7s'],
  [330, 610, 2.3, '#EE56CB', '1.2s'],
  [46, 675, 2.0, '#FFFFFF', '0.2s'],
  [196, 108, 1.7, '#FFFFFF', '1.7s'],
  [268, 122, 1.6, '#F46C0D', '0.5s'],
  [130, 340, 1.6, '#FFFFFF', '1.0s'],
  [272, 485, 1.8, '#FACC13', '0.8s'],
];

export const StarFieldDots: React.FC = React.memo(() => (
  <svg
    className="pointer-events-none absolute inset-0 h-full w-full"
    viewBox="0 0 390 780"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    {STAR_FIELD_DOTS.map(([cx, cy, r, fill, delay], idx) => (
      <circle
        key={idx}
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        className="animate-twinkle"
        style={{ animationDelay: delay }}
      />
    ))}
  </svg>
));

export const MadarPlanetMascot: React.FC<{
  size?: number;
  withLimbs?: boolean;
  className?: string;
}> = React.memo(({ size = 136, withLimbs = true, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 180 180"
    className={className}
    aria-label="Madar pink planet mascot"
  >
    <defs>
      <clipPath id="madar-planet-clip">
        <circle cx="90" cy="86" r="56" />
      </clipPath>
    </defs>
    {withLimbs && (
      <g stroke="#0D0A6E" strokeWidth="6" strokeLinecap="round" fill="none">
        {/* Waving left arm */}
        <path d="M40 94 Q24 80 18 66" />
        {/* Right arm */}
        <path d="M140 96 Q156 106 160 116" />
        {/* Legs */}
        <path d="M78 138 L72 162" />
        <path d="M102 138 L108 162" />
        <circle cx="68" cy="164" r="4" fill="#0D0A6E" stroke="none" />
        <circle cx="112" cy="164" r="4" fill="#0D0A6E" stroke="none" />
      </g>
    )}
    {/* Soft outer glow halo */}
    <circle cx="90" cy="86" r="64" fill="#EE56CB" opacity="0.16" />
    {/* Planet base */}
    <circle cx="90" cy="86" r="56" fill="#EE56CB" />
    {/* Diagonal playful stripes clipped inside sphere */}
    <g clipPath="url(#madar-planet-clip)">
      <path d="M22 68 Q90 36 162 56 L162 74 Q90 54 22 86 Z" fill="#FF8BE0" />
      <path d="M20 104 Q90 76 164 96 L164 114 Q90 94 20 124 Z" fill="#FF7AD9" />
      <path d="M24 134 Q90 114 162 128 L162 150 L24 150 Z" fill="#D93BB7" />
      <ellipse cx="62" cy="48" rx="18" ry="8" fill="#FFB3EC" opacity="0.6" transform="rotate(-20 62 48)" />
    </g>
    {/* Cute big white oval eyes */}
    <rect x="64" y="54" width="22" height="28" rx="11" fill="#FFFFFF" />
    <rect x="94" y="54" width="22" height="28" rx="11" fill="#FFFFFF" />
    <circle cx="77" cy="68" r="6.5" fill="#0D0A6E" />
    <circle cx="103" cy="68" r="6.5" fill="#0D0A6E" />
    <circle cx="79" cy="65" r="2.2" fill="#FFFFFF" />
    <circle cx="105" cy="65" r="2.2" fill="#FFFFFF" />
    {/* Happy cheeks */}
    <ellipse cx="56" cy="84" rx="7" ry="4" fill="#FF9CE6" opacity="0.85" />
    <ellipse cx="124" cy="84" rx="7" ry="4" fill="#FF9CE6" opacity="0.85" />
    {/* Cheerful smile */}
    <path d="M74 90 Q90 108 106 90 Z" fill="#0D0A6E" />
    <path d="M82 99 Q90 104 98 99 Q90 93 82 99 Z" fill="#FF6B9E" />
  </svg>
));

export const StarCompanion: React.FC<{
  color: string;
  size?: number;
  withLimbs?: boolean;
  className?: string;
}> = React.memo(({ color, size = 48, withLimbs = true, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
    {withLimbs && (
      <g stroke="#0D0A6E" strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d="M22 54 L10 42" />
        <path d="M78 54 L90 42" />
        <path d="M40 78 L36 93" />
        <path d="M60 78 L64 93" />
      </g>
    )}
    <path
      d="M50 8 L63 31 L89 36 L71 56 L74 82 L50 70 L26 82 L29 56 L11 36 L37 31 Z"
      fill={color}
      stroke={color}
      strokeWidth="9"
      strokeLinejoin="round"
    />
    {/* Eyes */}
    <circle cx="42" cy="46" r="5" fill="#FFFFFF" />
    <circle cx="58" cy="46" r="5" fill="#FFFFFF" />
    <circle cx="43" cy="46" r="2.6" fill="#0D0A6E" />
    <circle cx="59" cy="46" r="2.6" fill="#0D0A6E" />
    {/* Smile */}
    <path d="M42 57 Q50 65 58 57" stroke="#0D0A6E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
  </svg>
));

export const MadarLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = React.memo(({ size = 'md' }) => {
  const dims = size === 'sm' ? 68 : size === 'lg' ? 118 : 92;
  const textSize = size === 'sm' ? 'text-2xl' : size === 'lg' ? 'text-5xl' : 'text-4xl';
  return (
    <div className="relative inline-flex items-center justify-center select-none" dir="rtl">
      <MadarPlanetMascot size={dims} withLimbs={false} />
      <span
        className={`absolute bottom-1 ${textSize} font-black tracking-tight flex items-center`}
        style={{
          textShadow: '0 3px 0 #0D0A6E, 0 -2px 0 #0D0A6E, 2px 0 0 #0D0A6E, -2px 0 0 #0D0A6E',
          lineHeight: 1,
        }}
      >
        <span style={{ color: '#FACC13' }}>م</span>
        <span style={{ color: '#13BF5B' }}>ج</span>
        <span style={{ color: '#F46C0D' }}>ر</span>
        <span style={{ color: '#28ACE4' }}>ة</span>
      </span>
    </div>
  );
});

export const WorldPlanet: React.FC<{ world: WorldId; size?: number }> = React.memo(({ world, size = 128 }) => {
  if (world === 'games') {
    return (
      <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
        <defs>
          <clipPath id="green-world-clip">
            <circle cx="80" cy="80" r="64" />
          </clipPath>
        </defs>
        <circle cx="80" cy="80" r="72" fill="#13BF5B" opacity="0.22" />
        <circle cx="80" cy="80" r="64" fill="#13BF5B" />
        <g clipPath="url(#green-world-clip)">
          <circle cx="48" cy="58" r="28" fill="#2AD771" />
          <path d="M18 112 Q58 84 96 112 T154 106 L154 150 L18 150 Z" fill="#0FA64E" />
          <path d="M98 30 Q126 36 142 64 Q118 74 96 58 Z" fill="#0B9344" />
          {/* Little colorful trees / landmarks */}
          <rect x="46" y="42" width="7" height="16" rx="3" fill="#8C5319" />
          <circle cx="49.5" cy="36" r="12" fill="#FACC13" />
          <rect x="92" y="64" width="6" height="14" rx="2" fill="#8C5319" />
          <circle cx="95" cy="58" r="11" fill="#F46C0D" />
          <rect x="64" y="88" width="6" height="14" rx="2" fill="#8C5319" />
          <circle cx="67" cy="82" r="10" fill="#EE56CB" />
          {/* Clouds */}
          <rect x="108" y="34" width="24" height="8" rx="4" fill="#FFFFFF" opacity="0.85" />
          <rect x="26" y="92" width="22" height="7" rx="3.5" fill="#FFFFFF" opacity="0.7" />
        </g>
        {/* Subtle smiling highlight */}
        <circle cx="52" cy="40" r="8" fill="#FFFFFF" opacity="0.22" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <clipPath id="blue-world-clip">
          <circle cx="80" cy="80" r="64" />
        </clipPath>
      </defs>
      <circle cx="80" cy="80" r="72" fill="#28ACE4" opacity="0.22" />
      <circle cx="80" cy="80" r="64" fill="#28ACE4" />
      <g clipPath="url(#blue-world-clip)">
        <circle cx="50" cy="54" r="30" fill="#52C4F4" />
        {/* Warm coral islands */}
        <path d="M22 68 Q46 46 66 72 Q52 88 26 84 Z" fill="#FACC13" />
        <path d="M92 48 Q128 38 144 68 Q122 86 94 74 Z" fill="#F46C0D" />
        <path d="M40 108 Q84 94 128 118 L128 150 L24 150 Z" fill="#1791C8" />
        {/* Open book / star island motif */}
        <rect x="66" y="66" width="26" height="18" rx="4" fill="#FFFFFF" />
        <line x1="79" y1="68" x2="79" y2="82" stroke="#28ACE4" strokeWidth="2.5" />
        <circle cx="108" cy="108" r="10" fill="#EE56CB" />
      </g>
      <circle cx="52" cy="38" r="8" fill="#FFFFFF" opacity="0.24" />
    </svg>
  );
});

export const AnimalIllustration: React.FC<{
  subject: ArtworkSubject;
  silhouette?: boolean;
  size?: number;
}> = React.memo(({ subject, silhouette = false, size = 132 }) => {
  const fillFilter = silhouette ? { filter: 'brightness(0)' } : undefined;

  if (subject === 'rabbit') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Rabbit illustration">
        <ellipse cx="52" cy="34" rx="11" ry="28" fill="#E2E8F0" transform="rotate(-10 52 34)" />
        <ellipse cx="88" cy="34" rx="11" ry="28" fill="#E2E8F0" transform="rotate(10 88 34)" />
        <ellipse cx="52" cy="36" rx="5.5" ry="18" fill="#F9A8D4" transform="rotate(-10 52 36)" />
        <ellipse cx="88" cy="36" rx="5.5" ry="18" fill="#F9A8D4" transform="rotate(10 88 36)" />
        <ellipse cx="70" cy="96" rx="30" ry="24" fill="#E2E8F0" />
        <circle cx="100" cy="100" r="10" fill="#CBD5E1" />
        <circle cx="70" cy="68" r="28" fill="#E2E8F0" />
        <circle cx="59" cy="65" r="4" fill="#0D0A6E" />
        <circle cx="81" cy="65" r="4" fill="#0D0A6E" />
        <circle cx="70" cy="74" r="4.5" fill="#F472B6" />
        <path d="M62 82 Q70 88 78 82" stroke="#0D0A6E" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'butterfly') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Butterfly illustration">
        <ellipse cx="42" cy="52" rx="30" ry="22" fill="#EE56CB" transform="rotate(-22 42 52)" />
        <ellipse cx="98" cy="52" rx="30" ry="22" fill="#EE56CB" transform="rotate(22 98 52)" />
        <ellipse cx="46" cy="92" rx="22" ry="18" fill="#28ACE4" transform="rotate(18 46 92)" />
        <ellipse cx="94" cy="92" rx="22" ry="18" fill="#28ACE4" transform="rotate(-18 94 92)" />
        <circle cx="42" cy="50" r="9" fill="#FACC13" />
        <circle cx="98" cy="50" r="9" fill="#FACC13" />
        <line x1="66" y1="36" x2="54" y2="18" stroke="#0D0A6E" strokeWidth="4" strokeLinecap="round" />
        <line x1="74" y1="36" x2="86" y2="18" stroke="#0D0A6E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="53" cy="17" r="4" fill="#F46C0D" />
        <circle cx="87" cy="17" r="4" fill="#F46C0D" />
        <rect x="62" y="34" width="16" height="72" rx="8" fill="#0D0A6E" />
      </svg>
    );
  }

  if (subject === 'turtle') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Turtle illustration">
        <ellipse cx="38" cy="98" rx="14" ry="8" fill="#4BA81C" />
        <ellipse cx="92" cy="98" rx="14" ry="8" fill="#4BA81C" />
        <path d="M18 82 L8 88 L20 92 Z" fill="#4BA81C" />
        <circle cx="114" cy="70" r="16" fill="#77D12B" />
        <circle cx="119" cy="66" r="3.5" fill="#0D0A6E" />
        <path d="M22 86 A44 38 0 0 1 106 86 Z" fill="#0C9445" />
        <ellipse cx="64" cy="66" rx="16" ry="12" fill="#13BF5B" />
        <ellipse cx="42" cy="78" rx="11" ry="7" fill="#13BF5B" />
        <ellipse cx="86" cy="78" rx="11" ry="7" fill="#13BF5B" />
        <rect x="20" y="84" width="88" height="10" rx="5" fill="#FACC13" />
      </svg>
    );
  }

  if (subject === 'rocket') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Rocket illustration">
        <path d="M56 106 L70 132 L84 106 Z" fill="#FACC13" />
        <path d="M44 74 L24 104 L48 100 Z" fill="#F46C0D" />
        <path d="M96 74 L116 104 L92 100 Z" fill="#F46C0D" />
        <path d="M70 12 Q98 44 96 104 L44 104 Q42 44 70 12 Z" fill="#28ACE4" />
        <path d="M70 12 Q84 28 89 44 L51 44 Q56 28 70 12 Z" fill="#EE56CB" />
        <circle cx="70" cy="66" r="14" fill="#FFFFFF" />
        <circle cx="70" cy="66" r="9" fill="#0D0A6E" />
        <circle cx="67" cy="63" r="3" fill="#52C4F4" />
      </svg>
    );
  }

  if (subject === 'apple') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Apple illustration">
        <rect x="66" y="16" width="8" height="22" rx="4" fill="#78350F" />
        <path d="M74 26 Q98 10 104 30 Q86 38 74 26 Z" fill="#13BF5B" />
        <path d="M70 42 C48 26 20 44 24 78 C28 110 52 126 70 116 C88 126 112 110 116 78 C120 44 92 26 70 42 Z" fill="#EF4444" />
        <ellipse cx="44" cy="64" rx="8" ry="16" fill="#FFFFFF" opacity="0.28" transform="rotate(-14 44 64)" />
      </svg>
    );
  }

  if (subject === 'car') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Car illustration">
        <path d="M36 66 L48 36 L96 36 L108 66 Z" fill="#F46C0D" />
        <rect x="16" y="64" width="108" height="34" rx="14" fill="#F46C0D" />
        <path d="M44 64 L52 44 L68 44 L68 64 Z" fill="#BAE8FA" />
        <path d="M74 44 L91 44 L99 64 L74 64 Z" fill="#BAE8FA" />
        <circle cx="42" cy="98" r="16" fill="#0D0A6E" />
        <circle cx="42" cy="98" r="7" fill="#FACC13" />
        <circle cx="98" cy="98" r="16" fill="#0D0A6E" />
        <circle cx="98" cy="98" r="7" fill="#FACC13" />
      </svg>
    );
  }

  if (subject === 'tree') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Tree illustration">
        <rect x="58" y="82" width="24" height="44" rx="6" fill="#78350F" />
        <circle cx="70" cy="48" r="32" fill="#13BF5B" />
        <circle cx="42" cy="66" r="24" fill="#0FA64E" />
        <circle cx="98" cy="66" r="24" fill="#0FA64E" />
        <circle cx="70" cy="68" r="24" fill="#13BF5B" />
        <circle cx="56" cy="52" r="6" fill="#EF4444" />
        <circle cx="86" cy="62" r="6" fill="#EF4444" />
      </svg>
    );
  }

  if (subject === 'heart') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Heart illustration">
        <path
          d="M70 118 C70 118 20 84 20 50 C20 28 38 18 54 24 C63 27 68 34 70 40 C72 34 77 27 86 24 C102 18 120 28 120 50 C120 84 70 118 70 118 Z"
          fill="#EE56CB"
        />
        <ellipse cx="44" cy="44" rx="9" ry="6" fill="#FFFFFF" opacity="0.32" transform="rotate(-28 44 44)" />
      </svg>
    );
  }

  if (subject === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Star illustration">
        <path
          d="M70 14 L86 50 L126 54 L96 80 L105 120 L70 98 L35 120 L44 80 L14 54 L54 50 Z"
          fill="#FACC13"
        />
        <circle cx="58" cy="68" r="4" fill="#0D0A6E" />
        <circle cx="82" cy="68" r="4" fill="#0D0A6E" />
        <path d="M60 80 Q70 88 80 80" stroke="#0D0A6E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'sun') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Sun illustration">
        <path
          d="M70 8 L79 28 L100 18 L98 40 L120 42 L106 60 L126 70 L106 80 L120 98 L98 100 L100 122 L79 112 L70 132 L61 112 L40 122 L42 100 L20 98 L34 80 L14 70 L34 60 L20 42 L42 40 L40 18 L61 28 Z"
          fill="#F46C0D"
        />
        <circle cx="70" cy="70" r="32" fill="#FACC13" />
        <circle cx="59" cy="66" r="4" fill="#0D0A6E" />
        <circle cx="81" cy="66" r="4" fill="#0D0A6E" />
        <path d="M58 78 Q70 88 82 78" stroke="#0D0A6E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'crown') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Crown illustration">
        <path d="M18 102 L14 40 L48 68 L70 28 L92 68 L126 40 L122 102 Z" fill="#FACC13" />
        <rect x="18" y="96" width="104" height="18" rx="6" fill="#D99B00" />
        <circle cx="14" cy="36" r="8" fill="#EE56CB" />
        <circle cx="70" cy="24" r="9" fill="#28ACE4" />
        <circle cx="126" cy="36" r="8" fill="#13BF5B" />
      </svg>
    );
  }

  if (subject === 'moon') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Moon illustration">
        <circle cx="72" cy="70" r="52" fill="#FACC13" opacity="0.18" />
        <path
          d="M84 22 A48 48 0 1 0 118 96 A38 38 0 1 1 84 22 Z"
          fill="#FACC13"
        />
        {/* Cute eye & smile */}
        <circle cx="62" cy="66" r="5" fill="#0D0A6E" />
        <circle cx="63.5" cy="64.5" r="1.6" fill="#FFFFFF" />
        <path d="M56 80 Q66 88 76 79" stroke="#0D0A6E" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Tiny companion star */}
        <path
          d="M102 36 L105 44 L113 45 L107 50 L108 58 L102 54 L96 58 L97 50 L91 45 L99 44 Z"
          fill="#EE56CB"
        />
      </svg>
    );
  }

  if (subject === 'cat') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Cat illustration">
        {/* Tail */}
        <path d="M98 98 Q122 88 118 62" stroke="#EE56CB" strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* Body */}
        <ellipse cx="70" cy="92" rx="34" ry="26" fill="#EE56CB" />
        {/* Ears */}
        <path d="M40 52 L48 22 L66 44 Z" fill="#EE56CB" />
        <path d="M100 52 L92 22 L74 44 Z" fill="#EE56CB" />
        <path d="M46 48 L50 30 L60 44 Z" fill="#FFB3EC" />
        <path d="M94 48 L90 30 L80 44 Z" fill="#FFB3EC" />
        {/* Head */}
        <circle cx="70" cy="58" r="30" fill="#EE56CB" />
        {/* Eyes */}
        <circle cx="58" cy="54" r="5" fill="#FFFFFF" />
        <circle cx="82" cy="54" r="5" fill="#FFFFFF" />
        <circle cx="58" cy="54" r="2.8" fill="#0D0A6E" />
        <circle cx="82" cy="54" r="2.8" fill="#0D0A6E" />
        {/* Nose & whiskers */}
        <path d="M66 64 L74 64 L70 69 Z" fill="#0D0A6E" />
        <path d="M60 72 Q70 78 80 72" stroke="#0D0A6E" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        <line x1="36" y1="62" x2="52" y2="65" stroke="#0D0A6E" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="88" y1="65" x2="104" y2="62" stroke="#0D0A6E" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (subject === 'bird') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Bird illustration">
        {/* Feet */}
        <path d="M58 106 L54 124 M58 124 L64 124" stroke="#F46C0D" strokeWidth="4" strokeLinecap="round" />
        <path d="M82 106 L86 124 M80 124 L92 124" stroke="#F46C0D" strokeWidth="4" strokeLinecap="round" />
        {/* Tail */}
        <path d="M100 78 L128 62 L124 88 Z" fill="#1587BC" />
        {/* Body */}
        <ellipse cx="68" cy="76" rx="38" ry="30" fill="#28ACE4" />
        {/* Belly */}
        <ellipse cx="62" cy="84" rx="22" ry="18" fill="#BAE8FA" />
        {/* Wing */}
        <ellipse cx="82" cy="78" rx="18" ry="11" fill="#1587BC" transform="rotate(-14 82 78)" />
        {/* Beak */}
        <path d="M32 64 L14 72 L32 80 Z" fill="#FACC13" />
        {/* Eye */}
        <circle cx="48" cy="60" r="8" fill="#FFFFFF" />
        <circle cx="46" cy="60" r="4.5" fill="#0D0A6E" />
        <circle cx="44.5" cy="58" r="1.6" fill="#FFFFFF" />
        {/* Little tuft */}
        <path d="M62 46 Q66 30 74 44" stroke="#28ACE4" strokeWidth="6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'frog') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Frog illustration">
        {/* Back feet */}
        <ellipse cx="32" cy="112" rx="18" ry="10" fill="#4BA81C" />
        <ellipse cx="108" cy="112" rx="18" ry="10" fill="#4BA81C" />
        {/* Body */}
        <ellipse cx="70" cy="86" rx="42" ry="34" fill="#77D12B" />
        <ellipse cx="70" cy="94" rx="28" ry="20" fill="#C9F37B" />
        {/* Front legs */}
        <rect x="44" y="96" width="12" height="24" rx="6" fill="#5CB822" />
        <rect x="84" y="96" width="12" height="24" rx="6" fill="#5CB822" />
        {/* Head */}
        <ellipse cx="70" cy="54" rx="40" ry="26" fill="#77D12B" />
        {/* Eye bumps */}
        <circle cx="48" cy="34" r="16" fill="#77D12B" />
        <circle cx="92" cy="34" r="16" fill="#77D12B" />
        <circle cx="48" cy="34" r="10.5" fill="#FFFFFF" />
        <circle cx="92" cy="34" r="10.5" fill="#FFFFFF" />
        <circle cx="49" cy="35" r="5.5" fill="#0D0A6E" />
        <circle cx="91" cy="35" r="5.5" fill="#0D0A6E" />
        <circle cx="51" cy="32" r="2" fill="#FFFFFF" />
        <circle cx="93" cy="32" r="2" fill="#FFFFFF" />
        {/* Smile */}
        <path d="M46 60 Q70 76 94 60" stroke="#2D6A0E" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'giraffe') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Giraffe illustration">
        {/* Tail */}
        <path d="M48 92 Q32 100 30 112" stroke="#D99B16" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* Legs */}
        <rect x="52" y="96" width="10" height="30" rx="5" fill="#FACC13" />
        <rect x="78" y="96" width="10" height="30" rx="5" fill="#FACC13" />
        <rect x="52" y="120" width="10" height="6" rx="2" fill="#7B4B1E" />
        <rect x="78" y="120" width="10" height="6" rx="2" fill="#7B4B1E" />
        {/* Body */}
        <ellipse cx="70" cy="92" rx="26" ry="18" fill="#FACC13" />
        {/* Long neck */}
        <rect x="64" y="34" width="18" height="58" rx="9" fill="#FACC13" />
        {/* Spots */}
        <circle cx="72" cy="50" r="5" fill="#D47412" />
        <circle cx="75" cy="68" r="4.5" fill="#D47412" />
        <circle cx="62" cy="90" r="5.5" fill="#D47412" />
        <circle cx="80" cy="88" r="4.5" fill="#D47412" />
        {/* Ears & horns */}
        <line x1="68" y1="22" x2="64" y2="10" stroke="#D47412" strokeWidth="4" strokeLinecap="round" />
        <circle cx="64" cy="9" r="3.8" fill="#7B4B1E" />
        <line x1="80" y1="22" x2="84" y2="10" stroke="#D47412" strokeWidth="4" strokeLinecap="round" />
        <circle cx="84" cy="9" r="3.8" fill="#7B4B1E" />
        <ellipse cx="56" cy="26" rx="8" ry="4" fill="#FACC13" transform="rotate(-25 56 26)" />
        {/* Head */}
        <ellipse cx="79" cy="30" rx="20" ry="14" fill="#FACC13" />
        <ellipse cx="92" cy="33" rx="10" ry="8" fill="#FFE8A3" />
        <circle cx="76" cy="26" r="3.6" fill="#0D0A6E" />
        <circle cx="77" cy="24.8" r="1.2" fill="#FFFFFF" />
        <path d="M88 37 Q93 40 97 36" stroke="#7B4B1E" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (subject === 'fish') {
    return (
      <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Fish illustration">
        {/* Tail fin */}
        <path d="M100 70 L128 46 L124 94 Z" fill="#F46C0D" />
        {/* Top fin */}
        <path d="M46 46 Q68 24 88 46 Z" fill="#E05A00" />
        {/* Body */}
        <ellipse cx="66" cy="70" rx="44" ry="28" fill="#F46C0D" />
        {/* Clownfish white stripes */}
        <path d="M48 44 Q40 70 48 96 L58 96 Q50 70 58 44 Z" fill="#FFFFFF" />
        <path d="M74 44 Q66 70 74 96 L83 96 Q75 70 83 44 Z" fill="#FFFFFF" />
        {/* Fin */}
        <ellipse cx="66" cy="84" rx="12" ry="7" fill="#FF9442" transform="rotate(-18 66 84)" />
        {/* Eye */}
        <circle cx="34" cy="64" r="8" fill="#FFFFFF" />
        <circle cx="32" cy="64" r="4.5" fill="#0D0A6E" />
        <circle cx="31" cy="62" r="1.6" fill="#FFFFFF" />
        {/* Bubbles */}
        <circle cx="16" cy="52" r="4" fill="#28ACE4" opacity="0.65" />
        <circle cx="22" cy="38" r="2.8" fill="#28ACE4" opacity="0.55" />
      </svg>
    );
  }

  // Lion
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" style={fillFilter} aria-label="Lion illustration">
      {/* Tail */}
      <path d="M98 92 Q120 82 118 58" stroke="#EAB308" strokeWidth="5" strokeLinecap="round" fill="none" />
      <circle cx="118" cy="55" r="7" fill="#B45309" />
      {/* Body & legs */}
      <rect x="46" y="88" width="14" height="36" rx="7" fill="#FACC13" />
      <rect x="78" y="88" width="14" height="36" rx="7" fill="#FACC13" />
      <ellipse cx="70" cy="86" rx="34" ry="22" fill="#FACC13" />
      {/* Fluffy Mane */}
      <circle cx="52" cy="54" r="30" fill="#B45309" />
      {/* Ears */}
      <circle cx="34" cy="34" r="9" fill="#B45309" />
      <circle cx="70" cy="34" r="9" fill="#B45309" />
      {/* Face */}
      <circle cx="52" cy="54" r="22" fill="#FACC13" />
      <circle cx="44" cy="50" r="3.6" fill="#0D0A6E" />
      <circle cx="60" cy="50" r="3.6" fill="#0D0A6E" />
      <path d="M46 60 L58 60 L52 67 Z" fill="#78350F" />
      <path d="M44 68 Q52 75 60 68" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </svg>
  );
});

export const ChildAvatarArt: React.FC<{ avatar: ChildAvatar; size?: number }> = React.memo(({
  avatar,
  size = 68,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="46" fill={avatar === 'girl' ? '#EE56CB' : '#F46C0D'} opacity="0.22" />
    <circle cx="50" cy="50" r="42" fill={avatar === 'girl' ? '#58328C' : '#0D0A6E'} />
    {/* Shoulders */}
    <path
      d="M22 86 Q50 64 78 86"
      fill={avatar === 'girl' ? '#EE56CB' : '#28ACE4'}
    />
    {/* Hair back */}
    {avatar === 'girl' ? (
      <circle cx="50" cy="48" r="28" fill="#3B1E14" />
    ) : (
      <path d="M26 46 Q50 18 74 46 Z" fill="#3B1E14" />
    )}
    {/* Face */}
    <circle cx="50" cy="48" r="22" fill="#FAD2B3" />
    {/* Hair bangs */}
    <path
      d={avatar === 'girl' ? 'M28 42 Q50 26 72 42 Q60 34 50 38 Q40 34 28 42 Z' : 'M28 42 Q40 24 72 38 Q62 34 52 38 Q38 30 28 42 Z'}
      fill="#3B1E14"
    />
    {/* Eyes & smile */}
    <circle cx="42" cy="49" r="3" fill="#0D0A6E" />
    <circle cx="58" cy="49" r="3" fill="#0D0A6E" />
    <ellipse cx="36" cy="55" rx="4" ry="2.2" fill="#F596A8" opacity="0.65" />
    <ellipse cx="64" cy="55" rx="4" ry="2.2" fill="#F596A8" opacity="0.65" />
    <path d="M43 59 Q50 65 57 59" stroke="#8C4E32" strokeWidth="2.8" strokeLinecap="round" fill="none" />
  </svg>
));

export const TrophyCupArt: React.FC<{
  color: 'blue' | 'yellow' | 'pink' | 'green' | 'orange';
  unlocked: boolean;
  size?: number;
}> = React.memo(({ color, unlocked, size = 56 }) => {
  const palette: Record<typeof color, string> = {
    blue: '#28ACE4',
    yellow: '#FACC13',
    pink: '#EE56CB',
    green: '#13BF5B',
    orange: '#F46C0D',
  };
  const main = unlocked ? palette[color] : '#CBD5E1';
  const base = unlocked ? '#0D0A6E' : '#94A3B8';

  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
      {/* Handles */}
      <path d="M22 24 C10 24 10 42 24 44" stroke={main} strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M58 24 C70 24 70 42 56 44" stroke={main} strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* Cup */}
      <path d="M22 18 H58 V38 C58 50 49 56 40 56 C31 56 22 50 22 38 Z" fill={main} />
      {/* Stem & base */}
      <rect x="35" y="54" width="10" height="10" fill={main} />
      <rect x="24" y="64" width="32" height="8" rx="4" fill={base} />
      {/* Shine star */}
      <path
        d="M40 28 L42.5 33 L48 34 L44 38 L45 43 L40 40.5 L35 43 L36 38 L32 34 L37.5 33 Z"
        fill="#FFFFFF"
        opacity={unlocked ? 0.92 : 0.45}
      />
    </svg>
  );
});

export const CosmicAuthArtwork: React.FC<{
  mode: 'login' | 'signup';
  className?: string;
}> = React.memo(({ mode, className = '' }) => {
  const isSignup = mode === 'signup';
  return (
    <svg
      width="230"
      height="136"
      viewBox="0 0 230 136"
      className={className}
      aria-hidden="true"
    >
      {/* Orbital rings & constellation arcs */}
      <ellipse
        cx="115"
        cy="70"
        rx="88"
        ry="42"
        fill="none"
        stroke={isSignup ? '#EE56CB' : '#28ACE4'}
        strokeOpacity="0.35"
        strokeWidth="1.6"
        strokeDasharray="5 5"
        transform="rotate(-10 115 70)"
      />
      <ellipse
        cx="115"
        cy="70"
        rx="62"
        ry="28"
        fill="none"
        stroke="#FACC13"
        strokeOpacity="0.32"
        strokeWidth="1.4"
        transform="rotate(12 115 70)"
      />

      {/* Soft nebula aura */}
      <circle
        cx="115"
        cy="68"
        r="46"
        fill={isSignup ? '#EE56CB' : '#28ACE4'}
        opacity="0.18"
      />

      {/* Left orbiting mini crescent / star */}
      <circle cx="38" cy="48" r="11" fill="#28ACE4" opacity="0.92" />
      <circle cx="43" cy="44" r="9" fill="#0D0A6E" />
      <circle cx="192" cy="42" r="7" fill="#EE56CB" opacity="0.88" />
      <circle cx="184" cy="96" r="4.5" fill="#13BF5B" />
      <circle cx="48" cy="100" r="4" fill="#FACC13" />

      {/* Four-point cosmic sparkles */}
      <path d="M62 24 L64.5 30.5 L71 33 L64.5 35.5 L62 42 L59.5 35.5 L53 33 L59.5 30.5 Z" fill="#FACC13" />
      <path d="M174 66 L176 71 L181 73 L176 75 L174 80 L172 75 L167 73 L172 71 Z" fill="#FFFFFF" opacity="0.9" />

      {isSignup ? (
        /* Playful Space Rocket launching upward for New Account */
        <g transform="translate(115 68) rotate(-14) translate(-115 -68)">
          {/* Exhaust Flame */}
          <path d="M104 96 Q115 124 126 96 Z" fill="#F46C0D" />
          <path d="M108 96 Q115 114 122 96 Z" fill="#FACC13" />

          {/* Rocket Side Fins */}
          <path d="M94 74 L76 92 L95 92 Z" fill="#28ACE4" />
          <path d="M136 74 L154 92 L135 92 Z" fill="#28ACE4" />
          <rect x="103" y="90" width="24" height="8" rx="3" fill="#0D0A6E" />

          {/* Rocket Body */}
          <path
            d="M115 18 C134 34 140 62 135 90 H95 C90 62 96 34 115 18 Z"
            fill="#EE56CB"
          />
          {/* Nose Cone */}
          <path d="M115 18 C126 27 131 38 134 48 H96 C99 38 104 27 115 18 Z" fill="#FACC13" />
          {/* Gloss Highlight */}
          <path d="M104 52 C102 64 102 76 104 84" stroke="#FF9CE6" strokeWidth="4" strokeLinecap="round" fill="none" />

          {/* Cute Porthole Window */}
          <circle cx="115" cy="64" r="13" fill="#FFFFFF" />
          <circle cx="115" cy="64" r="9" fill="#0D0A6E" />
          {/* Smiling eyes inside rocket window */}
          <circle cx="111.5" cy="63" r="1.8" fill="#FFFFFF" />
          <circle cx="118.5" cy="63" r="1.8" fill="#FFFFFF" />
          <path d="M111.5 67 Q115 70 118.5 67" stroke="#28ACE4" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      ) : (
        /* Friendly Ringed Galaxy Planet + Key Star for Sign In */
        <g>
          {/* Back half of orbital ring */}
          <path
            d="M66 64 C76 46 154 46 164 64"
            fill="none"
            stroke="#FACC13"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Cyan Planet Sphere */}
          <circle cx="115" cy="68" r="36" fill="#28ACE4" />
          <path d="M88 54 Q115 40 142 54 Q124 46 88 54 Z" fill="#63CEF8" opacity="0.75" />
          <path d="M84 82 Q115 96 146 82 Q132 102 115 104 Q98 102 84 82 Z" fill="#1791C8" opacity="0.7" />
          {/* Cute Face */}
          <rect x="98" y="54" width="13" height="17" rx="6.5" fill="#FFFFFF" />
          <rect x="119" y="54" width="13" height="17" rx="6.5" fill="#FFFFFF" />
          <circle cx="105.5" cy="63" r="3.8" fill="#0D0A6E" />
          <circle cx="124.5" cy="63" r="3.8" fill="#0D0A6E" />
          <circle cx="107" cy="61" r="1.3" fill="#FFFFFF" />
          <circle cx="126" cy="61" r="1.3" fill="#FFFFFF" />
          <path d="M106 77 Q115 86 124 77 Z" fill="#0D0A6E" />
          <path d="M110 81 Q115 84 120 81 Q115 78 110 81 Z" fill="#EE56CB" />
          {/* Front half of golden orbital ring */}
          <path
            d="M64 68 C78 90 152 90 166 68"
            fill="none"
            stroke="#FACC13"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Orbiting Pink Mini-Planet Gem */}
          <circle cx="162" cy="70" r="8" fill="#EE56CB" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
});

