import React, { useState } from 'react';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import BackButton from '../../components/shared/BackButton';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validatePhone, validatePassword, validateConfirmPassword, validateRequired } from '../../utils/validations';
import { IoPersonOutline, IoMailOutline, IoCallOutline, IoLockClosedOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

/**
 * Profile page - Update user profile and change password
 */
const Profile = () => {
  const { user, updateProfile } = useAuth();
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });
  
  // Password form state
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  });
  
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (profileErrors[name]) {
      setProfileErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (passwordErrors[name]) {
      setPasswordErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateProfileForm = () => {
    const errors = {};
    
    const nameValidation = validateRequired(profileData.name, 'Name');
    if (!nameValidation.valid) {
      errors.name = nameValidation.error;
    }
    
    const emailValidation = validateEmail(profileData.email);
    if (!emailValidation.valid) {
      errors.email = emailValidation.error;
    }
    
    const phoneValidation = validatePhone(profileData.phone);
    if (!phoneValidation.valid) {
      errors.phone = phoneValidation.error;
    }
    
    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordForm = () => {
    const errors = {};
    
    const currentPasswordValidation = validateRequired(passwordData.current_password, 'Current password');
    if (!currentPasswordValidation.valid) {
      errors.current_password = currentPasswordValidation.error;
    }
    
    const passwordValidation = validatePassword(passwordData.password);
    if (!passwordValidation.valid) {
      errors.password = passwordValidation.error;
    }
    
    const confirmPasswordValidation = validateConfirmPassword(passwordData.password, passwordData.password_confirmation);
    if (!confirmPasswordValidation.valid) {
      errors.password_confirmation = confirmPasswordValidation.error;
    }
    
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateProfileForm()) {
      return;
    }
    
    setProfileLoading(true);
    setAlert(null);
    
    const { data, error } = await updateProfile(profileData);
    
    setProfileLoading(false);
    
    if (error) {
      if (typeof error === 'object') {
        setProfileErrors(error);
        setAlert({ type: 'error', message: 'Please fix the errors below' });
      } else {
        setAlert({ type: 'error', message: error });
      }
    } else {
      toast.success('Profile updated successfully');
      setAlert({ type: 'success', message: 'Profile updated successfully' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (!validatePasswordForm()) {
      return;
    }
    
    setPasswordLoading(true);
    setAlert(null);
    
    const { data, error } = await updateProfile(passwordData);
    
    setPasswordLoading(false);
    
    if (error) {
      if (typeof error === 'object') {
        setPasswordErrors(error);
        setAlert({ type: 'error', message: 'Please fix the errors below' });
      } else {
        setAlert({ type: 'error', message: error });
      }
    } else {
      toast.success('Password changed successfully');
      setAlert({ type: 'success', message: 'Password changed successfully' });
      // Clear password form
      setPasswordData({
        current_password: '',
        password: '',
        password_confirmation: ''
      });
    }
  };

  return (
    <CustomerLayout>
      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-4">
          <BackButton to="/" label="Back to Home" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          My Profile
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account information and security
        </p>
      </div>

      {/* Alert */}
      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Profile Information
            </h2>

            <form onSubmit={handleProfileSubmit} className="space-y-6">
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoPersonOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.name ? 'border-red-500' : ''}`}
                    placeholder="John Doe"
                  />
                </div>
                {profileErrors.name && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoMailOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.email ? 'border-red-500' : ''}`}
                    placeholder="you@example.com"
                  />
                </div>
                {profileErrors.email && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.email}</p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoCallOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.phone ? 'border-red-500' : ''}`}
                    placeholder="+1234567890"
                  />
                </div>
                {profileErrors.phone && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.phone}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={profileLoading}
                className="btn-primary w-full flex items-center justify-center"
              >
                {profileLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Update Profile'
                )}
              </button>
            </form>
          </div>

          {/* Change Password Section */}
          <div className="card mt-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Change Password
            </h2>

            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              {/* Current Password Field */}
              <div>
                <label htmlFor="current_password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoLockClosedOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="password"
                    id="current_password"
                    name="current_password"
                    value={passwordData.current_password}
                    onChange={handlePasswordChange}
                    className={`input-field pl-10 ${passwordErrors.current_password ? 'border-red-500' : ''}`}
                    placeholder="Enter current password"
                  />
                </div>
                {passwordErrors.current_password && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.current_password}</p>
                )}
              </div>

              {/* New Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoLockClosedOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={passwordData.password}
                    onChange={handlePasswordChange}
                    className={`input-field pl-10 ${passwordErrors.password ? 'border-red-500' : ''}`}
                    placeholder="At least 8 characters"
                  />
                </div>
                {passwordErrors.password && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.password}</p>
                )}
              </div>

              {/* Confirm New Password Field */}
              <div>
                <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoLockClosedOutline className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="password"
                    id="password_confirmation"
                    name="password_confirmation"
                    value={passwordData.password_confirmation}
                    onChange={handlePasswordChange}
                    className={`input-field pl-10 ${passwordErrors.password_confirmation ? 'border-red-500' : ''}`}
                    placeholder="Confirm new password"
                  />
                </div>
                {passwordErrors.password_confirmation && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors.password_confirmation}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={passwordLoading}
                className="btn-primary w-full flex items-center justify-center"
              >
                {passwordLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Change Password'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Account Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Account Summary
            </h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Account Type</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">
                  {user?.role || 'Customer'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Member Since</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Your account is secured with industry-standard encryption.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Profile;
