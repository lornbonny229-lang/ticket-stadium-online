import React, { useState, useEffect } from 'react';
import { FiGrid } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { getStadiums, generateSeats } from '../../services/adminService';

const SeatManagement = () => {
  const [stadiums, setStadiums] = useState([]);
  const [selectedStadium, setSelectedStadium] = useState('');
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    section: 'Regular',
    seat_count: '',
    seat_prefix: ''
  });
  const [errors, setErrors] = useState({});
  const [generatingSeats, setGeneratingSeats] = useState(false);

  useEffect(() => {
    fetchStadiums();
  }, []);

  const fetchStadiums = async () => {
    setFetchLoading(true);
    try {
      const { data, error: err } = await getStadiums();
      if (err) {
        setError(err);
        setStadiums([]);
      } else {
        // Backend returns { success: true, data: [...] }
        let stadiumsList = [];
        if (data?.data && Array.isArray(data.data)) {
          stadiumsList = data.data;
        } else if (data?.stadiums && Array.isArray(data.stadiums)) {
          stadiumsList = data.stadiums;
        } else if (Array.isArray(data)) {
          stadiumsList = data;
        }
        setStadiums(stadiumsList);
      }
    } catch (err) {
      console.error('Error fetching stadiums:', err);
      setError('Failed to load stadiums');
      setStadiums([]);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleStadiumChange = (e) => {
    const stadiumId = e.target.value;
    setSelectedStadium(stadiumId);
    if (stadiumId) {
      // In a real scenario, fetch seats for this stadium
      // For now, we'll just reset the seats
      setSeats([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!selectedStadium) {
      newErrors.stadium = 'Please select a stadium';
    }

    if (!formData.seat_count) {
      newErrors.seat_count = 'Seat count is required';
    } else if (parseInt(formData.seat_count) <= 0) {
      newErrors.seat_count = 'Seat count must be greater than 0';
    }

    if (!formData.seat_prefix.trim()) {
      newErrors.seat_prefix = 'Seat prefix is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerateSeats = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setGeneratingSeats(true);

    // Backend expects sections array format
    const config = {
      sections: [{
        name: formData.seat_prefix,
        type: formData.section, // VIP or Regular
        rows: Math.ceil(parseInt(formData.seat_count) / 10), // 10 seats per row
        seats_per_row: 10
      }]
    };

    const { data, error: err } = await generateSeats(selectedStadium, config);
    
    setGeneratingSeats(false);

    if (err) {
      toast.error(err);
    } else {
      toast.success(`Successfully generated ${formData.seat_count} seats`);
      // Reset form
      setFormData({
        section: 'Regular',
        seat_count: '',
        seat_prefix: ''
      });
      // Update seats list if returned
      if (data?.seats || data?.data) {
        setSeats(data.seats || data.data || []);
      }
    }
  };

  if (fetchLoading) {
    return (
      <ProtectedRoute adminOnly={true}>
        <AdminLayout>
          <div className="flex items-center justify-center min-h-[60vh]">
            <LoadingSpinner size="lg" />
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Seat Management</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Generate and manage stadium seats</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError(null)} />
          )}

          {/* Stadium Selector */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <label htmlFor="stadium" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Stadium <span className="text-red-500">*</span>
            </label>
            <select
              id="stadium"
              value={selectedStadium}
              onChange={handleStadiumChange}
              className={`input-field max-w-md ${errors.stadium ? 'border-red-500' : ''}`}
            >
              <option value="">Choose a stadium</option>
              {Array.isArray(stadiums) && stadiums.map((stadium) => (
                <option key={stadium.id} value={stadium.id}>
                  {stadium.stadium_name} - {stadium.location}
                </option>
              ))}
            </select>
            {errors.stadium && (
              <p className="mt-1 text-sm text-red-500">{errors.stadium}</p>
            )}
          </div>

          {/* Generate Seats Form */}
          {selectedStadium && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <FiGrid size={24} />
                Generate Seats
              </h2>
              
              <form onSubmit={handleGenerateSeats} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Section */}
                  <div>
                    <label htmlFor="section" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Section <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="section"
                      name="section"
                      value={formData.section}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="VIP">VIP</option>
                      <option value="Regular">Regular</option>
                    </select>
                  </div>

                  {/* Seat Count */}
                  <div>
                    <label htmlFor="seat_count" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Seat Count <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="seat_count"
                      name="seat_count"
                      value={formData.seat_count}
                      onChange={handleChange}
                      className={`input-field ${errors.seat_count ? 'border-red-500' : ''}`}
                      placeholder="e.g., 100"
                      min="1"
                    />
                    {errors.seat_count && (
                      <p className="mt-1 text-sm text-red-500">{errors.seat_count}</p>
                    )}
                  </div>

                  {/* Seat Prefix */}
                  <div>
                    <label htmlFor="seat_prefix" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Seat Prefix <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="seat_prefix"
                      name="seat_prefix"
                      value={formData.seat_prefix}
                      onChange={handleChange}
                      className={`input-field ${errors.seat_prefix ? 'border-red-500' : ''}`}
                      placeholder="e.g., A"
                    />
                    {errors.seat_prefix && (
                      <p className="mt-1 text-sm text-red-500">{errors.seat_prefix}</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="btn-primary flex items-center gap-2"
                    disabled={generatingSeats}
                  >
                    {generatingSeats ? (
                      <>
                        <LoadingSpinner size="sm" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <FiGrid size={20} />
                        Generate Seats
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Seats Display */}
          {selectedStadium && seats.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Existing Seats
              </h2>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Seat Number
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Section
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Seat Type
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {seats.map((seat) => (
                      <tr key={seat.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                          {seat.seat_number}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {seat.section}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                          {seat.seat_type}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              seat.status === 'available'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                            }`}
                          >
                            {seat.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default SeatManagement;
