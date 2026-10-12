import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/shared/LoadingSpinner';

/**
 * ProtectedRoute Component
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components to render if authorized
 * @param {boolean} props.adminOnly - Whether route requires admin role
 * @param {boolean} props.staffOnly - Whether route requires staff role (staff or admin)
 */
const ProtectedRoute = ({ children, adminOnly = false, staffOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-red-600 dark:text-red-400 mb-4">403</h1>
          <h2 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Access Forbidden
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            You do not have permission to access this page.
          </p>
          <a href="/" className="btn-primary inline-block">
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  if (staffOnly && user.role !== 'staff' && user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-red-600 dark:text-red-400 mb-4">403</h1>
          <h2 className="text-3xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Access Forbidden
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Staff access required for this page.
          </p>
          <a href="/" className="btn-primary inline-block">
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
