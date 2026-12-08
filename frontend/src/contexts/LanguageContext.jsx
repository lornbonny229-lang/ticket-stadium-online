import React, { createContext, useContext, useState, useEffect } from 'react';

/* ─── All UI strings in both languages ────────────────────────────────────── */
export const translations = {
  en: {
    // Nav
    home:        'Home',
    events:      'Events',
    about:       'About',
    contact:     'Contact',
    login:       'Login',
    register:    'Register',
    logout:      'Logout',
    profile:     'Profile',
    welcome:     'Welcome',

    // Home
    buyTickets:  'Buy Tickets',
    browseEvents:'Browse Events',
    seats:       'Seats',
    stadiums:    'Stadiums',
    eventsLabel: 'Events',

    // Events
    upcomingEvents: 'Upcoming Events',
    noEvents:       'No events found',
    searchEvents:   'Search events…',
    allSports:      'All Sports',
    allStadiums:    'All Stadiums',

    // Booking
    selectSeats:    'Select Seats',
    proceedCheckout:'Continue to Checkout',
    totalAmount:    'Total Amount',
    confirmBooking: 'Confirm Booking',
    myBookings:     'My Bookings',
    bookingNumber:  'Booking Number',
    bookingStatus:  'Status',
    noBookings:     'No bookings yet',

    // Payment
    payment:        'Payment',
    payNow:         'Pay Now',
    generateQR:     'Generate QR Code',
    paymentSuccess: 'Payment Successful!',
    downloadInvoice:'Download Invoice',
    viewTicket:     'View Ticket',

    // Auth
    emailAddress:   'Email Address',
    password:       'Password',
    fullName:       'Full Name',
    phoneNumber:    'Phone Number',
    forgotPassword: 'Forgot password?',
    signIn:         'Sign In',
    createAccount:  'Create Account',
    alreadyHave:    'Already have an account?',
    noAccount:      "Don't have an account?",
    continueGoogle: 'Continue with Google',
    orSignInEmail:  'or sign in with email',
    orRegisterEmail:'or register with email',

    // Profile
    updateProfile:  'Update Profile',
    changePassword: 'Change Password',
    currentPassword:'Current Password',
    newPassword:    'New Password',
    confirmPassword:'Confirm Password',

    // General
    save:           'Save',
    cancel:         'Cancel',
    delete:         'Delete',
    edit:           'Edit',
    back:           'Back',
    loading:        'Loading…',
    error:          'Something went wrong',
    success:        'Success',
    confirm:        'Confirm',
    close:          'Close',
    search:         'Search',
    filter:         'Filter',
    viewAll:        'View All',
    learnMore:      'Learn More',

    // Footer
    quickLinks:     'Quick Links',
    followUs:       'Follow Us',
    allRights:      'All rights reserved',

    // Contact
    contactUs:      'Contact Us',
    sendMessage:    'Send Message',
    yourName:       'Full Name',
    yourEmail:      'Email Address',
    subject:        'Subject',
    message:        'Message',
    messageSent:    'Message Sent!',
  },

  km: {
    // Nav
    home:        'ទំព័រដើម',
    events:      'ព្រឹត្តិការណ៍',
    about:       'អំពីយើង',
    contact:     'ទំនាក់ទំនង',
    login:       'ចូលគណនី',
    register:    'ចុះឈ្មោះ',
    logout:      'ចាកចេញ',
    profile:     'គណនី',
    welcome:     'សូមស្វាគមន៍',

    // Home
    buyTickets:  'ទិញសំបុត្រ',
    browseEvents:'មើលព្រឹត្តិការណ៍',
    seats:       'អាសនៈ',
    stadiums:    'ស្តាឌីម',
    eventsLabel: 'ព្រឹត្តិការណ៍',

    // Events
    upcomingEvents: 'ព្រឹត្តិការណ៍ខាងមុខ',
    noEvents:       'រកមិនឃើញព្រឹត្តិការណ៍',
    searchEvents:   'ស្វែងរកព្រឹត្តិការណ៍…',
    allSports:      'កីឡាទាំងអស់',
    allStadiums:    'ស្តាឌីមទាំងអស់',

    // Booking
    selectSeats:    'ជ្រើសអាសនៈ',
    proceedCheckout:'បន្តទៅការទូទាត់',
    totalAmount:    'ចំនួនសរុប',
    confirmBooking: 'បញ្ជាក់ការកក់',
    myBookings:     'ការកក់របស់ខ្ញុំ',
    bookingNumber:  'លេខការកក់',
    bookingStatus:  'ស្ថានភាព',
    noBookings:     'មិនទាន់មានការកក់',

    // Payment
    payment:        'ការទូទាត់',
    payNow:         'បង់ប្រាក់ឥឡូវ',
    generateQR:     'បង្កើត QR Code',
    paymentSuccess: 'ការទូទាត់បានជោគជ័យ!',
    downloadInvoice:'ទាញយកវិក្កយបត្រ',
    viewTicket:     'មើលសំបុត្រ',

    // Auth
    emailAddress:   'អាសយដ្ឋានអ៊ីមែល',
    password:       'លេខសម្ងាត់',
    fullName:       'ឈ្មោះពេញ',
    phoneNumber:    'លេខទូរស័ព្ទ',
    forgotPassword: 'ភ្លេចលេខសម្ងាត់?',
    signIn:         'ចូលគណនី',
    createAccount:  'បង្កើតគណនី',
    alreadyHave:    'មានគណនីហើយ?',
    noAccount:      'មិនទាន់មានគណនី?',
    continueGoogle: 'ចូលតាម Google',
    orSignInEmail:  'ឬចូលតាមអ៊ីមែល',
    orRegisterEmail:'ឬចុះឈ្មោះតាមអ៊ីមែល',

    // Profile
    updateProfile:  'កែប្រែគណនី',
    changePassword: 'ផ្លាស់ប្តូរលេខសម្ងាត់',
    currentPassword:'លេខសម្ងាត់បច្ចុប្បន្ន',
    newPassword:    'លេខសម្ងាត់ថ្មី',
    confirmPassword:'បញ្ជាក់លេខសម្ងាត់',

    // General
    save:           'រក្សាទុក',
    cancel:         'បោះបង់',
    delete:         'លុប',
    edit:           'កែប្រែ',
    back:           'ត្រឡប់',
    loading:        'កំពុងផ្ទុក…',
    error:          'មានបញ្ហា',
    success:        'បានជោគជ័យ',
    confirm:        'បញ្ជាក់',
    close:          'បិទ',
    search:         'ស្វែងរក',
    filter:         'តម្រង',
    viewAll:        'មើលទាំងអស់',
    learnMore:      'ស្វែងយល់បន្ថែម',

    // Footer
    quickLinks:     'តំណភ្ជាប់រហ័ស',
    followUs:       'តាមដានយើង',
    allRights:      'រក្សាសិទ្ធិទាំងអស់',

    // Contact
    contactUs:      'ទំនាក់ទំនងយើង',
    sendMessage:    'ផ្ញើសារ',
    yourName:       'ឈ្មោះពេញ',
    yourEmail:      'អាសយដ្ឋានអ៊ីមែល',
    subject:        'ប្រធានបទ',
    message:        'សារ',
    messageSent:    'បានផ្ញើសារ!',
  },
};

const LanguageContext = createContext();

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('app_language') || 'en');

  const switchLanguage = (newLang) => {
    setLang(newLang);
    localStorage.setItem('app_language', newLang);
    // Update html lang attribute for font rendering
    document.documentElement.lang = newLang === 'km' ? 'km' : 'en';
  };

  useEffect(() => {
    document.documentElement.lang = lang === 'km' ? 'km' : 'en';
  }, [lang]);

  const t = (key) => translations[lang]?.[key] ?? translations['en']?.[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, switchLanguage, t, isKhmer: lang === 'km' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;
