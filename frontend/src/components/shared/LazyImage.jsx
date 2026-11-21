import React, { useState } from 'react';

/**
 * LazyImage — lazy-loads an image, shows shimmer placeholder, fades in on load.
 * @param {string} src
 * @param {string} alt
 * @param {string} className
 * @param {string} fallback - optional fallback URL
 */
const LazyImage = ({ src, alt = '', className = '', fallback = '' }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const imgSrc = errored && fallback ? fallback : src;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 skeleton" />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => { setErrored(true); setLoaded(true); }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

export default LazyImage;
