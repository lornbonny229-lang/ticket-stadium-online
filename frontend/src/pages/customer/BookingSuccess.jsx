import React, { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import BackButton from '../../components/shared/BackButton';
import { FiCheckCircle, FiEye, FiList, FiDownload } from 'react-icons/fi';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { booking } = location.state || {};
  const printRef = useRef();

  if (!booking) {
    navigate('/events');
    return null;
  }

  const handlePrintPDF = async () => {
    try {
      const element = printRef.current;
      
      // Capture the element as a canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      // Save the PDF
      pdf.save(`Ticket-${booking.booking_number}.pdf`);
      
      // Optional: Show success message
      console.log('PDF downloaded successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-4">
          <BackButton to="/events" label="Back to Events" />
        </div>

        {/* Printable Content */}
        <div ref={printRef} className="card text-center bg-white dark:bg-gray-800">
          <div className="flex justify-center mb-4">
            <FiCheckCircle className="text-green-500" size={80} />
          </div>
          
          <h1 className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
            Booking Successful!
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-8">
            Your tickets have been booked and payment confirmed
          </p>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl p-8 mb-8 space-y-4">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">Booking Number</span>
              <p className="text-2xl font-bold">{booking.booking_number}</p>
            </div>
            
            {booking.ticket && (
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">Ticket Code</span>
                <p className="text-2xl font-bold">{booking.ticket.ticket_code}</p>
              </div>
            )}
            
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">Payment Status</span>
              <p className="text-xl font-semibold text-green-600 dark:text-green-400">✓ Paid</p>
            </div>
            
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">Total Amount</span>
              <p className="text-2xl font-bold">
                ${parseFloat(booking.payment?.amount || booking.total_amount || 0).toFixed(2)}
              </p>
            </div>

            {booking.event && (
              <div className="pt-4 border-t border-gray-300 dark:border-gray-600">
                <p className="font-semibold">{booking.event.event_name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {new Date(booking.event.event_date).toLocaleDateString()} 
                  {booking.event.start_time && ` at ${booking.event.start_time}`}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {booking.booking_details?.length || booking.bookingDetails?.length || 0} seat(s) booked
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg text-sm">
            <p className="font-semibold mb-1">📧 Confirmation Email</p>
            <p className="text-gray-600 dark:text-gray-400">
              A confirmation email with your ticket details will be sent shortly.
            </p>
          </div>
        </div>

        {/* Action Buttons - Not included in PDF */}
        <div className="space-y-3 mt-6">
          <button 
            onClick={handlePrintPDF}
            className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-3 bg-purple-600 hover:bg-purple-700"
          >
            <FiDownload size={24} /> Download Ticket as PDF
          </button>

          <button 
            onClick={() => navigate(`/my-bookings/${booking.id}`)}
            className="btn-primary w-full flex items-center justify-center gap-2 text-lg py-3"
          >
            <FiEye size={24} /> View Ticket & QR Code
          </button>
          
          <button 
            onClick={() => navigate('/my-bookings')}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <FiList /> Go to My Bookings
          </button>
          
          <button 
            onClick={() => navigate('/events')}
            className="text-blue-600 dark:text-blue-400 hover:underline mt-4"
          >
            Browse More Events
          </button>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default BookingSuccess;
