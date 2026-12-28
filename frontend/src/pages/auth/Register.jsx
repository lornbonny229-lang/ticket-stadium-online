import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validatePhone, validatePassword, validateConfirmPassword, validateRequired } from '../../utils/validations';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { IoMailOutline, IoLockClosedOutline, IoPersonOutline, IoCallOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

/* Google Icon SVG */
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107"/>
    <path d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00"/>
    <path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill="#4CAF50"/>
    <path d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" fill="#1976D2"/>
  </svg>
);

const STADIUM_BG = 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&q=80';

const Register = () => {
  const navigate = useNavigate();
  const { register, googleLogin } = useAuth();

  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGLoading(true);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const profile = await res.json();
        const { data, error } = await googleLogin(null, profile);
        if (error) { toast.error(error); }
        else { toast.success(`Welcome, ${profile.name}! 🎉`); navigate('/'); }
      } catch {
        toast.error('Google sign-in failed. Please try again.');
      }
      setGLoading(false);
    },
    onError: () => toast.error('Google sign-in was cancelled.'),
    flow: 'implicit',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
    if (apiError) setApiError('');
  };

  const validate = () => {
    const errs = {};
    const nameV = validateRequired(formData.name, 'Name');
    if (!nameV.valid) errs.name = nameV.error;
    const emailV = validateEmail(formData.email);
    if (!emailV.valid) errs.email = emailV.error;
    if (formData.phone) {
      const phoneV = validatePhone(formData.phone);
      if (!phoneV.valid) errs.phone = phoneV.error;
    }
    const pwV = validatePassword(formData.password);
    if (!pwV.valid) errs.password = pwV.error;
    const cpV = validateConfirmPassword(formData.password, formData.password_confirmation);
    if (!cpV.valid) errs.password_confirmation = cpV.error;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    const { data, error } = await register(formData);
    setLoading(false);
    if (error) {
      if (typeof error === 'object') setErrors(error);
      else setApiError(error);
    } else {
      toast.success('Account created! Welcome to EasyTicket 🎉');
      navigate('/');
    }
  };

  const inputStyle = (hasErr) => ({
    background: hasErr ? '#fef2f2' : '#f8faf8',
    border: `1.5px solid ${hasErr ? '#fca5a5' : '#e5e7eb'}`,
    color: '#111',
  });
  const onFocus = e => { e.target.style.borderColor = '#0d7a55'; e.target.style.boxShadow = '0 0 0 3px rgba(13,122,85,0.1)'; };
  const onBlur  = (hasErr) => e => { e.target.style.borderColor = hasErr ? '#fca5a5' : '#e5e7eb'; e.target.style.boxShadow = 'none'; };

  return (
    <div className="min-h-screen flex" style={{ background: '#f0fdf4' }}>

      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:block lg:w-[45%] relative overflow-hidden">
        <img src={STADIUM_BG} alt="stadium" className="absolute inset-0 w-full h-full object-cover"/>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,rgba(6,60,35,0.90),rgba(13,122,85,0.80),rgba(6,40,25,0.95))' }}/>
        <div className="absolute inset-0 flex flex-col justify-between p-10 z-10 pointer-events-none">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm"
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fbbf24', border: '1.5px solid rgba(255,255,255,0.25)' }}>ET</div>
            <div>
              <p className="font-black text-white text-lg leading-none">EasyTicket</p>
              <p className="text-xs" style={{ color: '#86efac' }}>Online Ticket Booking</p>
            </div>
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black mb-5"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fef08a', border: '1px solid rgba(255,255,255,0.2)' }}>
              🇰🇭 Cambodia's #1 Sports Ticket Platform
            </div>
            <h2 className="font-black text-white leading-tight mb-4" style={{ fontSize: 'clamp(1.8rem,3vw,2.5rem)' }}>
              Join thousands of<br/>
              fans booking <span style={{ color: '#fef08a' }}>instantly.</span>
            </h2>
            <p className="text-base mb-8 max-w-sm" style={{ color: 'rgba(255,255,255,0.8)', lineHeight: 1.8 }}>
              Create your free account and book seats for athletics, football, SEA Games and more in seconds.
            </p>
            <div className="flex gap-8">
              {[{ n: 'Free', label: 'Registration' }, { n: 'Instant', label: 'E-Tickets' }, { n: 'Secure', label: 'Payment' }].map((s,i) => (
                <div key={i}>
                  <p className="text-xl font-black text-white">{s.n}</p>
                  <p className="text-xs text-green-300 font-semibold">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL — Form ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-white dark:bg-gray-900 overflow-y-auto">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm text-white"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>ET</div>
            <p className="font-black text-gray-900 dark:text-white text-xl">EasyTicket</p>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1">Create account</h1>
            <p className="text-gray-500 text-sm">Join EasyTicket — it's free and takes 30 seconds</p>
          </div>

          {/* Google sign-in is off unless a client ID is built in */}
          {import.meta.env.VITE_GOOGLE_CLIENT_ID && (<>
          {/* Google Button */}
          <button onClick={() => handleGoogleSignIn()} type="button" disabled={gLoading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl font-semibold text-sm mb-4 transition-all hover:shadow-md active:scale-[0.98] disabled:opacity-60"
            style={{ background: '#fff', border: '1.5px solid #e5e7eb', color: '#374151', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            {gLoading ? <LoadingSpinner size="sm"/> : <GoogleIcon />}
            {gLoading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
            <span className="text-xs text-gray-400 font-semibold">or register with email</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
          </div>
          </>)}

          {/* API Error */}
          {apiError && (
            <div className="mb-4 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3"
              style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
              <span className="text-xl">⚠️</span>{apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
              <div className="relative">
                <IoPersonOutline size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input type="text" name="name" value={formData.name} onChange={handleChange}
                  placeholder="Lorn Bonny"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none"
                  style={inputStyle(errors.name)} onFocus={onFocus} onBlur={onBlur(errors.name)}/>
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <IoMailOutline size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input type="email" name="email" value={formData.email} onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none"
                  style={inputStyle(errors.email)} onFocus={onFocus} onBlur={onBlur(errors.email)}/>
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.email}</p>}
            </div>

            {/* Phone — optional */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                Phone Number <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <IoCallOutline size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                  placeholder="+855 12 345 678"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none"
                  style={inputStyle(errors.phone)} onFocus={onFocus} onBlur={onBlur(errors.phone)}/>
              </div>
              {errors.phone && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.phone}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <IoLockClosedOutline size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input type={showPass ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                  placeholder="Min. 8 characters — anything you like"
                  className="w-full pl-11 pr-12 py-3.5 rounded-2xl text-sm outline-none"
                  style={inputStyle(errors.password)} onFocus={onFocus} onBlur={onBlur(errors.password)}/>
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <IoEyeOffOutline size={18}/> : <IoEyeOutline size={18}/>}
                </button>
              </div>
              {errors.password
                ? <p className="mt-1 text-xs text-red-500 font-semibold">{errors.password}</p>
                : <p className="mt-1 text-xs text-gray-400">Use any password — 8 characters minimum, e.g. 12345678</p>
              }
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
              <div className="relative">
                <IoLockClosedOutline size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input type={showConfirm ? 'text' : 'password'} name="password_confirmation" value={formData.password_confirmation} onChange={handleChange}
                  placeholder="Re-enter your password"
                  className="w-full pl-11 pr-12 py-3.5 rounded-2xl text-sm outline-none"
                  style={inputStyle(errors.password_confirmation)} onFocus={onFocus} onBlur={onBlur(errors.password_confirmation)}/>
                <button type="button" onClick={() => setShowConfirm(p => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <IoEyeOffOutline size={18}/> : <IoEyeOutline size={18}/>}
                </button>
              </div>
              {errors.password_confirmation && <p className="mt-1 text-xs text-red-500 font-semibold">{errors.password_confirmation}</p>}
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-base disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 8px 24px rgba(13,122,85,0.35)', transition: 'transform 0.1s ease' }}
              onMouseEnter={e => !loading && (e.target.style.transform='translateY(-1px)')}
              onMouseLeave={e => e.target.style.transform='translateY(0)'}
              onMouseDown={e => e.target.style.transform='scale(0.98)'}
            >
              {loading
                ? <div className="flex items-center justify-center gap-2"><LoadingSpinner size="sm"/><span>Creating account…</span></div>
                : '🎫 Create Free Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="font-black hover:underline" style={{ color: '#0d7a55' }}>Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
