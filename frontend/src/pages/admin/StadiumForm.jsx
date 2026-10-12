import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { getStadiums, createStadium, updateStadium } from '../../services/adminService';

const StadiumForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    stadium_name: '',
    location: '',
    capacity: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);

  useEffect(() => {
    if (isEditMode) {
      fetchStadiumData();
    }
  }, [id]);

  const fetchStadiumData = async () => {
    setFetchLoading(true);
    const { data, error } = await getStadiums();
    if (error) {
      toast.error(error);
      navigate('/admin/stadiums');
    } else {
      const stadiums = data.stadiums || data || [];
      const stadium = stadiums.find(s => s.id === parseInt(id));
      if (stadium) {
        setFormData({
          stadium_name: stadium.stadium_name || '',
          location: stadium.location || '',
          capacity: stadium.capacity || '',
          description: stadium.description || ''
        });
      } else {
        toast.error('Stadium not found');
        navigate('/admin/stadiums');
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

  const validate = () => {
    const newErrors = {};

    if (!formData.stadium_name.trim()) {
      newErrors.stadium_name = 'Stadium name is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.capacity) {
      newErrors.capacity = 'Capacity is required';
    } else if (parseInt(formData.capacity) <= 0) {
      newErrors.capacity = 'Capacity must be greater than 0';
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

    const submitData = {
      ...formData,
      capacity: parseInt(formData.capacity)
    };

    const { error } = isEditMode
      ? await updateStadium(id, submitData)
      : await createStadium(submitData);

    setLoading(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success(`Stadium ${isEditMode ? 'updated' : 'created'} successfully`);
      navigate('/admin/stadiums');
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
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin/stadiums')}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <FiArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {isEditMode ? 'Edit Stadium' : 'Create Stadium'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {isEditMode ? 'Update stadium information' : 'Add a new stadium venue'}
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Stadium Name */}
              <div>
                <label htmlFor="stadium_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Stadium Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="stadium_name"
                  name="stadium_name"
                  value={formData.stadium_name}
                  onChange={handleChange}
                  className={`input-field ${errors.stadium_name ? 'border-red-500' : ''}`}
                  placeholder="Enter stadium name"
                />
                {errors.stadium_name && (
                  <p className="mt-1 text-sm text-red-500">{errors.stadium_name}</p>
                )}
              </div>

              {/* Location */}
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`input-field ${errors.location ? 'border-red-500' : ''}`}
                  placeholder="Enter location"
                />
                {errors.location && (
                  <p className="mt-1 text-sm text-red-500">{errors.location}</p>
                )}
              </div>

              {/* Capacity */}
              <div>
                <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Capacity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="capacity"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  className={`input-field ${errors.capacity ? 'border-red-500' : ''}`}
                  placeholder="Enter capacity"
                  min="1"
                />
                {errors.capacity && (
                  <p className="mt-1 text-sm text-red-500">{errors.capacity}</p>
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
                  placeholder="Enter stadium description (optional)"
                />
              </div>

              {/* Submit Button */}
              <div className="flex items-center gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => navigate('/admin/stadiums')}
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
                      {isEditMode ? 'Update' : 'Create'} Stadium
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

export default StadiumForm;
