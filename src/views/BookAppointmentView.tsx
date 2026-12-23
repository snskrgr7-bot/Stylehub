import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Smartphone,
  Star,
  Tag,
} from 'lucide-react';
import { Barber, Booking, CustomerProfile, Language, Salon } from '../types';
import { Translations } from '../data/translations';
import {
  PROMO_OFFERS,
  TIME_SLOTS,
  UNAVAILABLE_SLOTS,
  getRelativeDateISO,
} from '../data/catalog';
import { SmartImage } from '../components/SmartImage';

interface BookAppointmentViewProps {
  salon: Salon;
  barbers: Barber[];
  initialServiceIds: string[];
  initialBarberId: string | null;
  initialPromoCode?: string;
  customer: CustomerProfile;
  isSignedIn: boolean;
  onRequireAuth: () => void;
  language: Language;
  t: Translations;
  onBack: () => void;
  onConfirmBooking: (params: {
    salon: Salon;
    serviceIds: string[];
    serviceNames: string[];
    barberId: string | null;
    barberName: string;
    dateISO: string;
    timeSlot: string;
    subtotal: number;
    discount: number;
    total: number;
    promoCode?: string;
    paymentMethod: 'salon' | 'upi';
    customerName: string;
  }) => Promise<Booking | null>;
  onViewBookings: () => void;
  onGoHome: () => void;
}

function formatDayPill(iso: string, index: number, lang: Language) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = date.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'short',
  });
  const month = date.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    month: 'short',
  });
  const dayLabel = index === 0 ? (lang === 'hi' ? 'आज' : 'Today') : weekday;
  return { dayLabel, dayNum: d, month };
}

