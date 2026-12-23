import { useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  Clock,
  Heart,
  MapPin,
  Phone,
  Plus,
  Share2,
  Star,
} from 'lucide-react';
import { Barber, Language, Salon, SalonReview, ServiceCategory } from '../types';
import { Translations } from '../data/translations';
import { SmartImage } from '../components/SmartImage';

interface SalonDetailsViewProps {
  salon: Salon;
  barbers: Barber[];
  reviews: SalonReview[];
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
  isFavourite: boolean;
  onToggleFavourite: (salonId: string) => void;
  favouriteBarbers: string[];
  onToggleFavouriteBarber: (barberId: string) => void;
  onBack: () => void;
  onProceedToBook: (barberId?: string | null) => void;
  onShare: (text: string) => void;
  language: Language;
  t: Translations;
}

export function SalonDetailsView({
  salon,
  barbers,
  reviews,
  selectedServiceIds,
  onToggleService,
  isFavourite,
  onToggleFavourite,
  favouriteBarbers,
  onToggleFavouriteBarber,
  onBack,
  onProceedToBook,
  onShare,
  language,
  t,
}: SalonDetailsViewProps) {
  const [activeTab, setActiveTab] = useState<'services' | 'barbers' | 'reviews' | 'about'>(
    'services'
  );
  const [serviceFilter, setServiceFilter] = useState<ServiceCategory | 'all'>('all');

  const salonBarbers = barbers.filter((b) => b.salonId === salon.id);
  const salonReviews = reviews.filter((r) => r.salonId === salon.id);
  const filteredServices =
    serviceFilter === 'all'
      ? salon.services
      : salon.services.filter((s) => s.category === serviceFilter);

  const selectedServices = salon.services.filter((s) => selectedServiceIds.includes(s.id));
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-5 pb-36 md:pb-24">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#1B1B1B] border border-[#313030] text-[14px] font-medium text-white hover:border-[#C9A45C] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShare(`${salon.name} — ${salon.area}, Narmadapuram`)}
            aria-label={t.share}
            className="w-10 h-10 rounded-full bg-[#1B1B1B] border border-[#313030] text-white hover:border-[#C9A45C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Share2 className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(salon.id)}
            aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            className={`w-10 h-10 rounded-full bg-[#1B1B1B] border border-[#313030] flex items-center justify-center transition-colors cursor-pointer ${
              isFavourite ? 'text-[#C9A45C] border-[#C9A45C]/60' : 'text-white hover:border-[#C9A45C]'
            }`}
          >
            <Heart className="w-[18px] h-[18px]" fill={isFavourite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Hero Photo + Salon Summary */}
      <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] overflow-hidden grid grid-cols-1 md:grid-cols-5 items-stretch">
        <div className="relative h-56 md:h-auto md:col-span-2 bg-[#161616]">
          <SmartImage
            src={salon.image}
            alt={salon.name}
            fallbackLabel={salon.name}
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-[#003822] text-[#86F9BC] text-[12px] font-semibold">
            {salon.isOpen ? t.openNow : t.closed}
          </span>
        </div>

        <div className="p-5 md:col-span-3 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-[22px] sm:text-[26px] leading-tight font-bold text-white">
                  {salon.name}
                </h1>
                {salon.verified && (
                  <BadgeCheck className="w-5 h-5 text-[#C9A45C] shrink-0" />
                )}
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#242424] text-[13px] font-semibold text-[#C9A45C] tabular-nums shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#C9A45C]" />
                {salon.rating.toFixed(1)}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-[13px] text-[#B5B5B5]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#C9A45C] shrink-0 mt-0.5" />
                <span>{salon.address}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <Clock className="w-4 h-4 text-[#C9A45C] shrink-0" />
                <span>
                  {salon.hours} · {salon.distanceKm.toFixed(1)} km {t.away} · {salon.reviewCount}{' '}
                  {t.reviews.toLowerCase()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#313030]">
            <a
              href={`tel:${salon.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-[13px] font-semibold text-white transition-colors"
            >
              <Phone className="w-4 h-4 text-[#C9A45C]" />
              <span>{t.call}</span>
            </a>
            <div className="text-[12px] text-[#B5B5B5]">
              {salon.amenities.join(' · ')}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1B1B1B] border border-[#313030] overflow-x-auto no-scrollbar">
        {(['services', 'barbers', 'reviews', 'about'] as const).map((tab) => {
          const labels = {
            services: `${t.services} (${salon.services.length})`,
            barbers: `${t.barbers} (${salonBarbers.length})`,
            reviews: `${t.reviews} (${salonReviews.length})`,
            about: t.about,
          };
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-h-[40px] px-3 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#C9A45C] text-[#261900]'
                  : 'text-[#B5B5B5] hover:text-white'
              }`}
            >
              {labels[tab]}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'services' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['all', 'haircut', 'beard', 'facial', 'massage'] as const).map((cat) => {
              const catLabels = {
                all: t.all,
                haircut: t.haircut,
                beard: t.beard,
                facial: t.facial,
                massage: t.massage,
              };
              const active = serviceFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setServiceFilter(cat)}
                  className={`min-h-[36px] px-3.5 rounded-xl text-[12px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#412D00] border-[#C9A45C] text-[#FFDEA4]'
                      : 'bg-[#1B1B1B] border-[#313030] text-[#B5B5B5] hover:text-white'
                  }`}
                >
                  {catLabels[cat]}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredServices.map((service) => {
              const isSelected = selectedServiceIds.includes(service.id);
              return (
                <div
                  key={service.id}
                  className={`p-4 rounded-2xl border flex items-start justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-[#242424] border-[#C9A45C]'
                      : 'bg-[#1B1B1B] border-[#313030] hover:border-[#474646]'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[15px] font-semibold text-white">
                      {language === 'hi' ? service.nameHi : service.name}
                    </h3>
                    <p className="text-[12px] text-[#B5B5B5] mt-1 leading-relaxed">
                      {language === 'hi' ? service.descriptionHi : service.description}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2 text-[13px] tabular-nums">
                      <span className="font-semibold text-[#C9A45C]">₹{service.price}</span>
                      <span className="text-[#474646]">·</span>
                      <span className="text-[#B5B5B5]">
                        {service.durationMin} {t.min}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleService(service.id)}
                    className={`inline-flex items-center gap-1 min-h-[40px] px-3.5 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9A45C] text-[#261900]'
                        : 'bg-[#242424] border border-[#474646] text-white hover:border-[#C9A45C]'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        {t.added}
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        {t.add}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'barbers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {salonBarbers.map((barber) => {
            const fav = favouriteBarbers.includes(barber.id);
            return (
              <div
                key={barber.id}
                className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#313030] flex items-center gap-3.5"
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
                    <h3 className="text-[15px] font-semibold text-white truncate">
                      {barber.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onToggleFavouriteBarber(barber.id)}
                      aria-label={fav ? 'Remove barber favourite' : 'Save barber'}
                      className={`p-1.5 rounded-full cursor-pointer ${
                        fav ? 'text-[#C9A45C]' : 'text-[#B5B5B5] hover:text-[#C9A45C]'
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="text-[12px] text-[#B5B5B5]">
                    {language === 'hi' ? barber.roleHi : barber.role} · {barber.experienceYears} yrs
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C9A45C] tabular-nums">
                      <Star className="w-3 h-3 fill-[#C9A45C]" />
                      {barber.rating.toFixed(1)} ({barber.reviewCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => onProceedToBook(barber.id)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-[12px] font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      {t.bookNow}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="flex flex-col gap-3">
          {salonReviews.map((review) => (
            <div
              key={review.id}
              className="p-4 rounded-2xl bg-[#1B1B1B] border border-[#313030] flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[14px] font-semibold text-white">{review.author}</h3>
                  <p className="text-[12px] text-[#B5B5B5]">
                    {review.service} · {review.date}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#C9A45C] tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[#C9A45C]" />
                  {review.rating.toFixed(1)}
                </span>
              </div>
              <p className="text-[13px] text-[#E5E5E5] leading-relaxed">{review.comment}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="p-5 rounded-2xl bg-[#1B1B1B] border border-[#313030] flex flex-col gap-4">
          <p className="text-[14px] text-[#E5E5E5] leading-relaxed">
            {language === 'hi' ? salon.aboutHi : salon.about}
          </p>
          <div className="pt-3 border-t border-[#313030] flex flex-col gap-1.5 text-[13px] text-[#B5B5B5]">
            <span className="font-semibold text-white">Hours</span>
            <span>{salon.hours} (Monday – Sunday)</span>
            <span className="font-semibold text-white mt-2">Phone</span>
            <span className="tabular-nums">{salon.phone}</span>
          </div>
        </div>
      )}

      {/* Sticky Booking Summary Bar */}
      <div className="fixed bottom-[64px] md:bottom-0 left-0 right-0 z-30 bg-[#1B1B1B]/95 backdrop-blur-md border-t border-[#313030] px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[12px] text-[#B5B5B5] tabular-nums">
              {selectedServices.length === 0
                ? 'Select a service to continue'
                : `${selectedServices.length} ${t.services} · ${totalDuration} ${t.min}`}
            </span>
            <span className="text-[18px] font-bold text-white tabular-nums">
              ₹{subtotal}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onProceedToBook(null)}
            className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.continueToBook}
          </button>
        </div>
      </div>
    </div>
  );
}
