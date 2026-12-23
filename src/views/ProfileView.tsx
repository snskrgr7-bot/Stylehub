import { useState } from 'react';
import {
  Copy,
  Globe,
  LogIn,
  LogOut,
  MapPin,
  ShieldCheck,
  Store,
  Tag,
  Upload,
} from 'lucide-react';
import {
  CustomerProfile,
  Language,
  LocationOption,
  PromoOffer,
  UserRole,
} from '../types';
import { Translations } from '../data/translations';
import { SmartImage } from '../components/SmartImage';

interface ProfileViewProps {
  isSignedIn: boolean;
  role: UserRole;
  isAdmin: boolean;
  customer: CustomerProfile;
  onUpdateCustomer: (patch: Partial<CustomerProfile>) => Promise<void>;
  onUploadAvatar?: (file: File) => Promise<void>;
  onOpenAuth: () => void;
  onSignOut: () => Promise<void>;
  onOpenOwnerDashboard: () => void;
  onOpenAdminDashboard: () => void;
  language: Language;
  onToggleLanguage: () => void;
  location: LocationOption;
  onOpenLocation: () => void;
  promoOffers: PromoOffer[];
  onCopyPromo: (code: string) => void;
  bookingsCount: number;
  favouritesCount: number;
  totalSavings: number;
  t: Translations;
}

