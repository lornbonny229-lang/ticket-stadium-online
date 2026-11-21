/**
 * LoadingSpinner Component — branded green/gold spinner
 * @param {Object} props
 * @param {string} props.size - 'sm' | 'md' | 'lg'
 * @param {string} props.className
 */
const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };
  const ringClasses = {
    sm: 'w-7 h-7',
    md: 'w-14 h-14',
    lg: 'w-22 h-22',
  };
  return (
    <div className={`relative flex justify-center items-center ${className}`}>
      {/* Pulse ring */}
      <span
        className={`absolute ${ringClasses[size]} rounded-full`}
        style={{background: 'radial-gradient(circle, #12b87e22 0%, transparent 70%)',
          animation: 'spinnerPulse 1.5s ease-in-out infinite',}}
      />
      {/* Spinner */}
      <div
        className={`${sizeClasses[size]} rounded-full`}
        style={{border: '3px solid #0d7a5522',
          borderTopColor: '#12b87e',
          borderRightColor: '#d97706',
          animation: 'spin 0.8s linear infinite',}}
      />
    </div>
  );
};

export default LoadingSpinner;
