import React, { useState } from 'react';
import { IoDocumentTextOutline } from 'react-icons/io5';
import { downloadInvoicePdf } from '../../services/paymentService';
import toast from 'react-hot-toast';

const InvoiceDownload = ({ bookingId, className = '' }) => {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!bookingId) return;
    setDownloading(true);
    const { error } = await downloadInvoicePdf(bookingId);
    setDownloading(false);
    if (error) {
      toast.error('Failed to download invoice: ' + error);
    } else {
      toast.success('Invoice downloaded!');
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={downloading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-60 ${className}`}
    >
      <IoDocumentTextOutline size={18} />
      <span>{downloading ? 'Downloading...' : 'Download Invoice'}</span>
    </button>
  );
};

export default InvoiceDownload;
