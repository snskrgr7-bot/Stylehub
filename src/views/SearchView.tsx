import { useMemo, useState } from 'react';
import { List, MapPin, Navigation, Search, Star, X } from 'lucide-react';
import { Language, Salon, ServiceCategory } from '../types';
import { Translations } from '../data/translations';
import { SalonCard } from '../components/SalonCard';
import { SmartImage } from '../components/SmartImage';

interface SearchViewProps {
  language: Language;
  t: Translations;
  salons: Salon[];
  initialQuery?: string;
  initialCategory?: ServiceCategory | 'all';
  initialMapMode?: boolean;
  favouriteSalons: string[];
  onToggleFavouriteSalon: (salonId: string) => void;
  onViewSalon: (salonId: string) => void;
}

type SortKey = 'nearest' | 'rating' | 'price';

export function SearchView({
  language,
  t,
  salons,
  initialQuery = '',
  initialCategory = 'all',
  initialMapMode = false,
  favouriteSalons,
  onToggleFavouriteSalon,
  onViewSalon,
}: SearchViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<ServiceCategory | 'all'>(initialCategory);
  const [onlyTopRated, setOnlyTopRated] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('nearest');
  const [viewMode, setViewMode] = useState<'list' | 'map'>(initialMapMode ? 'map' : 'list');
  const [selectedMapSalonId, setSelectedMapSalonId] = useState<string>(salons[0]?.id || '');

  const categories: { id: ServiceCategory | 'all'; label: string }[] = [
    { id: 'all', label: t.all },
    { id: 'haircut', label: t.haircut },
    { id: 'beard', label: t.beard },
    { id: 'facial', label: t.facial },
    { id: 'massage', label: t.massage },
  ];

  const filteredSalons = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = salons.filter((salon) => {
      if (category !== 'all' && !salon.services.some((s) => s.category === category)) {
        return false;
      }
      if (onlyTopRated && salon.rating < 4.8) return false;
      if (!q) return true;
      const inName = salon.name.toLowerCase().includes(q);
      const inArea =
        salon.area.toLowerCase().includes(q) || salon.areaHi.toLowerCase().includes(q);
      const inService = salon.services.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.nameHi.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      );
      return inName || inArea || inService;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price') return a.startingPrice - b.startingPrice;
      return a.distanceKm - b.distanceKm;
    });
  }, [salons, query, category, onlyTopRated, sortBy]);

  const activeMapSalon =
    filteredSalons.find((s) => s.id === selectedMapSalonId) || filteredSalons[0];

  const clearAll = () => {
    setQuery('');
    setCategory('all');
    setOnlyTopRated(false);
    setSortBy('nearest');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-5">
      {/* Search Input & View Toggle */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-[18px] h-[18px] text-[#B5B5B5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            autoFocus
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[#242424] border border-[#313030] focus:border-[#C9A45C] focus:outline-none text-[14px] text-white placeholder:text-[#B5B5B5]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[#1B1B1B] border border-[#313030] shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'list'
                ? 'bg-[#C9A45C] text-[#261900]'
                : 'text-[#B5B5B5] hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
            {t.listView}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'map'
                ? 'bg-[#C9A45C] text-[#261900]'
                : 'text-[#B5B5B5] hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            {t.mapView}
          </button>
        </div>
      </div>

      {/* Category & Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[38px] px-4 rounded-xl text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#412D00] border-[#C9A45C] text-[#FFDEA4]'
                    : 'bg-[#1B1B1B] border-[#313030] text-[#B5B5B5] hover:text-white hover:border-[#474646]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setOnlyTopRated((prev) => !prev)}
            className={`inline-flex items-center gap-1 min-h-[38px] px-3.5 rounded-xl text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyTopRated
                ? 'bg-[#412D00] border-[#C9A45C] text-[#FFDEA4]'
                : 'bg-[#1B1B1B] border-[#313030] text-[#B5B5B5] hover:text-white hover:border-[#474646]'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
            4.8+
          </button>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <span className="text-[12px] text-[#B5B5B5] tabular-nums whitespace-nowrap">
            {filteredSalons.length} {t.resultsFound}
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Sort salons"
            className="min-h-[38px] px-3 rounded-xl bg-[#1B1B1B] border border-[#313030] text-[13px] text-white focus:border-[#C9A45C] focus:outline-none cursor-pointer"
          >
            <option value="nearest">{t.nearest}</option>
            <option value="rating">{t.topRated}</option>
            <option value="price">{t.priceLow}</option>
          </select>
        </div>
      </div>

      {/* Results Content */}
      {filteredSalons.length === 0 ? (
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] py-14 px-6 flex flex-col items-center text-center gap-3">
          <Search className="w-8 h-8 text-[#474646]" />
          <h3 className="text-[18px] font-semibold text-white">{t.noResultsTitle}</h3>
          <p className="text-[14px] text-[#B5B5B5] max-w-sm">{t.noResultsDesc}</p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-2 min-h-[44px] px-5 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSalons.map((salon, i) => (
            <SalonCard
              key={salon.id}
              salon={salon}
              isFavourite={favouriteSalons.includes(salon.id)}
              onToggleFavourite={onToggleFavouriteSalon}
              onViewDetails={onViewSalon}
              primaryCta={i === 0}
              language={language}
              t={t}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch">
          {/* Interactive Stylized Narmadapuram Map */}
          <div className="lg:col-span-3 relative min-h-[340px] sm:min-h-[420px] rounded-2xl bg-[#161616] border border-[#313030] overflow-hidden">
            {/* Subtle SVG street & river geometry */}
            <svg
              className="absolute inset-0 w-full h-full"
              viewBox="0 0 600 400"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <rect width="600" height="400" fill="#141414" />
              {/* Narmada River curve */}
              <path
                d="M-20,65 C120,40 240,120 390,82 C480,58 550,95 620,75"
                fill="none"
                stroke="#1E2B33"
                strokeWidth="28"
                strokeLinecap="round"
              />
              <text
                x="110"
                y="68"
                fill="#5A7482"
                fontSize="11"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="1.5"
              >
                NARMADA RIVER
              </text>
              {/* Main Roads */}
              <path d="M0,210 L600,190" stroke="#282828" strokeWidth="6" />
              <path d="M265,0 L295,400" stroke="#282828" strokeWidth="6" />
              <path d="M120,400 L440,80" stroke="#222222" strokeWidth="3" />
              <path d="M40,120 L580,320" stroke="#222222" strokeWidth="3" />
              {/* Neighborhood Labels */}
              <text x="235" y="135" fill="#6F6F6F" fontSize="11" fontWeight="500">
                Meenakshi Chowk
              </text>
              <text x="395" y="255" fill="#6F6F6F" fontSize="11" fontWeight="500">
                Sadar Bazar
              </text>
              <text x="115" y="295" fill="#6F6F6F" fontSize="11" fontWeight="500">
                Kothi Bazar
              </text>
              <text x="415" y="160" fill="#6F6F6F" fontSize="11" fontWeight="500">
                Civil Lines
              </text>
            </svg>

            {/* User Location Marker */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
              style={{ left: '50%', top: '48%' }}
            >
              <div className="w-8 h-8 rounded-full bg-[#22A06B]/20 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-[#22A06B] border-2 border-white shadow-lg" />
              </div>
            </div>

            {/* Salon Price Pins */}
            {filteredSalons.map((salon) => {
              const selected = activeMapSalon?.id === salon.id;
              return (
                <button
                  key={salon.id}
                  type="button"
                  onClick={() => setSelectedMapSalonId(salon.id)}
                  style={{ left: `${salon.mapCoords.x}%`, top: `${salon.mapCoords.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full font-semibold text-[13px] tabular-nums shadow-lg transition-transform cursor-pointer border ${
                    selected
                      ? 'bg-[#C9A45C] text-[#261900] border-[#FFDEA4] scale-110 z-20'
                      : 'bg-[#242424] text-white border-[#474646] hover:border-[#C9A45C] z-10'
                  }`}
                >
                  ₹{salon.startingPrice}
                </button>
              );
            })}

            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-[#1B1B1B]/90 backdrop-blur-xs border border-[#313030] flex items-center gap-1.5 text-[12px] text-[#B5B5B5]">
              <Navigation className="w-3.5 h-3.5 text-[#C9A45C]" />
              <span>Narmadapuram, MP</span>
            </div>
          </div>

          {/* Preview Card Column */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            {activeMapSalon && (
              <div className="rounded-2xl bg-[#1B1B1B] border border-[#C9A45C]/60 overflow-hidden flex flex-col">
                <div className="h-44 bg-[#161616] relative">
                  <SmartImage
                    src={activeMapSalon.image}
                    alt={activeMapSalon.name}
                    fallbackLabel={activeMapSalon.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-[#003822] text-[#86F9BC] text-[12px] font-semibold">
                    {t.openNow}
                  </span>
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[16px] font-semibold text-white">
                        {activeMapSalon.name}
                      </h3>
                      <p className="text-[12px] text-[#B5B5B5] mt-0.5 tabular-nums">
                        {language === 'hi' ? activeMapSalon.areaHi : activeMapSalon.area} ·{' '}
                        {activeMapSalon.distanceKm.toFixed(1)} km {t.away}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#242424] text-[12px] font-semibold text-[#C9A45C] tabular-nums">
                      <Star className="w-3 h-3 fill-[#C9A45C]" />
                      {activeMapSalon.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#B5B5B5] leading-relaxed">
                    {language === 'hi' ? activeMapSalon.aboutHi : activeMapSalon.about}
                  </p>
                  <button
                    type="button"
                    onClick={() => onViewSalon(activeMapSalon.id)}
                    className="w-full min-h-[44px] rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
                  >
                    {t.viewDetails}
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {filteredSalons.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedMapSalonId(s.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    activeMapSalon?.id === s.id
                      ? 'bg-[#242424] border-[#C9A45C]'
                      : 'bg-[#1B1B1B] border-[#313030] hover:border-[#474646]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-white truncate">{s.name}</div>
                    <div className="text-[12px] text-[#B5B5B5] tabular-nums">
                      {s.distanceKm.toFixed(1)} km · ★ {s.rating.toFixed(1)}
                    </div>
                  </div>
                  <span className="text-[14px] font-semibold text-[#C9A45C] tabular-nums shrink-0">
                    ₹{s.startingPrice}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
