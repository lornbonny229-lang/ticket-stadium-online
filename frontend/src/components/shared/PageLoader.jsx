import React, { useState, useEffect } from 'react';

/**
 * PageLoader — full-page skeleton loader with shimmer effect.
 * Auto-dismisses after `minLoadTime` ms minimum display.
 * @param {boolean} loading - still loading?
 * @param {number}  minLoadTime - minimum display ms (default 1500)
 * @param {React.ReactNode} children
 */
const PageLoader = ({ loading, minLoadTime = 1500, children }) => {
  const [show, setShow] = useState(true);
  const [mounted] = useState(() => Date.now());

  useEffect(() => {
    if (!loading) {
      const elapsed = Date.now() - mounted;
      const remaining = minLoadTime - elapsed;
      if (remaining > 0) {
        const t = setTimeout(() => setShow(false), remaining);
        return () => clearTimeout(t);
      } else {
        setShow(false);
      }
    }
  }, [loading, minLoadTime, mounted]);

  if (!show) return <>{children}</>;

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-gray-900 p-6 animate-fade-in">
      {/* Hero skeleton */}
      <div className="skeleton w-full h-56 rounded-2xl mb-6" />
      {/* Title skeletons */}
      <div className="skeleton w-1/2 h-6 rounded-lg mb-3" />
      <div className="skeleton w-1/3 h-4 rounded-lg mb-8" />
      {/* Card grid skeletons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-48 rounded-2xl" />
        ))}
      </div>
    </div>
  );
};

export default PageLoader;
