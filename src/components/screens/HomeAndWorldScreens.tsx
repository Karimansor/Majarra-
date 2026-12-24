import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hash,
  Layers,
  Palette,
  PawPrint,
  Shapes,
  Sparkles,
  Star,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATEGORIES, WORLD_ACTIVITIES } from '../../data/madarData';
import { CategoryId, MadarProgress, ScreenId, WorldActivityItem, WorldId } from '../../types/madar';
import {
  MadarPlanetMascot,
  StarFieldDots,
  WorldPlanet,
} from '../MadarArtwork';
import { BottomNav } from '../BottomNav';

interface HomeProps {
  progress: MadarProgress;
  onSelectWorld: (world: WorldId) => void;
  onNavigate: (screen: ScreenId) => void;
  onToggleSound: () => void;
}

export const HomeWorldsScreen: React.FC<HomeProps> = ({
  progress,
  onSelectWorld,
  onNavigate,
  onToggleSound,
}) => {
  const isAr = progress.language === 'ar';
  const childName = progress.profile?.name || (isAr ? 'صديق مجرة' : 'Explorer');

  return (
    <div className="flex flex-1 flex-col madar-space-bg relative overflow-hidden">
      <StarFieldDots />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
        <div>
          <p className="text-[11px] font-medium text-white/70">
            {isAr ? 'أهلاً بك يا' : 'Welcome back,'}
          </p>
          <h1 className="text-lg font-extrabold text-white leading-tight truncate max-w-[190px]">
            {childName}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute sound') : (isAr ? 'تشغيل الصوت' : 'Unmute sound')}
            className="min-h-[40px] min-w-[40px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            {progress.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <div className="min-h-[40px] px-3 rounded-full bg-[#FACC13] text-[#0D0A6E] flex items-center gap-1.5 font-extrabold text-sm tabular-nums shadow-[0_3px_0_#D9AA00]">
            <Star className="w-4 h-4 fill-[#0D0A6E]" />
            <span>{progress.totalStars}</span>
          </div>
        </div>
      </header>

      {/* Two floating worlds matching the reference UI */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 px-6 py-3 overflow-y-auto no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectWorld('games')}
          className="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#13BF5B] rounded-3xl transition-transform active:scale-95"
        >
          <div className="animate-float-slow">
            <WorldPlanet world="games" size={140} />
          </div>
          <span className="-mt-3 px-6 py-2 rounded-full bg-white text-[#0D0A6E] font-extrabold text-sm shadow-[0_4px_0_rgba(13,10,110,0.28)] group-hover:bg-[#13BF5B] group-hover:text-white transition-colors">
            {isAr ? 'كوكب المعرفة' : 'Knowledge Planet'}
          </span>
          <span className="mt-1.5 text-[11px] font-medium text-white/80">
            {isAr ? 'تتبّع الحروف · الأرقام 1–100 · الجمع' : 'Letters · Numbers 1–100 · Addition'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectWorld('stories')}
          className="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#28ACE4] rounded-3xl transition-transform active:scale-95"
        >
          <div className="animate-float-gentle">
            <WorldPlanet world="stories" size={140} />
          </div>
          <span className="-mt-3 px-6 py-2 rounded-full bg-white text-[#0D0A6E] font-extrabold text-sm shadow-[0_4px_0_rgba(13,10,110,0.28)] group-hover:bg-[#28ACE4] group-hover:text-white transition-colors">
            {isAr ? 'كوكب التسلية' : 'Fun Planet'}
          </span>
          <span className="mt-1.5 text-[11px] font-medium text-white/80">
            {isAr ? 'ألغاز الظل · الذاكرة · الألوان' : 'Shadow Puzzles · Memory · Colors'}
          </span>
        </button>
      </main>

      <BottomNav
        currentScreen="home"
        language={progress.language}
        onNavigate={onNavigate}
        darkSurface
      />
    </div>
  );
};

interface WorldHubProps {
  world: WorldId;
  progress: MadarProgress;
  onBack: () => void;
  onStartActivity: (gameId: string, category: CategoryId, targetView?: 'stages' | 'game') => void;
  onNavigate: (screen: ScreenId) => void;
}

export const WorldHubScreen: React.FC<WorldHubProps> = ({
  world,
  progress,
  onBack,
  onStartActivity,
  onNavigate,
}) => {
  const isAr = progress.language === 'ar';
  const isPlayWorld = world === 'games';
  const activities = WORLD_ACTIVITIES.filter((item) => item.world === world);

  const renderActivityIcon = (item: WorldActivityItem) => {
    const color = item.accentColor;
    switch (item.icon) {
      case 'letters':
        return <Type className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'numbers':
        return <Hash className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'word':
        return <Sparkles className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'animals':
        return <PawPrint className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'stars':
        return <Star className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'color':
        return <Palette className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'memory':
        return <Layers className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
      case 'shadow':
        return <Shapes className="w-8 h-8" style={{ color }} strokeWidth={2.5} />;
    }
  };

  return (
    <div
      className="flex flex-1 flex-col relative overflow-hidden"
      style={{
        backgroundColor: '#0D0A6E',
        backgroundImage: isPlayWorld
          ? 'radial-gradient(circle at 50% 18%, rgba(19, 191, 91, 0.34) 0%, transparent 52%), radial-gradient(circle at 20% 85%, rgba(250, 204, 19, 0.16) 0%, transparent 45%)'
          : 'radial-gradient(circle at 50% 18%, rgba(40, 172, 228, 0.38) 0%, transparent 54%), radial-gradient(circle at 80% 80%, rgba(238, 86, 203, 0.22) 0%, transparent 45%)',
      }}
    >
      <StarFieldDots />

      <header className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={isAr ? 'رجوع إلى الكواكب' : 'Back to Planets'}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
        >
          {isAr ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>
        <div
          dir="ltr"
          className="min-h-[38px] px-3 rounded-full bg-[#FACC13] text-[#0D0A6E] flex items-center gap-1.5 font-extrabold text-sm tabular-nums"
        >
          <Star className="w-4 h-4 fill-[#0D0A6E]" />
          <span>{progress.totalStars}</span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-5 pb-4 overflow-y-auto no-scrollbar">
        <div className="flex flex-col items-center mb-5 text-center">
          <WorldPlanet world={world} size={114} />
          <h1 className="text-xl font-extrabold text-white mt-1">
            {isPlayWorld
              ? isAr
                ? 'كوكب المعرفة'
                : 'Knowledge Planet'
              : isAr
              ? 'كوكب التسلية'
              : 'Fun Planet'}
          </h1>
          <p className="text-xs text-white/80 mt-0.5">
            {isPlayWorld
              ? isAr
                ? 'تتبّع الحروف الهجائية والأرقام حتى 100 وتحدي الجمع'
                : 'Trace letters, numbers 1–100 & 50 addition puzzles'
              : isAr
              ? '50 ألغاز ظل · 50 ذاكرة · 50 تحدي ألوان'
              : '50 shadow puzzles · 50 memory · 50 color challenges'}
          </p>
        </div>

        {/* Distinct activity grid for each planet */}
        <div className="grid grid-cols-2 gap-3.5 w-full max-w-[320px]">
          {activities.map((item, idx) => {
            const done =
              item.targetView === 'stages'
                ? (progress.categoryCompleted[item.category] || 0) >=
                  (CATEGORIES.find((c) => c.id === item.category)?.totalLevels ?? 5)
                : progress.completedGameIds.includes(item.gameId);
            const isWide = activities.length === 3 && idx === 2;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStartActivity(item.gameId, item.category, item.targetView)}
                className={`p-3 rounded-3xl bg-white/12 hover:bg-white/20 active:scale-95 transition-all ${
                  isWide
                    ? 'col-span-2 flex flex-row items-center justify-center gap-4 px-5 py-3.5'
                    : 'flex flex-col items-center'
                }`}
              >
                <div
                  className={`relative rounded-full bg-white flex items-center justify-center shadow-[0_5px_0_rgba(0,0,0,0.22)] shrink-0 ${
                    isWide ? 'w-16 h-16' : 'w-20 h-20 mb-2'
                  }`}
                >
                  {renderActivityIcon(item)}
                  {done && (
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#13BF5B] text-white flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  )}
                </div>
                <div className={isWide ? (isAr ? 'text-right' : 'text-left') : 'flex flex-col items-center text-center'}>
                  <span className={`${isWide ? 'text-sm' : 'text-xs'} font-extrabold text-white leading-tight block`}>
                    {isAr ? item.titleAr : item.titleEn}
                  </span>
                  <span className="text-[11px] font-medium text-white/75 mt-0.5 block">
                    {isAr ? item.subtitleAr : item.subtitleEn}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <BottomNav
        currentScreen="world"
        language={progress.language}
        onNavigate={onNavigate}
        darkSurface
      />
    </div>
  );
};

interface CategoriesProps {
  progress: MadarProgress;
  onSelectCategory: (categoryId: CategoryId) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const CategoriesScreen: React.FC<CategoriesProps> = ({
  progress,
  onSelectCategory,
  onNavigate,
}) => {
  const isAr = progress.language === 'ar';

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden">
      <header className="px-5 pt-5 pb-3 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-extrabold text-[#0D0A6E]">
            {isAr ? 'الألعاب التعليمية' : 'Learning Games'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAr ? 'اختر قسماً وابدأ اللعب وجمع النجوم' : 'Pick a category to play and earn stars'}
          </p>
        </div>
        <MadarPlanetMascot size={54} withLimbs={false} />
      </header>

      {/* Vibrant full-width rounded category cards matching the reference screen */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-5 pb-4 space-y-3.5">
        {CATEGORIES.map((cat) => {
          const done = Math.min(progress.categoryCompleted[cat.id] || 0, cat.totalLevels);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="w-full min-h-[82px] px-5 py-4 rounded-3xl text-white flex items-center justify-between transition-transform active:translate-y-[2px]"
              style={{
                backgroundColor: cat.color,
                boxShadow: `0 5px 0 ${cat.darkColor}`,
              }}
            >
              <div className={isAr ? 'text-right' : 'text-left'}>
                <h2 className="text-lg font-extrabold leading-tight">
                  {isAr ? cat.titleAr : cat.titleEn}
                </h2>
                <p className="text-xs text-white/90 mt-1">
                  {isAr ? cat.subtitleAr : cat.subtitleEn}
                </p>
              </div>
              <div className="shrink-0 flex flex-col items-center justify-center bg-white/20 rounded-2xl px-3 py-2 min-w-[60px]">
                <span className="text-base font-extrabold tabular-nums leading-none">
                  {done}/{cat.totalLevels}
                </span>
                <span className="text-[10px] font-semibold mt-1 opacity-95">
                  {isAr ? 'مكتمل' : 'Done'}
                </span>
              </div>
            </button>
          );
        })}
      </main>

      <BottomNav
        currentScreen="categories"
        language={progress.language}
        onNavigate={onNavigate}
      />
    </div>
  );
};
