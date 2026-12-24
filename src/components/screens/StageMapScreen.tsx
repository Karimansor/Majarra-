import React, { useMemo, useRef } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Play, Star } from 'lucide-react';
import { CATEGORIES } from '../../data/madarData';
import { CategoryId, MadarProgress, ScreenId } from '../../types/madar';
import { getChallengesByCategory, isStageUnlocked } from '../../utils/gameLogic';
import { StarCompanion, StarFieldDots } from '../MadarArtwork';
import { BottomNav } from '../BottomNav';

interface StageMapProps {
  categoryId: CategoryId;
  progress: MadarProgress;
  onBack: () => void;
  onSelectStage: (gameId: string, categoryId: CategoryId) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const StageMapScreen: React.FC<StageMapProps> = ({
  categoryId,
  progress,
  onBack,
  onSelectStage,
  onNavigate,
}) => {
  const isAr = progress.language === 'ar';
  const meta = useMemo(
    () => CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0],
    [categoryId]
  );
  const stages = useMemo(() => getChallengesByCategory(categoryId), [categoryId]);
  const completedSet = useMemo(
    () => new Set(progress.completedGameIds),
    [progress.completedGameIds]
  );
  const completedCount = useMemo(
    () => stages.reduce((acc, s) => acc + (completedSet.has(s.id) ? 1 : 0), 0),
    [stages, completedSet]
  );
  const stageRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasRanges = stages.length > 30;
  const rangeStarts = useMemo(
    () => (hasRanges ? Array.from({ length: Math.ceil(stages.length / 25) }, (_, i) => i * 25) : []),
    [hasRanges, stages.length]
  );

  return (
    <div
      className="flex flex-1 flex-col relative overflow-hidden"
      style={{
        backgroundColor: '#0D0A6E',
        backgroundImage: `radial-gradient(circle at 50% 10%, ${meta.color}55 0%, transparent 50%), radial-gradient(circle at 50% 90%, #070B78 0%, #0D0A6E 70%)`,
      }}
    >
      <StarFieldDots />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-4 pb-2 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={isAr ? 'رجوع' : 'Back'}
          className="min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
        >
          {isAr ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>

        <div className="text-center">
          <h1 className="text-base font-extrabold text-white">
            {isAr ? meta.titleAr : meta.titleEn}
          </h1>
          <p dir="ltr" className="text-[11px] font-semibold text-white/80 tabular-nums">
            {completedCount} / {stages.length}
          </p>
        </div>

        <div
          dir="ltr"
          className="min-h-[38px] px-3 rounded-full bg-[#FACC13] text-[#0D0A6E] flex items-center gap-1 font-extrabold text-sm tabular-nums"
        >
          <Star className="w-4 h-4 fill-[#0D0A6E]" />
          <span>{progress.totalStars}</span>
        </div>
      </header>

      {/* Compact quick-jump ranges for large lists (1–100 numbers / 1–50 additions) */}
      {hasRanges && (
        <div
          dir="ltr"
          className="relative z-10 flex items-center justify-center gap-2 px-4 pb-2 shrink-0"
        >
          {rangeStarts.map((startIdx) => {
            const endNum = Math.min(stages.length, startIdx + 25);
            return (
              <button
                key={startIdx}
                type="button"
                onClick={() => {
                  stageRefs.current[startIdx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="min-h-[32px] px-3 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold tabular-nums transition-colors"
              >
                {startIdx + 1}–{endNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Progressive winding stage path */}
      <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-5 pt-3 pb-6">
        <div className="relative flex flex-col gap-3.5 max-w-[330px] mx-auto">
          {stages.map((stage, idx) => {
            const unlocked = isStageUnlocked(progress, categoryId, idx, completedSet);
            const completed = completedSet.has(stage.id);
            const isCurrent = unlocked && !completed;
            // Subtle zig-zag offset contained cleanly within the stage column
            const shiftClass =
              idx % 2 === 0
                ? 'w-[92%] self-start'
                : 'w-[92%] self-end';

            return (
              <button
                key={stage.id}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectStage(stage.id, categoryId)}
                className={`relative text-start p-3.5 rounded-3xl flex items-center gap-3.5 transition-all ${shiftClass} ${
                  completed
                    ? 'bg-white text-[#0D0A6E] shadow-[0_5px_0_rgba(13,10,110,0.22)] active:translate-y-[2px]'
                    : isCurrent
                    ? 'bg-white text-[#0D0A6E] ring-4 ring-[#FACC13] shadow-[0_6px_0_rgba(13,10,110,0.25)] active:translate-y-[2px]'
                    : 'bg-white/15 text-white/60 cursor-not-allowed'
                }`}
              >
                {/* Stage numbered planet node */}
                <div
                  className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold tabular-nums text-white ${
                    idx + 1 >= 100 ? 'text-lg' : 'text-2xl'
                  }`}
                  style={{
                    backgroundColor: completed
                      ? '#13BF5B'
                      : isCurrent
                      ? meta.color
                      : 'rgba(255,255,255,0.18)',
                    boxShadow: unlocked
                      ? `0 4px 0 ${completed ? '#0C9445' : meta.darkColor}`
                      : undefined,
                  }}
                >
                  {completed ? (
                    <CheckCircle2 className="w-7 h-7" strokeWidth={2.6} />
                  ) : unlocked ? (
                    <span>{idx + 1}</span>
                  ) : (
                    <Lock className="w-6 h-6 text-white/70" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold opacity-75">
                      {isAr ? `المرحلة ${idx + 1}` : `Stage ${idx + 1}`}
                    </span>
                    <span
                      dir="ltr"
                      className={`text-[11px] font-extrabold tabular-nums flex items-center gap-0.5 ${
                        unlocked ? 'text-[#D99B00]' : 'text-white/50'
                      }`}
                    >
                      <Star className="w-3 h-3 fill-current" />
                      +{stage.starsReward}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold leading-snug truncate mt-0.5">
                    {isAr
                      ? stage.promptAr.replace(/^المرحلة\s+\d+:\s*/, '')
                      : stage.promptEn.replace(/^Stage\s+\d+:\s*/, '')}
                  </p>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#EE56CB] mt-0.5">
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isAr ? 'ابدأ الآن' : 'Play now'}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {completedCount === stages.length && (
            <div className="mt-2 p-4 rounded-3xl bg-[#FACC13] text-[#0D0A6E] flex items-center justify-center gap-3 shadow-[0_5px_0_#D9AA00]">
              <StarCompanion color="#EE56CB" size={40} withLimbs={false} />
              <div className="text-start">
                <p className="text-sm font-extrabold">
                  {isAr ? 'أتممت كل مراحل القسم!' : 'All stages complete!'}
                </p>
                <p className="text-[11px] font-semibold opacity-80">
                  {isAr ? 'أحسنت يا بطل مجرة!' : 'Amazing job, Majarra hero!'}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <BottomNav
        currentScreen="categories"
        language={progress.language}
        onNavigate={onNavigate}
        darkSurface
      />
    </div>
  );
};
