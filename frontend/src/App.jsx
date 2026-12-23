import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { BookingProvider } from './contexts/BookingContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Layouts
import ProtectedRoute from './layouts/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Customer Pages
import Home from './pages/customer/Home';
import Events from './pages/customer/Events';
import EventDetail from './pages/customer/EventDetail';
import SeatSelection from './pages/customer/SeatSelection';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import Checkout from './pages/customer/Checkout';
import BookingSuccess from './pages/customer/BookingSuccess';
import MyBookings from './pages/customer/MyBookings';
import Payment from './pages/customer/Payment';
import Tickets from './pages/customer/Tickets';
import BookingHistory from './pages/customer/BookingHistory';
import Profile from './pages/customer/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import StadiumList from './pages/admin/StadiumList';
import StadiumForm from './pages/admin/StadiumForm';
import EventList from './pages/admin/EventList';
import EventForm from './pages/admin/EventForm';
import SeatManagement from './pages/admin/SeatManagement';
import BookingManagement from './pages/admin/BookingManagement';
import UserManagement from './pages/admin/UserManagement';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';
import PaymentSettings from './pages/admin/PaymentSettings';
import ContactMessages from './pages/admin/ContactMessages';
import HeroBanners from './pages/admin/HeroBanners';
import PromotionalOffers from './pages/admin/PromotionalOffers';
import HomepageSections from './pages/admin/HomepageSections';
import HomepageItems from './pages/admin/HomepageItems';
import SiteSettings from './pages/admin/SiteSettings';

// Staff Pages
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffBookings from './pages/staff/StaffBookings';
import VerifyTickets from './pages/staff/VerifyTickets';
import CheckIn from './pages/staff/CheckIn';
import StaffPayments from './pages/staff/StaffPayments';

function PageTransition({ children }) {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-enter">
      {children}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <LanguageProvider>
        <BookingProvider>
          <NotificationProvider>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true
              }}
            >
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: { borderRadius: '12px', fontWeight: '600', fontSize: '14px' },
                  success: { style: { background: '#0d7a55', color: '#fff' } },
                  error:   { style: { background: '#dc2626', color: '#fff' } },
                }}
              />
            <PageTransition>
            <Routes>
              {/* PUBLIC ROUTES */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/events" element={<Events />} />
              <Route path="/events/:id" element={<EventDetail />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<ContactUs />} />
              
              {/* PROTECTED CUSTOMER ROUTES */}
              <Route
                path="/events/:id/seats"
                element={
                  <ProtectedRoute>
                    <SeatSelection />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking-success"
                element={
                  <ProtectedRoute>
                    <BookingSuccess />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings/:id"
                element={
                  <ProtectedRoute>
                    <Tickets />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment/:bookingId"
                element={
                  <ProtectedRoute>
                    <Payment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/tickets"
                element={
                  <ProtectedRoute>
                    <Tickets />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute>
                    <BookingHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              
              {/* PROTECTED STAFF ROUTES */}
              <Route
                path="/staff"
                element={
                  <ProtectedRoute staffOnly={true}>
                    <StaffDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/bookings"
                element={
                  <ProtectedRoute staffOnly={true}>
                    <StaffBookings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/verify"
                element={
                  <ProtectedRoute staffOnly={true}>
                    <VerifyTickets />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/checkin"
                element={
                  <ProtectedRoute staffOnly={true}>
                    <CheckIn />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/payments"
                element={
                  <ProtectedRoute staffOnly={true}>
                    <StaffPayments />
                  </ProtectedRoute>
                }
              />
              
              {/* PROTECTED ADMIN ROUTES */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/stadiums"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <StadiumList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/stadiums/create"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <StadiumForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/stadiums/:id/edit"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <StadiumForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/events"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EventList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/events/create"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EventForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/events/:id/edit"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EventForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/seats"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <SeatManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <BookingManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <Reports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/hero-banners"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <HeroBanners />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/promotional-offers"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <PromotionalOffers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/homepage-sections"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <HomepageSections />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/homepage-items"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <HomepageItems />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/site-settings"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <SiteSettings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/payment-settings"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <PaymentSettings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/contact-messages"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <ContactMessages />
                  </ProtectedRoute>
                }
              />
              
              {/* CATCH-ALL REDIRECT */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </PageTransition>
          </BrowserRouter>
        </NotificationProvider>
      </BookingProvider>
        </LanguageProvider>
    </ThemeProvider>
  </AuthProvider>
  );
}

export default App;
