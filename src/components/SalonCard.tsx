import { BadgeCheck, Heart, Star } from 'lucide-react';
import { Language, Salon } from '../types';
import { Translations } from '../data/translations';
import { SmartImage } from './SmartImage';

interface SalonCardProps {
  salon: Salon;
  isFavourite: boolean;
  onToggleFavourite: (salonId: string) => void;
  onViewDetails: (salonId: string) => void;
  primaryCta?: boolean;
  language: Language;
  t: Translations;
}

export function SalonCard({
  salon,
  isFavourite,
  onToggleFavourite,
  onViewDetails,
  primaryCta = false,
  language,
  t,
}: SalonCardProps) {
  const area = language === 'hi' ? salon.areaHi : salon.area;

  return (
    <article className="rounded-2xl bg-[#1B1B1B] border border-[#313030] hover:border-[#474646] transition-colors overflow-hidden flex flex-col">
      <div className="relative h-44 bg-[#161616]">
        <button
          type="button"
          onClick={() => onViewDetails(salon.id)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`Open ${salon.name}`}
        >
          <SmartImage
            src={salon.image}
            alt={salon.name}
            fallbackLabel={salon.name}
            className="w-full h-full object-cover"
          />
        </button>
        <button
          type="button"
          onClick={() => onToggleFavourite(salon.id)}
          aria-label={
            isFavourite ? `Remove ${salon.name} from favourites` : `Save ${salon.name} to favourites`
          }
          className={`absolute top-3 right-3 w-10 h-10 rounded-full bg-[#111111]/80 backdrop-blur-xs border border-[#313030] flex items-center justify-center transition-colors cursor-pointer ${
            isFavourite ? 'text-[#C9A45C]' : 'text-white hover:text-[#C9A45C]'
          }`}
        >
          <Heart className="w-[18px] h-[18px]" fill={isFavourite ? 'currentColor' : 'none'} />
        </button>
        <span
          className={`absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
            salon.isOpen
              ? 'bg-[#003822] text-[#86F9BC]'
              : 'bg-[#68000E] text-[#FFDAD7]'
          }`}
        >
          {salon.isOpen ? t.openNow : t.closed}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-[16px] leading-[22px] font-semibold text-white truncate">
                {salon.name}
              </h3>
              {salon.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-[#C9A45C] shrink-0"
                  aria-label="Verified Salon"
                />
              )}
            </div>
            <p className="text-[12px] leading-[17px] text-[#B5B5B5] tabular-nums mt-0.5 truncate">
              {area} · {salon.distanceKm.toFixed(1)} km {t.away}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#242424] text-[12px] font-semibold text-[#C9A45C] tabular-nums shrink-0">
            <Star className="w-3 h-3 fill-[#C9A45C] text-[#C9A45C]" />
            {salon.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3 border-t border-[#313030]">
          <div className="flex flex-col">
            <span className="text-[12px] text-[#B5B5B5]">{t.startsAt}</span>
            <span className="text-[16px] font-semibold text-white tabular-nums">
              ₹{salon.startingPrice}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onViewDetails(salon.id)}
            className={`inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              primaryCta
                ? 'bg-[#C9A45C] text-[#261900] hover:bg-[#E8C176]'
                : 'bg-[#242424] border border-[#313030] text-white hover:border-[#C9A45C]'
            }`}
          >
            {t.viewDetails}
          </button>
        </div>
      </div>
    </article>
  );
}
