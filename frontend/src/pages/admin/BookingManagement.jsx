import React, { useState, useEffect } from 'react';
import { FiEye, FiFilter, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import Alert from '../../components/shared/Alert';
import Modal from '../../components/shared/Modal';
import StatusBadge from '../../components/shared/StatusBadge';
import Pagination from '../../components/shared/Pagination';
import { getBookings, updateBookingStatus, refund } from '../../services/adminService';

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [detailsModal, setDetailsModal] = useState({ isOpen: false, booking: null });
  const [statusModal, setStatusModal] = useState({ isOpen: false, booking: null, newStatus: '' });
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, statusFilter, searchTerm]);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await getBookings();
    if (err) {
      setError(err);
    } else {
      // Extract bookings from nested data structure
      let bookingsArray = [];
      if (data?.data?.data) {
        bookingsArray = data.data.data;
      } else if (data?.data) {
        bookingsArray = Array.isArray(data.data) ? data.data : [];
      } else if (Array.isArray(data)) {
        bookingsArray = data;
      }
      setBookings(bookingsArray);
    }
    setLoading(false);
  };

  const filterBookings = () => {
    // Ensure bookings is an array before filtering
    let filtered = Array.isArray(bookings) ? bookings : [];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.booking_status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(booking =>
        (booking.user?.name || booking.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.event?.event_name || booking.event_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (booking.booking_number || booking.id?.toString() || '').includes(searchTerm)
      );
    }

    setFilteredBookings(filtered);
    setCurrentPage(1);
  };

  const handleUpdateStatus = async () => {
    if (!statusModal.booking || !statusModal.newStatus) return;

    setUpdatingStatus(true);
    const { error: err } = await updateBookingStatus(statusModal.booking.id, statusModal.newStatus);
    setUpdatingStatus(false);

    if (err) {
      toast.error(err);
    } else {
      toast.success('Booking status updated successfully');
      fetchBookings();
      setStatusModal({ isOpen: false, booking: null, newStatus: '' });
    }
  };

  const handleApprove = async (booking) => {
    const ref = booking.payment?.transaction_code;
    if (!confirm(ref
      ? `Did the money with reference ${ref} arrive in your bank? Approving issues the ticket.`
      : 'No payment reference was sent. Approve only if you received the money.')) return;

    const { error: err } = await updateBookingStatus(booking.id, 'confirmed');
    if (err) {
      toast.error(err);
    } else {
      toast.success('Approved. Ticket issued.');
      fetchBookings();
    }
  };

  const handleRefund = async (booking) => {
    if (!confirm(`Are you sure you want to refund booking #${booking.id}?`)) return;

    const { error: err } = await refund(booking.id);
    if (err) {
      toast.error(err);
    } else {
      toast.success('Refund processed successfully');
      fetchBookings();
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + itemsPerPage);

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Booking Management</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">View and manage customer bookings</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError(null)} />
          )}

          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by booking ID, user, or event..."
                  className="input-field"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-3">
                <FiFilter className="text-gray-500 dark:text-gray-400" size={20} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-field min-w-[200px]"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {paginatedBookings.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Booking ID
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Event
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {paginatedBookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                            {booking.booking_number || `#${booking.id}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {booking.user?.name || booking.user_name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                            {booking.event?.event_name || booking.event_name || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            {formatDate(booking.booking_date || booking.created_at)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                            ${parseFloat(booking.total_amount || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={booking.booking_status} />
                            {booking.booking_status === 'pending' && booking.payment && (
                              <p className="text-xs mt-1 text-amber-600">Paid? Ref: {booking.payment.transaction_code}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setDetailsModal({ isOpen: true, booking })}
                                className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                title="View Details"
                              >
                                <FiEye size={18} />
                              </button>
                              {booking.booking_status === 'pending' && (
                                <button
                                  onClick={() => handleApprove(booking)}
                                  className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded-lg text-xs font-medium"
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                onClick={() => setStatusModal({ isOpen: true, booking, newStatus: booking.booking_status })}
                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300 px-3 py-1 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors text-xs font-medium"
                              >
                                Update
                              </button>
                              {(booking.payment?.payment_status === 'completed' || booking.booking_status === 'confirmed') && (
                                <button
                                  onClick={() => handleRefund(booking)}
                                  className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                  title="Refund"
                                >
                                  <FiDollarSign size={18} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">No bookings found</p>
              </div>
            )}
          </div>
        </div>

        {/* Details Modal */}
        <Modal
          isOpen={detailsModal.isOpen}
          onClose={() => setDetailsModal({ isOpen: false, booking: null })}
          title="Booking Details"
        >
          {detailsModal.booking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Booking ID</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">#{detailsModal.booking.id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                  <StatusBadge status={detailsModal.booking.booking_status} />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">User</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{detailsModal.booking.user_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Event</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{detailsModal.booking.event_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Booking Date</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{formatDate(detailsModal.booking.booking_date)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Amount</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">${detailsModal.booking.total_amount}</p>
                </div>
                {detailsModal.booking.payment_method && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Payment Method</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{detailsModal.booking.payment_method}</p>
                  </div>
                )}
                {detailsModal.booking.payment_status && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Payment Status</p>
                    <StatusBadge status={detailsModal.booking.payment_status} />
                  </div>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* Status Update Modal */}
        <Modal
          isOpen={statusModal.isOpen}
          onClose={() => setStatusModal({ isOpen: false, booking: null, newStatus: '' })}
          title="Update Booking Status"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="newStatus" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select New Status
              </label>
              <select
                id="newStatus"
                value={statusModal.newStatus}
                onChange={(e) => setStatusModal(prev => ({ ...prev, newStatus: e.target.value }))}
                className="input-field"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setStatusModal({ isOpen: false, booking: null, newStatus: '' })}
                className="btn-secondary"
                disabled={updatingStatus}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className="btn-primary"
                disabled={updatingStatus}
              >
                {updatingStatus ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default BookingManagement;
