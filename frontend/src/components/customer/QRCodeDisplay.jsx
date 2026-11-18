import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { IoDownloadOutline } from 'react-icons/io5';

/**
 * QRCodeDisplay component - Display and download QR code ticket
 * @param {string} ticketCode - Unique ticket code
 * @param {object} ticketData - Additional ticket information for PDF
 */
const QRCodeDisplay = ({ ticketCode, ticketData = {} }) => {
  const handleDownloadPDF = async () => {
    const element = document.getElementById(`qr-ticket-${ticketCode}`);
    if (!element) return;

    try {
      // Create canvas from the ticket element
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Calculate dimensions to fit the page
      const imgWidth = 190; // A4 width in mm minus margins
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);

      // Save PDF
      const fileName = `ticket-${ticketCode}.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <div className="space-y-4">
      {/* QR Code Display Card */}
      <div 
        id={`qr-ticket-${ticketCode}`}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg border-2 border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-col items-center space-y-4">
          {/* Ticket Header */}
          <div className="text-center w-full border-b border-gray-200 dark:border-gray-700 pb-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              EasyTicket – Online Ticket Booking System
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {ticketData.eventName || 'Event Ticket'}
            </p>
          </div>

          {/* QR Code */}
          <div className="bg-white p-4 rounded-lg">
            <QRCodeSVG 
              value={ticketCode}
              size={200}
              level="H"
              includeMargin={true}
            />
          </div>

          {/* Ticket Code */}
          <div className="text-center">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
              Ticket Code
            </p>
            <p className="font-mono font-bold text-gray-900 dark:text-white text-lg">
              {ticketCode}
            </p>
          </div>

          {/* Additional Info */}
          {ticketData.seatNumber && (
            <div className="text-center">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                Seat Number
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {ticketData.seatNumber}
              </p>
            </div>
          )}

          {ticketData.date && (
            <div className="text-center">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                Event Date
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {ticketData.date}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center w-full border-t border-gray-200 dark:border-gray-700 pt-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Scan this QR code at the venue entrance
            </p>
          </div>
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={handleDownloadPDF}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        <IoDownloadOutline size={20} />
        <span>Download PDF Ticket</span>
      </button>
    </div>
  );
};

export default QRCodeDisplay;
