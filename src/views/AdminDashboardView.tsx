import { useEffect, useState } from 'react';
import { BadgeCheck, ShieldCheck, Users } from 'lucide-react';
import { Booking, PaymentRecord, Salon } from '../types';
import {
  AdminUserSummary,
  adminListUsers,
  adminSetSalonVerified,
  adminUpdatePaymentStatus,
  fetchAllBookingsAdmin,
  fetchPayments,
  ownerUpdateBookingStatus,
  saveSalonBarber,
  saveSalonDoc,
  saveSalonService,
} from '../firebase/firestoreService';
import { BARBERS, SALONS } from '../data/catalog';
import { getFriendlyFirebaseError } from '../firebase/errors';

interface AdminDashboardViewProps {
  adminUid: string;
  salons: Salon[];
  onRefreshSalons: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminDashboardView({
  adminUid,
  salons,
  onRefreshSalons,
  onToast,
}: AdminDashboardViewProps) {
  const [tab, setTab] = useState<'bookings' | 'salons' | 'users' | 'payments'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [bks, usrs, pays] = await Promise.all([
        fetchAllBookingsAdmin(),
        adminListUsers(),
        fetchPayments('admin', adminUid),
      ]);
      setBookings(bks);
      setUsers(usrs);
      setPayments(pays);
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, [adminUid]);

