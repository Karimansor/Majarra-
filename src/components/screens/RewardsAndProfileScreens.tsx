import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Cloud, Globe2, LogOut, RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { CATEGORIES, TROPHIES } from '../../data/madarData';
import { CategoryId, MadarProgress, ScreenId } from '../../types/madar';
import {
  getCategoryProgressPercent,
  getNextDailyMissions,
  getOverallCompletionPercent,
  isTrophyUnlocked,
} from '../../utils/gameLogic';
import { ChildAvatarArt, StarCompanion, TrophyCupArt } from '../MadarArtwork';
import { BottomNav } from '../BottomNav';
import { PWAInstallButton } from '../PWAInstallButton';
import { GoogleLogoMark } from './OnboardingScreens';

interface RewardsProps {
  progress: MadarProgress;
  onStartMission: (gameId: string, category: CategoryId) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const RewardsScreen: React.FC<RewardsProps> = ({
  progress,
  onStartMission,
  onNavigate,
}) => {
  const isAr = progress.language === 'ar';
  const unlockedCount = useMemo(
    () => TROPHIES.filter((t) => isTrophyUnlocked(progress, t)).length,
    [progress]
  );
  const missions = useMemo(() => getNextDailyMissions(progress), [progress]);

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden">
      <header className="px-5 pt-5 pb-3 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-extrabold text-[#0D0A6E]">
            {isAr ? 'جوائزي' : 'My Rewards'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {isAr
              ? `${unlockedCount} من ${TROPHIES.length} كؤوس مفتوحة`
              : `${unlockedCount} of ${TROPHIES.length} trophies unlocked`}
          </p>
        </div>
        <div className="min-h-[40px] px-3 rounded-full bg-[#FACC13] text-[#0D0A6E] flex items-center gap-1.5 font-extrabold text-sm tabular-nums">
          <Star className="w-4 h-4 fill-[#0D0A6E]" />
          <span>{progress.totalStars}</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-5 pb-4 space-y-5">
        {/* Trophy showcase row matching reference UI */}
        <section aria-label={isAr ? 'الكؤوس' : 'Trophies'}>
          <div className="grid grid-cols-5 gap-1.5 bg-[#F4F6FF] rounded-3xl p-3">
            {TROPHIES.map((trophy) => {
              const unlocked = isTrophyUnlocked(progress, trophy);
              return (
                <div
                  key={trophy.id}
                  className="flex flex-col items-center text-center"
                  title={isAr ? trophy.descriptionAr : trophy.descriptionEn}
                >
                  <TrophyCupArt color={trophy.color} unlocked={unlocked} size={46} />
                  <span
                    className={`text-[10px] font-bold leading-tight mt-1 ${
                      unlocked ? 'text-[#0D0A6E]' : 'text-slate-400'
                    }`}
                  >
                    {isAr ? trophy.titleAr : trophy.titleEn}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Missions: picks the next stage in order for every category */}
        <section className="space-y-2.5" aria-label={isAr ? 'مهام اليوم' : 'Daily Missions'}>
          <h2 className="text-sm font-extrabold text-[#0D0A6E]">
            {isAr ? 'مهام اليوم' : 'Daily Missions'}
          </h2>
          {missions.map((m) => {
            const done = m.completed;
            const isLightSurface = !done && m.color === '#FACC13';
            return (
              <button
                key={m.id}
                type="button"
                data-testid={`mission-${m.category}`}
                data-game-id={m.gameId}
                onClick={() => onStartMission(m.gameId, m.category)}
                className={`w-full min-h-[58px] px-4 py-2.5 rounded-2xl flex items-center justify-between gap-3 transition-transform active:translate-y-[1px] ${
                  isLightSurface ? 'text-[#0D0A6E]' : 'text-white'
                }`}
                style={{
                  backgroundColor: done ? '#13BF5B' : m.color,
                  boxShadow: `0 4px 0 ${done ? '#0C9445' : m.darkColor}`,
                }}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <Star
                      className={`w-4 h-4 shrink-0 ${
                        isLightSurface
                          ? 'fill-[#0D0A6E] text-[#0D0A6E]'
                          : 'fill-[#FACC13] text-[#FACC13]'
                      }`}
                    />
                  )}
                  <span className={`min-w-0 ${isAr ? 'text-right' : 'text-left'}`}>
                    <span className="text-sm font-bold leading-tight block truncate">
                      {isAr ? m.titleAr : m.titleEn}
                    </span>
                    <span
                      className={`text-[11px] font-semibold leading-tight block mt-0.5 ${
                        isLightSurface ? 'text-[#0D0A6E]/75' : 'text-white/85'
                      }`}
                    >
                      {isAr ? m.subtitleAr : m.subtitleEn}
                    </span>
                  </span>
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-full ${
                    isLightSurface ? 'bg-[#0D0A6E]/12 text-[#0D0A6E]' : 'bg-white/20 text-white'
                  }`}
                >
                  {done ? (isAr ? 'مكتمل' : 'Done') : `+${m.reward}`}
                </span>
              </button>
            );
          })}
        </section>

        {/* Pink Star Badges Row matching bottom of reference Rewards screen */}
        <section className="grid grid-cols-3 gap-2.5 pt-1">
          {[10, 20, 40].map((target) => {
            const reached = progress.totalStars >= target;
            return (
              <div
                key={target}
                className={`rounded-2xl p-3 flex flex-col items-center text-center ${
                  reached ? 'bg-[#EE56CB] text-white' : 'bg-pink-50 text-[#EE56CB]'
                }`}
              >
                <Award className="w-6 h-6" />
                <span dir="ltr" className="text-xs font-extrabold tabular-nums mt-1">{target} ★</span>
                <span className="text-[10px] font-semibold opacity-90">
                  {reached ? (isAr ? 'مفتوح' : 'Earned') : (isAr ? 'هدف' : 'Goal')}
                </span>
              </div>
            );
          })}
        </section>
      </main>

      <BottomNav
        currentScreen="rewards"
        language={progress.language}
        onNavigate={onNavigate}
      />
    </div>
  );
};

interface ProfileProps {
  progress: MadarProgress;
  authUser?: { uid: string; email: string | null; displayName: string | null } | null;
  isSyncingCloud?: boolean;
  onGoogleSignIn?: () => Promise<void>;
  onSignOut?: () => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
  onEditProfile: () => void;
  onToggleSound: () => void;
  onToggleLanguage: () => void;
  onResetProgress: () => void;
}

export const ProfileScreen: React.FC<ProfileProps> = ({
  progress,
  authUser,
  isSyncingCloud = false,
  onGoogleSignIn,
  onSignOut,
  onNavigate,
  onEditProfile,
  onToggleSound,
  onToggleLanguage,
  onResetProgress,
}) => {
  const isAr = progress.language === 'ar';
  const [confirmReset, setConfirmReset] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const overall = getOverallCompletionPercent(progress);
  const child = progress.profile ?? {
    name: isAr ? 'صديق مجرة' : 'Majarra Kid',
    age: 5,
    avatar: 'boy' as const,
  };

  const handleGoogleAction = async () => {
    if (!onGoogleSignIn || authBusy) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await onGoogleSignIn();
    } catch {
      setAuthError(isAr ? 'تعذر الاتصال بحساب جوجل، حاول مرة أخرى.' : 'Could not sign in with Google. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutAction = async () => {
    if (!onSignOut || authBusy) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      await onSignOut();
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden relative">
      <header className="px-5 pt-5 pb-2 flex items-center justify-between shrink-0">
        <h1 className="text-xl font-extrabold text-[#0D0A6E]">
          {isAr ? 'ملف الطفل' : 'Child Profile'}
        </h1>
        <button
          type="button"
          onClick={onEditProfile}
          className="min-h-[38px] px-3 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0D0A6E] text-xs font-bold"
        >
          {isAr ? 'تعديل' : 'Edit'}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-5 pb-4 space-y-5">
        {/* Avatar & Name */}
        <div className="flex flex-col items-center py-2">
          <ChildAvatarArt avatar={child.avatar} size={86} />
          <h2 className="text-lg font-extrabold text-[#0D0A6E] mt-2">{child.name}</h2>
          <p className="text-xs font-semibold text-slate-500 tabular-nums">
            {isAr
              ? `${child.age} سنوات · ${progress.totalStars} نجمة · ${overall}% إنجاز`
              : `${child.age} yrs · ${progress.totalStars} stars · ${overall}% complete`}
          </p>
        </div>

        {/* Category Progress Bars matching reference UI */}
        <section className="space-y-3 bg-[#F4F6FF] rounded-3xl p-4">
          <h3 className="text-xs font-extrabold text-[#0D0A6E]">
            {isAr ? 'تقدّم التعلّم حسب القسم' : 'Learning Progress'}
          </h3>
          {CATEGORIES.map((cat) => {
            const pct = getCategoryProgressPercent(progress, cat.id);
            return (
              <div key={cat.id}>
                <div className="flex items-center justify-between text-xs font-bold text-[#0D0A6E] mb-1">
                  <span>{isAr ? cat.titleAr : cat.titleEn}</span>
                  <span className="tabular-nums text-slate-500">{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-white overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Cyan Star Badge Grid matching bottom of reference Profile screen */}
        <section className="grid grid-cols-3 gap-2.5">
          {[
            { labelAr: 'ألعاب', labelEn: 'Games', value: progress.completedGameIds.length },
            { labelAr: 'نجوم', labelEn: 'Stars', value: progress.totalStars },
            { labelAr: 'أيام', labelEn: 'Streak', value: progress.streakDays },
          ].map((stat) => (
            <div
              key={stat.labelEn}
              className="rounded-2xl bg-[#28ACE4] text-white p-3 flex flex-col items-center justify-center shadow-[0_4px_0_#1587BC]"
            >
              <span className="text-lg font-extrabold tabular-nums">{stat.value}</span>
              <span className="text-[11px] font-semibold mt-0.5">
                {isAr ? stat.labelAr : stat.labelEn}
              </span>
            </div>
          ))}
        </section>

        {/* Google Account & Cloud Sync */}
        <section className="rounded-3xl bg-[#F4F6FF] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-extrabold text-[#0D0A6E]">
              <Cloud className="w-4 h-4 text-[#28ACE4]" />
              <span>{isAr ? 'الحفظ السحابي (Google)' : 'Google Cloud Backup'}</span>
            </span>
            {authUser && (
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#13BF5B]/15 text-[#0C9445]">
                {isSyncingCloud
                  ? isAr
                    ? 'جاري المزامنة...'
                    : 'Syncing...'
                  : isAr
                  ? 'مُزامَن'
                  : 'Synced'}
              </span>
            )}
          </div>

          {authUser ? (
            <div className="flex items-center justify-between gap-2 bg-white rounded-2xl px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0D0A6E] truncate">
                  {authUser.displayName || (isAr ? 'حساب ولي الأمر' : 'Parent Account')}
                </p>
                {authUser.email && (
                  <p dir="ltr" className="text-[11px] text-slate-500 truncate">
                    {authUser.email}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleSignOutAction}
                disabled={authBusy}
                data-testid="profile-signout-btn"
                className="min-h-[38px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0D0A6E] text-xs font-bold flex items-center gap-1.5 shrink-0 disabled:opacity-60"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isAr ? 'خروج' : 'Sign Out'}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleGoogleAction}
              disabled={authBusy}
              data-testid="profile-google-signin-btn"
              className="w-full min-h-[46px] px-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-[#28ACE4] text-[#0D0A6E] text-xs font-extrabold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
            >
              <GoogleLogoMark size={18} />
              <span>
                {authBusy
                  ? isAr
                    ? 'جاري تسجيل الدخول...'
                    : 'Signing in...'
                  : isAr
                  ? 'ربط التقدّم بحساب جوجل'
                  : 'Sign in with Google to sync'}
              </span>
            </button>
          )}

          {authError && (
            <p role="alert" className="text-[11px] font-semibold text-red-600">
              {authError}
            </p>
          )}
        </section>

        {/* Settings Controls */}
        <section className="space-y-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-sm font-bold text-[#0D0A6E]"
          >
            <span className="flex items-center gap-2">
              {progress.soundEnabled ? <Volume2 className="w-4 h-4 text-[#13BF5B]" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span>{isAr ? 'المؤثرات الصوتية' : 'Sound Effects'}</span>
            </span>
            <span className="text-xs font-extrabold text-[#13BF5B]">
              {progress.soundEnabled ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'صامت' : 'Muted')}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-sm font-bold text-[#0D0A6E]"
          >
            <span className="flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-[#28ACE4]" />
              <span>{isAr ? 'لغة التطبيق' : 'App Language'}</span>
            </span>
            <span className="text-xs font-extrabold text-[#28ACE4]">
              {isAr ? 'العربية' : 'English'}
            </span>
          </button>

          <PWAInstallButton language={progress.language} variant="card" />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full min-h-[46px] px-4 rounded-2xl bg-red-50 hover:bg-red-100 flex items-center justify-center gap-2 text-xs font-bold text-red-600"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isAr ? 'إعادة ضبط التقدّم' : 'Reset Progress'}</span>
          </button>
        </section>
      </main>

      <BottomNav
        currentScreen="profile"
        language={progress.language}
        onNavigate={onNavigate}
      />

      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          className="absolute inset-0 z-30 bg-[#0D0A6E]/70 flex items-center justify-center p-6"
        >
          <div className="bg-white rounded-3xl p-5 text-center w-full max-w-[280px] shadow-2xl">
            <StarCompanion color="#F46C0D" size={50} className="mx-auto mb-2" />
            <h3 className="text-base font-extrabold text-[#0D0A6E]">
              {isAr ? 'إعادة البدء من الصفر؟' : 'Start fresh from zero?'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isAr ? 'سيتم مسح النجوم والألعاب المكتملة.' : 'All stars and completed games will be cleared.'}
            </p>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-slate-100 text-[#0D0A6E] text-xs font-bold"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetProgress();
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                {isAr ? 'نعم، امسح' : 'Yes, Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
