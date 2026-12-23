import { Calendar, Heart, Home, Search, User } from 'lucide-react';
import { Screen } from '../types';
import { Translations } from '../data/translations';

interface BottomNavProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  t: Translations;
}

export function BottomNav({ activeScreen, onNavigate, t }: BottomNavProps) {
  const items: { id: Screen; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'search', label: t.navSearch, icon: Search },
    { id: 'bookings', label: t.navBookings, icon: Calendar },
    { id: 'favourites', label: t.navFavourites, icon: Heart },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#1B1B1B]/95 backdrop-blur-md border-t border-[#313030] px-2 py-1.5 grid grid-cols-5 items-center"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          activeScreen === item.id ||
          ((activeScreen === 'salon-details' || activeScreen === 'book') &&
            item.id === 'search');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[46px] transition-colors cursor-pointer ${
              isActive ? 'text-[#C9A45C]' : 'text-[#B5B5B5] hover:text-white'
            }`}
          >
            <Icon
              className="w-[20px] h-[20px]"
              strokeWidth={isActive ? 2.25 : 1.85}
              fill={isActive && (item.id === 'favourites' || item.id === 'home') ? 'currentColor' : 'none'}
            />
            <span className="text-[11px] font-medium leading-tight whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
