export type Language = 'en' | 'hi';

export type UserRole = 'customer' | 'owner';

export type Screen =
  | 'home'
  | 'search'
  | 'salon-details'
  | 'book'
  | 'bookings'
  | 'favourites'
  | 'profile'
  | 'owner-dashboard'
  | 'admin-dashboard';

export type ServiceCategory = 'haircut' | 'beard' | 'facial' | 'massage';

export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export type PaymentStatus = 'pending' | 'verified' | 'refunded';

export interface SalonService {
  id: string;
  name: string;
  nameHi: string;
  category: ServiceCategory;
  price: number;
  durationMin: number;
  description: string;
  descriptionHi: string;
  active?: boolean;
}

export interface Barber {
  id: string;
  salonId: string;
  ownerId?: string;
  name: string;
  role: string;
  roleHi: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  avatar: string;
  specialties: string[];
  active?: boolean;
}

export interface SalonReview {
  id: string;
  salonId: string;
  bookingId?: string;
  authorId?: string;
  author: string;
  rating: number;
  date: string;
  service: string;
  comment: string;
}

export interface Salon {
  id: string;
  ownerId?: string;
  name: string;
  area: string;
  areaHi: string;
  address: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  verified: boolean;
  isOpen: boolean;
  hours: string;
  phone: string;
  image: string;
  about: string;
  aboutHi: string;
  amenities: string[];
  mapCoords: { x: number; y: number };
  services: SalonService[];
}

export interface PopularHaircut {
  id: string;
  name: string;
  nameHi: string;
  price: number;
  durationMin: number;
  image: string;
  salonId: string;
  serviceId: string;
}

export interface LocationOption {
  id: string;
  label: string;
  labelHi: string;
  landmark: string;
  landmarkHi: string;
}

export interface PromoOffer {
  code: string;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  type: 'percent' | 'flat';
  value: number;
  minAmount: number;
}

export interface Booking {
  id: string;
  customerId?: string;
  salonId: string;
  salonOwnerId?: string;
  salonName: string;
  salonArea: string;
  salonImage: string;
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
  paymentStatus?: PaymentStatus;
  customerName: string;
  customerPhone?: string;
  status: BookingStatus;
  createdAt: string;
  reviewed?: boolean;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  customerId: string;
  salonId: string;
  salonOwnerId: string;
  amount: number;
  currency: 'INR';
  method: 'salon' | 'upi';
  status: PaymentStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  titleHi: string;
  body: string;
  bodyHi: string;
  time: string;
  read: boolean;
  type: 'booking' | 'offer' | 'reminder';
}

export interface CustomerProfile {
  name: string;
  phone: string;
  email: string;
  avatar: string;
  smsReminders: boolean;
  offerAlerts: boolean;
}
