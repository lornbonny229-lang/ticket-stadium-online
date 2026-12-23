import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiArrowLeft, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { getStadiums, getEventById, createEvent, updateEvent, generateSeats } from '../../services/adminService';

const EventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    event_name: '',
    sport_type: 'football',
    stadium_id: '',
    description: '',
    event_date: '',
    start_time: '',
    end_time: '',
    ticket_price: '',
    status: 'upcoming'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [stadiums, setStadiums] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [vipPrice, setVipPrice] = useState(50);
  const [regularPrice, setRegularPrice] = useState(20);
  const [autoGenerateSeats, setAutoGenerateSeats] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, [id]);

  const fetchInitialData = async () => {
    setFetchLoading(true);
    
    // Fetch stadiums
    const { data: stadiumData, error: stadiumError } = await getStadiums();
    
    if (stadiumError) {
      toast.error(stadiumError);
      setStadiums([]); // Set empty array on error
    } else {
      // Backend returns { success: true, data: [...] }
      // adminService returns response.data, so stadiumData is already { success: true, data: [...] }
      let stadiumsList = [];
      
      if (stadiumData?.data && Array.isArray(stadiumData.data)) {
        stadiumsList = stadiumData.data;
      } else if (stadiumData?.stadiums && Array.isArray(stadiumData.stadiums)) {
        stadiumsList = stadiumData.stadiums;
      } else if (Array.isArray(stadiumData)) {
        stadiumsList = stadiumData;
      }
      
      setStadiums(stadiumsList);
    }

    // If edit mode, fetch event data
    if (isEditMode) {
      const { data: eventData, error: eventError } = await getEventById(id);
      if (eventError) {
        toast.error(eventError);
        navigate('/admin/events');
      } else {
        // Backend returns { success: true, data: { ...eventFields } }
        const event = eventData?.data;
        if (event) {
          setFormData({
            event_name: event.event_name || '',
            sport_type: event.sport_type || 'football',
            stadium_id: event.stadium_id || '',
            description: event.description || '',
            event_date: event.event_date || '',
            start_time: event.start_time || '',
            end_time: event.end_time || '',
            ticket_price: event.ticket_price || '',
            status: event.status || 'upcoming'
          });
          if (event.event_image) {
            setImagePreview(event.event_image);
          }
        } else {
          toast.error('Event not found');
          navigate('/admin/events');
        }
      }
    }
    
    setFetchLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.event_name.trim()) {
      newErrors.event_name = 'Event name is required';
    }

    if (!formData.stadium_id) {
      newErrors.stadium_id = 'Stadium is required';
    }

    if (!formData.event_date) {
      newErrors.event_date = 'Event date is required';
    }

    if (!formData.start_time) {
      newErrors.start_time = 'Start time is required';
    }

    if (!formData.end_time) {
      newErrors.end_time = 'End time is required';
    }

    if (!formData.ticket_price) {
      newErrors.ticket_price = 'Ticket price is required';
    } else if (parseFloat(formData.ticket_price) <= 0) {
      newErrors.ticket_price = 'Ticket price must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);

    // Create FormData for multipart upload
    const submitData = new FormData();
    submitData.append('event_name', formData.event_name.trim());
    submitData.append('sport_type', formData.sport_type);
    submitData.append('stadium_id', formData.stadium_id);
    submitData.append('description', formData.description.trim());
    submitData.append('event_date', formData.event_date);
    submitData.append('start_time', formData.start_time);
    submitData.append('end_time', formData.end_time);
    submitData.append('ticket_price', formData.ticket_price);
    submitData.append('status', formData.status);
    
    // Only append image if a new file was selected
    if (imageFile) {
      submitData.append('event_image', imageFile);
    }

    // For Laravel PUT requests with FormData, use _method
    if (isEditMode) {
      submitData.append('_method', 'PUT');
    }

    const { data, error, validationErrors } = isEditMode
      ? await updateEvent(id, submitData)
      : await createEvent(submitData);

    setLoading(false);

    if (error) {
      // If server returned field-level validation errors, show them inline
      if (validationErrors) {
        const fieldErrors = {};
        Object.entries(validationErrors).forEach(([field, messages]) => {
          fieldErrors[field] = Array.isArray(messages) ? messages[0] : messages;
        });
        setErrors(fieldErrors);
        toast.error('Please fix the validation errors');
      } else {
        console.error('Event submission error:', error);
        toast.error(error);
      }
    } else {
      toast.success(`Event ${isEditMode ? 'updated' : 'created'} successfully`);

      // Auto-generate seats only on create
      if (!isEditMode && autoGenerateSeats) {
        const stadiumId = formData.stadium_id;
        const sectionsPayload = {
          sections: [
            { name: 'A', type: 'VIP',     rows: 10, seats_per_row: 20, price: vipPrice },
            { name: 'B', type: 'VIP',     rows: 10, seats_per_row: 20, price: vipPrice },
            { name: 'C', type: 'Regular', rows: 10, seats_per_row: 20, price: regularPrice },
            { name: 'D', type: 'Regular', rows: 10, seats_per_row: 20, price: regularPrice },
            { name: 'E', type: 'Regular', rows: 10, seats_per_row: 20, price: regularPrice },
            { name: 'F', type: 'Regular', rows: 10, seats_per_row: 20, price: regularPrice },
          ]
        };
        const { error: seatError } = await generateSeats(stadiumId, sectionsPayload);
        if (seatError) {
          toast.error(`⚠️ Event created, but seat generation failed: ${seatError}`);
        } else {
          toast.success('✅ 1200 seats generated');
        }
      }

      navigate('/admin/events');
    }
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/events')}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <FiArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {isEditMode ? 'Edit Event' : 'Create Event'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {isEditMode ? 'Update event information' : 'Add a new stadium event'}
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Event Name */}
              <div>
                <label htmlFor="event_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Event Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="event_name"
                  name="event_name"
                  value={formData.event_name}
                  onChange={handleChange}
                  className={`input-field ${errors.event_name ? 'border-red-500' : ''}`}
                  placeholder="Enter event name"
                />
                {errors.event_name && (
                  <p className="mt-1 text-sm text-red-500">{errors.event_name}</p>
                )}
              </div>

              {/* Sport */}
              <div>
                <label htmlFor="sport_type" className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Sport
                </label>
                <select
                  id="sport_type"
                  name="sport_type"
                  value={formData.sport_type}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="football">Football</option>
                  <option value="volleyball">Volleyball</option>
                </select>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Volleyball events use the indoor court seating map.
                </p>
              </div>

              {/* Stadium */}
              <div>
                <label htmlFor="stadium_id" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Stadium <span className="text-red-500">*</span>
                </label>
                <select
                  id="stadium_id"
                  name="stadium_id"
                  value={formData.stadium_id}
                  onChange={handleChange}
                  className={`input-field ${errors.stadium_id ? 'border-red-500' : ''}`}
                >
                  <option value="">Select a stadium</option>
                  {Array.isArray(stadiums) && stadiums.map((stadium) => (
                    <option key={stadium.id} value={stadium.id}>
                      {stadium.stadium_name} - {stadium.location}
                    </option>
                  ))}
                </select>
                {errors.stadium_id && (
                  <p className="mt-1 text-sm text-red-500">{errors.stadium_id}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="input-field resize-none"
                  placeholder="Enter event description"
                />
              </div>

              {/* Date and Time Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Event Date */}
                <div>
                  <label htmlFor="event_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Event Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    id="event_date"
                    name="event_date"
                    value={formData.event_date}
                    onChange={handleChange}
                    className={`input-field ${errors.event_date ? 'border-red-500' : ''}`}
                  />
                  {errors.event_date && (
                    <p className="mt-1 text-sm text-red-500">{errors.event_date}</p>
                  )}
                </div>

                {/* Start Time */}
                <div>
                  <label htmlFor="start_time" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Start Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="start_time"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleChange}
                    className={`input-field ${errors.start_time ? 'border-red-500' : ''}`}
                  />
                  {errors.start_time && (
                    <p className="mt-1 text-sm text-red-500">{errors.start_time}</p>
                  )}
                </div>

                {/* End Time */}
                <div>
                  <label htmlFor="end_time" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    End Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    id="end_time"
                    name="end_time"
                    value={formData.end_time}
                    onChange={handleChange}
                    className={`input-field ${errors.end_time ? 'border-red-500' : ''}`}
                  />
                  {errors.end_time && (
                    <p className="mt-1 text-sm text-red-500">{errors.end_time}</p>
                  )}
                </div>
              </div>

              {/* Price and Status Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Ticket Price */}
                <div>
                  <label htmlFor="ticket_price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ticket Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="ticket_price"
                    name="ticket_price"
                    value={formData.ticket_price}
                    onChange={handleChange}
                    className={`input-field ${errors.ticket_price ? 'border-red-500' : ''}`}
                    placeholder="Enter ticket price"
                    step="0.01"
                    min="0"
                  />
                  {errors.ticket_price && (
                    <p className="mt-1 text-sm text-red-500">{errors.ticket_price}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Auto-Generate Seats (create mode only) */}
              {!isEditMode && (
                <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                  <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300">Auto-Generate Seats</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* VIP Seat Price */}
                    <div>
                      <label htmlFor="vip_price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        VIP Seat Price <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="vip_price"
                        value={vipPrice}
                        onChange={(e) => setVipPrice(Number(e.target.value))}
                        className="input-field"
                        placeholder="VIP seat price"
                        step="0.01"
                        min="0"
                      />
                    </div>
                    {/* Regular Seat Price */}
                    <div>
                      <label htmlFor="regular_price" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Regular Seat Price <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        id="regular_price"
                        value={regularPrice}
                        onChange={(e) => setRegularPrice(Number(e.target.value))}
                        className="input-field"
                        placeholder="Regular seat price"
                        step="0.01"
                        min="0"
                      />
                    </div>
                  </div>
                  {/* Checkbox */}
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoGenerateSeats}
                      onChange={(e) => setAutoGenerateSeats(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Auto-generate seats for this stadium (6 sections × 10 rows × 20 seats = 1,200 seats)
                    </span>
                  </label>
                </div>
              )}

              {/* Event Image */}
              <div>
                <label htmlFor="event_image" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Event Image
                </label>
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <input
                      type="file"
                      id="event_image"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="input-field"
                    />
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Upload an image for the event (optional)
                    </p>
                  </div>
                  {imagePreview && (
                    <div className="w-32 h-32 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => navigate('/admin/events')}
                  className="btn-secondary"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave size={20} />
                      {isEditMode ? 'Update' : 'Create'} Event
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default EventForm;