export function BookAppointmentView({
  salon,
  barbers,
  initialServiceIds,
  initialBarberId,
  initialPromoCode = '',
  customer,
  isSignedIn,
  onRequireAuth,
  language,
  t,
  onBack,
  onConfirmBooking,
  onViewBookings,
  onGoHome,
}: BookAppointmentViewProps) {
  const fallbackServiceId = salon.services[0]?.id;
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    initialServiceIds.length > 0
      ? initialServiceIds
      : fallbackServiceId
      ? [fallbackServiceId]
      : []
  );
  const [barberId, setBarberId] = useState<string | null>(initialBarberId);
  const dates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => getRelativeDateISO(i)),
    []
  );
  const [selectedDate, setSelectedDate] = useState<string>(dates[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>('5:30 PM');
  const [promoInput, setPromoInput] = useState(initialPromoCode);
  const [appliedPromo, setAppliedPromo] = useState<string>(
    initialPromoCode ? initialPromoCode.toUpperCase() : ''
  );
  const [promoError, setPromoError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'salon' | 'upi'>('salon');
  const [customerName, setCustomerName] = useState(customer.name || '');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const salonBarbers = barbers.filter((b) => b.salonId === salon.id);
  const selectedServices = salon.services.filter((s) =>
    selectedServiceIds.includes(s.id)
  );
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0);

  const matchedPromo = PROMO_OFFERS.find((p) => p.code === appliedPromo);
  const discount =
    matchedPromo && subtotal >= matchedPromo.minAmount
      ? matchedPromo.type === 'percent'
        ? Math.min(Math.round((subtotal * matchedPromo.value) / 100), 180)
        : matchedPromo.value
      : 0;
  const total = Math.max(0, subtotal - discount);

  const handleToggleService = (id: string) => {
    setSelectedServiceIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    const offer = PROMO_OFFERS.find((p) => p.code === code);
    if (!offer) {
      setPromoError('Invalid code. Try NARMADA20 or FIRST50.');
      setAppliedPromo('');
      return;
    }
    if (subtotal < offer.minAmount) {
      setPromoError(`Minimum order ₹${offer.minAmount} required for ${offer.code}.`);
      setAppliedPromo('');
      return;
    }
    setPromoError(null);
    setAppliedPromo(offer.code);
  };

  const handleConfirm = async () => {
    if (!isSignedIn) {
      onRequireAuth();
      return;
    }
    if (!customerName.trim() || selectedServices.length === 0) return;

    const chosenBarber = salonBarbers.find((b) => b.id === barberId);
    setSubmitting(true);
    try {
      const created = await onConfirmBooking({
        salon,
        serviceIds: selectedServices.map((s) => s.id),
        serviceNames: selectedServices.map((s) =>
          language === 'hi' ? s.nameHi : s.name
        ),
        barberId: chosenBarber?.id || null,
        barberName: chosenBarber ? chosenBarber.name : t.anyAvailable,
        dateISO: selectedDate,
        timeSlot: selectedSlot,
        subtotal,
        discount,
        total,
        promoCode: discount > 0 ? appliedPromo : undefined,
        paymentMethod,
        customerName: customerName.trim(),
      });
      if (created) setConfirmedBooking(created);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 flex flex-col items-center text-center gap-5 animate-sheet-up">
        <div className="w-16 h-16 rounded-full bg-[#003822] text-[#86F9BC] flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-bold text-white">{t.bookingConfirmed}</h1>
          <p className="text-[14px] text-[#B5B5B5]">
            Your appointment is saved in Firestore. Payment status is <strong>pending</strong> (pay at salon).
          </p>
        </div>

        <div className="w-full rounded-2xl bg-[#1B1B1B] border border-[#313030] p-5 text-left flex flex-col gap-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#313030]">
            <span className="text-[12px] text-[#B5B5B5]">Booking ID</span>
            <span className="font-mono text-[14px] font-semibold text-[#C9A45C]">
              #{confirmedBooking.id}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-[14px]">
            <span className="text-[#B5B5B5]">Salon</span>
            <span className="text-white font-semibold text-right">
              {confirmedBooking.salonName}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-[14px]">
            <span className="text-[#B5B5B5]">Services</span>
            <span className="text-white text-right">
              {confirmedBooking.serviceNames.join(', ')}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-[14px]">
            <span className="text-[#B5B5B5]">Barber</span>
            <span className="text-white">{confirmedBooking.barberName}</span>
          </div>
          <div className="flex justify-between gap-2 text-[14px] tabular-nums">
            <span className="text-[#B5B5B5]">Schedule</span>
            <span className="text-white">
              {confirmedBooking.dateISO} · {confirmedBooking.timeSlot}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-[13px]">
            <span className="text-[#B5B5B5]">Payment Status</span>
            <span className="px-2 py-0.5 rounded-full bg-[#412D00] text-[#FFDEA4] font-semibold">
              Pending ({confirmedBooking.paymentMethod.toUpperCase()})
            </span>
          </div>
          <div className="flex justify-between gap-2 pt-3 border-t border-[#313030] text-[16px] font-bold tabular-nums">
            <span className="text-white">{t.totalPayable}</span>
            <span className="text-[#C9A45C]">₹{confirmedBooking.total}</span>
          </div>
        </div>

        <div className="w-full flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onViewBookings}
            className="flex-1 min-h-[46px] rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold transition-colors cursor-pointer"
          >
            {t.viewMyBookings}
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="flex-1 min-h-[46px] rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            {t.backToHome}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl bg-[#1B1B1B] border border-[#313030] text-[14px] font-medium text-white hover:border-[#C9A45C] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>
        <h1 className="text-[18px] sm:text-[20px] font-bold text-white truncate">
          {t.bookAppointment}
        </h1>
        <div className="w-16" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
        <div className="lg:col-span-3 flex flex-col gap-5">
          {/* Salon Services Selection */}
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-white">{salon.name}</h2>
                <p className="text-[12px] text-[#B5B5B5]">
                  {language === 'hi' ? salon.areaHi : salon.area} · {totalDuration} {t.min}
                </p>
              </div>
              <span className="text-[12px] font-medium text-[#C9A45C] tabular-nums">
                {selectedServices.length} selected
              </span>
            </div>
            <div className="flex flex-col divide-y divide-[#313030]">
              {salon.services.map((service) => {
                const active = selectedServiceIds.includes(service.id);
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleToggleService(service.id)}
                    className="py-3 flex items-center justify-between gap-3 text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          active
                            ? 'bg-[#C9A45C] border-[#C9A45C] text-[#261900]'
                            : 'border-[#474646] group-hover:border-[#C9A45C]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-medium text-white truncate">
                          {language === 'hi' ? service.nameHi : service.name}
                        </div>
                        <div className="text-[12px] text-[#B5B5B5] tabular-nums">
                          {service.durationMin} {t.min}
                        </div>
                      </div>
                    </div>
                    <span className="text-[14px] font-semibold text-[#C9A45C] tabular-nums shrink-0">
                      ₹{service.price}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Choose Barber */}
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-white">{t.chooseBarber}</h2>
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setBarberId(null)}
                className={`min-w-[120px] p-3 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer shrink-0 ${
                  barberId === null
                    ? 'bg-[#412D00]/50 border-[#C9A45C]'
                    : 'bg-[#161616] border-[#313030] hover:border-[#474646]'
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-[#242424] flex items-center justify-center text-[#C9A45C] text-[13px] font-bold">
                  Any
                </div>
                <span className="text-[13px] font-semibold text-white whitespace-nowrap">
                  {t.anyAvailable}
                </span>
                <span className="text-[11px] text-[#B5B5B5]">Fastest slot</span>
              </button>
              {salonBarbers.map((barber) => {
                const active = barberId === barber.id;
                return (
                  <button
                    key={barber.id}
                    type="button"
                    onClick={() => setBarberId(barber.id)}
                    className={`min-w-[132px] p-3 rounded-xl border flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#412D00]/50 border-[#C9A45C]'
                        : 'bg-[#161616] border-[#313030] hover:border-[#474646]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C9A45C]">
                      <SmartImage
                        src={barber.avatar}
                        alt={barber.name}
                        fallbackType="avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="text-[13px] font-semibold text-white whitespace-nowrap">
                      {barber.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#C9A45C] tabular-nums">
                      <Star className="w-3 h-3 fill-[#C9A45C]" />
                      {barber.rating.toFixed(1)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Date Scroller */}
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-white">{t.chooseDate}</h2>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {dates.map((iso, idx) => {
                const { dayLabel, dayNum, month } = formatDayPill(iso, idx, language);
                const active = selectedDate === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`min-w-[68px] py-2.5 px-2 rounded-xl border flex flex-col items-center gap-0.5 transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-[#C9A45C] border-[#C9A45C] text-[#261900]'
                        : 'bg-[#161616] border-[#313030] text-white hover:border-[#474646]'
                    }`}
                  >
                    <span className="text-[11px] font-medium opacity-85">{dayLabel}</span>
                    <span className="text-[18px] font-bold tabular-nums leading-tight">
                      {dayNum}
                    </span>
                    <span className="text-[11px] opacity-80">{month}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Time Slot Grid */}
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-4">
            <h2 className="text-[16px] font-semibold text-white">{t.chooseTime}</h2>
            {(
              [
                { key: 'morning', label: t.morning },
                { key: 'afternoon', label: t.afternoon },
                { key: 'evening', label: t.evening },
              ] as const
            ).map(({ key, label }) => (
              <div key={key} className="flex flex-col gap-2">
                <span className="text-[12px] font-medium text-[#B5B5B5]">{label}</span>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {TIME_SLOTS[key].map((slot) => {
                    const unavailable = UNAVAILABLE_SLOTS.has(slot);
                    const active = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[40px] rounded-xl text-[13px] font-medium tabular-nums border transition-colors ${
                          unavailable
                            ? 'bg-[#161616] border-[#242424] text-[#555555] line-through cursor-not-allowed'
                            : active
                            ? 'bg-[#C9A45C] border-[#C9A45C] text-[#261900] font-semibold cursor-pointer'
                            : 'bg-[#161616] border-[#313030] text-white hover:border-[#C9A45C] cursor-pointer'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          {/* Display Name for Booking (No PII shared with salon owner!) */}
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-2.5">
            <h2 className="text-[16px] font-semibold text-white">{t.yourDetails}</h2>
            <p className="text-[12px] text-[#B5B5B5]">
              For privacy, only your display name is shared with the salon—your email and phone stay private.
            </p>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] text-[#B5B5B5]">{t.fullName}</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className="min-h-[44px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] focus:border-[#C9A45C] focus:outline-none text-[14px] text-white"
              />
            </label>
          </section>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-2 flex flex-col gap-4 lg:sticky lg:top-24">
          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[15px] font-semibold text-white">
              <Tag className="w-4 h-4 text-[#C9A45C]" />
              <span>{t.promoCode}</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="NARMADA20"
                className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] focus:border-[#C9A45C] focus:outline-none text-[13px] font-mono text-white placeholder:text-[#777]"
              />
              {discount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedPromo('');
                    setPromoInput('');
                    setPromoError(null);
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#242424] border border-[#474646] text-[13px] font-semibold text-[#E05252] cursor-pointer"
                >
                  {t.remove}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="min-h-[42px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
                >
                  {t.apply}
                </button>
              )}
            </div>
            {promoError && <p className="text-[12px] text-[#E05252]">{promoError}</p>}
            {discount > 0 && (
              <p className="text-[12px] text-[#86F9BC]">
                {appliedPromo} applied — saving ₹{discount}!
              </p>
            )}
          </section>

          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-2.5">
            <h2 className="text-[15px] font-semibold text-white">{t.paymentMethod}</h2>
            <button
              type="button"
              onClick={() => setPaymentMethod('salon')}
              className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                paymentMethod === 'salon'
                  ? 'bg-[#412D00]/45 border-[#C9A45C]'
                  : 'bg-[#161616] border-[#313030]'
              }`}
            >
              <CreditCard className="w-4 h-4 text-[#C9A45C] shrink-0" />
              <span className="text-[13px] font-medium text-white">{t.payAtSalon}</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                paymentMethod === 'upi'
                  ? 'bg-[#412D00]/45 border-[#C9A45C]'
                  : 'bg-[#161616] border-[#313030]'
              }`}
            >
              <Smartphone className="w-4 h-4 text-[#C9A45C] shrink-0" />
              <span className="text-[13px] font-medium text-white">{t.upiOnArrival}</span>
            </button>
          </section>

          <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-3">
            <h2 className="text-[15px] font-semibold text-white">{t.billSummary}</h2>
            <div className="flex flex-col gap-2 text-[13px] tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#B5B5B5]">{t.subtotal}</span>
                <span className="text-white">₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#86F9BC]">
                  <span>
                    {t.discount} ({appliedPromo})
                  </span>
                  <span>−₹{discount}</span>
                </div>
              )}
              <div className="pt-2.5 border-t border-[#313030] flex justify-between text-[16px] font-bold">
                <span className="text-white">{t.totalPayable}</span>
                <span className="text-[#C9A45C]">₹{total}</span>
              </div>
            </div>
            <button
              type="button"
              disabled={submitting || selectedServices.length === 0 || (isSignedIn && !customerName.trim())}
              onClick={() => void handleConfirm()}
              className="mt-1 w-full min-h-[48px] rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] disabled:opacity-50 text-[#261900] text-[15px] font-semibold transition-colors cursor-pointer"
            >
              {!isSignedIn
                ? 'Sign in to Book'
                : submitting
                ? 'Reserving...'
                : `${t.confirmBooking} · ₹${total}`}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
