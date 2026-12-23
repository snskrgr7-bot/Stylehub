import { useState } from 'react';
import { Calendar, Clock, Star, X } from 'lucide-react';
import { Booking, BookingStatus, Language } from '../types';
import { Translations } from '../data/translations';
import { TIME_SLOTS, getRelativeDateISO } from '../data/catalog';
import { SmartImage } from '../components/SmartImage';

interface BookingsViewProps {
  bookings: Booking[];
  language: Language;
  t: Translations;
  onCancelBooking: (bookingId: string) => void;
  onRescheduleBooking: (bookingId: string, dateISO: string, timeSlot: string) => void;
  onBookAgain: (booking: Booking) => void;
  onSubmitReview: (booking: Booking, rating: number, comment: string) => void;
  onExplore: () => void;
}

export function BookingsView({
  bookings,
  t,
  onCancelBooking,
  onRescheduleBooking,
  onBookAgain,
  onSubmitReview,
  onExplore,
}: BookingsViewProps) {
  const [tab, setTab] = useState<BookingStatus>('upcoming');
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState(getRelativeDateISO(2));
  const [newSlot, setNewSlot] = useState('6:30 PM');
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const filtered = bookings.filter((b) => b.status === tab);

  const counts = {
    upcoming: bookings.filter((b) => b.status === 'upcoming').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  };

  const quickDates = [
    getRelativeDateISO(0),
    getRelativeDateISO(1),
    getRelativeDateISO(2),
    getRelativeDateISO(3),
  ];

  const allSlots = [...TIME_SLOTS.morning.slice(1, 4), ...TIME_SLOTS.evening.slice(0, 4)];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-5">
      <h1 className="text-[22px] font-bold text-white">{t.navBookings}</h1>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#1B1B1B] border border-[#313030]">
        {(['upcoming', 'completed', 'cancelled'] as const).map((status) => {
          const labels = {
            upcoming: `${t.upcoming} (${counts.upcoming})`,
            completed: `${t.completed} (${counts.completed})`,
            cancelled: `${t.cancelled} (${counts.cancelled})`,
          };
          const active = tab === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setTab(status)}
              className={`min-h-[40px] px-2 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#C9A45C] text-[#261900]'
                  : 'text-[#B5B5B5] hover:text-white'
              }`}
            >
              {labels[status]}
            </button>
          );
        })}
      </div>

      {/* Booking Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] py-14 px-6 flex flex-col items-center text-center gap-3">
          <Calendar className="w-8 h-8 text-[#474646]" />
          <p className="text-[15px] text-[#B5B5B5]">No {tab} bookings right now.</p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-1 min-h-[44px] px-5 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold hover:bg-[#E8C176] transition-colors cursor-pointer"
          >
            {t.exploreSalons}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((booking) => (
            <article
              key={booking.id}
              className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-4"
            >
              <div className="flex gap-3.5 items-start">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#161616]">
                  <SmartImage
                    src={booking.salonImage}
                    alt={booking.salonName}
                    fallbackLabel={booking.salonName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-white truncate">
                      {booking.salonName}
                    </h2>
                    <span className="font-mono text-[12px] text-[#C9A45C] shrink-0">
                      #{booking.id}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#B5B5B5] mt-0.5 truncate">
                    {booking.salonArea} · {booking.barberName}
                  </p>
                  <p className="text-[13px] text-[#E5E5E5] mt-1.5">
                    {booking.serviceNames.join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#313030] text-[13px]">
                <div className="flex items-center gap-3 text-[#B5B5B5] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#C9A45C]" />
                    {booking.dateISO}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#C9A45C]" />
                    {booking.timeSlot}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      booking.status === 'upcoming'
                        ? 'bg-[#412D00] text-[#FFDEA4]'
                        : booking.status === 'completed'
                        ? 'bg-[#003822] text-[#86F9BC]'
                        : 'bg-[#68000E] text-[#FFDAD7]'
                    }`}
                  >
                    {booking.status === 'upcoming'
                      ? t.upcoming
                      : booking.status === 'completed'
                      ? t.completed
                      : t.cancelled}
                  </span>
                  <span className="text-[15px] font-bold text-white tabular-nums">
                    ₹{booking.total}
                  </span>
                </div>
              </div>

              {/* Actions */}
              {booking.status === 'upcoming' && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {cancelConfirmId === booking.id ? (
                    <>
                      <span className="text-[12px] text-[#FFDAD7] mr-auto">
                        Cancel this appointment?
                      </span>
                      <button
                        type="button"
                        onClick={() => setCancelConfirmId(null)}
                        className="min-h-[38px] px-4 rounded-xl bg-[#242424] text-[13px] font-medium text-white cursor-pointer"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onCancelBooking(booking.id);
                          setCancelConfirmId(null);
                        }}
                        className="min-h-[38px] px-4 rounded-xl bg-[#E05252] text-[13px] font-semibold text-white cursor-pointer"
                      >
                        Confirm Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduling(booking);
                          setNewDate(booking.dateISO);
                          setNewSlot(booking.timeSlot);
                        }}
                        className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        {t.reschedule}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelConfirmId(booking.id)}
                        className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#E05252] text-[#E05252] text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </>
                  )}
                </div>
              )}

              {booking.status === 'completed' && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onBookAgain(booking)}
                    className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    {t.bookAgain}
                  </button>
                  {booking.reviewed ? (
                    <span className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#161616] border border-[#313030] text-[13px] font-medium text-[#86F9BC] inline-flex items-center justify-center">
                      {t.reviewedLabel}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(booking);
                        setRating(5);
                        setComment('');
                      }}
                      className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                      {t.leaveReview}
                    </button>
                  )}
                </div>
              )}

              {booking.status === 'cancelled' && (
                <button
                  type="button"
                  onClick={() => onBookAgain(booking)}
                  className="w-full min-h-[42px] px-4 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {t.bookAgain}
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduling && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
          onClick={() => setRescheduling(null)}
        >
          <div
            className="w-full sm:max-w-md bg-[#1B1B1B] border border-[#313030] rounded-t-3xl sm:rounded-2xl p-5 flex flex-col gap-4 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-white">{t.reschedule}</h2>
              <button
                type="button"
                onClick={() => setRescheduling(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-[#242424] flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[12px] text-[#B5B5B5]">{t.chooseDate}</span>
              <div className="grid grid-cols-2 gap-2">
                {quickDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setNewDate(d)}
                    className={`min-h-[40px] rounded-xl border text-[13px] tabular-nums cursor-pointer ${
                      newDate === d
                        ? 'bg-[#C9A45C] border-[#C9A45C] text-[#261900] font-semibold'
                        : 'bg-[#161616] border-[#313030] text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[12px] text-[#B5B5B5]">{t.chooseTime}</span>
              <div className="grid grid-cols-3 gap-2">
                {allSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setNewSlot(slot)}
                    className={`min-h-[38px] rounded-xl border text-[12px] tabular-nums cursor-pointer ${
                      newSlot === slot
                        ? 'bg-[#C9A45C] border-[#C9A45C] text-[#261900] font-semibold'
                        : 'bg-[#161616] border-[#313030] text-white'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onRescheduleBooking(rescheduling.id, newDate, newSlot);
                setRescheduling(null);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold cursor-pointer"
            >
              {t.saveChanges}
            </button>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
          onClick={() => setReviewTarget(null)}
        >
          <div
            className="w-full sm:max-w-md bg-[#1B1B1B] border border-[#313030] rounded-t-3xl sm:rounded-2xl p-5 flex flex-col gap-4 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-semibold text-white">{t.leaveReview}</h2>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-[#242424] flex items-center justify-center text-[#B5B5B5] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#B5B5B5]">{reviewTarget.salonName}</p>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  aria-label={`Rate ${starVal} stars`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-7 h-7 ${
                      starVal <= rating
                        ? 'fill-[#C9A45C] text-[#C9A45C]'
                        : 'text-[#474646]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how your haircut or beard trim went..."
              className="w-full p-3 rounded-xl bg-[#242424] border border-[#313030] focus:border-[#C9A45C] focus:outline-none text-[14px] text-white placeholder:text-[#777] resize-none"
            />
            <button
              type="button"
              onClick={() => {
                onSubmitReview(
                  reviewTarget,
                  rating,
                  comment.trim() || 'Great service and sharp grooming!'
                );
                setReviewTarget(null);
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold cursor-pointer"
            >
              Submit Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
