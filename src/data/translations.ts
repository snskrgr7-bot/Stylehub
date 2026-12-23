import { Language } from '../types';

export interface Translations {
  langToggle: string;
  searchPlaceholder: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitlePrefix: string;
  heroSubtitleSuffix: string;
  popularServices: string;
  seeAll: string;
  haircut: string;
  beard: string;
  facial: string;
  massage: string;
  nearbySalons: string;
  mapView: string;
  listView: string;
  openNow: string;
  closed: string;
  away: string;
  startsAt: string;
  viewDetails: string;
  popularHaircuts: string;
  trendingInMp: string;
  from: string;
  min: string;
  topRatedBarbers: string;
  bookNow: string;
  recentlyVisited: string;
  repeatService: string;
  lastVisit: string;
  navHome: string;
  navSearch: string;
  navBookings: string;
  navFavourites: string;
  navProfile: string;
  selectLocation: string;
  notifications: string;
  markAllRead: string;
  noNotifications: string;
  all: string;
  topRated: string;
  nearest: string;
  priceLow: string;
  resultsFound: string;
  noResultsTitle: string;
  noResultsDesc: string;
  clearFilters: string;
  services: string;
  barbers: string;
  reviews: string;
  about: string;
  add: string;
  added: string;
  continueToBook: string;
  bookAppointment: string;
  chooseBarber: string;
  anyAvailable: string;
  chooseDate: string;
  chooseTime: string;
  morning: string;
  afternoon: string;
  evening: string;
  promoCode: string;
  apply: string;
  remove: string;
  yourDetails: string;
  fullName: string;
  phoneNumber: string;
  paymentMethod: string;
  payAtSalon: string;
  upiOnArrival: string;
  billSummary: string;
  subtotal: string;
  discount: string;
  totalPayable: string;
  confirmBooking: string;
  bookingConfirmed: string;
  bookingConfirmedDesc: string;
  viewMyBookings: string;
  backToHome: string;
  upcoming: string;
  completed: string;
  cancelled: string;
  reschedule: string;
  cancel: string;
  bookAgain: string;
  leaveReview: string;
  reviewedLabel: string;
  savedSalons: string;
  savedBarbers: string;
  emptyFavouritesTitle: string;
  emptyFavouritesDesc: string;
  exploreSalons: string;
  promoWallet: string;
  preferences: string;
  language: string;
  defaultLocation: string;
  smsReminders: string;
  offerAlerts: string;
  copied: string;
  saveChanges: string;
  resetData: string;
  back: string;
  share: string;
  call: string;
}

