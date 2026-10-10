import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { validateEmail } from '../../utils/validations';
import * as authService from '../../services/authService';
import Alert from '../../components/shared/Alert';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { IoMail, IoTicketOutline, IoArrowBack } from 'react-icons/io5';

/**
 * ForgotPassword page component
 */
const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    if (error) {
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setError(emailValidation.error);
      return;
    }
    
    setLoading(true);
    setAlert(null);
    
    const { data, error: apiError } = await authService.forgotPassword(email);
    
    setLoading(false);
    
    if (apiError) {
      setAlert({ type: 'error', message: apiError });
    } else {
      setSubmitted(true);
      setAlert({ 
        type: 'success', 
        message: 'Password reset instructions have been sent to your email.' 
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-blue-600 rounded-full">
              <IoTicketOutline size={48} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stadium Tickets</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Reset your password</p>
        </div>

        {/* Forgot Password Form Card */}
        <div className="card">
          <div className="mb-4">
            <Link 
              to="/login" 
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              <IoArrowBack size={18} />
              Back to Login
            </Link>
          </div>

          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">Forgot Password?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
          
          {/* Alert */}
          {alert && (
            <div className="mb-4">
              <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />
            </div>
          )}

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IoMail className="text-gray-400" size={20} />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={handleChange}
                    className={`input-field pl-10 ${error ? 'border-red-500' : ''}`}
                    placeholder="you@example.com"
                  />
                </div>
                {error && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Send Reset Instructions'
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Check your email for password reset instructions.
              </p>
              <Link to="/login" className="btn-primary inline-block">
                Return to Login
              </Link>
            </div>
          )}

          {/* Register Link */}
          {!submitted && (
            <div className="mt-6 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <Link to="/register" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-semibold">
                  Register here
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
