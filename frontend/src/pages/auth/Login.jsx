import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validateRequired } from '../../utils/validations';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { IoMailOutline, IoLockClosedOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';

/* ─── Real football / Khmer sport player images ─────────────────────────── */
const PLAYER_MAIN   = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=900&q=90';  // footballer celebration
const PLAYER_LEFT   = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=700&q=85';  // football action
const PLAYER_RIGHT  = 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=700&q=85';     // footballer running
const STADIUM_BG    = 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&q=80'; // stadium crowd

const Login = () => {
  const navigate  = useNavigate();
  const { login, googleLogin } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGLoading(true);
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const profile = await res.json();
        const { data, error } = await googleLogin(null, profile);
        if (error) { toast.error(error); }
        else {
          const role = data?.data?.user?.role;
          toast.success(`Welcome back, ${profile.name}! 👋`);
          navigate(role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/');
        }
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
    if (apiError)     setApiError('');
  };

  const validate = () => {
    const errs = {};
    const em = validateEmail(formData.email);
    if (!em.valid) errs.email = em.error;
    const pw = validateRequired(formData.password, 'Password');
    if (!pw.valid) errs.password = pw.error;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    const { data, error } = await login(formData.email, formData.password);
    setLoading(false);
    if (error) {
      setApiError(error);
    } else {
      const role = data?.data?.user?.role;
      navigate(role === 'admin' ? '/admin' : role === 'staff' ? '/staff' : '/');
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#f0fdf4' }}>

      {/* ════════════════════════════════════════════════════════════
          LEFT PANEL — Khmer Football Players + Branding
      ════════════════════════════════════════════════════════════ */}
      <div className="hidden lg:block lg:w-[55%] relative overflow-hidden">

        {/* ── Layer 1: Stadium crowd background ── */}
        <img src={STADIUM_BG} alt="stadium"
          className="absolute inset-0 w-full h-full object-cover object-center"/>

        {/* ── Layer 2: Deep green overlay ── */}
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(160deg, rgba(6,60,35,0.88) 0%, rgba(13,122,85,0.82) 50%, rgba(6,40,25,0.94) 100%)' }}/>

        {/* ── Layer 3: Pitch line decorations (like screenshot) ── */}
        <div className="absolute inset-0 pointer-events-none" style={{ opacity: 0.12 }}>
          {/* Vertical center line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white"/>
          {/* Center circle */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border-2 border-white"/>
          {/* Center dot */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white"/>
          {/* Top boundary */}
          <div className="absolute top-0 left-0 right-0 h-px bg-white"/>
          {/* Bottom boundary */}
          <div className="absolute bottom-0 left-0 right-0 h-px bg-white"/>
          {/* Left penalty box */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-36 border-r-2 border-t-2 border-b-2 border-white"/>
          {/* Right penalty box */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-16 h-36 border-l-2 border-t-2 border-b-2 border-white"/>
        </div>

        {/* ── Layer 4: Football player images ── */}

        {/* Player LEFT — faded background layer */}
        <div className="absolute bottom-0 left-0 w-64 h-4/5 pointer-events-none"
          style={{ opacity: 0.45 }}>
          <img src={PLAYER_LEFT} alt="player left"
            className="w-full h-full object-cover object-top"
            style={{ maskImage: 'linear-gradient(to right, rgba(0,0,0,0.8), transparent)', WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0.8), transparent)' }}/>
        </div>

        {/* Player RIGHT — faded background layer */}
        <div className="absolute bottom-0 right-0 w-64 h-4/5 pointer-events-none"
          style={{ opacity: 0.4 }}>
          <img src={PLAYER_RIGHT} alt="player right"
            className="w-full h-full object-cover object-top"
            style={{ maskImage: 'linear-gradient(to left, rgba(0,0,0,0.8), transparent)', WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.8), transparent)' }}/>
        </div>

        {/* Player MAIN — center hero player */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-80 h-[75%] pointer-events-none z-10">
          <img src={PLAYER_MAIN} alt="main player"
            className="w-full h-full object-cover object-top"
            style={{
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 60%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 60%, transparent 100%)',
              filter: 'drop-shadow(0 0 30px rgba(0,0,0,0.5))',
            }}/>
        </div>

        {/* ── Layer 5: Bottom fade ── */}
        <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none z-20"
          style={{ background: 'linear-gradient(to top, rgba(6,40,25,0.98), transparent)' }}/>

        {/* ── Content: logo, badge, headline, stats ── */}
        <div className="absolute inset-0 z-30 flex flex-col justify-between p-10 pointer-events-none">

          {/* Top — Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm"
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fbbf24', border: '1.5px solid rgba(255,255,255,0.25)', backdropFilter: 'blur(8px)' }}>
              ET
            </div>
            <div>
              <p className="font-black text-white text-lg leading-none">EasyTicket</p>
              <p className="text-xs leading-none mt-0.5" style={{ color: '#86efac' }}>Online Ticket Booking</p>
            </div>
          </div>

          {/* Bottom — Headline + stats */}
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black mb-5 pointer-events-auto"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#fef08a', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}>
              <span className="text-sm">🇰🇭</span>
              Cambodia's #1 Sports Ticket Platform
            </div>

            {/* Headline */}
            <h2 className="font-black text-white leading-tight mb-4"
              style={{ fontSize: 'clamp(2rem, 3.5vw, 2.75rem)', lineHeight: 1.15 }}>
              The Game Ticket<br/>
              became{' '}
              <span style={{ color: '#fef08a', textShadow: '0 0 30px rgba(254,240,138,0.4)' }}>
                easy.
              </span>
            </h2>

            {/* Description */}
            <p className="text-base leading-relaxed mb-8 max-w-sm"
              style={{ color: 'rgba(255,255,255,0.8)' }}>
              Book seats for athletics, football, SEA Games and more.
              Instant e-tickets. Secure payment. Cambodia's best stadiums.
            </p>

            {/* Stats */}
            <div className="flex gap-8 mb-4">
              {[
                { n: '60K+', label: 'Seats',    kh: 'អាសនៈ' },
                { n: '6',    label: 'Stadiums', kh: 'ស្តាឌីម' },
                { n: '10+',  label: 'Events',   kh: 'ព្រឹត្តិការណ៍' },
              ].map((s, i) => (
                <div key={i}>
                  <p className="text-2xl font-black text-white">{s.n}</p>
                  <p className="text-xs text-green-300 font-semibold">{s.label}</p>
                  <p className="text-xs font-khmer" style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.8 }}>{s.kh}</p>
                </div>
              ))}
            </div>

            {/* Khmer team badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl pointer-events-auto"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}>
              <span className="text-xl">⚽</span>
              <div>
                <p className="text-xs font-black text-white">ក្រុមជម្រើសជាតិកម្ពុជា</p>
                <p className="text-xs" style={{ color: '#86efac' }}>Cambodia National Football Team</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════
          RIGHT PANEL — Login Form
      ════════════════════════════════════════════════════════════ */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white dark:bg-gray-900">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm text-white"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>ET</div>
            <div>
              <p className="font-black text-gray-900 dark:text-white text-xl leading-none">EasyTicket</p>
              <p className="text-xs leading-none mt-0.5" style={{ color: '#0d7a55' }}>Online Ticket Booking</p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1">
              Welcome back 👋
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-khmer" style={{ lineHeight: 1.8 }}>
              Sign in to book your tickets · ចូលគណនីរបស់អ្នក
            </p>
          </div>

          {/* Google sign-in is off unless a client ID is built in */}
          {import.meta.env.VITE_GOOGLE_CLIENT_ID && (<>
          {/* Google Button */}
          <button onClick={() => handleGoogleLogin()} type="button" disabled={gLoading}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl font-semibold text-sm mb-4 transition-all hover:shadow-md active:scale-[0.98] disabled:opacity-60"
            style={{ background: '#fff', border: '1.5px solid #e5e7eb', color: '#374151', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            {gLoading ? <LoadingSpinner size="sm"/> : <svg width="20" height="20" viewBox="0 0 48 48" fill="none"><path d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107"/><path d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00"/><path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill="#4CAF50"/><path d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" fill="#1976D2"/></svg>}
            {gLoading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
            <span className="text-xs text-gray-400 font-semibold">or sign in with email</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700"/>
          </div>
          </>)}

          {/* API Error */}
          {apiError && (
            <div className="mb-5 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3"
              style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
              <span className="text-xl flex-shrink-0">⚠️</span>
              {apiError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <IoMailOutline size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input
                  type="email" name="email" value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none transition-all dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                  style={{
                    background: errors.email ? '#fef2f2' : '#f8faf8',
                    border: `1.5px solid ${errors.email ? '#fca5a5' : '#e5e7eb'}`,
                    color: '#111',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#0d7a55'; e.target.style.boxShadow = '0 0 0 3px rgba(13,122,85,0.1)'; }}
                  onBlur={e  => { e.target.style.borderColor = errors.email ? '#fca5a5' : '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold hover:underline"
                  style={{ color: '#0d7a55' }}>Forgot password?</Link>
              </div>
              <div className="relative">
                <IoLockClosedOutline size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                <input
                  type={showPass ? 'text' : 'password'} name="password" value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3.5 rounded-2xl text-sm outline-none transition-all dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
                  style={{
                    background: errors.password ? '#fef2f2' : '#f8faf8',
                    border: `1.5px solid ${errors.password ? '#fca5a5' : '#e5e7eb'}`,
                    color: '#111',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#0d7a55'; e.target.style.boxShadow = '0 0 0 3px rgba(13,122,85,0.1)'; }}
                  onBlur={e  => { e.target.style.borderColor = errors.password ? '#fca5a5' : '#e5e7eb'; e.target.style.boxShadow = 'none'; }}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPass ? <IoEyeOffOutline size={18}/> : <IoEyeOutline size={18}/>}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs font-semibold text-red-500">{errors.password}</p>}
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed font-khmer"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 8px 24px rgba(13,122,85,0.35)' }}>
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <LoadingSpinner size="sm"/>
                  <span>កំពុងចូល…</span>
                </div>
              ) : '🎫 ចូលគណនី / Sign In'}
            </button>
          </form>

          {/* Register link */}
          <p className="text-center text-sm text-gray-500 mt-6 font-khmer" style={{ lineHeight: 2 }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-black hover:underline" style={{ color: '#0d7a55' }}>
              ចុះឈ្មោះ / Register free →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
