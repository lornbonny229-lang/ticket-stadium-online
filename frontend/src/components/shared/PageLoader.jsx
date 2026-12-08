import React from 'react';

/**
 * PageLoader — fast skeleton shimmer, shows while loading is true.
 * No artificial delay — disappears the moment data is ready.
 */
const PageLoader = ({ loading, children }) => {
  if (!loading) return <>{children}</>;

  return (
    <div className="w-full min-h-[60vh] p-6 animate-fade-in">
      <div className="skeleton w-full h-48 rounded-2xl mb-6" />
      <div className="skeleton w-1/2 h-5 rounded-lg mb-3" />
      <div className="skeleton w-1/3 h-4 rounded-lg mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-44 rounded-2xl" />
        ))}
      </div>
    </div>
  );
};

export default PageLoader;