export function ProfileView({
  isSignedIn,
  role,
  isAdmin,
  customer,
  onUpdateCustomer,
  onUploadAvatar,
  onOpenAuth,
  onSignOut,
  onOpenOwnerDashboard,
  onOpenAdminDashboard,
  language,
  onToggleLanguage,
  location,
  onOpenLocation,
  promoOffers,
  onCopyPromo,
  bookingsCount,
  favouritesCount,
  totalSavings,
  t,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(customer.name);
  const [draftPhone, setDraftPhone] = useState(customer.phone);

  const handleSave = async () => {
    if (!draftName.trim()) return;
    await onUpdateCustomer({ name: draftName.trim(), phone: draftPhone.trim() });
    setEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-[22px] font-bold text-white">{t.navProfile}</h1>
        {isSignedIn ? (
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#E05252] text-[13px] font-semibold text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-[#E05252]" />
            Sign Out
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold hover:bg-[#E8C176] cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In
          </button>
        )}
      </div>

      {/* Customer Identity Card */}
      <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-5 flex flex-col gap-4">
        {!isSignedIn ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-[17px] font-semibold text-white">Welcome to StyleHub</h2>
              <p className="text-[13px] text-[#B5B5B5] mt-1">
                Sign in with Google to save bookings, favourites, reviews, and private preferences securely in Firebase.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[44px] px-5 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Sign in with Google
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#C9A45C]">
                  <SmartImage
                    src={customer.avatar}
                    alt={customer.name}
                    fallbackType="avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                {onUploadAvatar && (
                  <label
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#242424] border border-[#C9A45C] flex items-center justify-center text-[#C9A45C] cursor-pointer"
                    title="Upload profile photo"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void onUploadAvatar(file);
                      }}
                    />
                  </label>
                )}
              </div>
              <div className="flex-1 min-w-0">
                {editing ? (
                  <div className="flex flex-col gap-2">
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Full name"
                      className="min-h-[38px] px-3 rounded-lg bg-[#242424] border border-[#313030] text-[14px] text-white focus:border-[#C9A45C] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={draftPhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      placeholder="Private phone number"
                      className="min-h-[38px] px-3 rounded-lg bg-[#242424] border border-[#313030] text-[14px] text-white tabular-nums focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[18px] font-semibold text-white truncate">
                        {customer.name}
                      </h2>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#412D00] text-[#FFDEA4] capitalize shrink-0">
                        {isAdmin ? 'Admin' : role}
                      </span>
                    </div>
                    {customer.phone && (
                      <p className="text-[13px] text-[#B5B5B5] tabular-nums">{customer.phone}</p>
                    )}
                    <p className="text-[12px] text-[#B5B5B5] truncate">{customer.email}</p>
                  </>
                )}
              </div>
              {editing ? (
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className="min-h-[38px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold cursor-pointer shrink-0"
                >
                  {t.saveChanges}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(customer.name);
                    setDraftPhone(customer.phone);
                    setEditing(true);
                  }}
                  className="min-h-[38px] px-4 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-[13px] font-semibold text-white cursor-pointer shrink-0"
                >
                  Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#313030] text-center">
              <div>
                <div className="text-[20px] font-bold text-white tabular-nums">
                  {bookingsCount}
                </div>
                <div className="text-[12px] text-[#B5B5B5]">{t.navBookings}</div>
              </div>
              <div>
                <div className="text-[20px] font-bold text-white tabular-nums">
                  {favouritesCount}
                </div>
                <div className="text-[12px] text-[#B5B5B5]">{t.navFavourites}</div>
              </div>
              <div>
                <div className="text-[20px] font-bold text-[#C9A45C] tabular-nums">
                  ₹{totalSavings}
                </div>
                <div className="text-[12px] text-[#B5B5B5]">Saved</div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Role Dashboards */}
      {isSignedIn && (role === 'owner' || isAdmin) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(role === 'owner' || isAdmin) && (
            <button
              type="button"
              onClick={onOpenOwnerDashboard}
              className="rounded-2xl bg-[#1B1B1B] border border-[#313030] hover:border-[#C9A45C] p-4 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#412D00] text-[#C9A45C] flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-white">Owner Dashboard</div>
                <div className="text-[12px] text-[#B5B5B5]">Salon profile, prices &amp; bookings</div>
              </div>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminDashboard}
              className="rounded-2xl bg-[#1B1B1B] border border-[#C9A45C]/50 hover:border-[#C9A45C] p-4 flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-[#C9A45C] text-[#261900] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-white">Admin Dashboard</div>
                <div className="text-[12px] text-[#B5B5B5]">Verify salons, bookings &amp; payments</div>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Offers & Promo Wallet */}
      <section className="flex flex-col gap-3">
        <h2 className="text-[16px] font-semibold text-white">{t.promoWallet}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {promoOffers.map((offer) => (
            <div
              key={offer.code}
              className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold text-[#C9A45C]">
                  <Tag className="w-3.5 h-3.5" />
                  {offer.code}
                </span>
                <button
                  type="button"
                  onClick={() => onCopyPromo(offer.code)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-white hover:text-[#C9A45C] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
              <h3 className="text-[14px] font-semibold text-white">
                {language === 'hi' ? offer.titleHi : offer.title}
              </h3>
              <p className="text-[12px] text-[#B5B5B5]">
                {language === 'hi' ? offer.descriptionHi : offer.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-2xl bg-[#1B1B1B] border border-[#313030] divide-y divide-[#313030]">
        <div className="px-4 pt-4 pb-2 text-[15px] font-semibold text-white">
          {t.preferences}
        </div>
        <button
          type="button"
          onClick={onToggleLanguage}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#242424]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-[#C9A45C]" />
            <span className="text-[14px] text-white">{t.language}</span>
          </div>
          <span className="text-[13px] font-medium text-[#C9A45C]">
            {language === 'en' ? 'English' : 'हिन्दी'}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenLocation}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#242424]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#C9A45C]" />
            <span className="text-[14px] text-white">{t.defaultLocation}</span>
          </div>
          <span className="text-[13px] text-[#B5B5B5] truncate max-w-[180px]">
            {language === 'hi' ? location.labelHi : location.label}
          </span>
        </button>
        {isSignedIn && (
          <>
            <label className="w-full px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[14px] text-white">{t.smsReminders}</span>
              <input
                type="checkbox"
                checked={customer.smsReminders}
                onChange={(e) => void onUpdateCustomer({ smsReminders: e.target.checked })}
                className="w-5 h-5 accent-[#C9A45C] rounded cursor-pointer"
              />
            </label>
            <label className="w-full px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-[14px] text-white">{t.offerAlerts}</span>
              <input
                type="checkbox"
                checked={customer.offerAlerts}
                onChange={(e) => void onUpdateCustomer({ offerAlerts: e.target.checked })}
                className="w-5 h-5 accent-[#C9A45C] rounded cursor-pointer"
              />
            </label>
          </>
        )}
      </section>
    </div>
  );
}
