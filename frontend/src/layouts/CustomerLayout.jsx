import React from 'react';
import Header from './Header';
import Footer from './Footer';

/**
 * CustomerLayout - Layout wrapper for customer pages
 * @param {ReactNode} children - Page content
 */
const CustomerLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default CustomerLayout;
