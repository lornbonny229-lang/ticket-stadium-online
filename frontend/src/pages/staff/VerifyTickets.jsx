import React from 'react';
import StaffLayout from '../../layouts/StaffLayout';

const VerifyTickets = () => {
  return (
    <StaffLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Verify Tickets</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Scan and verify customer tickets</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 border border-gray-200 dark:border-gray-700 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Ticket Verification
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            This page is under development. Coming soon!
          </p>
        </div>
      </div>
    </StaffLayout>
  );
};

export default VerifyTickets;
