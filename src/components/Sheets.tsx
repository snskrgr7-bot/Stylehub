import { Check, CheckCircle2, MapPin, Tag, Calendar, Bell, X } from 'lucide-react';
import { AppNotification, Language, LocationOption } from '../types';
import { Translations } from '../data/translations';

interface LocationSheetProps {
  open: boolean;
  onClose: () => void;
  locations: LocationOption[];
  selectedId: string;
  onSelect: (loc: LocationOption) => void;
  language: Language;
  t: Translations;
}

export function LocationSheet({
  open,
  onClose,
  locations,
  selectedId,
  onSelect,
  language,
  t,
}: LocationSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1B1B1B] border border-[#313030] rounded-t-3xl sm:rounded-2xl p-5 flex flex-col gap-4 animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t.selectLocation}
      >
        <div className="w-10 h-1 rounded-full bg-[#474646] mx-auto sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold text-white">{t.selectLocation}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#242424] flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {locations.map((loc) => {
            const active = loc.id === selectedId;
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => {
                  onSelect(loc);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#412D00]/45 border-[#C9A45C]'
                    : 'bg-[#161616] border-[#313030] hover:border-[#474646]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    active
                      ? 'bg-[#C9A45C] text-[#261900]'
                      : 'bg-[#242424] text-[#C9A45C]'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold text-white truncate">
                    {language === 'hi' ? loc.labelHi : loc.label}
                  </div>
                  <div className="text-[12px] text-[#B5B5B5] truncate">
                    {language === 'hi' ? loc.landmarkHi : loc.landmark}
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-[#C9A45C] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface NotificationsSheetProps {
  open: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  language: Language;
  t: Translations;
}

export function NotificationsSheet({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  language,
  t,
}: NotificationsSheetProps) {
  if (!open) return null;

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#1B1B1B] border border-[#313030] rounded-t-3xl sm:rounded-2xl p-5 flex flex-col gap-4 max-h-[80vh] animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t.notifications}
      >
        <div className="w-10 h-1 rounded-full bg-[#474646] mx-auto sm:hidden" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] font-semibold text-white">{t.notifications}</h2>
          <div className="flex items-center gap-2">
            {hasUnread && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-[12px] font-semibold text-[#C9A45C] hover:text-[#E8C176] cursor-pointer whitespace-nowrap"
              >
                {t.markAllRead}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full bg-[#242424] flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 overflow-y-auto no-scrollbar">
          {notifications.length === 0 ? (
            <div className="py-10 flex flex-col items-center text-center gap-2 text-[#B5B5B5]">
              <Bell className="w-7 h-7 text-[#474646]" />
              <p className="text-sm">{t.noNotifications}</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border flex gap-3 items-start ${
                  n.read
                    ? 'bg-[#161616] border-[#313030]'
                    : 'bg-[#242424] border-[#C9A45C]/50'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-[#412D00] text-[#C9A45C] flex items-center justify-center shrink-0 mt-0.5">
                  {n.type === 'offer' ? (
                    <Tag className="w-4 h-4" />
                  ) : (
                    <Calendar className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-white">
                      {language === 'hi' ? n.titleHi : n.title}
                    </h3>
                    <span className="text-[11px] text-[#B5B5B5] whitespace-nowrap shrink-0">
                      {n.time}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#B5B5B5] mt-0.5 leading-snug">
                    {language === 'hi' ? n.bodyHi : n.body}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;
  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#242424] border border-[#C9A45C]/60 text-white text-[13px] font-medium shadow-xl flex items-center gap-2 whitespace-nowrap animate-sheet-up">
      <CheckCircle2 className="w-4 h-4 text-[#C9A45C] shrink-0" />
      <span>{message}</span>
    </div>
  );
}