  const handleImportStarterCatalog = async () => {
    setImporting(true);
    try {
      for (const s of SALONS) {
        await saveSalonDoc(adminUid, {
          id: s.id,
          name: s.name,
          area: s.area,
          areaHi: s.areaHi,
          address: s.address,
          hours: s.hours,
          phone: s.phone,
          startingPrice: s.startingPrice,
          image: s.image,
          about: s.about,
          isOpen: s.isOpen,
          distanceKm: s.distanceKm,
        });
        for (const svc of s.services) {
          await saveSalonService(s.id, adminUid, {
            id: svc.id,
            name: svc.name,
            nameHi: svc.nameHi,
            category: svc.category,
            price: svc.price,
            durationMin: svc.durationMin,
            description: svc.description,
          });
        }
        const matchingBarbers = BARBERS.filter((b) => b.salonId === s.id);
        for (const brb of matchingBarbers) {
          await saveSalonBarber(s.id, adminUid, {
            id: brb.id,
            name: brb.name,
            role: brb.role,
            experienceYears: brb.experienceYears,
            avatar: brb.avatar,
            specialties: brb.specialties,
          });
        }
        await adminSetSalonVerified(s.id, true);
      }
      await onRefreshSalons();
      onToast('Starter Narmadapuram salon catalog imported to Firestore');
    } catch (err) {
      onToast(getFriendlyFirebaseError(err));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-5 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C9A45C]" />
            Admin Dashboard
          </h1>
          <p className="text-[13px] text-[#B5B5B5] mt-0.5">
            Protected by locked <code className="font-mono text-white">admins/&#123;uid&#125;</code> rule verification
          </p>
        </div>

        {salons.length === 0 && (
          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImportStarterCatalog()}
            className="min-h-[42px] px-4 rounded-xl bg-[#C9A45C] text-[#261900] text-[13px] font-semibold cursor-pointer"
          >
            {importing ? 'Importing...' : 'Import Starter Salon Catalog'}
          </button>
        )}
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4">
          <div className="text-[12px] text-[#B5B5B5]">Total Bookings</div>
          <div className="text-[24px] font-bold text-white tabular-nums mt-1">
            {bookings.length}
          </div>
        </div>
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4">
          <div className="text-[12px] text-[#B5B5B5]">Registered Salons</div>
          <div className="text-[24px] font-bold text-white tabular-nums mt-1">
            {salons.length}
          </div>
        </div>
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4">
          <div className="text-[12px] text-[#B5B5B5]">Registered Users</div>
          <div className="text-[24px] font-bold text-white tabular-nums mt-1">
            {users.length}
          </div>
        </div>
        <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4">
          <div className="text-[12px] text-[#B5B5B5]">Payment Records</div>
          <div className="text-[24px] font-bold text-[#C9A45C] tabular-nums mt-1">
            {payments.length}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#1B1B1B] border border-[#313030] overflow-x-auto no-scrollbar">
        {(['bookings', 'salons', 'users', 'payments'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`flex-1 min-h-[40px] px-4 rounded-lg text-[13px] font-semibold capitalize whitespace-nowrap cursor-pointer ${
              tab === k ? 'bg-[#C9A45C] text-[#261900]' : 'text-[#B5B5B5] hover:text-white'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#B5B5B5] text-[14px]">Loading live Firestore records...</div>
      ) : tab === 'bookings' ? (
        <div className="flex flex-col gap-3">
          {bookings.length === 0 ? (
            <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-10 text-center text-[#B5B5B5] text-[14px]">
              No bookings recorded in Firestore yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] text-[#C9A45C]">#{b.id}</span>
                    <span className="text-[14px] font-semibold text-white">{b.salonName}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#242424] text-[#B5B5B5] capitalize">
                      {b.status}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#B5B5B5] tabular-nums mt-1">
                    {b.customerName} · {b.dateISO} {b.timeSlot} · ₹{b.total}
                  </div>
                </div>
                {b.status === 'upcoming' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await ownerUpdateBookingStatus(b.id, 'completed');
                        await loadAdminData();
                        onToast('Booking completed');
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-[#003822] text-[#86F9BC] text-[12px] font-semibold cursor-pointer"
                    >
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await ownerUpdateBookingStatus(b.id, 'cancelled');
                        await loadAdminData();
                        onToast('Booking cancelled');
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-[#68000E] text-[#FFDAD7] text-[12px] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : tab === 'salons' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {salons.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-semibold text-white truncate">{s.name}</span>
                  {s.verified && <BadgeCheck className="w-4 h-4 text-[#C9A45C]" />}
                </div>
                <div className="text-[12px] text-[#B5B5B5] truncate">
                  {s.area} · {s.services.length} services
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await adminSetSalonVerified(s.id, !s.verified);
                  await onRefreshSalons();
                  onToast(s.verified ? 'Verification removed' : 'Salon verified');
                }}
                className="min-h-[36px] px-3.5 rounded-xl bg-[#242424] border border-[#313030] hover:border-[#C9A45C] text-[12px] font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                {s.verified ? 'Unverify' : 'Verify'}
              </button>
            </div>
          ))}
        </div>
      ) : tab === 'users' ? (
        <div className="flex flex-col gap-2.5">
          {users.map((u) => (
            <div
              key={u.uid}
              className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Users className="w-4 h-4 text-[#C9A45C] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-white truncate">{u.displayName}</div>
                  <div className="text-[12px] text-[#B5B5B5] truncate">
                    Role: {u.role} · Joined {u.createdAt}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#B5B5B5] shrink-0">
                {u.uid.slice(0, 8)}...
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {payments.length === 0 ? (
            <div className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-10 text-center text-[#B5B5B5] text-[14px]">
              No payment records yet.
            </div>
          ) : (
            payments.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-[#1B1B1B] border border-[#313030] p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-[12px] text-[#C9A45C]">{p.id}</div>
                  <div className="text-[14px] font-semibold text-white tabular-nums">
                    ₹{p.amount} {p.currency} · {p.method.toUpperCase()} · {p.status}
                  </div>
                  <div className="text-[12px] text-[#B5B5B5]">Booking #{p.bookingId}</div>
                </div>
                {p.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminUpdatePaymentStatus(p.id, 'verified');
                        await loadAdminData();
                        onToast('Payment marked verified');
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-[#003822] text-[#86F9BC] text-[12px] font-semibold cursor-pointer"
                    >
                      Verify Received
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminUpdatePaymentStatus(p.id, 'refunded');
                        await loadAdminData();
                        onToast('Payment marked refunded');
                      }}
                      className="min-h-[36px] px-3 rounded-xl bg-[#68000E] text-[#FFDAD7] text-[12px] font-semibold cursor-pointer"
                    >
                      Refund
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
