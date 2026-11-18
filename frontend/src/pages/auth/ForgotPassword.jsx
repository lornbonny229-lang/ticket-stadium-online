import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateEmail } from '../../utils/validations';
import * as authService from '../../services/authService';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import {
  IoMailOutline,
  IoArrowBack,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoCheckmarkCircle,
} from 'react-icons/io5';

// ── Password strength helper ──────────────────────────────────────────────
const getStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Weak',   color: '#ef4444', pct: 25 };
  if (score <= 2) return { label: 'Fair',   color: '#f59e0b', pct: 50 };
  if (score <= 3) return { label: 'Good',   color: '#3b82f6', pct: 75 };
  return               { label: 'Strong', color: '#22c55e', pct: 100 };
};

// ── OTP_EXPIRY = 10 minutes in seconds ───────────────────────────────────
const OTP_EXPIRY_SEC = 600;
const RESEND_COOLDOWN = 60;

const ForgotPassword = () => {
  const navigate = useNavigate();

  // ── Global state ────────────────────────────────────────────────────────
  const [step, setStep]       = useState(1); // 1 | 2 | 3
  const [email, setEmail]     = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // ── Step-2 state ─────────────────────────────────────────────────────────
  const [digits, setDigits]           = useState(['','','','','','']);
  const [countdown, setCountdown]     = useState(OTP_EXPIRY_SEC);
  const [resendCd, setResendCd]       = useState(RESEND_COOLDOWN);
  const [resetToken, setResetToken]   = useState('');
  const inputRefs = useRef([]);

  // ── Step-3 state ─────────────────────────────────────────────────────────
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw]               = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [pwError, setPwError]             = useState('');
  const [success, setSuccess]             = useState(false);

  // ── Countdown timer (step 2) ─────────────────────────────────────────────
  useEffect(() => {
    if (step !== 2) return;
    if (countdown <= 0) return;
    const id = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(id);
  }, [step, countdown]);

  // ── Resend cooldown (step 2) ──────────────────────────────────────────────
  useEffect(() => {
    if (step !== 2) return;
    if (resendCd <= 0) return;
    const id = setInterval(() => setResendCd(c => c - 1), 1000);
    return () => clearInterval(id);
  }, [step, resendCd]);

  const fmtTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // ── Step 1: submit email ──────────────────────────────────────────────────
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const v = validateEmail(email);
    if (!v.valid) { setEmailErr(v.error); return; }
    setLoading(true);
    setApiError('');
    const { error } = await authService.forgotPassword(email);
    setLoading(false);
    if (error) { setApiError(error); return; }
    setCountdown(OTP_EXPIRY_SEC);
    setResendCd(RESEND_COOLDOWN);
    setDigits(['','','','','','']);
    setStep(2);
  };

  // ── Step 2: OTP digit input handling ────────────────────────────────────
  const handleDigitChange = (index, value) => {
    const v = value.replace(/\D/, '').slice(-1);
    const next = [...digits];
    next[index] = v;
    setDigits(next);
    setApiError('');
    if (v && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleDigitPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const next = ['','','','','',''];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) { setApiError('Please enter all 6 digits.'); return; }
    if (countdown <= 0)  { setApiError('Code expired. Please request a new one.'); return; }
    setLoading(true);
    setApiError('');
    const { data, error } = await authService.verifyResetCode(email, code);
    setLoading(false);
    if (error) { setApiError(error); return; }
    setResetToken(data.reset_token);
    setStep(3);
  };

  // ── Resend code ───────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (resendCd > 0) return;
    setLoading(true);
    setApiError('');
    const { error } = await authService.forgotPassword(email);
    setLoading(false);
    if (error) { setApiError(error); return; }
    setCountdown(OTP_EXPIRY_SEC);
    setResendCd(RESEND_COOLDOWN);
    setDigits(['','','','','','']);
    inputRefs.current[0]?.focus();
  };

  // ── Step 3: reset password ────────────────────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password.length < 8) { setPwError('Password must be at least 8 characters.'); return; }
    if (password !== confirmPassword) { setPwError('Passwords do not match.'); return; }
    setPwError('');
    setLoading(true);
    setApiError('');
    const { error } = await authService.resetPassword({
      email,
      reset_token: resetToken,
      password,
      password_confirmation: confirmPassword,
    });
    setLoading(false);
    if (error) { setApiError(error); return; }
    setSuccess(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  const strength = password ? getStrength(password) : null;

  // ── Shared input style ────────────────────────────────────────────────────
  const inputStyle = (hasErr) => ({
    background: hasErr ? '#fef2f2' : '#f8faf8',
    border: `1.5px solid ${hasErr ? '#fca5a5' : '#e5e7eb'}`,
    color: '#111',
  });
  const focusStyle = (e) => {
    e.target.style.borderColor = '#0d7a55';
    e.target.style.boxShadow   = '0 0 0 3px rgba(13,122,85,0.1)';
  };
  const blurStyle = (hasErr) => (e) => {
    e.target.style.borderColor = hasErr ? '#fca5a5' : '#e5e7eb';
    e.target.style.boxShadow   = 'none';
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900 px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm text-white"
            style={{background: 'linear-gradient(135deg,#0d7a55,#12b87e)'}}>ET</div>
          <div>
            <p className="font-black text-gray-900 dark:text-white text-xl leading-none">EasyTicket</p>
            <p className="text-xs leading-none mt-0.5" style={{color: '#0d7a55'}}>Online Ticket Booking</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1,2,3].map(n => (
            <React.Fragment key={n}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition-all"
                style={{background: step >= n ? 'linear-gradient(135deg,#0d7a55,#12b87e)' : '#f3f4f6',
                  color:      step >= n ? '#fff' : '#9ca3af',}}>
                {step > n ? '✓' : n}
              </div>
              {n < 3 && <div className="w-12 h-0.5 rounded" style={{background: step > n ? '#0d7a55' : '#e5e7eb'}} />}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8"
          style={{boxShadow: '0 8px 40px rgba(0,0,0,0.10)', border: '1px solid #e5e7eb'}}>

          {/* Back link */}
          {step === 1 && (
            <Link to="/login" className="flex items-center gap-1.5 text-sm font-semibold mb-6 hover:underline"
              style={{color: '#0d7a55'}}>
              <IoArrowBack size={16}/> Back to Login
            </Link>
          )}
          {step === 2 && (
            <button onClick={() => setStep(1)}
              className="flex items-center gap-1.5 text-sm font-semibold mb-6 hover:underline"
              style={{color: '#0d7a55', background: 'none', border: 'none', cursor: 'pointer', padding: 0}}>
              <IoArrowBack size={16}/> Change Email
            </button>
          )}

          {/* API Error banner */}
          {apiError && (
            <div className="mb-5 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3"
              style={{background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca'}}>
              <span className="text-xl flex-shrink-0">⚠️</span>
              {apiError}
            </div>
          )}

          {/* ═══════════════ STEP 1 — Email ═══════════════ */}
          {step === 1 && (
            <>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Forgot Password?</h1>
              <p className="text-sm text-gray-500 mb-6">
                Enter your email address and we'll send you a 6-digit reset code.
              </p>
              <form onSubmit={handleEmailSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                  <div className="relative">
                    <IoMailOutline size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                    <input
                      type="email" value={email}
                      onChange={e => { setEmail(e.target.value); setEmailErr(''); setApiError(''); }}
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none transition-all"
                      style={inputStyle(emailErr)}
                      onFocus={focusStyle}
                      onBlur={blurStyle(emailErr)}
                    />
                  </div>
                  {emailErr && <p className="mt-1.5 text-xs font-semibold text-red-500">{emailErr}</p>}
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 8px 24px rgba(13,122,85,0.35)'}}>
                  {loading ? <div className="flex items-center justify-center gap-2"><LoadingSpinner size="sm"/><span>Sending…</span></div> : '📧 Send Reset Code'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-500 mt-6">
                Remember your password?{' '}
                <Link to="/login" className="font-black hover:underline" style={{color: '#0d7a55'}}>Sign In →</Link>
              </p>
            </>
          )}

          {/* ═══════════════ STEP 2 — OTP ═══════════════ */}
          {step === 2 && (
            <>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Enter Reset Code</h1>
              <p className="text-sm text-gray-500 mb-2">
                We sent a 6-digit code to <span className="font-bold text-gray-700">{email}</span>
              </p>

              {/* Countdown */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs font-semibold" style={{color: countdown > 60 ? '#0d7a55' : '#ef4444'}}>
                  ⏱ Code expires in {fmtTime(countdown)}
                </span>
                <button
                  onClick={handleResend}
                  disabled={resendCd > 0 || loading}
                  className="text-xs font-black hover:underline disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{color: '#0d7a55', background: 'none', border: 'none', cursor: resendCd > 0 ? 'not-allowed' : 'pointer', padding: 0}}>
                  {resendCd > 0 ? `Resend in ${resendCd}s` : 'Resend Code'}
                </button>
              </div>

              <form onSubmit={handleVerifyCode}>
                {/* 6 digit boxes */}
                <div className="flex gap-3 justify-center mb-8" onPaste={handleDigitPaste}>
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={el => inputRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={d}
                      onChange={e => handleDigitChange(i, e.target.value)}
                      onKeyDown={e => handleDigitKeyDown(i, e)}
                      className="w-12 h-14 text-center text-2xl font-black rounded-2xl outline-none transition-all"
                      style={{
                        background: d ? '#f0fdf4' : '#f8faf8',
                        border: `2px solid ${d ? '#0d7a55' : '#e5e7eb'}`,
                        color: '#0d7a55',
                        boxShadow: d ? '0 0 0 3px rgba(13,122,85,0.12)' : 'none',
                      }}
                      onFocus={e => { e.target.style.borderColor = '#0d7a55'; e.target.style.boxShadow = '0 0 0 3px rgba(13,122,85,0.15)'; }}
                      onBlur={e  => { e.target.style.borderColor = d ? '#0d7a55' : '#e5e7eb'; e.target.style.boxShadow = d ? '0 0 0 3px rgba(13,122,85,0.12)' : 'none'; }}
                    />
                  ))}
                </div>
                <button type="submit" disabled={loading || digits.join('').length < 6}
                  className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 8px 24px rgba(13,122,85,0.35)'}}>
                  {loading ? <div className="flex items-center justify-center gap-2"><LoadingSpinner size="sm"/><span>Verifying…</span></div> : '🔐 Verify Code'}
                </button>
              </form>
            </>
          )}

          {/* ═══════════════ STEP 3 — New Password ═══════════════ */}
          {step === 3 && !success && (
            <>
              <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Set New Password</h1>
              <p className="text-sm text-gray-500 mb-6">Choose a strong password for your account.</p>

              {pwError && (
                <div className="mb-4 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3"
                  style={{background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca'}}>
                  <span className="text-xl flex-shrink-0">⚠️</span>{pwError}
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-5">
                {/* Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">New Password</label>
                  <div className="relative">
                    <IoLockClosedOutline size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setPwError(''); }}
                      placeholder="At least 8 characters"
                      className="w-full pl-11 pr-12 py-3.5 rounded-2xl text-sm outline-none transition-all"
                      style={inputStyle(false)}
                      onFocus={focusStyle}
                      onBlur={blurStyle(false)}
                    />
                    <button type="button" onClick={() => setShowPw(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPw ? <IoEyeOffOutline size={18}/> : <IoEyeOutline size={18}/>}
                    </button>
                  </div>
                  {/* Strength bar */}
                  {strength && (
                    <div className="mt-2">
                      <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${strength.pct}%`, background: strength.color }}/>
                      </div>
                      <p className="text-xs font-semibold mt-1" style={{color: strength.color}}>
                        Password strength: {strength.label}
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <IoLockClosedOutline size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => { setConfirmPassword(e.target.value); setPwError(''); }}
                      placeholder="Re-enter your password"
                      className="w-full pl-11 pr-12 py-3.5 rounded-2xl text-sm outline-none transition-all"
                      style={inputStyle(false)}
                      onFocus={focusStyle}
                      onBlur={blurStyle(false)}
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showConfirm ? <IoEyeOffOutline size={18}/> : <IoEyeOutline size={18}/>}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 8px 24px rgba(13,122,85,0.35)'}}>
                  {loading ? <div className="flex items-center justify-center gap-2"><LoadingSpinner size="sm"/><span>Resetting…</span></div> : '✅ Reset Password'}
                </button>
              </form>
            </>
          )}

          {/* ═══════════════ SUCCESS ═══════════════ */}
          {step === 3 && success && (
            <div className="text-center py-6">
              <IoCheckmarkCircle size={64} style={{color: '#0d7a55', margin: '0 auto 16px'}}/>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Password Reset!</h2>
              <p className="text-gray-500 text-sm mb-6">
                Your password has been reset successfully.<br/>
                Redirecting you to login…
              </p>
              <Link to="/login"
                className="inline-block py-3 px-8 rounded-2xl font-black text-sm text-white"
                style={{background: 'linear-gradient(135deg,#0d7a55,#12b87e)'}}>
                Go to Login →
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
