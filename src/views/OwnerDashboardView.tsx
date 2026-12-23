import { useState } from 'react';
import { Calendar, CheckCircle2, Plus, Store, Trash2, Upload, XCircle } from 'lucide-react';
import { Barber, Booking, Salon, ServiceCategory } from '../types';
import {
  ownerUpdateBookingStatus,
  removeSalonBarber,
  removeSalonService,
  saveSalonBarber,
  saveSalonDoc,
  saveSalonService,
  uploadImageAsset,
} from '../firebase/firestoreService';
import { getFriendlyFirebaseError } from '../firebase/errors';
import { SmartImage } from '../components/SmartImage';

interface OwnerDashboardViewProps {
  ownerId: string;
  salons: Salon[];
  barbers: Barber[];
  bookings: Booking[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function OwnerDashboardView({
  ownerId,
  salons,
  barbers,
  bookings,
  onRefresh,
  onToast,
}: OwnerDashboardViewProps) {
  const mySalon = salons.find((s) => s.ownerId === ownerId) || null;
  const myBarbers = mySalon ? barbers.filter((b) => b.salonId === mySalon.id) : [];

  const [tab, setTab] = useState<'bookings' | 'salon' | 'services' | 'barbers'>('bookings');
  const [saving, setSaving] = useState(false);

  // Salon form
  const [salonName, setSalonName] = useState(mySalon?.name || '');
  const [area, setArea] = useState(mySalon?.area || 'Meenakshi Chowk');
  const [address, setAddress] = useState(mySalon?.address || '');
  const [hours, setHours] = useState(mySalon?.hours || '9:00 AM – 9:00 PM');
  const [phone, setPhone] = useState(mySalon?.phone || '');
  const [startingPrice, setStartingPrice] = useState(String(mySalon?.startingPrice || 149));
  const [image, setImage] = useState(mySalon?.image || '');
  const [about, setAbout] = useState(mySalon?.about || '');
  const [isOpen, setIsOpen] = useState(mySalon?.isOpen ?? true);

  // Service form
  const [svcName, setSvcName] = useState('');
  const [svcCategory, setSvcCategory] = useState<ServiceCategory>('haircut');
  const [svcPrice, setSvcPrice] = useState('199');
  const [svcDuration, setSvcDuration] = useState('30');
  const [svcDesc, setSvcDesc] = useState('');

  // Barber form
  const [brbName, setBrbName] = useState('');
  const [brbRole, setBrbRole] = useState('Senior Stylist');
  const [brbExp, setBrbExp] = useState('5');
  const [brbAvatar, setBrbAvatar] = useState('');

  const handleSaveSalon = async () => {
    if (!salonName.trim() || !address.trim() || !phone.trim()) {
      onToast('Please enter salon name, address, and business phone.');
      return;
    }
    setSaving(true);
    try {
      await saveSalonDoc(ownerId, {
        id: mySalon?.id,
        name: salonName,
        area,
        address,
        hours,
        phone,
        startingPrice: Number(startingPrice) || 0,
        image,
        about: about || 'Professional grooming services in Narmadapuram.',
        isOpen,
      });
      await onRefresh();
      onToast(mySalon ? 'Salon updated' : 'Salon created');
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadSalonImage = async (file: File) => {
    if (!mySalon) {
      onToast('Save your salon profile first before uploading an image.');
      return;
    }
    setSaving(true);
    try {
      const url = await uploadImageAsset(
        `salons/${ownerId}/${mySalon.id}/${Date.now()}-${file.name}`,
        file
      );
      setImage(url);
      onToast('Image uploaded to Firebase Storage');
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async () => {
    if (!mySalon || !svcName.trim()) return;
    setSaving(true);
    try {
      await saveSalonService(mySalon.id, ownerId, {
        name: svcName,
        category: svcCategory,
        price: Number(svcPrice) || 0,
        durationMin: Number(svcDuration) || 30,
        description: svcDesc,
      });
      setSvcName('');
      setSvcDesc('');
      await onRefresh();
      onToast('Service added');
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddBarber = async () => {
    if (!mySalon || !brbName.trim()) return;
    setSaving(true);
    try {
      await saveSalonBarber(mySalon.id, ownerId, {
        name: brbName,
        role: brbRole,
        experienceYears: Number(brbExp) || 1,
        avatar: brbAvatar,
        specialties: [brbRole],
      });
      setBrbName('');
      setBrbAvatar('');
      await onRefresh();
      onToast('Barber added');
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleBookingAction = async (bookingId: string, status: 'completed' | 'cancelled') => {
    setSaving(true);
    try {
      await ownerUpdateBookingStatus(bookingId, status);
      await onRefresh();
      onToast(`Booking marked ${status}`);
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-5 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white flex items-center gap-2">
            <Store className="w-5 h-5 text-[#C9A45C]" />
            Salon Owner Dashboard
          </h1>
          <p className="text-[13px] text-[#B5B5B5] mt-0.5">
            {mySalon
              ? `Managing ${mySalon.name} · Customer email/phone PII is hidden for privacy`
              : 'Create your salon listing to accept real appointments'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1B1B1B] border border-[#313030] overflow-x-auto no-scrollbar">
        {(['bookings', 'salon', 'services', 'barbers'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex-1 min-h-[40px] px-4 rounded-lg text-[13px] font-semibold capitalize whitespace-nowrap cursor-pointer transition-colors ${
              tab === key ? 'bg-[#C9A45C] text-[#261900]' : 'text-[#B5B5B5] hover:text-white'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <div className="flex flex-col gap-3">
          {bookings.length === 0 ? (
            <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-10 text-center text-[#B5B5B5] text-[14px]">
              <Calendar className="w-7 h-7 mx-auto mb-2 text-[#474646]" />
              No appointments received for your salon yet.
            </div>
          ) : (
            bookings.map((bk) => (
              <div
                key={bk.id}
                className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] text-[#C9A45C]">#{bk.id}</span>
                    <span className="text-[14px] font-semibold text-white">{bk.customerName}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#242424] text-[#B5B5B5] capitalize">
                      {bk.status}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#B5B5B5] mt-1">
                    {bk.serviceNames.join(', ')} · {bk.barberName}
                  </p>
                  <p className="text-[12px] text-[#B5B5B5] tabular-nums mt-0.5">
                    {bk.dateISO} at {bk.timeSlot} · ₹{bk.total} ({bk.paymentStatus || 'pending'})
                  </p>
                </div>
                {bk.status === 'upcoming' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleBookingAction(bk.id, 'completed')}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#003822] text-[#86F9BC] text-[12px] font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Complete
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleBookingAction(bk.id, 'cancelled')}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#68000E] text-[#FFDAD7] text-[12px] font-semibold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'salon' && (
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-5 flex flex-col gap-4 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-[#B5B5B5]">Salon Name</span>
              <input
                value={salonName}
                onChange={(e) => setSalonName(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-[#B5B5B5]">Area / Locality</span>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[12px] text-[#B5B5B5]">Full Address</span>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-[#B5B5B5]">Business Hours</span>
              <input
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-[#B5B5B5]">Business Phone</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] text-[#B5B5B5]">Starting Price (₹)</span>
              <input
                type="number"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white tabular-nums"
              />
            </label>
            <label className="flex items-center gap-2 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={isOpen}
                onChange={(e) => setIsOpen(e.target.checked)}
                className="w-5 h-5 accent-[#C9A45C]"
              />
              <span className="text-[14px] text-white">Currently Open</span>
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[12px] text-[#B5B5B5]">Cover Image URL (or upload below)</span>
              <div className="flex gap-2">
                <input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white"
                />
                <label className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-[12px] font-semibold text-white cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5 text-[#C9A45C]" />
                  Upload
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadSalonImage(f);
                    }}
                  />
                </label>
              </div>
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-[12px] text-[#B5B5B5]">About Salon</span>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="p-3 rounded-xl bg-[#242424] border border-[#313030] text-[14px] text-white resize-none"
              />
            </label>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveSalon()}
            className="self-start min-h-[44px] px-6 rounded-xl bg-[#C9A45C] hover:bg-[#E8C176] text-[#261900] text-[14px] font-semibold cursor-pointer"
          >
            {mySalon ? 'Update Salon' : 'Create Salon'}
          </button>
        </div>
      )}

      {tab === 'services' && (
        <div className="flex flex-col gap-4">
          {!mySalon ? (
            <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#313030] text-[14px] text-[#B5B5B5]">
              Create your salon profile first under the Salon tab.
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end">
                <input
                  value={svcName}
                  onChange={(e) => setSvcName(e.target.value)}
                  placeholder="Service name"
                  className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white sm:col-span-2"
                />
                <select
                  value={svcCategory}
                  onChange={(e) => setSvcCategory(e.target.value as ServiceCategory)}
                  className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white"
                >
                  <option value="haircut">Haircut</option>
                  <option value="beard">Beard</option>
                  <option value="facial">Facial</option>
                  <option value="massage">Massage</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    placeholder="₹"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white tabular-nums"
                  />
                  <input
                    type="number"
                    value={svcDuration}
                    onChange={(e) => setSvcDuration(e.target.value)}
                    placeholder="Min"
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleAddService()}
                  className="inline-flex items-center justify-center gap-1 min-h-[42px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mySalon.services.map((svc) => (
                  <div
                    key={svc.id}
                    className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-[15px] font-semibold text-white">{svc.name}</div>
                      <div className="text-[12px] text-[#B5B5B5] tabular-nums">
                        {svc.category} · ₹{svc.price} · {svc.durationMin} min
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeSalonService(mySalon.id, svc.id);
                        await onRefresh();
                        onToast('Service removed');
                      }}
                      aria-label="Delete service"
                      className="p-2 rounded-xl bg-[#242424] text-[#E05252] hover:bg-[#68000E] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'barbers' && (
        <div className="flex flex-col gap-4">
          {!mySalon ? (
            <div className="p-6 rounded-2xl bg-[#1B1B1B] border border-[#313030] text-[14px] text-[#B5B5B5]">
              Create your salon profile first under the Salon tab.
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  value={brbName}
                  onChange={(e) => setBrbName(e.target.value)}
                  placeholder="Barber name"
                  className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white"
                />
                <input
                  value={brbRole}
                  onChange={(e) => setBrbRole(e.target.value)}
                  placeholder="Role (e.g. Fade Expert)"
                  className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white"
                />
                <input
                  type="number"
                  value={brbExp}
                  onChange={(e) => setBrbExp(e.target.value)}
                  placeholder="Years exp"
                  className="min-h-[42px] px-3 rounded-xl bg-[#242424] border border-[#313030] text-[13px] text-white tabular-nums"
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleAddBarber()}
                  className="inline-flex items-center justify-center gap-1 min-h-[42px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Barber
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {myBarbers.map((brb) => (
                  <div
                    key={brb.id}
                    className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex items-center gap-3"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden border border-[#C9A45C] shrink-0">
                      <SmartImage
                        src={brb.avatar}
                        alt={brb.name}
                        fallbackType="avatar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-semibold text-white truncate">{brb.name}</div>
                      <div className="text-[12px] text-[#B5B5B5] truncate">
                        {brb.role} · {brb.experienceYears} yrs
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeSalonBarber(mySalon.id, brb.id);
                        await onRefresh();
                        onToast('Barber removed');
                      }}
                      aria-label="Remove barber"
                      className="p-2 rounded-xl bg-[#242424] text-[#E05252] hover:bg-[#68000E] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
