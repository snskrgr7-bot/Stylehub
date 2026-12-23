import { Heart, Star } from 'lucide-react';
import { Barber, Language, Salon } from '../types';
import { Translations } from '../data/translations';
import { SalonCard } from '../components/SalonCard';
import { SmartImage } from '../components/SmartImage';

interface FavouritesViewProps {
  salons: Salon[];
  barbers: Barber[];
  favouriteSalons: string[];
  favouriteBarbers: string[];
  onToggleFavouriteSalon: (salonId: string) => void;
  onToggleFavouriteBarber: (barberId: string) => void;
  onViewSalon: (salonId: string) => void;
  onBookBarber: (barber: Barber) => void;
  onExplore: () => void;
  language: Language;
  t: Translations;
}

export function FavouritesView({
  salons,
  barbers,
  favouriteSalons,
  favouriteBarbers,
  onToggleFavouriteSalon,
  onToggleFavouriteBarber,
  onViewSalon,
  onBookBarber,
  onExplore,
  language,
  t,
}: FavouritesViewProps) {
  const savedSalons = salons.filter((s) => favouriteSalons.includes(s.id));
  const savedBarbers = barbers.filter((b) => favouriteBarbers.includes(b.id));
  const isEmpty = savedSalons.length === 0 && savedBarbers.length === 0;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-6">
      <h1 className="text-[22px] font-bold text-white">{t.navFavourites}</h1>

      {isEmpty ? (
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] py-16 px-6 flex flex-col items-center text-center gap-3">
          <Heart className="w-9 h-9 text-[#474646]" />
          <h2 className="text-[18px] font-semibold text-white">{t.emptyFavouritesTitle}</h2>
          <p className="text-[14px] text-[#B5B5B5] max-w-sm">{t.emptyFavouritesDesc}</p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-2 min-h-[44px] px-5 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
          >
            {t.exploreSalons}
          </button>
        </div>
      ) : (
        <>
          {savedSalons.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[17px] font-semibold text-white">
                {t.savedSalons} ({savedSalons.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedSalons.map((salon) => (
                  <SalonCard
                    key={salon.id}
                    salon={salon}
                    isFavourite={true}
                    onToggleFavourite={onToggleFavouriteSalon}
                    onViewDetails={onViewSalon}
                    primaryCta={true}
                    language={language}
                    t={t}
                  />
                ))}
              </div>
            </section>
          )}

          {savedBarbers.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[17px] font-semibold text-white">
                {t.savedBarbers} ({savedBarbers.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedBarbers.map((barber) => (
                  <div
                    key={barber.id}
                    className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex items-center gap-3.5"
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden border border-[#C9A45C] shrink-0">
                      <SmartImage
                        src={barber.avatar}
                        alt={barber.name}
                        fallbackType="avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[15px] font-semibold text-white truncate">
                          {barber.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleFavouriteBarber(barber.id)}
                          aria-label={`Remove ${barber.name} from favourites`}
                          className="text-[#C9A45C] p-1 cursor-pointer"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>
                      <p className="text-[12px] text-[#B5B5B5] truncate">
                        {language === 'hi' ? barber.roleHi : barber.role}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C9A45C] tabular-nums">
                          <Star className="w-3 h-3 fill-[#C9A45C]" />
                          {barber.rating.toFixed(1)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onBookBarber(barber)}
                          className="text-[12px] font-semibold text-[#C9A45C] hover:text-[#E8C176] cursor-pointer"
                        >
                          {t.bookNow} →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
