import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  AppNotification,
  Barber,
  Booking,
  CustomerProfile,
  Language,
  LocationOption,
  Salon,
  SalonReview,
  Screen,
  ServiceCategory,
  UserRole,
} from './types';
import { COPY } from './data/translations';
import {
  BARBERS as DEFAULT_BARBERS,
  INITIAL_CUSTOMER,
  LOCATIONS,
  POPULAR_HAIRCUTS,
  PROMO_OFFERS,
  SALONS as DEFAULT_SALONS,
} from './data/catalog';
import { auth, googleProvider, testConnection } from './firebase/config';
import { getFriendlyFirebaseError } from './firebase/errors';
import {
  HydratedUserSession,
  cancelBookingDb,
  createRealBooking,
  ensureUserSession,
  fetchAllSalonsWithDetails,
  fetchCustomerBookings,
  fetchOwnerBookings,
  fetchPublicReviews,
  fetchUserFavourites,
  fetchUserNotifications,
  markAllNotificationsReadDb,
  rescheduleBookingDb,
  submitBookingReview,
  toggleFavouriteRecord,
  updateUserPrivateProfile,
  updateUserPublicProfile,
  uploadImageAsset,
} from './firebase/firestoreService';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { LocationSheet, NotificationsSheet, Toast } from './components/Sheets';
import { AuthSheet } from './components/AuthSheet';
import { HomeView } from './views/HomeView';
import { SearchView } from './views/SearchView';
import { SalonDetailsView } from './views/SalonDetailsView';
import { BookAppointmentView } from './views/BookAppointmentView';
import { BookingsView } from './views/BookingsView';
import { FavouritesView } from './views/FavouritesView';
import { ProfileView } from './views/ProfileView';
import { OwnerDashboardView } from './views/OwnerDashboardView';
import { AdminDashboardView } from './views/AdminDashboardView';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<HydratedUserSession | null>(null);
  const [authSheetOpen, setAuthSheetOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const pendingRoleRef = useRef<UserRole>('customer');

  // Public display prefs (kept locally for unauthenticated guests, synced to Firestore when signed in)
  const [language, setLanguage] = useState<Language>('en');
  const [locationId, setLocationId] = useState<string>(LOCATIONS[0].id);

  // Live Firestore collections (zero fake bookings or fake payments!)
  const [salons, setSalons] = useState<Salon[]>(DEFAULT_SALONS);
  const [barbers, setBarbers] = useState<Barber[]>(DEFAULT_BARBERS);
  const [usingLiveCatalog, setUsingLiveCatalog] = useState(false);
  const [reviews, setReviews] = useState<SalonReview[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ownerBookings, setOwnerBookings] = useState<Booking[]>([]);
  const [favouriteSalons, setFavouriteSalons] = useState<string[]>([]);
  const [favouriteBarbers, setFavouriteBarbers] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Navigation & UI state
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [selectedSalonId, setSelectedSalonId] = useState<string>(DEFAULT_SALONS[0].id);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [preselectedBarberId, setPreselectedBarberId] = useState<string | null>(null);
  const [preselectedPromo, setPreselectedPromo] = useState<string>('');
  const [searchInitCategory, setSearchInitCategory] = useState<ServiceCategory | 'all'>('all');
  const [searchInitMap, setSearchInitMap] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const [locationSheetOpen, setLocationSheetOpen] = useState(false);
  const [notifSheetOpen, setNotifSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    try {
      const [{ salons: liveSalons, barbers: liveBarbers }, liveReviews] =
        await Promise.all([fetchAllSalonsWithDetails(), fetchPublicReviews()]);
      if (liveSalons.length > 0) {
        setSalons(liveSalons);
        setBarbers(liveBarbers);
        setUsingLiveCatalog(true);
      } else {
        setSalons(DEFAULT_SALONS);
        setBarbers(DEFAULT_BARBERS);
        setUsingLiveCatalog(false);
      }
      setReviews(liveReviews);
    } catch {
      // Keep UI responsive with read-only showcase catalog if Firestore is unreachable
    }
  }, []);

  const refreshUserData = useCallback(async (userSession: HydratedUserSession) => {
    try {
      const [custBookings, favs, notifs] = await Promise.all([
        fetchCustomerBookings(userSession.uid),
        fetchUserFavourites(userSession.uid),
        fetchUserNotifications(userSession.uid),
      ]);
      setBookings(custBookings);
      setFavouriteSalons(favs.salonIds);
      setFavouriteBarbers(favs.barberIds);
      setNotifications(notifs);
      if (userSession.role === 'owner' || userSession.isAdmin) {
        const owBks = await fetchOwnerBookings(userSession.uid);
        setOwnerBookings(owBks);
      }
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  }, [showToast]);

  // Boot connectivity check + catalog fetch
  useEffect(() => {
    void testConnection();
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setSession(null);
        setBookings([]);
        setOwnerBookings([]);
        setFavouriteSalons([]);
        setFavouriteBarbers([]);
        setNotifications([]);
        setAuthReady(true);
        return;
      }
      try {
        const hydrated = await ensureUserSession(
          fbUser,
          pendingRoleRef.current,
          locationId
        );
        setSession(hydrated);
        setLanguage(hydrated.language);
        setLocationId(hydrated.locationId);
        await refreshUserData(hydrated);
      } catch (err) {
        showToast(getFriendlyFirebaseError(err));
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [refreshUserData, showToast]);

  const handleSignInGoogle = async (desiredRole: UserRole) => {
    pendingRoleRef.current = desiredRole;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthSheetOpen(false);
      showToast('Signed in successfully');
    } catch (err) {
      setAuthError(getFriendlyFirebaseError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setActiveScreen('home');
    showToast('Signed out');
  };

  const t = COPY[language];
  const currentLocation: LocationOption =
    LOCATIONS.find((l) => l.id === locationId) || LOCATIONS[0];
  const activeSalon = useMemo(
    () => salons.find((s) => s.id === selectedSalonId) || salons[0] || DEFAULT_SALONS[0],
    [salons, selectedSalonId]
  );
  const unreadCount = notifications.filter((n) => !n.read).length;

  const customerProfile: CustomerProfile = session
    ? {
        name: session.displayName,
        phone: session.phone,
        email: session.email,
        avatar: session.photoURL || INITIAL_CUSTOMER.avatar,
        smsReminders: session.smsReminders,
        offerAlerts: session.offerAlerts,
      }
    : {
        name: 'Guest',
        phone: '',
        email: '',
        avatar: INITIAL_CUSTOMER.avatar,
        smsReminders: true,
        offerAlerts: true,
      };

  const navigate = (screen: Screen) => {
    if (screen === 'owner-dashboard' && (!session || (session.role !== 'owner' && !session.isAdmin))) {
      setAuthSheetOpen(true);
      return;
    }
    if (screen === 'admin-dashboard' && !session?.isAdmin) {
      showToast('Admin privileges required.');
      return;
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleLanguage = async () => {
    const next: Language = language === 'en' ? 'hi' : 'en';
    setLanguage(next);
    if (session) {
      try {
        await updateUserPublicProfile(session.uid, { language: next });
        setSession({ ...session, language: next });
      } catch (err) {
        showToast(getFriendlyFirebaseError(err));
      }
    }
  };

  const handleSelectLocation = async (loc: LocationOption) => {
    setLocationId(loc.id);
    showToast(language === 'hi' ? loc.labelHi : loc.label);
    if (session) {
      try {
        await updateUserPublicProfile(session.uid, { locationId: loc.id });
        setSession({ ...session, locationId: loc.id });
      } catch (err) {
        showToast(getFriendlyFirebaseError(err));
      }
    }
  };

  const handleToggleFavouriteSalon = async (salonId: string) => {
    if (!session) {
      setAuthSheetOpen(true);
      showToast('Sign in to save favourites');
      return;
    }
    if (!usingLiveCatalog) {
      showToast('Import salons into Firestore via Admin Dashboard to enable saved favourites.');
      return;
    }
    const exists = favouriteSalons.includes(salonId);
    try {
      await toggleFavouriteRecord(session.uid, 'salon', salonId, salonId, !exists);
      setFavouriteSalons((prev) =>
        exists ? prev.filter((id) => id !== salonId) : [...prev, salonId]
      );
      showToast(exists ? 'Removed from favourites' : 'Saved to favourites');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleToggleFavouriteBarber = async (barberId: string) => {
    if (!session) {
      setAuthSheetOpen(true);
      showToast('Sign in to save barbers');
      return;
    }
    if (!usingLiveCatalog) {
      showToast('Import salons into Firestore via Admin Dashboard to enable saved barbers.');
      return;
    }
    const barber = barbers.find((b) => b.id === barberId);
    if (!barber) return;
    const exists = favouriteBarbers.includes(barberId);
    try {
      await toggleFavouriteRecord(session.uid, 'barber', barberId, barber.salonId, !exists);
      setFavouriteBarbers((prev) =>
        exists ? prev.filter((id) => id !== barberId) : [...prev, barberId]
      );
      showToast(exists ? 'Removed barber' : 'Barber saved to favourites');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleOpenSearch = (mapMode = false, category: ServiceCategory | 'all' = 'all') => {
    setSearchInitMap(mapMode);
    setSearchInitCategory(category);
    setSearchKey((k) => k + 1);
    navigate('search');
  };

  const handleViewSalon = (
    salonId: string,
    preselectServiceId?: string,
    promoCode?: string
  ) => {
    setSelectedSalonId(salonId);
    setSelectedServiceIds(preselectServiceId ? [preselectServiceId] : []);
    setPreselectedPromo(promoCode || '');
    setPreselectedBarberId(null);
    navigate('salon-details');
  };

  const handleBookBarber = (barber: Barber) => {
    const salon = salons.find((s) => s.id === barber.salonId) || salons[0];
    setSelectedSalonId(salon.id);
    setPreselectedBarberId(barber.id);
    setSelectedServiceIds(salon.services[0] ? [salon.services[0].id] : []);
    setPreselectedPromo('');
    navigate('book');
  };

  const handleToggleService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleProceedToBook = (barberId?: string | null) => {
    if (selectedServiceIds.length === 0 && activeSalon.services[0]) {
      setSelectedServiceIds([activeSalon.services[0].id]);
    }
    setPreselectedBarberId(barberId || null);
    navigate('book');
  };

  const handleConfirmBooking = async (params: {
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
  }): Promise<Booking | null> => {
    if (!session) {
      setAuthSheetOpen(true);
      return null;
    }
    if (!usingLiveCatalog || !params.salon.ownerId) {
      showToast(
        'This showcase salon is not yet published in Firestore. Add a real salon via Owner or Admin Dashboard to accept bookings.'
      );
      return null;
    }
    try {
      const created = await createRealBooking({
        customerId: session.uid,
        ...params,
      });
      await refreshUserData(session);
      showToast(`Booking #${created.id} saved (payment pending)`);
      return created;
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
      return null;
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!session) return;
    try {
      await cancelBookingDb(bookingId);
      await refreshUserData(session);
      showToast('Booking cancelled');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleRescheduleBooking = async (
    bookingId: string,
    dateISO: string,
    timeSlot: string
  ) => {
    if (!session) return;
    try {
      await rescheduleBookingDb(bookingId, dateISO, timeSlot);
      await refreshUserData(session);
      showToast(`Rescheduled to ${dateISO} · ${timeSlot}`);
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleBookAgain = (booking: Booking) => {
    setSelectedSalonId(booking.salonId);
    setSelectedServiceIds(booking.serviceIds);
    setPreselectedBarberId(booking.barberId);
    setPreselectedPromo('');
    navigate('book');
  };

  const handleSubmitReview = async (booking: Booking, rating: number, comment: string) => {
    if (!session) return;
    try {
      const newRev = await submitBookingReview(
        booking,
        session.uid,
        session.displayName,
        rating,
        comment
      );
      setReviews((prev) => [newRev, ...prev]);
      await refreshUserData(session);
      showToast('Review submitted — thank you!');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleUpdateCustomer = async (patch: Partial<CustomerProfile>) => {
    if (!session) return;
    try {
      if (patch.name !== undefined || patch.avatar !== undefined) {
        await updateUserPublicProfile(session.uid, {
          displayName: patch.name,
          photoURL: patch.avatar,
        });
      }
      if (
        patch.phone !== undefined ||
        patch.email !== undefined ||
        patch.smsReminders !== undefined ||
        patch.offerAlerts !== undefined
      ) {
        await updateUserPrivateProfile(session.uid, {
          phone: patch.phone,
          email: patch.email,
          smsReminders: patch.smsReminders,
          offerAlerts: patch.offerAlerts,
        });
      }
      setSession((prev) =>
        prev
          ? {
              ...prev,
              displayName: patch.name ?? prev.displayName,
              photoURL: patch.avatar ?? prev.photoURL,
              phone: patch.phone ?? prev.phone,
              email: patch.email ?? prev.email,
              smsReminders: patch.smsReminders ?? prev.smsReminders,
              offerAlerts: patch.offerAlerts ?? prev.offerAlerts,
            }
          : null
      );
      showToast('Profile saved to Firebase');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleUploadAvatar = async (file: File) => {
    if (!session) return;
    try {
      const url = await uploadImageAsset(
        `avatars/${session.uid}/${Date.now()}-${file.name}`,
        file
      );
      await handleUpdateCustomer({ avatar: url });
      showToast('Profile photo updated');
    } catch (err) {
      showToast(getFriendlyFirebaseError(err));
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    showToast(label);
  };

  const totalSavings = bookings.reduce((sum, b) => sum + (b.discount || 0), 0);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        <div className="text-[14px] text-[#B5B5B5]">Connecting to StyleHub...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#111111] text-white flex flex-col pb-20 md:pb-8">
      <Header
        activeScreen={activeScreen}
        onNavigate={navigate}
        language={language}
        onToggleLanguage={() => void handleToggleLanguage()}
        t={t}
        location={currentLocation}
        onOpenLocation={() => setLocationSheetOpen(true)}
        unreadCount={unreadCount}
        onOpenNotifications={() => {
          if (!session) {
            setAuthSheetOpen(true);
            return;
          }
          setNotifSheetOpen(true);
        }}
        avatarUrl={customerProfile.avatar}
        customerName={customerProfile.name}
        showSearchTrigger={activeScreen === 'home'}
        onOpenSearch={() => handleOpenSearch(false, 'all')}
      />

      <main className="flex-1 w-full">
        {activeScreen === 'home' && (
          <HomeView
            language={language}
            t={t}
            salons={salons}
            popularHaircuts={POPULAR_HAIRCUTS}
            barbers={barbers}
            favouriteSalons={favouriteSalons}
            onToggleFavouriteSalon={(id) => void handleToggleFavouriteSalon(id)}
            onSelectCategory={(cat) => handleOpenSearch(false, cat)}
            onOpenSearch={(mapMode) => handleOpenSearch(Boolean(mapMode), 'all')}
            onViewSalon={handleViewSalon}
            onBookBarber={handleBookBarber}
            onCopyPromo={(code) => void handleCopyText(code, `${code} ${t.copied.toLowerCase()}`)}
          />
        )}

        {activeScreen === 'search' && (
          <SearchView
            key={searchKey}
            language={language}
            t={t}
            salons={salons}
            initialCategory={searchInitCategory}
            initialMapMode={searchInitMap}
            favouriteSalons={favouriteSalons}
            onToggleFavouriteSalon={(id) => void handleToggleFavouriteSalon(id)}
            onViewSalon={(id) => handleViewSalon(id)}
          />
        )}

        {activeScreen === 'salon-details' && (
          <SalonDetailsView
            salon={activeSalon}
            barbers={barbers}
            reviews={reviews}
            selectedServiceIds={selectedServiceIds}
            onToggleService={handleToggleService}
            isFavourite={favouriteSalons.includes(activeSalon.id)}
            onToggleFavourite={(id) => void handleToggleFavouriteSalon(id)}
            favouriteBarbers={favouriteBarbers}
            onToggleFavouriteBarber={(id) => void handleToggleFavouriteBarber(id)}
            onBack={() => navigate('home')}
            onProceedToBook={handleProceedToBook}
            onShare={(text) => void handleCopyText(text, 'Salon details copied')}
            language={language}
            t={t}
          />
        )}

        {activeScreen === 'book' && (
          <BookAppointmentView
            salon={activeSalon}
            barbers={barbers}
            initialServiceIds={selectedServiceIds}
            initialBarberId={preselectedBarberId}
            initialPromoCode={preselectedPromo}
            customer={customerProfile}
            isSignedIn={Boolean(session)}
            onRequireAuth={() => setAuthSheetOpen(true)}
            language={language}
            t={t}
            onBack={() => navigate('salon-details')}
            onConfirmBooking={handleConfirmBooking}
            onViewBookings={() => navigate('bookings')}
            onGoHome={() => navigate('home')}
          />
        )}

        {activeScreen === 'bookings' && (
          session ? (
            <BookingsView
              bookings={bookings}
              language={language}
              t={t}
              onCancelBooking={(id) => void handleCancelBooking(id)}
              onRescheduleBooking={(id, d, s) => void handleRescheduleBooking(id, d, s)}
              onBookAgain={handleBookAgain}
              onSubmitReview={(b, r, c) => void handleSubmitReview(b, r, c)}
              onExplore={() => handleOpenSearch(false, 'all')}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
              <h1 className="text-[20px] font-bold text-white">{t.navBookings}</h1>
              <p className="text-[14px] text-[#B5B5B5]">
                Sign in with Google to view your real appointments and booking history.
              </p>
              <button
                type="button"
                onClick={() => setAuthSheetOpen(true)}
                className="min-h-[44px] px-6 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          )
        )}

        {activeScreen === 'favourites' && (
          session ? (
            <FavouritesView
              salons={salons}
              barbers={barbers}
              favouriteSalons={favouriteSalons}
              favouriteBarbers={favouriteBarbers}
              onToggleFavouriteSalon={(id) => void handleToggleFavouriteSalon(id)}
              onToggleFavouriteBarber={(id) => void handleToggleFavouriteBarber(id)}
              onViewSalon={(id) => handleViewSalon(id)}
              onBookBarber={handleBookBarber}
              onExplore={() => handleOpenSearch(false, 'all')}
              language={language}
              t={t}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
              <h1 className="text-[20px] font-bold text-white">{t.navFavourites}</h1>
              <p className="text-[14px] text-[#B5B5B5]">
                Sign in with Google to sync your saved salons and barbers across devices.
              </p>
              <button
                type="button"
                onClick={() => setAuthSheetOpen(true)}
                className="min-h-[44px] px-6 rounded-xl bg-[#C9A45C] text-[#261900] text-[14px] font-semibold cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          )
        )}

        {activeScreen === 'profile' && (
          <ProfileView
            isSignedIn={Boolean(session)}
            role={session?.role || 'customer'}
            isAdmin={Boolean(session?.isAdmin)}
            customer={customerProfile}
            onUpdateCustomer={handleUpdateCustomer}
            onUploadAvatar={session ? handleUploadAvatar : undefined}
            onOpenAuth={() => setAuthSheetOpen(true)}
            onSignOut={handleSignOut}
            onOpenOwnerDashboard={() => navigate('owner-dashboard')}
            onOpenAdminDashboard={() => navigate('admin-dashboard')}
            language={language}
            onToggleLanguage={() => void handleToggleLanguage()}
            location={currentLocation}
            onOpenLocation={() => setLocationSheetOpen(true)}
            promoOffers={PROMO_OFFERS}
            onCopyPromo={(code) => void handleCopyText(code, `${code} ${t.copied.toLowerCase()}`)}
            bookingsCount={bookings.length}
            favouritesCount={favouriteSalons.length + favouriteBarbers.length}
            totalSavings={totalSavings}
            t={t}
          />
        )}

        {activeScreen === 'owner-dashboard' && session && (
          <OwnerDashboardView
            ownerId={session.uid}
            salons={usingLiveCatalog ? salons : []}
            barbers={usingLiveCatalog ? barbers : []}
            bookings={ownerBookings}
            onRefresh={async () => {
              await refreshPublicCatalog();
              await refreshUserData(session);
            }}
            onToast={showToast}
          />
        )}

        {activeScreen === 'admin-dashboard' && session?.isAdmin && (
          <AdminDashboardView
            adminUid={session.uid}
            salons={usingLiveCatalog ? salons : []}
            onRefreshSalons={refreshPublicCatalog}
            onToast={showToast}
          />
        )}
      </main>

      <BottomNav activeScreen={activeScreen} onNavigate={navigate} t={t} />

      <AuthSheet
        open={authSheetOpen}
        onClose={() => {
          setAuthSheetOpen(false);
          setAuthError(null);
        }}
        onSignInGoogle={handleSignInGoogle}
        loading={authLoading}
        error={authError}
      />

      <LocationSheet
        open={locationSheetOpen}
        onClose={() => setLocationSheetOpen(false)}
        locations={LOCATIONS}
        selectedId={locationId}
        onSelect={(loc) => void handleSelectLocation(loc)}
        language={language}
        t={t}
      />

      <NotificationsSheet
        open={notifSheetOpen}
        onClose={() => setNotifSheetOpen(false)}
        notifications={notifications}
        onMarkAllRead={async () => {
          const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
          await markAllNotificationsReadDb(unreadIds);
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        }}
        language={language}
        t={t}
      />

      <Toast message={toast} />
    </div>
  );
}
