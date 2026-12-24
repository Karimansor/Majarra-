import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Cloud, ShieldCheck } from 'lucide-react';
import { AGE_OPTIONS } from '../../data/madarData';
import { AppLanguage, ChildAvatar, ChildProfile } from '../../types/madar';
import { signInWithGoogle } from '../../firebase';
import { validateChildProfile } from '../../utils/gameLogic';
import {
  ChildAvatarArt,
  CosmicAuthArtwork,
  StarCompanion,
  StarFieldDots,
} from '../MadarArtwork';
import { PWAInstallButton } from '../PWAInstallButton';

interface WelcomeProps {
  language: AppLanguage;
  mode: 'login' | 'signup';
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onToggleLanguage: () => void;
  onSuccess: (user: { uid: string; email: string | null; displayName: string | null }) => void;
}

export const GoogleLogoMark: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const WelcomeScreen: React.FC<WelcomeProps> = ({
  language,
  mode,
  onSwitchMode,
  onToggleLanguage,
  onSuccess,
}) => {
  const isAr = language === 'ar';
  const isSignup = mode === 'signup';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const user = await signInWithGoogle();
      onSuccess({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      });
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError(isAr ? 'تم إغلاق نافذة تسجيل الدخول قبل الإكمال.' : 'Sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setError(isAr ? 'يرجى السماح بالنوافذ المنبثقة لتسجيل الدخول بجوجل.' : 'Please allow popups to sign in with Google.');
      } else {
        setError(isAr ? 'تعذر تسجيل الدخول حالياً، حاول مرة أخرى.' : 'Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-white overflow-y-auto no-scrollbar">
      {/* Curved Deep Space Cosmic Gateway Hero */}
      <div
        className="relative madar-space-bg pt-5 pb-11 px-6 flex flex-col items-center rounded-b-[40%] overflow-hidden shrink-0"
        style={{
          backgroundImage: isSignup
            ? 'radial-gradient(circle at 22% 18%, rgba(238, 86, 203, 0.36) 0%, transparent 48%), radial-gradient(circle at 84% 26%, rgba(250, 204, 19, 0.22) 0%, transparent 44%), radial-gradient(circle at 50% 88%, rgba(28, 25, 141, 0.94) 0%, rgba(7, 11, 120, 1) 72%)'
            : 'radial-gradient(circle at 20% 20%, rgba(40, 172, 228, 0.36) 0%, transparent 48%), radial-gradient(circle at 84% 26%, rgba(238, 86, 203, 0.24) 0%, transparent 44%), radial-gradient(circle at 50% 88%, rgba(28, 25, 141, 0.94) 0%, rgba(7, 11, 120, 1) 72%)',
        }}
      >
        <StarFieldDots />

        {/* Header Row inside Cosmic Dome */}
        <div className="relative z-10 w-full flex items-center justify-between mb-1">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[40px] px-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
            aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {isAr ? 'EN' : 'عربي'}
          </button>

          <span className="text-sm font-extrabold text-white/95 tracking-wide">
            {isAr ? 'مَجرّة' : 'Majarra'}
          </span>

          <div className="min-w-[48px] flex justify-end">
            <PWAInstallButton language={language} variant="compact" />
          </div>
        </div>

        {/* Custom Cosmic Illustration with Star Companions */}
        <div className="relative z-10 flex items-center justify-center my-1">
          <StarCompanion
            color="#FACC13"
            size={34}
            className="absolute -left-6 top-1 animate-float-gentle"
          />
          <CosmicAuthArtwork mode={mode} className="animate-float-slow" />
          <StarCompanion
            color={isSignup ? '#28ACE4' : '#EE56CB'}
            size={30}
            className="absolute -right-5 bottom-2 animate-float-gentle"
          />
        </div>

        {/* Hero Title & Subtitle */}
        <h1 className="relative z-10 text-2xl font-extrabold text-white tracking-tight mt-0.5 text-center">
          {isSignup
            ? isAr
              ? 'ابدأ مغامرتك في مَجرّة'
              : 'Start Your Majarra Journey'
            : isAr
            ? 'مرحباً بك في مَجرّة'
            : 'Welcome to Majarra'}
        </h1>
        <p className="relative z-10 text-xs text-white/85 mt-1.5 max-w-[270px] leading-relaxed text-center">
          {isSignup
            ? isAr
              ? 'أنشئ حسابك بحساب جوجل، ثم اختر شخصية طفلك وابدأ اللعب والتعلّم.'
              : 'Create your Google account, set up your child’s character, and start learning.'
            : isAr
            ? 'سجّل الدخول بحساب جوجل لاستعادة نجوم طفلك وكؤوسه ومراحله المحفوظة.'
            : 'Sign in with Google to continue your child’s star-filled adventure.'}
        </p>
      </div>

      {/* Lower Crisp White Action Sheet */}
      <div className="flex-1 flex flex-col px-6 pt-5 pb-6">
        {/* Segmented Mode Switch Tabs */}
        <div
          role="tablist"
          aria-label={isAr ? 'نوع الحساب' : 'Account mode'}
          className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#F4F6FF] border border-slate-200/80 rounded-2xl mb-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignup}
            onClick={() => {
              setError(null);
              onSwitchMode('login');
            }}
            className={`min-h-[42px] rounded-xl text-xs font-extrabold transition-all ${
              !isSignup
                ? 'bg-[#28ACE4] text-white shadow-[0_3px_0_#1587BC]'
                : 'text-[#0D0A6E]/75 hover:text-[#0D0A6E]'
            }`}
          >
            {isAr ? 'تسجيل الدخول' : 'Sign In'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignup}
            onClick={() => {
              setError(null);
              onSwitchMode('signup');
            }}
            className={`min-h-[42px] rounded-xl text-xs font-extrabold transition-all ${
              isSignup
                ? 'bg-[#EE56CB] text-white shadow-[0_3px_0_#c235a2]'
                : 'text-[#0D0A6E]/75 hover:text-[#0D0A6E]'
            }`}
          >
            {isAr ? 'حساب جديد' : 'Create Account'}
          </button>
        </div>

        {/* Primary Google Auth Action elevated right under tabs */}
        <div className="mb-5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            data-testid="google-signin-button"
            className={`w-full min-h-[56px] px-4 rounded-2xl bg-white border-2 text-[#0D0A6E] text-sm font-extrabold flex items-center justify-center gap-3 active:translate-y-[2px] transition-all disabled:opacity-60 ${
              isSignup
                ? 'border-[#EE56CB]/60 hover:border-[#EE56CB] hover:bg-pink-50/40 shadow-[0_5px_0_#EE56CB] active:shadow-[0_3px_0_#EE56CB]'
                : 'border-[#28ACE4]/60 hover:border-[#28ACE4] hover:bg-sky-50/40 shadow-[0_5px_0_#28ACE4] active:shadow-[0_3px_0_#28ACE4]'
            }`}
          >
            <GoogleLogoMark size={20} />
            <span>
              {loading
                ? isAr
                  ? 'جاري المتابعة...'
                  : 'Please wait...'
                : isSignup
                ? isAr
                  ? 'إنشاء حساب جديد بجوجل'
                  : 'Sign up with Google'
                : isAr
                ? 'تسجيل الدخول بحساب جوجل'
                : 'Sign in with Google'}
            </span>
          </button>

          {error && (
            <p role="alert" className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-xl mt-3 text-center">
              {error}
            </p>
          )}
        </div>

        {/* Clean Unboxed Benefits with Subtle Divider */}
        <div className="divide-y divide-slate-100 px-1">
          <div className="flex items-start gap-3.5 pb-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#28ACE4]/12 text-[#28ACE4] flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#0D0A6E]">
                {isAr ? 'حفظ تلقائي لتقدّم طفلك' : 'Automatic Cloud Backup'}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                {isAr
                  ? 'تُحفظ النجوم والكؤوس والمراحل المكتملة تلقائياً فور إنهاء كل تحدٍ.'
                  : 'Stars, trophies, and completed stages sync automatically after every stage.'}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 pt-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#13BF5B]/12 text-[#0C9445] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#0D0A6E]">
                {isAr ? 'تجربة آمنة ومخصصة للأطفال' : 'Private & Kid-Safe'}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                {isAr
                  ? 'بيانات طفلك محمية ومربوطة بحسابك فقط للاستمرار من أي جهاز.'
                  : 'Your child’s learning progress stays private to your Google account.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SetupProps {
  language: AppLanguage;
  initialProfile: ChildProfile | null;
  onBack: () => void;
  onComplete: (profile: ChildProfile) => void;
}

export const SetupScreen: React.FC<SetupProps> = ({
  language,
  initialProfile,
  onBack,
  onComplete,
}) => {
  const isAr = language === 'ar';
  const [avatar, setAvatar] = useState<ChildAvatar>(initialProfile?.avatar ?? 'boy');
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [age, setAge] = useState<number>(initialProfile?.age ?? 5);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateChildProfile({ name, age, avatar });
    if (!result.valid || !result.profile) {
      setError(
        result.error === 'name_required'
          ? isAr
            ? 'اكتب اسم البطل الصغير للمتابعة'
            : 'Please enter the child’s name to continue'
          : isAr
          ? 'اختر عمراً صحيحاً بين 3 و 8 سنوات'
          : 'Please choose an age between 3 and 8'
      );
      return;
    }
    setError(null);
    onComplete(result.profile);
  };

  return (
    <div className="flex flex-1 flex-col bg-white overflow-y-auto no-scrollbar px-6 py-5">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={onBack}
          aria-label={isAr ? 'رجوع' : 'Back'}
          className="min-h-[44px] min-w-[44px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#0D0A6E]"
        >
          {isAr ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
        </button>
        <h1 className="text-base font-extrabold text-[#0D0A6E]">
          {isAr ? 'اختر شخصيتك' : 'Choose Your Character'}
        </h1>
        <div className="w-[44px]" />
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
        {/* Boy / Girl Avatar Picker */}
        <div className="flex items-center justify-center gap-6 my-4">
          {(['girl', 'boy'] as ChildAvatar[]).map((choice) => {
            const selected = avatar === choice;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => setAvatar(choice)}
                aria-pressed={selected}
                aria-label={
                  choice === 'girl'
                    ? isAr
                      ? 'اختيار شخصية فتاة'
                      : 'Select girl avatar'
                    : isAr
                    ? 'اختيار شخصية ولد'
                    : 'Select boy avatar'
                }
                className={`p-2.5 rounded-full transition-all border-4 ${
                  selected
                    ? choice === 'girl'
                      ? 'border-[#EE56CB] scale-105 bg-pink-50'
                      : 'border-[#F46C0D] scale-105 bg-orange-50'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <ChildAvatarArt avatar={choice} size={82} />
                <span className="block text-xs font-bold text-[#0D0A6E] mt-1">
                  {choice === 'girl' ? (isAr ? 'بنت' : 'Girl') : isAr ? 'ولد' : 'Boy'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Name input */}
        <div className="mt-5">
          <label htmlFor="child-name-input" className="block text-center text-sm font-bold text-[#0D0A6E] mb-2">
            {isAr ? 'اسم الطفل' : 'Child’s Name'}
          </label>
          <input
            id="child-name-input"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder={isAr ? 'مثال: سارة أو عمر' : 'e.g. Sara or Omar'}
            maxLength={24}
            className="w-full min-h-[50px] px-4 rounded-2xl border-2 border-slate-200 focus:border-[#28ACE4] focus:outline-none text-center text-base font-bold text-[#0D0A6E] bg-[#F8FAFF]"
          />
          {error && (
            <p role="alert" className="mt-2 text-center text-xs font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        {/* Age Selector Row (exact orange active button style from reference!) */}
        <div className="mt-7">
          <p className="text-center text-sm font-bold text-[#0D0A6E] mb-3">
            {isAr ? 'العمر (بالسنوات)' : 'Age (Years)'}
          </p>
          <div className="grid grid-cols-6 gap-2" role="group" aria-label={isAr ? 'اختيار العمر' : 'Select age'}>
            {AGE_OPTIONS.map((yr) => {
              const selected = age === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setAge(yr)}
                  aria-pressed={selected}
                  className={`min-h-[48px] rounded-2xl text-base font-extrabold tabular-nums transition-all ${
                    selected
                      ? 'bg-[#F46C0D] text-white shadow-[0_4px_0_#C95200] -translate-y-0.5'
                      : 'bg-slate-100 text-[#0D0A6E] hover:bg-slate-200'
                  }`}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-8 pb-2">
          <button
            type="submit"
            className="w-full min-h-[52px] rounded-2xl bg-[#28ACE4] hover:bg-[#1e98cd] text-white text-base font-bold shadow-[0_5px_0_#1587BC] active:translate-y-[2px] active:shadow-[0_3px_0_#1587BC] transition-all"
          >
            {isAr ? 'متابعة إلى الكواكب' : 'Continue to Planets'}
          </button>
        </div>
      </form>
    </div>
  );
};
