import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { AppLanguage } from '../types/madar';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  language: AppLanguage;
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'compact',
}) => {
  const isAr = language === 'ar';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  // In compact header/banner mode, only surface automatically when the browser prompt is ready or on iOS
  if (variant === 'compact' && !isInstallable && !isIOS) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'card' ? (
        <button
          type="button"
          onClick={handleClick}
          data-testid="pwa-install-card-button"
          className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#0D0A6E] hover:bg-[#1c198d] text-white flex items-center justify-between shadow-[0_4px_0_#070548] active:translate-y-[1px] transition-all"
        >
          <span className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[#FACC13]" />
            </span>
            <span className={isAr ? 'text-right' : 'text-left'}>
              <span className="block text-xs font-extrabold">
                {isAr ? 'تثبيت التطبيق على الهاتف' : 'Install App on Phone'}
              </span>
              <span className="block text-[10px] text-white/75 font-medium">
                {isInstallable
                  ? isAr
                    ? 'تثبيت مباشر بضغطة واحدة واللعب بدون متصفح'
                    : 'One-tap install for full-screen standalone play'
                  : isAr
                  ? 'يعمل كتطبيق أندرويد أو آيفون مستقل'
                  : 'Run full-screen from your home screen'}
              </span>
            </span>
          </span>
          <Download className="w-4 h-4 text-[#28ACE4] shrink-0" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          data-testid="pwa-install-button"
          className="min-h-[40px] px-3 rounded-full bg-[#28ACE4] hover:bg-[#1e98cd] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_2px_0_#1587BC] whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isAr ? 'تثبيت التطبيق' : 'Install App'}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'تثبيت تطبيق مجرة' : 'Install Majarra App'}
        >
          <div
            dir={isAr ? 'rtl' : 'ltr'}
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-slate-200 text-[#0D0A6E]"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold">
                {isIOS
                  ? isAr
                    ? 'التثبيت على آيفون / آيباد'
                    : 'Install on iPhone / iPad'
                  : isAr
                  ? 'تثبيت تطبيق مجرة على أندرويد'
                  : 'Install Majarra on Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="min-h-[36px] min-w-[36px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
                <li>
                  {isAr
                    ? 'اضغط على زر المشاركة (Share) في شريط متصفح Safari.'
                    : 'Tap the Share button in the Safari toolbar.'}
                </li>
                <li>
                  {isAr
                    ? 'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen) ثم اضغط إضافة.'
                    : 'Scroll down, tap Add to Home Screen, then tap Add.'}
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
                <li>
                  {isAr
                    ? 'افتح رابط التطبيق في متصفح Chrome على هاتف أندرويد.'
                    : 'Open the app link in Google Chrome on your Android phone.'}
                </li>
                <li>
                  {isAr
                    ? 'اضغط على قائمة المتصفح (⋮) أعلى الشاشة ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'
                    : 'Tap the browser menu (⋮) and choose Install app or Add to Home screen.'}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full min-h-[44px] rounded-2xl bg-[#28ACE4] hover:bg-[#1e98cd] text-white text-xs font-extrabold shadow-[0_3px_0_#1587BC]"
            >
              {isAr ? 'حسناً' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
