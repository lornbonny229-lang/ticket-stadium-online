import React, { useState, useRef } from 'react';
import CustomerLayout from '../../layouts/CustomerLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import BackButton from '../../components/shared/BackButton';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validatePhone, validatePassword, validateConfirmPassword, validateRequired } from '../../utils/validations';
import { IoPersonOutline, IoMailOutline, IoCallOutline, IoLockClosedOutline, IoCameraOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: ''
  });

  const [avatarFile, setAvatarFile]       = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar ? `${BACKEND_URL}${user.avatar}` : null
  );
  const avatarInputRef = useRef(null);

  const [profileErrors, setProfileErrors]   = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
    if (profileErrors[name]) setProfileErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) setPasswordErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const validateProfileForm = () => {
    const errors = {};
    const nameV = validateRequired(profileData.name, 'Name');
    if (!nameV.valid) errors.name = nameV.error;
    const emailV = validateEmail(profileData.email);
    if (!emailV.valid) errors.email = emailV.error;
    const phoneV = validatePhone(profileData.phone);
    if (!phoneV.valid) errors.phone = phoneV.error;
    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePasswordForm = () => {
    const errors = {};
    const curV = validateRequired(passwordData.current_password, 'Current password');
    if (!curV.valid) errors.current_password = curV.error;
    const pwV = validatePassword(passwordData.password);
    if (!pwV.valid) errors.password = pwV.error;
    const cpV = validateConfirmPassword(passwordData.password, passwordData.password_confirmation);
    if (!cpV.valid) errors.password_confirmation = cpV.error;
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfileForm()) return;
    const start = Date.now();
    setProfileLoading(true);
    setAlert(null);

    // Build FormData so avatar file can be sent
    const formData = new FormData();
    formData.append('name', profileData.name);
    formData.append('email', profileData.email);
    formData.append('phone', profileData.phone);
    if (avatarFile) formData.append('avatar', avatarFile);

    try {
      const { data, error } = await updateProfile(formData);
      if (error) {
        if (typeof error === 'object') { setProfileErrors(error); setAlert({ type: 'error', message: 'Please fix the errors below' }); }
        else setAlert({ type: 'error', message: error });
      } else {
        toast.success('Profile updated successfully');
        setAlert({ type: 'success', message: 'Profile updated successfully' });
        setAvatarFile(null);
        // Update preview from returned user data
        if (data?.data?.avatar) setAvatarPreview(`${BACKEND_URL}${data.data.avatar}`);
      }
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;
    const start = Date.now();
    setPasswordLoading(true);
    setAlert(null);
    try {
      const { data, error } = await updateProfile(passwordData);
      if (error) {
        if (typeof error === 'object') { setPasswordErrors(error); setAlert({ type: 'error', message: 'Please fix the errors below' }); }
        else setAlert({ type: 'error', message: error });
      } else {
        toast.success('Password changed successfully');
        setAlert({ type: 'success', message: 'Password changed successfully' });
        setPasswordData({ current_password: '', password: '', password_confirmation: '' });
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  // Initials fallback
  const initials = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <CustomerLayout>
      <div className="mb-8">
        <div className="mb-4"><BackButton to="/" label="Back to Home" /></div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">My Profile</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your account information and security</p>
      </div>

      {alert && (
        <div className="mb-6">
          <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Profile Information</h2>

            {/* Avatar Upload */}
            <div className="flex flex-col items-center mb-8">
              <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                {/* Avatar circle */}
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-black text-white"
                      style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                      {initials}
                    </div>
                  )}
                </div>
                {/* Camera overlay */}
                <div className="absolute inset-0 rounded-full bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <IoCameraOutline size={28} className="text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-2">Click to change photo</p>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
              {avatarFile && (
                <p className="text-xs text-green-600 mt-1 font-semibold">New photo selected — save to apply</p>
              )}
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoPersonOutline className="text-gray-400" size={20} />
                  </div>
                  <input type="text" id="name" name="name" value={profileData.name} onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.name ? 'border-red-500' : ''}`} placeholder="John Doe" />
                </div>
                {profileErrors.name && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.name}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoMailOutline className="text-gray-400" size={20} />
                  </div>
                  <input type="email" id="email" name="email" value={profileData.email} onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.email ? 'border-red-500' : ''}`} placeholder="you@example.com" />
                </div>
                {profileErrors.email && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.email}</p>}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoCallOutline className="text-gray-400" size={20} />
                  </div>
                  <input type="tel" id="phone" name="phone" value={profileData.phone} onChange={handleProfileChange}
                    className={`input-field pl-10 ${profileErrors.phone ? 'border-red-500' : ''}`} placeholder="+1234567890" />
                </div>
                {profileErrors.phone && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{profileErrors.phone}</p>}
              </div>

              <button type="submit" disabled={profileLoading} className="btn-primary w-full flex items-center justify-center active:scale-[0.97] min-w-[140px]">
                {profileLoading ? <LoadingSpinner size="sm" /> : 'Update Profile'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Change Password</h2>
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              {[
                { id: 'current_password', label: 'Current Password', placeholder: 'Enter current password' },
                { id: 'password', label: 'New Password', placeholder: 'At least 8 characters' },
                { id: 'password_confirmation', label: 'Confirm New Password', placeholder: 'Confirm new password' },
              ].map(({ id, label, placeholder }) => (
                <div key={id}>
                  <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <IoLockClosedOutline className="text-gray-400" size={20} />
                    </div>
                    <input type="password" id={id} name={id}
                      value={passwordData[id]} onChange={handlePasswordChange}
                      className={`input-field pl-10 ${passwordErrors[id] ? 'border-red-500' : ''}`}
                      placeholder={placeholder} />
                  </div>
                  {passwordErrors[id] && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{passwordErrors[id]}</p>}
                </div>
              ))}
              <button type="submit" disabled={passwordLoading} className="btn-primary w-full flex items-center justify-center active:scale-[0.97] min-w-[140px]">
                {passwordLoading ? <LoadingSpinner size="sm" /> : 'Change Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-4 text-center">
            {/* Avatar display */}
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-blue-500 shadow">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl font-black text-white"
                    style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                    {initials}
                  </div>
                )}
              </div>
            </div>
            <p className="font-bold text-gray-900 dark:text-white text-lg">{user?.name}</p>
            <p className="text-sm text-gray-500 mb-4">{user?.email}</p>

            <div className="space-y-3 text-left border-t border-gray-200 dark:border-gray-700 pt-4">
              <div>
                <p className="text-xs text-gray-500">Account Type</p>
                <p className="font-semibold text-gray-900 dark:text-white capitalize">{user?.role || 'Customer'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Member Since</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500">Your account is secured with industry-standard encryption.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Profile;
