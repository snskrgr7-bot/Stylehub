import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  AppNotification,
  Barber,
  Booking,
  BookingStatus,
  Language,
  PaymentRecord,
  Salon,
  SalonReview,
  SalonService,
  ServiceCategory,
  UserRole,
} from '../types';
import { db, storage } from './config';
import { OperationType, handleFirestoreError } from './errors';

export interface HydratedUserSession {
  uid: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  isAdmin: boolean;
  language: Language;
  locationId: string;
  email: string;
  phone: string;
  smsReminders: boolean;
  offerAlerts: boolean;
}

export interface AdminUserSummary {
  uid: string;
  displayName: string;
  role: UserRole;
  locationId: string;
  createdAt: string;
}

function toIsoDateTime(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function toShortDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  if (typeof value === 'string') return value;
  return 'Recent';
}

function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return cleaned || `id-${Date.now()}`;
}

export async function checkIsAdmin(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    // Expected when non-admin users get permission-denied on missing doc or unverified state
    return false;
  }
}

export async function ensureUserSession(
  fbUser: User,
  desiredRole: 'customer' | 'owner' = 'customer',
  defaultLocationId = 'meenakshi-chowk'
): Promise<HydratedUserSession> {
  const uid = fbUser.uid;
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  let publicData: Record<string, unknown> | null = null;
  let privateData: Record<string, unknown> | null = null;

  try {
    const pubSnap = await getDoc(userRef);
    if (pubSnap.exists()) {
      publicData = pubSnap.data() as Record<string, unknown>;
    } else {
      const payload = {
        uid,
        displayName: clampStr(fbUser.displayName || 'StyleHub User', 80),
        photoURL: clampStr(fbUser.photoURL || '', 500),
        role: desiredRole,
        language: 'en' as Language,
        locationId: defaultLocationId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, payload);
      publicData = { ...payload };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  try {
    const privSnap = await getDoc(privateRef);
    if (privSnap.exists()) {
      privateData = privSnap.data() as Record<string, unknown>;
    } else {
      const privPayload = {
        uid,
        email: clampStr(fbUser.email || '', 160),
        phone: clampStr(fbUser.phoneNumber || '', 24),
        smsReminders: true,
        offerAlerts: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(privateRef, privPayload);
      privateData = { ...privPayload };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/private/info`);
  }

  const isAdmin = await checkIsAdmin(uid);
  const storedRole = (publicData?.role === 'owner' ? 'owner' : 'customer') as UserRole;

  return {
    uid,
    displayName: String(publicData?.displayName || fbUser.displayName || 'StyleHub User'),
    photoURL: String(publicData?.photoURL || fbUser.photoURL || ''),
    role: storedRole,
    isAdmin,
    language: publicData?.language === 'hi' ? 'hi' : 'en',
    locationId: String(publicData?.locationId || defaultLocationId),
    email: String(privateData?.email || fbUser.email || ''),
    phone: String(privateData?.phone || ''),
    smsReminders: Boolean(privateData?.smsReminders ?? true),
    offerAlerts: Boolean(privateData?.offerAlerts ?? true),
  };
}

export async function updateUserPublicProfile(
  uid: string,
  patch: Partial<{ displayName: string; photoURL: string; language: Language; locationId: string }>
): Promise<void> {
  const path = `users/${uid}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) clean.displayName = clampStr(patch.displayName, 80);
  if (patch.photoURL !== undefined) clean.photoURL = clampStr(patch.photoURL, 500);
  if (patch.language !== undefined) clean.language = patch.language;
  if (patch.locationId !== undefined) clean.locationId = sanitizeId(patch.locationId).slice(0, 64);

  try {
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPrivateProfile(
  uid: string,
  patch: Partial<{ email: string; phone: string; smsReminders: boolean; offerAlerts: boolean }>
): Promise<void> {
  const path = `users/${uid}/private/info`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.email !== undefined) clean.email = clampStr(patch.email, 160);
  if (patch.phone !== undefined) clean.phone = clampStr(patch.phone, 24);
  if (patch.smsReminders !== undefined) clean.smsReminders = patch.smsReminders;
  if (patch.offerAlerts !== undefined) clean.offerAlerts = patch.offerAlerts;

  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllSalonsWithDetails(): Promise<{
  salons: Salon[];
  barbers: Barber[];
}> {
  const salonsPath = 'salons';
  let salonDocs;
  try {
    const q = query(collection(db, salonsPath), limit(50));
    salonDocs = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, salonsPath);
  }

  const salons: Salon[] = [];
  const barbers: Barber[] = [];

  for (const sDoc of salonDocs.docs) {
    const d = sDoc.data();
    const salonId = sDoc.id;

    let services: SalonService[] = [];
    try {
      const svcSnap = await getDocs(query(collection(db, 'salons', salonId, 'services'), limit(50)));
      services = svcSnap.docs.map((docSnap) => {
        const sd = docSnap.data();
        return {
          id: docSnap.id,
          name: String(sd.name || ''),
          nameHi: String(sd.nameHi || sd.name || ''),
          category: (sd.category || 'haircut') as ServiceCategory,
          price: Number(sd.price || 0),
          durationMin: Number(sd.durationMin || 30),
          description: String(sd.description || ''),
          descriptionHi: String(sd.descriptionHi || sd.description || ''),
          active: Boolean(sd.active ?? true),
        };
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `salons/${salonId}/services`);
    }

    try {
      const brbSnap = await getDocs(query(collection(db, 'salons', salonId, 'barbers'), limit(30)));
      brbSnap.docs.forEach((docSnap) => {
        const bd = docSnap.data();
        barbers.push({
          id: docSnap.id,
          salonId,
          ownerId: String(bd.ownerId || d.ownerId || ''),
          name: String(bd.name || ''),
          role: String(bd.role || 'Barber'),
          roleHi: String(bd.roleHi || bd.role || 'नाई'),
          rating: Number(bd.rating || 5),
          reviewCount: Number(bd.reviewCount || 0),
          experienceYears: Number(bd.experienceYears || 1),
          avatar: String(bd.avatar || ''),
          specialties: Array.isArray(bd.specialties) ? bd.specialties.map(String) : [],
          active: Boolean(bd.active ?? true),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `salons/${salonId}/barbers`);
    }

    salons.push({
      id: salonId,
      ownerId: String(d.ownerId || ''),
      name: String(d.name || ''),
      area: String(d.area || ''),
      areaHi: String(d.areaHi || d.area || ''),
      address: String(d.address || ''),
      distanceKm: Number(d.distanceKm || 0),
      rating: Number(d.rating || 0),
      reviewCount: Number(d.reviewCount || 0),
      startingPrice: Number(d.startingPrice || 0),
      verified: Boolean(d.verified),
      isOpen: Boolean(d.isOpen),
      hours: String(d.hours || ''),
      phone: String(d.phone || ''),
      image: String(d.image || ''),
      about: String(d.about || ''),
      aboutHi: String(d.aboutHi || d.about || ''),
      amenities: Array.isArray(d.amenities) ? d.amenities.map(String) : [],
      mapCoords: {
        x: Number(d.mapX ?? 50),
        y: Number(d.mapY ?? 50),
      },
      services,
    });
  }

  return { salons, barbers };
}

export async function fetchPublicReviews(salonId?: string): Promise<SalonReview[]> {
  const path = 'reviews';
  try {
    const q = salonId
      ? query(collection(db, path), where('salonId', '==', salonId), limit(50))
      : query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        salonId: String(d.salonId || ''),
        bookingId: String(d.bookingId || ''),
        authorId: String(d.authorId || ''),
        author: String(d.authorName || 'Customer'),
        rating: Number(d.rating || 5),
        date: toShortDate(d.createdAt),
        service: String(d.serviceName || ''),
        comment: String(d.comment || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCustomerBookings(customerId: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('customerId', '==', customerId),
      limit(50)
    );
    const snap = await getDocs(q);
    return mapBookingDocs(snap.docs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOwnerBookings(ownerId: string): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(
      collection(db, path),
      where('salonOwnerId', '==', ownerId),
      limit(50)
    );
    const snap = await getDocs(q);
    return mapBookingDocs(snap.docs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBookingsAdmin(): Promise<Booking[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return mapBookingDocs(snap.docs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function mapBookingDocs(
  docs: { id: string; data: () => Record<string, unknown> }[]
): Booking[] {
  return docs
    .map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        customerId: String(d.customerId || ''),
        salonId: String(d.salonId || ''),
        salonOwnerId: String(d.salonOwnerId || ''),
        salonName: String(d.salonName || ''),
        salonArea: String(d.salonArea || ''),
        salonImage: String(d.salonImage || ''),
        serviceIds: Array.isArray(d.serviceIds) ? d.serviceIds.map(String) : [],
        serviceNames: Array.isArray(d.serviceNames) ? d.serviceNames.map(String) : [],
        barberId: d.barberId ? String(d.barberId) : null,
        barberName: String(d.barberName || 'Any Available'),
        dateISO: String(d.dateISO || ''),
        timeSlot: String(d.timeSlot || ''),
        subtotal: Number(d.subtotal || 0),
        discount: Number(d.discount || 0),
        total: Number(d.total || 0),
        promoCode: d.promoCode ? String(d.promoCode) : undefined,
        paymentMethod: (d.paymentMethod === 'upi' ? 'upi' : 'salon') as 'salon' | 'upi',
        paymentStatus: (d.paymentStatus || 'pending') as 'pending' | 'verified' | 'refunded',
        customerName: String(d.customerName || 'Customer'),
        status: (d.status || 'upcoming') as BookingStatus,
        createdAt: toIsoDateTime(d.createdAt),
        reviewed: Boolean(d.reviewed),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function fetchPayments(
  mode: 'customer' | 'owner' | 'admin',
  uid: string
): Promise<PaymentRecord[]> {
  const path = 'payments';
  try {
    const q =
      mode === 'admin'
        ? query(collection(db, path), limit(100))
        : mode === 'owner'
        ? query(collection(db, path), where('salonOwnerId', '==', uid), limit(50))
        : query(collection(db, path), where('customerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        bookingId: String(d.bookingId || ''),
        customerId: String(d.customerId || ''),
        salonId: String(d.salonId || ''),
        salonOwnerId: String(d.salonOwnerId || ''),
        amount: Number(d.amount || 0),
        currency: 'INR',
        method: d.method === 'upi' ? 'upi' : 'salon',
        status: (d.status || 'pending') as 'pending' | 'verified' | 'refunded',
        createdAt: toIsoDateTime(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserFavourites(userId: string): Promise<{
  salonIds: string[];
  barberIds: string[];
}> {
  const path = 'favourites';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const salonIds: string[] = [];
    const barberIds: string[] = [];
    snap.docs.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.targetType === 'salon') salonIds.push(String(d.targetId));
      else if (d.targetType === 'barber') barberIds.push(String(d.targetId));
    });
    return { salonIds, barberIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleFavouriteRecord(
  userId: string,
  targetType: 'salon' | 'barber',
  targetId: string,
  salonId: string,
  shouldSave: boolean
): Promise<void> {
  const favId = sanitizeId(`${userId}_${targetType}_${targetId}`);
  const path = `favourites/${favId}`;
  try {
    if (shouldSave) {
      await setDoc(doc(db, 'favourites', favId), {
        userId,
        targetType,
        targetId: sanitizeId(targetId),
        salonId: sanitizeId(salonId),
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'favourites', favId));
    }
  } catch (error) {
    handleFirestoreError(error, shouldSave ? OperationType.CREATE : OperationType.DELETE, path);
  }
}

export async function fetchUserNotifications(userId: string): Promise<AppNotification[]> {
  const path = 'notifications';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: String(d.userId || userId),
          title: String(d.title || ''),
          titleHi: String(d.titleHi || d.title || ''),
          body: String(d.body || ''),
          bodyHi: String(d.bodyHi || d.body || ''),
          time: toShortDate(d.createdAt),
          read: Boolean(d.read),
          type: (d.type || 'booking') as 'booking' | 'offer' | 'reminder',
        };
      })
      .reverse();
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markAllNotificationsReadDb(
  ids: string[]
): Promise<void> {
  if (ids.length === 0) return;
  try {
    const batch = writeBatch(db);
    ids.forEach((id) => {
      batch.update(doc(db, 'notifications', id), { read: true });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function createRealBooking(params: {
  customerId: string;
  customerName: string;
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
}): Promise<Booking> {
  const bookingId = `SH-${Date.now().toString(36).toUpperCase()}`;
  const paymentId = `PAY-${bookingId}`;
  const notifId = `NTF-${bookingId}`;

  const bookingPayload: Record<string, unknown> = {
    customerId: params.customerId,
    customerName: clampStr(params.customerName, 80),
    salonId: params.salon.id,
    salonOwnerId: params.salon.ownerId,
    salonName: clampStr(params.salon.name, 100),
    salonArea: clampStr(params.salon.area, 80),
    salonImage: clampStr(params.salon.image, 500),
    serviceIds: params.serviceIds.slice(0, 10),
    serviceNames: params.serviceNames.slice(0, 10),
    barberName: clampStr(params.barberName, 80),
    dateISO: params.dateISO,
    timeSlot: clampStr(params.timeSlot, 16),
    subtotal: params.subtotal,
    discount: params.discount,
    total: params.total,
    paymentMethod: params.paymentMethod,
    paymentStatus: 'pending', // Never fake paid status from client
    status: 'upcoming',
    reviewed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (params.barberId) bookingPayload.barberId = sanitizeId(params.barberId);
  if (params.promoCode) bookingPayload.promoCode = clampStr(params.promoCode, 24);

  const paymentPayload = {
    bookingId,
    customerId: params.customerId,
    salonId: params.salon.id,
    salonOwnerId: params.salon.ownerId,
    amount: params.total,
    currency: 'INR',
    method: params.paymentMethod,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const notifPayload = {
    userId: params.customerId,
    title: clampStr(`Booking reserved · #${bookingId}`, 120),
    titleHi: clampStr(`बुकिंग आरक्षित · #${bookingId}`, 140),
    body: clampStr(
      `${params.salon.name} on ${params.dateISO} at ${params.timeSlot} (payment pending at salon).`,
      300
    ),
    bodyHi: clampStr(
      `${params.salon.name} — ${params.dateISO}, ${params.timeSlot} (भुगतान लंबित)।`,
      320
    ),
    type: 'booking',
    read: false,
    createdAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'bookings', bookingId), bookingPayload);
    batch.set(doc(db, 'payments', paymentId), paymentPayload);
    batch.set(doc(db, 'notifications', notifId), notifPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
  }

  return {
    id: bookingId,
    customerId: params.customerId,
    salonId: params.salon.id,
    salonOwnerId: params.salon.ownerId,
    salonName: params.salon.name,
    salonArea: params.salon.area,
    salonImage: params.salon.image,
    serviceIds: params.serviceIds,
    serviceNames: params.serviceNames,
    barberId: params.barberId,
    barberName: params.barberName,
    dateISO: params.dateISO,
    timeSlot: params.timeSlot,
    subtotal: params.subtotal,
    discount: params.discount,
    total: params.total,
    promoCode: params.promoCode,
    paymentMethod: params.paymentMethod,
    paymentStatus: 'pending',
    customerName: params.customerName,
    status: 'upcoming',
    createdAt: new Date().toISOString(),
    reviewed: false,
  };
}

export async function cancelBookingDb(bookingId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

export async function rescheduleBookingDb(
  bookingId: string,
  dateISO: string,
  timeSlot: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      dateISO,
      timeSlot: clampStr(timeSlot, 16),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

export async function ownerUpdateBookingStatus(
  bookingId: string,
  status: 'completed' | 'cancelled'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

export async function submitBookingReview(
  booking: Booking,
  authorId: string,
  authorName: string,
  rating: number,
  comment: string
): Promise<SalonReview> {
  const reviewId = `REV-${booking.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'reviews', reviewId), {
      salonId: booking.salonId,
      bookingId: booking.id,
      authorId,
      authorName: clampStr(authorName, 80),
      serviceName: clampStr(booking.serviceNames.join(', '), 120),
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: clampStr(comment, 600),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'bookings', booking.id), {
      reviewed: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
  }

  return {
    id: reviewId,
    salonId: booking.salonId,
    bookingId: booking.id,
    authorId,
    author: authorName,
    rating,
    date: 'Today',
    service: booking.serviceNames.join(', '),
    comment,
  };
}

// ---------- Owner & Admin Management ----------

export async function saveSalonDoc(
  ownerId: string,
  input: {
    id?: string;
    name: string;
    area: string;
    areaHi?: string;
    address: string;
    hours: string;
    phone: string;
    startingPrice: number;
    image: string;
    about: string;
    isOpen: boolean;
    distanceKm?: number;
  }
): Promise<string> {
  const isNew = !input.id;
  const salonId = sanitizeId(input.id || `salon-${Date.now()}`);
  try {
    if (isNew) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'salons', salonId), {
        ownerId,
        name: clampStr(input.name, 100),
        area: clampStr(input.area, 60),
        areaHi: clampStr(input.areaHi || input.area, 80),
        address: clampStr(input.address, 240),
        distanceKm: input.distanceKm ?? 1.0,
        rating: 0,
        reviewCount: 0,
        startingPrice: Math.max(0, input.startingPrice),
        verified: false,
        isOpen: input.isOpen,
        hours: clampStr(input.hours, 60),
        phone: clampStr(input.phone, 24),
        image: clampStr(input.image, 500),
        about: clampStr(input.about, 600),
        aboutHi: clampStr(input.about, 600),
        amenities: ['AC Lounge', 'Sanitized Tools', 'UPI'],
        mapX: 50,
        mapY: 50,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(
        doc(db, 'salonOwners', ownerId),
        {
          ownerId,
          businessName: clampStr(input.name, 100),
          salonId,
          verified: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await batch.commit();
    } else {
      await updateDoc(doc(db, 'salons', salonId), {
        name: clampStr(input.name, 100),
        area: clampStr(input.area, 60),
        areaHi: clampStr(input.areaHi || input.area, 80),
        address: clampStr(input.address, 240),
        startingPrice: Math.max(0, input.startingPrice),
        isOpen: input.isOpen,
        hours: clampStr(input.hours, 60),
        phone: clampStr(input.phone, 24),
        image: clampStr(input.image, 500),
        about: clampStr(input.about, 600),
        updatedAt: serverTimestamp(),
      });
    }
    return salonId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, `salons/${salonId}`);
  }
}

export async function saveSalonService(
  salonId: string,
  ownerId: string,
  input: {
    id?: string;
    name: string;
    nameHi?: string;
    category: ServiceCategory;
    price: number;
    durationMin: number;
    description: string;
  }
): Promise<string> {
  const isNew = !input.id;
  const serviceId = sanitizeId(input.id || `svc-${Date.now()}`);
  const path = `salons/${salonId}/services/${serviceId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'salons', salonId, 'services', serviceId), {
        salonId,
        ownerId,
        name: clampStr(input.name, 80),
        nameHi: clampStr(input.nameHi || input.name, 100),
        category: input.category,
        price: Math.max(0, input.price),
        durationMin: Math.min(480, Math.max(5, input.durationMin)),
        description: clampStr(input.description, 300),
        descriptionHi: clampStr(input.description, 300),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'salons', salonId, 'services', serviceId), {
        name: clampStr(input.name, 80),
        nameHi: clampStr(input.nameHi || input.name, 100),
        category: input.category,
        price: Math.max(0, input.price),
        durationMin: Math.min(480, Math.max(5, input.durationMin)),
        description: clampStr(input.description, 300),
        updatedAt: serverTimestamp(),
      });
    }
    return serviceId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeSalonService(salonId: string, serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'salons', salonId, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `salons/${salonId}/services/${serviceId}`);
  }
}

export async function saveSalonBarber(
  salonId: string,
  ownerId: string,
  input: {
    id?: string;
    name: string;
    role: string;
    experienceYears: number;
    avatar: string;
    specialties: string[];
  }
): Promise<string> {
  const isNew = !input.id;
  const barberId = sanitizeId(input.id || `brb-${Date.now()}`);
  const path = `salons/${salonId}/barbers/${barberId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'salons', salonId, 'barbers', barberId), {
        salonId,
        ownerId,
        name: clampStr(input.name, 80),
        role: clampStr(input.role, 60),
        roleHi: clampStr(input.role, 80),
        rating: 5.0,
        reviewCount: 0,
        experienceYears: Math.min(70, Math.max(0, input.experienceYears)),
        avatar: clampStr(input.avatar, 500),
        specialties: input.specialties.slice(0, 6),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'salons', salonId, 'barbers', barberId), {
        name: clampStr(input.name, 80),
        role: clampStr(input.role, 60),
        experienceYears: Math.min(70, Math.max(0, input.experienceYears)),
        avatar: clampStr(input.avatar, 500),
        specialties: input.specialties.slice(0, 6),
        updatedAt: serverTimestamp(),
      });
    }
    return barberId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeSalonBarber(salonId: string, barberId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'salons', salonId, 'barbers', barberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `salons/${salonId}/barbers/${barberId}`);
  }
}

export async function adminSetSalonVerified(salonId: string, verified: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'salons', salonId), {
      verified,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `salons/${salonId}`);
  }
}

export async function adminUpdatePaymentStatus(
  paymentId: string,
  status: 'verified' | 'refunded'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'payments', paymentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${paymentId}`);
  }
}

export async function adminListUsers(): Promise<AdminUserSummary[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        uid: docSnap.id,
        displayName: String(d.displayName || 'User'),
        role: (d.role === 'owner' ? 'owner' : 'customer') as UserRole,
        locationId: String(d.locationId || ''),
        createdAt: toShortDate(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function uploadImageAsset(storagePath: string, file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.');
  }
  const storageRef = ref(storage, storagePath);
  const snap = await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(snap.ref);
}
