import { Bell, ChevronDown, MapPin, Scissors, Search, SlidersHorizontal } from 'lucide-react';
import { Language, LocationOption, Screen } from '../types';
import { Translations } from '../data/translations';
import { SmartImage } from './SmartImage';

interface HeaderProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  language: Language;
  onToggleLanguage: () => void;
  t: Translations;
  location: LocationOption;
  onOpenLocation: () => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  avatarUrl: string;
  customerName: string;
  showSearchTrigger?: boolean;
  onOpenSearch?: () => void;
}

export function Header({
  activeScreen,
  onNavigate,
  language,
  onToggleLanguage,
  t,
  location,
  onOpenLocation,
  unreadCount,
  onOpenNotifications,
  avatarUrl,
  customerName,
  showSearchTrigger = true,
  onOpenSearch,
}: HeaderProps) {
  const navItems: { id: Screen; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'search', label: t.navSearch },
    { id: 'bookings', label: t.navBookings },
    { id: 'favourites', label: t.navFavourites },
    { id: 'profile', label: t.navProfile },
  ];

  const locationText = language === 'hi' ? location.labelHi : location.label;

  return (
    <header className="sticky top-0 z-30 bg-[#111111]/95 backdrop-blur-md border-b border-[#313030]">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          {/* Brand + Location */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-9 h-9 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              aria-label="StyleHub Home"
            >
              <Scissors className="w-[18px] h-[18px] text-[#261900]" strokeWidth={2.2} />
            </button>
            <div className="flex flex-col min-w-0">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="text-left text-[16px] leading-[20px] font-semibold text-white tracking-tight whitespace-nowrap cursor-pointer"
              >
                StyleHub
              </button>
              <button
                type="button"
                onClick={onOpenLocation}
                className="flex items-center gap-1 text-left group cursor-pointer max-w-[210px] sm:max-w-[260px]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#C9A45C] shrink-0" />
                <span className="text-[12px] leading-[16px] text-[#B5B5B5] group-hover:text-white transition-colors truncate">
                  {locationText}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#B5B5B5] shrink-0" />
              </button>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Desktop Navigation"
            className="hidden md:flex items-center gap-6 shrink-0"
          >
            {navItems.map((item) => {
              const isActive =
                activeScreen === item.id ||
                ((activeScreen === 'salon-details' || activeScreen === 'book') &&
                  item.id === 'search');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#C9A45C]'
                      : 'text-[#B5B5B5] hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C9A45C] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Language Switcher + Notifications + Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="min-h-[36px] px-2.5 rounded-full bg-[#242424] border border-[#313030] text-white text-[12px] font-medium hover:border-[#C9A45C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch language between English and Hindi"
            >
              {t.langToggle}
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={t.notifications}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#242424] border border-[#313030] text-white hover:border-[#C9A45C] transition-colors cursor-pointer shrink-0"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span
                  className="w-2 h-2 rounded-full bg-[#C9A45C] absolute top-2.5 right-2.5"
                  aria-label={`${unreadCount} unread notifications`}
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label={customerName}
              className="w-10 h-10 rounded-full overflow-hidden border border-[#C9A45C] hover:border-[#E8C176] transition-colors shrink-0 cursor-pointer"
            >
              <SmartImage
                src={avatarUrl}
                alt={customerName}
                fallbackType="avatar"
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>

        {/* Search Trigger Bar (Mobile Home matching Stitch design) */}
        {showSearchTrigger && activeScreen === 'home' && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] transition-colors text-left cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] text-[#B5B5B5] shrink-0" />
            <span className="text-[14px] text-[#B5B5B5] flex-1 truncate">
              {t.searchPlaceholder}
            </span>
            <SlidersHorizontal className="w-[18px] h-[18px] text-[#C9A45C] shrink-0" />
          </button>
        )}
      </div>
    </header>
  );
}