export const COPY: Record<Language, Translations> = {
  en: {
    langToggle: 'EN | हिं',
    searchPlaceholder: 'Search salons, fade, beard trim...',
    heroBadge: 'NARMADAPURAM LAUNCH',
    heroTitle: 'Flat 20% Off First Haircut & Beard',
    heroSubtitlePrefix: 'Use code',
    heroSubtitleSuffix: 'Valid today',
    popularServices: 'Popular Services',
    seeAll: 'See all',
    haircut: 'Haircut',
    beard: 'Beard',
    facial: 'Facial',
    massage: 'Massage',
    nearbySalons: 'Nearby Salons',
    mapView: 'Map view',
    listView: 'List view',
    openNow: 'Open Now',
    closed: 'Closed',
    away: 'away',
    startsAt: 'Starts at',
    viewDetails: 'View Details',
    popularHaircuts: 'Popular Haircuts',
    trendingInMp: 'Trending in MP',
    from: 'From',
    min: 'min',
    topRatedBarbers: 'Top Rated Barbers',
    bookNow: 'Book now',
    recentlyVisited: 'Recently Visited',
    repeatService: 'Repeat Haircut & Beard →',
    lastVisit: 'Last visit 12 Dec',
    navHome: 'Home',
    navSearch: 'Search',
    navBookings: 'Bookings',
    navFavourites: 'Favourites',
    navProfile: 'Profile',
    selectLocation: 'Select Location',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'You are all caught up.',
    all: 'All',
    topRated: 'Top Rated',
    nearest: 'Nearest',
    priceLow: 'Price: Low to High',
    resultsFound: 'salons found',
    noResultsTitle: 'No matching salons',
    noResultsDesc: 'Try adjusting your search query or clearing filters.',
    clearFilters: 'Clear filters',
    services: 'Services',
    barbers: 'Barbers',
    reviews: 'Reviews',
    about: 'About',
    add: 'Add',
    added: 'Added',
    continueToBook: 'Continue to Book',
    bookAppointment: 'Book Appointment',
    chooseBarber: 'Choose Barber',
    anyAvailable: 'Any Available',
    chooseDate: 'Choose Date',
    chooseTime: 'Choose Time Slot',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    promoCode: 'Promo Code',
    apply: 'Apply',
    remove: 'Remove',
    yourDetails: 'Your Details',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    paymentMethod: 'Payment Preference',
    payAtSalon: 'Pay at Salon (Cash)',
    upiOnArrival: 'UPI on Arrival',
    billSummary: 'Bill Summary',
    subtotal: 'Subtotal',
    discount: 'Promo Discount',
    totalPayable: 'Total Payable',
    confirmBooking: 'Confirm Booking',
    bookingConfirmed: 'Booking Confirmed',
    bookingConfirmedDesc: 'Your grooming appointment has been reserved.',
    viewMyBookings: 'View My Bookings',
    backToHome: 'Back to Home',
    upcoming: 'Upcoming',
    completed: 'Completed',
    cancelled: 'Cancelled',
    reschedule: 'Reschedule',
    cancel: 'Cancel',
    bookAgain: 'Book Again',
    leaveReview: 'Leave Review',
    reviewedLabel: 'Review submitted',
    savedSalons: 'Saved Salons',
    savedBarbers: 'Saved Barbers',
    emptyFavouritesTitle: 'No favourites yet',
    emptyFavouritesDesc: 'Tap the heart on any salon or barber to save them here.',
    exploreSalons: 'Explore Salons',
    promoWallet: 'Offers & Promo Codes',
    preferences: 'Preferences',
    language: 'Language',
    defaultLocation: 'Default Location',
    smsReminders: 'Appointment reminders',
    offerAlerts: 'Local salon offers',
    copied: 'Copied',
    saveChanges: 'Save Changes',
    resetData: 'Reset saved demo data',
    back: 'Back',
    share: 'Share',
    call: 'Call',
  },
  hi: {
    langToggle: 'हिं | EN',
    searchPlaceholder: 'सैलून, हेयरकट, दाढ़ी खोजें...',
    heroBadge: 'नर्मदापुरम लॉन्च',
    heroTitle: 'पहले हेयरकट पर 20% की छूट',
    heroSubtitlePrefix: 'कोड लगाएं',
    heroSubtitleSuffix: 'आज मान्य',
    popularServices: 'लोकप्रिय सेवाएं',
    seeAll: 'सभी देखें',
    haircut: 'हेयरकट',
    beard: 'दाढ़ी',
    facial: 'फेशियल',
    massage: 'मसाज',
    nearbySalons: 'नज़दीकी सैलून',
    mapView: 'मैप व्यू',
    listView: 'लिस्ट व्यू',
    openNow: 'अभी खुला है',
    closed: 'बंद',
    away: 'दूर',
    startsAt: 'शुरुआती कीमत',
    viewDetails: 'विवरण देखें',
    popularHaircuts: 'लोकप्रिय हेयरकट',
    trendingInMp: 'एमपी में ट्रेंडिंग',
    from: 'शुरू',
    min: 'मिनट',
    topRatedBarbers: 'शीर्ष रेटेड नाई',
    bookNow: 'बुक करें',
    recentlyVisited: 'हाल ही में देखे गए',
    repeatService: 'हेयरकट व दाढ़ी दोबारा बुक करें →',
    lastVisit: 'पिछली विज़िट 12 दिसंबर',
    navHome: 'होम',
    navSearch: 'खोजें',
    navBookings: 'बुकिंग',
    navFavourites: 'पसंदीदा',
    navProfile: 'प्रोफ़ाइल',
    selectLocation: 'लोकेशन चुनें',
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पढ़ा हुआ चिह्नित करें',
    noNotifications: 'कोई नई सूचना नहीं है।',
    all: 'सभी',
    topRated: 'टॉप रेटेड',
    nearest: 'सबसे नज़दीक',
    priceLow: 'कीमत: कम से ज़्यादा',
    resultsFound: 'सैलून मिले',
    noResultsTitle: 'कोई सैलून नहीं मिला',
    noResultsDesc: 'कृपया खोज शब्द बदलें या फ़िल्टर हटाएं।',
    clearFilters: 'फ़िल्टर हटाएं',
    services: 'सेवाएं',
    barbers: 'नाई',
    reviews: 'समीक्षाएं',
    about: 'परिचय',
    add: 'जोड़ें',
    added: 'जोड़ा गया',
    continueToBook: 'बुकिंग जारी रखें',
    bookAppointment: 'अपॉइंटमेंट बुक करें',
    chooseBarber: 'नाई चुनें',
    anyAvailable: 'कोई भी उपलब्ध',
    chooseDate: 'तारीख चुनें',
    chooseTime: 'समय चुनें',
    morning: 'सुबह',
    afternoon: 'दोपहर',
    evening: 'शाम',
    promoCode: 'प्रोमो कोड',
    apply: 'लागू करें',
    remove: 'हटाएं',
    yourDetails: 'आपका विवरण',
    fullName: 'पूरा नाम',
    phoneNumber: 'मोबाइल नंबर',
    paymentMethod: 'भुगतान का तरीका',
    payAtSalon: 'सैलून में भुगतान (नकद)',
    upiOnArrival: 'पहुंचने पर UPI',
    billSummary: 'बिल विवरण',
    subtotal: 'उप-योग',
    discount: 'प्रोमो छूट',
    totalPayable: 'कुल देय राशि',
    confirmBooking: 'बुकिंग कन्फर्म करें',
    bookingConfirmed: 'बुकिंग कन्फर्म हुई',
    bookingConfirmedDesc: 'आपका अपॉइंटमेंट सफलतापूर्वक आरक्षित हो गया है।',
    viewMyBookings: 'मेरी बुकिंग देखें',
    backToHome: 'होम पर जाएं',
    upcoming: 'आगामी',
    completed: 'पूर्ण',
    cancelled: 'रद्द',
    reschedule: 'समय बदलें',
    cancel: 'रद्द करें',
    bookAgain: 'दोबारा बुक करें',
    leaveReview: 'समीक्षा लिखें',
    reviewedLabel: 'समीक्षा सबमिट की गई',
    savedSalons: 'पसंदीदा सैलून',
    savedBarbers: 'पसंदीदा नाई',
    emptyFavouritesTitle: 'अभी कोई पसंदीदा नहीं',
    emptyFavouritesDesc: 'किसी भी सैलून या नाई को यहाँ सहेजने के लिए दिल आइकन दबाएं।',
    exploreSalons: 'सैलून खोजें',
    promoWallet: 'ऑफ़र और प्रोमो कोड',
    preferences: 'सेटिंग्स',
    language: 'भाषा',
    defaultLocation: 'डिफ़ॉल्ट लोकेशन',
    smsReminders: 'अपॉइंटमेंट रिमाइंडर',
    offerAlerts: 'स्थानीय सैलून ऑफ़र',
    copied: 'कॉपी हुआ',
    saveChanges: 'बदलाव सहेजें',
    resetData: 'डेमो डेटा रीसेट करें',
    back: 'पीछे',
    share: 'शेयर',
    call: 'कॉल',
  },
};
