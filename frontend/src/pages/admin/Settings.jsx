import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  FiSettings, 
  FiGlobe, 
  FiMail, 
  FiDollarSign, 
  FiCreditCard,
  FiShield,
  FiClock,
  FiPercent,
  FiSave,
  FiRefreshCw,
  FiImage,
  FiTag
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const Settings = () => {
  const { lang, switchLanguage } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'EasyTicket',
    siteDescription: 'EasyTicket – Online Ticket Booking System',
    contactEmail: 'support@easyticket.kh',
    contactPhone: '+855-12-345-678',
    address: 'Phnom Penh, Cambodia',
    timezone: 'Asia/Phnom_Penh',
    language: 'en',
    currency: 'USD'
  });

  // Booking Settings
  const [bookingSettings, setBookingSettings] = useState({
    maxSeatsPerBooking: 10,
    bookingTimeout: 15, // minutes
    allowCancellation: true,
    cancellationDeadline: 24, // hours before event
    requireVerification: false,
    autoConfirm: true
  });

  // Payment Settings
  const [paymentSettings, setPaymentSettings] = useState({
    serviceFeePercentage: 5,
    taxPercentage: 3,
    currency: 'USD',
    paymentMethods: {
      khqr: true,
      abaPay: true,
      wing: true,
      creditCard: true
    },
    autoRefund: false,
    refundDeadline: 48 // hours
  });

  // Email Settings
  const [emailSettings, setEmailSettings] = useState({
    enableEmail: true,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    fromEmail: 'noreply@easyticket.kh',
    fromName: 'EasyTicket',
    bookingConfirmation: true,
    paymentConfirmation: true,
    reminderEmails: true,
    reminderHours: 24
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    enableTwoFactor: false,
    sessionTimeout: 60, // minutes
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requireStrongPassword: true,
    enableCaptcha: false,
    ipWhitelist: false,
    allowedIPs: ''
  });

  // Maintenance Settings
  const [maintenanceSettings, setMaintenanceSettings] = useState({
    maintenanceMode: false,
    maintenanceMessage: 'We are currently performing scheduled maintenance. Please check back soon.',
    allowAdminAccess: true
  });

  const tabs = [
    { id: 'general', label: 'General', icon: FiGlobe },
    { id: 'homepage', label: 'Homepage', icon: FiSettings },
    { id: 'booking', label: 'Bookings', icon: FiClock },
    { id: 'payment', label: 'Payments', icon: FiDollarSign },
    { id: 'email', label: 'Email', icon: FiMail },
    { id: 'security', label: 'Security', icon: FiShield },
    { id: 'maintenance', label: 'Maintenance', icon: FiSettings }
  ];

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save to localStorage for now
      localStorage.setItem('adminSettings', JSON.stringify({
        general: generalSettings,
        booking: bookingSettings,
        payment: paymentSettings,
        email: emailSettings,
        security: securitySettings,
        maintenance: maintenanceSettings
      }));

      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      // Reset to defaults
      setGeneralSettings({
        siteName: 'EasyTicket',
        siteDescription: 'EasyTicket – Online Ticket Booking System',
        contactEmail: 'support@easyticket.kh',
        contactPhone: '+855-12-345-678',
        address: 'Phnom Penh, Cambodia',
        timezone: 'Asia/Phnom_Penh',
        language: 'en',
        currency: 'USD'
      });
      
      setBookingSettings({
        maxSeatsPerBooking: 10,
        bookingTimeout: 15,
        allowCancellation: true,
        cancellationDeadline: 24,
        requireVerification: false,
        autoConfirm: true
      });

      setPaymentSettings({
        serviceFeePercentage: 5,
        taxPercentage: 3,
        currency: 'USD',
        paymentMethods: {
          khqr: true,
          abaPay: true,
          wing: true,
          creditCard: true
        },
        autoRefund: false,
        refundDeadline: 48
      });

      toast.success('Settings reset to default');
    }
  };

  useEffect(() => {
    // Load saved settings from localStorage
    const saved = localStorage.getItem('adminSettings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        if (settings.general) setGeneralSettings(settings.general);
        if (settings.booking) setBookingSettings(settings.booking);
        if (settings.payment) setPaymentSettings(settings.payment);
        if (settings.email) setEmailSettings(settings.email);
        if (settings.security) setSecuritySettings(settings.security);
        if (settings.maintenance) setMaintenanceSettings(settings.maintenance);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <FiSettings className="text-blue-600" />
                System Settings
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Configure and control all aspects of your website
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handleReset}
                className="btn-secondary flex items-center gap-2"
              >
                <FiRefreshCw size={18} />
                Reset to Default
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex overflow-x-auto">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                          : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                      }`}
                    >
                      <Icon size={18} />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {/* General Settings */}
              {activeTab === 'general' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      General Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Site Name
                        </label>
                        <input
                          type="text"
                          value={generalSettings.siteName}
                          onChange={(e) => setGeneralSettings({...generalSettings, siteName: e.target.value})}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Contact Email
                        </label>
                        <input
                          type="email"
                          value={generalSettings.contactEmail}
                          onChange={(e) => setGeneralSettings({...generalSettings, contactEmail: e.target.value})}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Contact Phone
                        </label>
                        <input
                          type="tel"
                          value={generalSettings.contactPhone}
                          onChange={(e) => setGeneralSettings({...generalSettings, contactPhone: e.target.value})}
                          className="input-field"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Timezone
                        </label>
                        <select
                          value={generalSettings.timezone}
                          onChange={(e) => setGeneralSettings({...generalSettings, timezone: e.target.value})}
                          className="input-field"
                        >
                          <option value="Asia/Phnom_Penh">Asia/Phnom Penh</option>
                          <option value="Asia/Bangkok">Asia/Bangkok</option>
                          <option value="Asia/Singapore">Asia/Singapore</option>
                          <option value="UTC">UTC</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Language
                        </label>
                        <select
                          value={lang}
                          onChange={(e) => {
                            switchLanguage(e.target.value);
                            setGeneralSettings({...generalSettings, language: e.target.value});
                          }}
                          className="input-field"
                        >
                          <option value="en">🇺🇸 English</option>
                          <option value="km">🇰🇭 ភាសាខ្មែរ (Khmer)</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Changes apply instantly across the whole website</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Currency
                        </label>
                        <select
                          value={generalSettings.currency}
                          onChange={(e) => setGeneralSettings({...generalSettings, currency: e.target.value})}
                          className="input-field"
                        >
                          <option value="USD">USD ($)</option>
                          <option value="KHR">KHR (៛)</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Site Description
                        </label>
                        <textarea
                          value={generalSettings.siteDescription}
                          onChange={(e) => setGeneralSettings({...generalSettings, siteDescription: e.target.value})}
                          rows={3}
                          className="input-field"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Address
                        </label>
                        <input
                          type="text"
                          value={generalSettings.address}
                          onChange={(e) => setGeneralSettings({...generalSettings, address: e.target.value})}
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Homepage Settings */}
              {activeTab === 'homepage' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Homepage Content Management
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                      Manage hero banners, promotional offers, and other homepage content visible to customers.
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Hero Banners Card */}
                      <Link 
                        to="/admin/hero-banners"
                        className="block p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-750 rounded-lg border-2 border-blue-200 dark:border-blue-900 hover:border-blue-400 dark:hover:border-blue-700 transition-all hover:shadow-lg"
                      >
                        <div className="flex items-center mb-4">
                          <div className="p-3 bg-blue-500 rounded-lg">
                            <FiImage className="text-white text-2xl" />
                          </div>
                          <h4 className="ml-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Hero Banners
                          </h4>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          Manage carousel banners displayed at the top of the homepage. Add, edit, or remove hero images with titles and descriptions.
                        </p>
                        <div className="flex items-center text-blue-600 dark:text-blue-400 font-medium">
                          <span>Manage Banners</span>
                          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </Link>

                      {/* Promotional Offers Card */}
                      <Link 
                        to="/admin/promotional-offers"
                        className="block p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-800 dark:to-gray-750 rounded-lg border-2 border-green-200 dark:border-green-900 hover:border-green-400 dark:hover:border-green-700 transition-all hover:shadow-lg"
                      >
                        <div className="flex items-center mb-4">
                          <div className="p-3 bg-green-500 rounded-lg">
                            <FiTag className="text-white text-2xl" />
                          </div>
                          <h4 className="ml-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Promotional Offers
                          </h4>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          Create and manage promotional offer cards with discounts, special deals, and limited-time offers for customers.
                        </p>
                        <div className="flex items-center text-green-600 dark:text-green-400 font-medium">
                          <span>Manage Offers</span>
                          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Quick Tips */}
                  <div className="bg-blue-50 dark:bg-gray-800 border border-blue-200 dark:border-blue-900 rounded-lg p-6">
                    <h4 className="text-md font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center">
                      <svg className="w-5 h-5 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Quick Tips
                    </h4>
                    <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        <span>Hero banners appear in a rotating carousel at the top of the homepage</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        <span>Use high-quality images (recommended: 1920x600px) for best display</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        <span>Promotional offers support custom colors, discount percentages, and validity dates</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        <span>Toggle items active/inactive to control visibility without deleting them</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-blue-500 mr-2">•</span>
                        <span>Changes appear immediately on the homepage after saving</span>
                      </li>
                    </ul>
                  </div>

                  {/* Access Control Notice */}
                  <div className="bg-amber-50 dark:bg-gray-800 border border-amber-200 dark:border-amber-900 rounded-lg p-4">
                    <div className="flex items-start">
                      <FiShield className="text-amber-500 mt-0.5 mr-3" />
                      <div>
                        <h5 className="font-medium text-gray-900 dark:text-gray-100 mb-1">Admin Only Access</h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Only administrators can manage homepage content. Staff and customers do not have access to these settings.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Booking Settings */}
              {activeTab === 'booking' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Booking Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Seats Per Booking
                        </label>
                        <input
                          type="number"
                          value={bookingSettings.maxSeatsPerBooking}
                          onChange={(e) => setBookingSettings({...bookingSettings, maxSeatsPerBooking: parseInt(e.target.value)})}
                          className="input-field"
                          min="1"
                          max="50"
                        />
                        <p className="text-xs text-gray-500 mt-1">Maximum number of seats a customer can book at once</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Booking Timeout (minutes)
                        </label>
                        <input
                          type="number"
                          value={bookingSettings.bookingTimeout}
                          onChange={(e) => setBookingSettings({...bookingSettings, bookingTimeout: parseInt(e.target.value)})}
                          className="input-field"
                          min="5"
                          max="60"
                        />
                        <p className="text-xs text-gray-500 mt-1">Time limit to complete booking before seats are released</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Cancellation Deadline (hours)
                        </label>
                        <input
                          type="number"
                          value={bookingSettings.cancellationDeadline}
                          onChange={(e) => setBookingSettings({...bookingSettings, cancellationDeadline: parseInt(e.target.value)})}
                          className="input-field"
                          min="0"
                          max="168"
                        />
                        <p className="text-xs text-gray-500 mt-1">Hours before event when cancellation is allowed</p>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Allow Cancellation</p>
                          <p className="text-sm text-gray-500">Enable customers to cancel bookings</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bookingSettings.allowCancellation}
                            onChange={(e) => setBookingSettings({...bookingSettings, allowCancellation: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Auto Confirm</p>
                          <p className="text-sm text-gray-500">Automatically confirm bookings after payment</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bookingSettings.autoConfirm}
                            onChange={(e) => setBookingSettings({...bookingSettings, autoConfirm: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Require Verification</p>
                          <p className="text-sm text-gray-500">Require staff to verify tickets before entry</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bookingSettings.requireVerification}
                            onChange={(e) => setBookingSettings({...bookingSettings, requireVerification: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Settings */}
              {activeTab === 'payment' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Payment Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Service Fee (%)
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            value={paymentSettings.serviceFeePercentage}
                            onChange={(e) => setPaymentSettings({...paymentSettings, serviceFeePercentage: parseFloat(e.target.value)})}
                            className="input-field pr-10"
                            min="0"
                            max="100"
                            step="0.1"
                          />
                          <FiPercent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Percentage fee added to each booking</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tax (%)
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            value={paymentSettings.taxPercentage}
                            onChange={(e) => setPaymentSettings({...paymentSettings, taxPercentage: parseFloat(e.target.value)})}
                            className="input-field pr-10"
                            min="0"
                            max="100"
                            step="0.1"
                          />
                          <FiPercent className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Tax percentage applied to bookings</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Refund Deadline (hours)
                        </label>
                        <input
                          type="number"
                          value={paymentSettings.refundDeadline}
                          onChange={(e) => setPaymentSettings({...paymentSettings, refundDeadline: parseInt(e.target.value)})}
                          className="input-field"
                          min="0"
                          max="168"
                        />
                        <p className="text-xs text-gray-500 mt-1">Hours before event when refund is possible</p>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Auto Refund</p>
                          <p className="text-sm text-gray-500">Automatically process refunds on cancellation</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={paymentSettings.autoRefund}
                            onChange={(e) => setPaymentSettings({...paymentSettings, autoRefund: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-6 mb-4">
                      Payment Methods
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(paymentSettings.paymentMethods).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FiCreditCard className="text-blue-600" size={20} />
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">
                                {key === 'khqr' ? 'KHQR' : 
                                 key === 'abaPay' ? 'ABA Pay' : 
                                 key === 'wing' ? 'Wing' : 
                                 'Credit Card'}
                              </p>
                              <p className="text-sm text-gray-500">Enable {key} payments</p>
                            </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              checked={value}
                              onChange={(e) => setPaymentSettings({
                                ...paymentSettings, 
                                paymentMethods: {...paymentSettings.paymentMethods, [key]: e.target.checked}
                              })}
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Email Settings */}
              {activeTab === 'email' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Email Configuration
                    </h3>
                    
                    <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-6">
                      <div className="flex items-center gap-3">
                        <FiMail className="text-blue-600" size={24} />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Enable Email Notifications</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Send automated emails to customers</p>
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={emailSettings.enableEmail}
                          onChange={(e) => setEmailSettings({...emailSettings, enableEmail: e.target.checked})}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                      </label>
                    </div>

                    {emailSettings.enableEmail && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              SMTP Host
                            </label>
                            <input
                              type="text"
                              value={emailSettings.smtpHost}
                              onChange={(e) => setEmailSettings({...emailSettings, smtpHost: e.target.value})}
                              className="input-field"
                              placeholder="smtp.gmail.com"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              SMTP Port
                            </label>
                            <input
                              type="number"
                              value={emailSettings.smtpPort}
                              onChange={(e) => setEmailSettings({...emailSettings, smtpPort: parseInt(e.target.value)})}
                              className="input-field"
                              placeholder="587"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              From Email
                            </label>
                            <input
                              type="email"
                              value={emailSettings.fromEmail}
                              onChange={(e) => setEmailSettings({...emailSettings, fromEmail: e.target.value})}
                              className="input-field"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              From Name
                            </label>
                            <input
                              type="text"
                              value={emailSettings.fromName}
                              onChange={(e) => setEmailSettings({...emailSettings, fromName: e.target.value})}
                              className="input-field"
                            />
                          </div>
                        </div>

                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-6 mb-4">
                          Email Types
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">Booking Confirmation</p>
                              <p className="text-sm text-gray-500">Send email after booking</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={emailSettings.bookingConfirmation}
                                onChange={(e) => setEmailSettings({...emailSettings, bookingConfirmation: e.target.checked})}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">Payment Confirmation</p>
                              <p className="text-sm text-gray-500">Send email after payment</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={emailSettings.paymentConfirmation}
                                onChange={(e) => setEmailSettings({...emailSettings, paymentConfirmation: e.target.checked})}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                          </div>

                          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">Reminder Emails</p>
                              <p className="text-sm text-gray-500">Send reminders before event</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={emailSettings.reminderEmails}
                                onChange={(e) => setEmailSettings({...emailSettings, reminderEmails: e.target.checked})}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                            </label>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Security Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Session Timeout (minutes)
                        </label>
                        <input
                          type="number"
                          value={securitySettings.sessionTimeout}
                          onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: parseInt(e.target.value)})}
                          className="input-field"
                          min="5"
                          max="480"
                        />
                        <p className="text-xs text-gray-500 mt-1">Auto logout after inactivity</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Max Login Attempts
                        </label>
                        <input
                          type="number"
                          value={securitySettings.maxLoginAttempts}
                          onChange={(e) => setSecuritySettings({...securitySettings, maxLoginAttempts: parseInt(e.target.value)})}
                          className="input-field"
                          min="3"
                          max="10"
                        />
                        <p className="text-xs text-gray-500 mt-1">Lock account after failed attempts</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Password Min Length
                        </label>
                        <input
                          type="number"
                          value={securitySettings.passwordMinLength}
                          onChange={(e) => setSecuritySettings({...securitySettings, passwordMinLength: parseInt(e.target.value)})}
                          className="input-field"
                          min="6"
                          max="20"
                        />
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Two-Factor Authentication</p>
                          <p className="text-sm text-gray-500">Require 2FA for all users</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={securitySettings.enableTwoFactor}
                            onChange={(e) => setSecuritySettings({...securitySettings, enableTwoFactor: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Strong Password Required</p>
                          <p className="text-sm text-gray-500">Require uppercase, lowercase, numbers & symbols</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={securitySettings.requireStrongPassword}
                            onChange={(e) => setSecuritySettings({...securitySettings, requireStrongPassword: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Enable CAPTCHA</p>
                          <p className="text-sm text-gray-500">Add reCAPTCHA to forms</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={securitySettings.enableCaptcha}
                            onChange={(e) => setSecuritySettings({...securitySettings, enableCaptcha: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Maintenance Settings */}
              {activeTab === 'maintenance' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Maintenance Mode
                    </h3>
                    
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6 mb-6">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/40 rounded-lg">
                          <FiSettings className="text-yellow-600" size={24} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Enable Maintenance Mode
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Show maintenance page to all users (except admins if allowed)
                              </p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={maintenanceSettings.maintenanceMode}
                                onChange={(e) => setMaintenanceSettings({...maintenanceSettings, maintenanceMode: e.target.checked})}
                                className="sr-only peer"
                              />
                              <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-300 dark:peer-focus:ring-yellow-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-yellow-600"></div>
                            </label>
                          </div>
                          
                          {maintenanceSettings.maintenanceMode && (
                            <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg">
                              <div className="flex items-center gap-2 text-yellow-600 mb-2">
                                <FiShield size={18} />
                                <span className="font-semibold">⚠️ Maintenance Mode is ON</span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                Website is currently in maintenance mode. Only administrators can access the site.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Maintenance Message
                        </label>
                        <textarea
                          value={maintenanceSettings.maintenanceMessage}
                          onChange={(e) => setMaintenanceSettings({...maintenanceSettings, maintenanceMessage: e.target.value})}
                          rows={4}
                          className="input-field"
                          placeholder="Enter the message to display during maintenance..."
                        />
                        <p className="text-xs text-gray-500 mt-1">This message will be shown to users during maintenance</p>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">Allow Admin Access</p>
                          <p className="text-sm text-gray-500">Let administrators access the site during maintenance</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={maintenanceSettings.allowAdminAccess}
                            onChange={(e) => setMaintenanceSettings({...maintenanceSettings, allowAdminAccess: e.target.checked})}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Settings;
