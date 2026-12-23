import { Leaf, Scissors, Sparkles, UserCheck, Star } from 'lucide-react';
import {
  Barber,
  Language,
  PopularHaircut,
  Salon,
  ServiceCategory,
} from '../types';
import { Translations } from '../data/translations';
import { IMAGES } from '../data/catalog';
import { SmartImage } from './../components/SmartImage';
import { SalonCard } from './../components/SalonCard';

interface HomeViewProps {
  language: Language;
  t: Translations;
  salons: Salon[];
  popularHaircuts: PopularHaircut[];
  barbers: Barber[];
  favouriteSalons: string[];
  onToggleFavouriteSalon: (salonId: string) => void;
  onSelectCategory: (category: ServiceCategory) => void;
  onOpenSearch: (mapMode?: boolean) => void;
  onViewSalon: (salonId: string, preselectServiceId?: string, promoCode?: string) => void;
  onBookBarber: (barber: Barber) => void;
  onCopyPromo: (code: string) => void;
}

export function HomeView({
  language,
  t,
  salons,
  popularHaircuts,
  barbers,
  favouriteSalons,
  onToggleFavouriteSalon,
  onSelectCategory,
  onOpenSearch,
  onViewSalon,
  onBookBarber,
  onCopyPromo,
}: HomeViewProps) {
  const serviceTiles: { id: ServiceCategory; label: string; icon: typeof Scissors }[] = [
    { id: 'haircut', label: t.haircut, icon: Scissors },
    { id: 'beard', label: t.beard, icon: UserCheck },
    { id: 'facial', label: t.facial, icon: Sparkles },
    { id: 'massage', label: t.massage, icon: Leaf },
  ];

  const featuredBarbers = barbers.slice(0, 2);
  const desktopExtraBarbers = barbers.slice(0, 4);
  const recentSalon = salons.find((s) => s.id === 'sadar-heritage') || salons[0];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-7">
      {/* Promotional Banner */}
      <section aria-label="Special Promotion">
        <div
          onClick={() => onViewSalon('royal-crown', undefined, 'NARMADA20')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onViewSalon('royal-crown', undefined, 'NARMADA20');
            }
          }}
          className="relative block rounded-2xl overflow-hidden border border-[#313030] hover:border-[#C9A45C]/70 transition-colors bg-[#1B1B1B] cursor-pointer group"
        >
          <SmartImage
            src={IMAGES.promoBanner}
            alt="Master barber crafting a sharp skin fade"
            className="w-full h-44 sm:h-52 md:h-60 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/85 to-[#111111]/10 p-4 sm:p-6 md:p-8 flex flex-col justify-between">
            <span className="self-start px-2.5 py-1 rounded-full bg-[#C9A45C] text-[#261900] text-[11px] sm:text-[12px] font-semibold tracking-wide">
              {t.heroBadge}
            </span>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1 max-w-[260px] sm:max-w-md">
                <h1 className="text-[20px] sm:text-[26px] md:text-[32px] leading-[26px] sm:leading-[32px] md:leading-[38px] font-semibold md:font-bold text-white text-balance tracking-tight">
                  {t.heroTitle}
                </h1>
                <p className="text-[12px] sm:text-[14px] text-[#B5B5B5]">
                  {t.heroSubtitlePrefix}{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopyPromo('NARMADA20');
                    }}
                    className="font-mono text-[#C9A45C] hover:text-[#E8C176] underline underline-offset-2 cursor-pointer"
                  >
                    NARMADA20
                  </button>{' '}
                  · {t.heroSubtitleSuffix}
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold group-hover:bg-[#E8C176] transition-colors whitespace-nowrap shrink-0">
                {t.bookNow}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold text-white">{t.popularServices}</h2>
          <button
            type="button"
            onClick={() => onOpenSearch(false)}
            className="text-[13px] font-semibold text-[#C9A45C] hover:text-[#E8C176] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.seeAll}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {serviceTiles.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectCategory(id)}
              className="flex flex-col sm:flex-row sm:justify-center items-center gap-2 sm:gap-3 p-3 sm:py-4 rounded-xl bg-[#1B1B1B] border border-[#313030] hover:border-[#C9A45C] transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-[#412D00] flex items-center justify-center text-[#C9A45C] shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[12px] sm:text-[14px] font-medium text-white text-center">
                {label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Nearby Salons */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold text-white">{t.nearbySalons}</h2>
          <button
            type="button"
            onClick={() => onOpenSearch(true)}
            className="text-[13px] font-semibold text-[#C9A45C] hover:text-[#E8C176] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.mapView}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {salons.map((salon, index) => (
            <div key={salon.id} className={index === 2 ? 'hidden lg:block' : 'block'}>
              <SalonCard
                salon={salon}
                isFavourite={favouriteSalons.includes(salon.id)}
                onToggleFavourite={onToggleFavouriteSalon}
                onViewDetails={(id) => onViewSalon(id)}
                primaryCta={index === 0}
                language={language}
                t={t}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Popular Haircuts & Top Rated Barbers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Popular Haircuts */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-white">{t.popularHaircuts}</h2>
            <span className="text-[12px] font-medium text-[#B5B5B5]">{t.trendingInMp}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {popularHaircuts.map((cut) => (
              <button
                key={cut.id}
                type="button"
                onClick={() => onViewSalon(cut.salonId, cut.serviceId)}
                className="rounded-2xl bg-[#1B1B1B] border border-[#313030] hover:border-[#C9A45C] transition-colors overflow-hidden flex flex-col text-left cursor-pointer group"
              >
                <div className="w-full h-36 sm:h-40 overflow-hidden bg-[#161616]">
                  <SmartImage
                    src={cut.image}
                    alt={cut.name}
                    fallbackType="haircut"
                    fallbackLabel={cut.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3 sm:p-3.5 flex flex-col gap-0.5">
                  <span className="text-[15px] sm:text-[16px] font-semibold text-white truncate">
                    {language === 'hi' ? cut.nameHi : cut.name}
                  </span>
                  <span className="text-[12px] text-[#C9A45C] tabular-nums">
                    {t.from} ₹{cut.price} · {cut.durationMin} {t.min}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Top Rated Barbers */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-white">{t.topRatedBarbers}</h2>
            <button
              type="button"
              onClick={() => onBookBarber(featuredBarbers[0])}
              className="text-[13px] font-semibold text-[#C9A45C] hover:text-[#E8C176] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.bookNow}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {(desktopExtraBarbers).map((barber, idx) => (
              <button
                key={barber.id}
                type="button"
                onClick={() => onBookBarber(barber)}
                className={`rounded-2xl bg-[#1B1B1B] border border-[#313030] p-3 sm:p-3.5 items-center gap-3 hover:border-[#C9A45C] transition-colors text-left cursor-pointer ${
                  idx >= 2 ? 'hidden lg:flex' : 'flex'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full overflow-hidden shrink-0 border ${
                    idx === 0 ? 'border-[#C9A45C]' : 'border-[#313030]'
                  }`}
                >
                  <SmartImage
                    src={barber.avatar}
                    alt={barber.name}
                    fallbackType="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex flex-col">
                  <span className="text-[14px] font-semibold text-white truncate">
                    {barber.name}
                  </span>
                  <span className="text-[12px] text-[#B5B5B5] truncate">
                    {language === 'hi' ? barber.roleHi : barber.role}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#C9A45C] tabular-nums mt-0.5">
                    <Star className="w-3 h-3 fill-[#C9A45C] text-[#C9A45C]" />
                    {barber.rating.toFixed(1)} ({barber.reviewCount})
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Recently Visited */}
      {recentSalon && (
        <section className="flex flex-col gap-3">
          <h2 className="text-[18px] font-semibold text-white">{t.recentlyVisited}</h2>
          <button
            type="button"
            onClick={() => onViewSalon(recentSalon.id, 'sh-combo')}
            className="w-full rounded-2xl bg-[#1B1B1B] border border-[#313030] p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 hover:border-[#C9A45C] transition-colors text-left cursor-pointer"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#161616]">
              <SmartImage
                src={recentSalon.image}
                alt={recentSalon.name}
                fallbackLabel={recentSalon.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <h3 className="text-[16px] font-semibold text-white truncate">
                {recentSalon.name}
              </h3>
              <p className="text-[12px] sm:text-[13px] text-[#B5B5B5] truncate">
                {language === 'hi' ? recentSalon.areaHi : recentSalon.area} · {t.lastVisit}
              </p>
              <span className="text-[12px] sm:text-[13px] font-semibold text-[#C9A45C] mt-0.5">
                {t.repeatService}
              </span>
            </div>
          </button>
        </section>
      )}
    </div>
  );
}
