import React from 'react';
import { Gamepad2, Globe, Trophy, User } from 'lucide-react';
import { AppLanguage, ScreenId } from '../types/madar';

interface BottomNavProps {
  currentScreen: ScreenId;
  language: AppLanguage;
  onNavigate: (screen: ScreenId) => void;
  darkSurface?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  language,
  onNavigate,
  darkSurface = false,
}) => {
  const isAr = language === 'ar';
  const items: Array<{
    id: ScreenId;
    labelAr: string;
    labelEn: string;
    activeColor: string;
    Icon: typeof Globe;
  }> = [
    { id: 'home', labelAr: 'الكواكب', labelEn: 'Planets', activeColor: '#13BF5B', Icon: Globe },
    { id: 'categories', labelAr: 'الألعاب', labelEn: 'Games', activeColor: '#28ACE4', Icon: Gamepad2 },
    { id: 'rewards', labelAr: 'جوائزي', labelEn: 'Rewards', activeColor: '#EE56CB', Icon: Trophy },
    { id: 'profile', labelAr: 'ملفي', labelEn: 'Profile', activeColor: '#F46C0D', Icon: User },
  ];

  const isActive = (id: ScreenId) => {
    if (id === 'home') return currentScreen === 'home' || currentScreen === 'world';
    if (id === 'categories') return currentScreen === 'categories' || currentScreen === 'game';
    return currentScreen === id;
  };

  return (
    <nav
      aria-label={isAr ? 'التنقل الرئيسي' : 'Main navigation'}
      className={`shrink-0 grid grid-cols-4 gap-1 px-3 py-2 border-t ${
        darkSurface
          ? 'bg-[#090858]/95 border-white/10 text-white/75'
          : 'bg-white border-slate-100 text-slate-500'
      }`}
    >
      {items.map(({ id, labelAr, labelEn, activeColor, Icon }) => {
        const active = isActive(id);
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={active ? 'page' : undefined}
            className={`min-h-[48px] flex flex-col items-center justify-center rounded-2xl transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#28ACE4] ${
              active ? 'font-bold' : 'font-medium hover:opacity-90'
            }`}
            style={{
              backgroundColor: active ? activeColor : 'transparent',
              color: active ? '#FFFFFF' : undefined,
            }}
          >
            <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2} />
            <span className="text-[11px] leading-tight mt-0.5 whitespace-nowrap">
              {isAr ? labelAr : labelEn}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
