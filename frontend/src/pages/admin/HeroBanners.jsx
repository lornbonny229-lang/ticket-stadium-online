import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import {
  getHeroBannersAdmin,
  createHeroBanner,
  updateHeroBanner,
  deleteHeroBanner,
  toggleHeroBannerActive
} from '../../services/adminService';

const HeroBanners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    link_url: '',
    link_text: '',
    display_order: 0,
    is_active: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setLoading(true);
    const { data, error } = await getHeroBannersAdmin();
    setLoading(false);

    if (error) {
      setError(error);
    } else {
      setBanners(data?.data || []);
    }
  };

  const handleOpenModal = (banner = null) => {
    if (banner) {
      setEditingBanner(banner);
      setFormData({
        title: banner.title,
        subtitle: banner.subtitle || '',
        link_url: banner.link_url || '',
        link_text: banner.link_text || '',
        display_order: banner.display_order,
        is_active: banner.is_active
      });
      setImagePreview(banner.image);
    } else {
      setEditingBanner(null);
      setFormData({
        title: '',
        subtitle: '',
        link_url: '',
        link_text: '',
        display_order: banners.length + 1,
        is_active: true
      });
      setImagePreview(null);
    }
    setImageFile(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBanner(null);
    setFormData({
      title: '',
      subtitle: '',
      link_url: '',
      link_text: '',
      display_order: 0,
      is_active: true
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size must be less than 2MB');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title);
    formDataToSend.append('subtitle', formData.subtitle);
    formDataToSend.append('link_url', formData.link_url);
    formDataToSend.append('link_text', formData.link_text);
    formDataToSend.append('display_order', formData.display_order);
    formDataToSend.append('is_active', formData.is_active ? 1 : 0);
    
    if (imageFile) {
      formDataToSend.append('image', imageFile);
    }

    const { data, error } = editingBanner
      ? await updateHeroBanner(editingBanner.id, formDataToSend)
      : await createHeroBanner(formDataToSend);

    setSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success(editingBanner ? 'Banner updated successfully!' : 'Banner created successfully!');
      handleCloseModal();
      fetchBanners();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;

    const { error } = await deleteHeroBanner(id);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Banner deleted successfully!');
      fetchBanners();
    }
  };

  const handleToggleActive = async (id) => {
    const { error } = await toggleHeroBannerActive(id);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Banner status updated!');
      fetchBanners();
    }
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Hero Banners</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage homepage carousel banners
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus size={20} />
              Add Banner
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

          {/* Banners List */}
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : banners.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
              <FiImage className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 dark:text-gray-400 mb-4">No banners yet</p>
              <button onClick={() => handleOpenModal()} className="btn-primary">
                Create Your First Banner
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {banners.map((banner) => (
                <div
                  key={banner.id}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {/* Banner Image */}
                  {banner.image && (
                    <div className="relative h-48 bg-gray-100 dark:bg-gray-900">
                      <img
                        src={banner.image}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          banner.is_active 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-500 text-white'
                        }`}>
                          {banner.is_active ? 'Active' : 'Inactive'}
                        </span>
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">
                          Order: {banner.display_order}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Banner Content */}
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
                      {banner.title}
                    </h3>
                    {banner.subtitle && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {banner.subtitle}
                      </p>
                    )}
                    {banner.link_url && (
                      <div className="text-sm text-blue-600 dark:text-blue-400 mb-4">
                        🔗 {banner.link_text || 'Link'} → {banner.link_url}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleActive(banner.id)}
                        className="btn-secondary flex-1 flex items-center justify-center gap-2"
                        title={banner.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {banner.is_active ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        {banner.is_active ? 'Hide' : 'Show'}
                      </button>
                      <button
                        onClick={() => handleOpenModal(banner)}
                        className="btn-primary flex-1 flex items-center justify-center gap-2"
                      >
                        <FiEdit2 size={18} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(banner.id)}
                        className="btn-danger flex items-center justify-center gap-2 px-4"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {editingBanner ? 'Edit Banner' : 'Add New Banner'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      required
                      placeholder="Experience The Magic of Live Events"
                    />
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subtitle
                    </label>
                    <textarea
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="input-field"
                      rows="2"
                      placeholder="Your gateway to unforgettable moments..."
                    />
                  </div>

                  {/* Link URL */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Link URL
                    </label>
                    <input
                      type="text"
                      value={formData.link_url}
                      onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                      className="input-field"
                      placeholder="/events"
                    />
                  </div>

                  {/* Link Text */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Link Button Text
                    </label>
                    <input
                      type="text"
                      value={formData.link_text}
                      onChange={(e) => setFormData({ ...formData, link_text: e.target.value })}
                      className="input-field"
                      placeholder="Browse Events"
                    />
                  </div>

                  {/* Display Order */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Display Order
                    </label>
                    <input
                      type="number"
                      value={formData.display_order}
                      onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                      className="input-field"
                      min="0"
                    />
                  </div>

                  {/* Active Status */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <label htmlFor="is_active" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Active (show on homepage)
                    </label>
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Banner Image (16:9 ratio recommended, max 2MB)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/webp"
                      onChange={handleImageChange}
                      className="input-field"
                    />
                    {imagePreview && (
                      <div className="mt-4">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="btn-secondary flex-1"
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary flex-1"
                      disabled={submitting}
                    >
                      {submitting ? 'Saving...' : editingBanner ? 'Update Banner' : 'Create Banner'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default HeroBanners;
