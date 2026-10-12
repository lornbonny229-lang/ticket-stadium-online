import React from 'react';
import Header from './Header';
import Footer from './Footer';

/**
 * CustomerLayout Component
 * Wraps customer-facing pages with Header and Footer
 */
const CustomerLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default CustomerLayout;
