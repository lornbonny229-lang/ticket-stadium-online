import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import Alert from '../../components/shared/Alert';
import Modal from '../../components/shared/Modal';
import StatusBadge from '../../components/shared/StatusBadge';
import { getEvents, deleteEvent } from '../../services/adminService';

const EventList = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, event: null });
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, statusFilter]);

  const fetchEvents = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await getEvents();
    if (err) {
      setError(err);
    } else {
      const eventsList = data?.data?.data ?? data?.data ?? data ?? [];
      setEvents(Array.isArray(eventsList) ? eventsList : []);
    }
    setLoading(false);
  };

  const filterEvents = () => {
    // Ensure events is an array before filtering
    const eventsList = Array.isArray(events) ? events : [];
    
    if (statusFilter === 'all') {
      setFilteredEvents(eventsList);
    } else {
      setFilteredEvents(eventsList.filter(event => event.status === statusFilter));
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.event) return;
    
    setDeleteModal({ ...deleteModal, deleting: true });
    const { error: err } = await deleteEvent(deleteModal.event.id);
    
    if (err) {
      toast.error(err);
    } else {
      toast.success('✅ Event deleted successfully');
      setEvents(prev => prev.filter(e => e.id !== deleteModal.event.id));
    }
    
    setDeleteModal({ isOpen: false, event: null, deleting: false });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Events</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Manage stadium events</p>
            </div>
            <button
              onClick={() => navigate('/admin/events/create')}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus size={20} />
              Add Event
            </button>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError(null)} />
          )}

          {/* Filter */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <FiFilter className="text-gray-500 dark:text-gray-400" size={20} />
              <label htmlFor="statusFilter" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Filter by Status:
              </label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field max-w-xs"
              >
                <option value="all">All Events</option>
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Events Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            {filteredEvents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Event Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Stadium
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Price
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
                    {filteredEvents.map((event) => (
                      <tr key={event.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {event.event_name}
                          </div>
                          {event.description && (
                            <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                              {event.description}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {event.stadium_name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {formatDate(event.event_date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          ${event.ticket_price}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={event.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => navigate(`/admin/events/${event.id}/edit`)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors font-medium text-sm"
                              title="Edit Event"
                            >
                              <FiEdit size={16} /> Edit
                            </button>
                            <button
                              onClick={() => setDeleteModal({ isOpen: true, event, deleting: false })}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors font-medium text-sm"
                              title="Delete Event"
                            >
                              <FiTrash2 size={16} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  {statusFilter === 'all' ? 'No events found' : `No ${statusFilter} events found`}
                </p>
                <button
                  onClick={() => navigate('/admin/events/create')}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <FiPlus size={20} />
                  Add First Event
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={deleteModal.isOpen}
          onClose={() => !deleteModal.deleting && setDeleteModal({ isOpen: false, event: null })}
          title="Delete Event"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-bold text-red-900 dark:text-red-100">Confirm Deletion</p>
                <p className="text-sm text-red-700 dark:text-red-200 mt-1">
                  Delete <strong>{deleteModal.event?.event_name}</strong>? 
                  <br/>This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ isOpen: false, event: null })}
                disabled={deleteModal.deleting}
                className="btn-secondary disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteModal.deleting}
                className="bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-4 py-2 rounded-lg transition-colors font-semibold"
              >
                {deleteModal.deleting ? '🗑️ Deleting...' : '🗑️ Delete Event'}
              </button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default EventList;
