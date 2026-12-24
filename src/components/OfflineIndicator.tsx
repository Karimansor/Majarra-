import React from 'react';
import { WifiOff } from 'lucide-react';
import { AppLanguage } from '../types/madar';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC<{ language: AppLanguage }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  const isAr = language === 'ar';

  if (isOnline) return null;

  return (
    <div
      role="status"
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-2xl bg-[#F46C0D] px-3.5 py-2 text-xs font-bold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {isAr
          ? 'وضع عدم الاتصال — يتم استخدام النسخة المحفوظة'
          : 'Offline Mode — Using cached app data'}
      </span>
    </div>
  );
};
