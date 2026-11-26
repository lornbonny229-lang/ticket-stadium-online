import React from 'react';
import Header from './Header';
import Footer from './Footer';
import AiChat from '../components/shared/AiChat';

/**
 * CustomerLayout Component
 * Wraps customer-facing pages with Header and Footer
 */
const CustomerLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8f7] dark:bg-gray-950">
      <Header />
      <main className="container mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        {children}
      </main>
      <Footer />
      <AiChat />
    </div>
  );
};

export default CustomerLayout;
