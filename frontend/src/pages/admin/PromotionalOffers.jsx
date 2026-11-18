import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import {
  getPromotionalOffersAdmin,
  createPromotionalOffer,
  updatePromotionalOffer,
  deletePromotionalOffer,
  togglePromotionalOfferActive
} from '../../services/adminService';

const PromotionalOffers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discount_text: '',
    badge_text: '',
    badge_color: 'blue',
    code: '',
    valid_from: '',
    valid_until: '',
    display_order: 0,
    is_active: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const badgeColors = [
    { value: 'yellow', label: 'Yellow', class: 'bg-yellow-200' },
    { value: 'pink', label: 'Pink', class: 'bg-pink-200' },
    { value: 'orange', label: 'Orange', class: 'bg-orange-200' },
    { value: 'blue', label: 'Blue', class: 'bg-cyan-200' },
    { value: 'green', label: 'Green', class: 'bg-green-200' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-200' }
  ];

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    setLoading(true);
    const { data, error } = await getPromotionalOffersAdmin();
    setLoading(false);

    if (error) {
      setError(error);
    } else {
      setOffers(data?.data || []);
    }
  };

  const handleOpenModal = (offer = null) => {
    if (offer) {
      setEditingOffer(offer);
      setFormData({
        title: offer.title,
        description: offer.description || '',
        discount_text: offer.discount_text,
        badge_text: offer.badge_text || '',
        badge_color: offer.badge_color || 'blue',
        code: offer.code || '',
        valid_from: offer.valid_from || '',
        valid_until: offer.valid_until || '',
        display_order: offer.display_order,
        is_active: offer.is_active
      });
      setImagePreview(offer.image);
    } else {
      setEditingOffer(null);
      setFormData({
        title: '',
        description: '',
        discount_text: '',
        badge_text: '',
        badge_color: 'blue',
        code: '',
        valid_from: '',
        valid_until: '',
        display_order: offers.length + 1,
        is_active: true
      });
      setImagePreview(null);
    }
    setImageFile(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingOffer(null);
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
    
    if (formData.valid_from && formData.valid_until) {
      if (new Date(formData.valid_from) > new Date(formData.valid_until)) {
        toast.error('"Valid from" date must be before "Valid until" date');
        return;
      }
    }

    setSubmitting(true);

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null && formData[key] !== '') {
        formDataToSend.append(key, key === 'is_active' ? (formData[key] ? 1 : 0) : formData[key]);
      }
    });
    
    if (imageFile) {
      formDataToSend.append('image', imageFile);
    }

    const { data, error } = editingOffer
      ? await updatePromotionalOffer(editingOffer.id, formDataToSend)
      : await createPromotionalOffer(formDataToSend);

    setSubmitting(false);

    if (error) {
      toast.error(error);
    } else {
      toast.success(editingOffer ? 'Offer updated successfully!' : 'Offer created successfully!');
      handleCloseModal();
      fetchOffers();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this offer?')) return;

    const { error } = await deletePromotionalOffer(id);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Offer deleted successfully!');
      fetchOffers();
    }
  };

  const handleToggleActive = async (id) => {
    const { error} = await togglePromotionalOfferActive(id);
    if (error) {
      toast.error(error);
    } else {
      toast.success('Offer status updated!');
      fetchOffers();
    }
  };

  const getColorClass = (color) => {
    const colorMap = {
      yellow: 'from-yellow-100 to-yellow-200',
      pink: 'from-pink-100 to-pink-200',
      orange: 'from-orange-100 to-orange-200',
      blue: 'from-cyan-100 to-cyan-200',
      green: 'from-green-100 to-green-200',
      purple: 'from-purple-100 to-purple-200'
    };
    return colorMap[color] || colorMap.blue;
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Promotional Offers</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Manage homepage promotional offer cards
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus size={20} />
              Add Offer
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

          {/* Offers Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : offers.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
              <FiTag className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 dark:text-gray-400 mb-4">No offers yet</p>
              <button onClick={() => handleOpenModal()} className="btn-primary">
                Create Your First Offer
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`relative bg-gradient-to-br ${getColorClass(offer.badge_color)} rounded-2xl p-6 shadow-md`}
                >
                  {/* Badge & Status */}
                  <div className="flex justify-between items-start mb-4">
                    {offer.badge_text && (
                      <span className="bg-gray-900 text-white px-3 py-1 rounded-md text-xs font-bold uppercase">
                        {offer.badge_text}
                      </span>
                    )}
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      offer.is_active ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                    }`}>
                      {offer.is_active ? '✓' : '✗'}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{offer.title}</h3>
                  <p className="text-sm text-gray-700 mb-3">{offer.description}</p>
                  <div className="text-3xl font-black text-gray-900 mb-2">{offer.discount_text}</div>
                  {offer.code && (
                    <div className="text-xs font-mono bg-white bg-opacity-60 px-2 py-1 rounded inline-block mb-3">
                      {offer.code}
                    </div>
                  )}
                  {offer.valid_until && (
                    <div className="text-xs text-gray-600 mb-4">
                      Valid till {offer.valid_until}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleActive(offer.id)}
                      className="flex-1 bg-white hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                      title={offer.is_active ? 'Deactivate' : 'Activate'}
                    >
                      {offer.is_active ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                    <button
                      onClick={() => handleOpenModal(offer)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                    >
                      <FiEdit2 size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(offer.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium"
                    >
                      <FiTrash2 size={16} />
                    </button>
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
                    {editingOffer ? 'Edit Offer' : 'Add New Offer'}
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
                      placeholder="Save up to 50%"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field"
                      placeholder="Valid till 31 Dec"
                    />
                  </div>

                  {/* Discount Text */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Discount Text *
                    </label>
                    <input
                      type="text"
                      value={formData.discount_text}
                      onChange={(e) => setFormData({ ...formData, discount_text: e.target.value })}
                      className="input-field"
                      required
                      placeholder="50% OFF"
                    />
                  </div>

                  {/* Badge Text & Color */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Badge Text
                      </label>
                      <input
                        type="text"
                        value={formData.badge_text}
                        onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                        className="input-field"
                        placeholder="TICKET"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Card Color
                      </label>
                      <select
                        value={formData.badge_color}
                        onChange={(e) => setFormData({ ...formData, badge_color: e.target.value })}
                        className="input-field"
                      >
                        {badgeColors.map(color => (
                          <option key={color.value} value={color.value}>{color.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Promo Code
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className="input-field"
                      placeholder="SAVE50"
                    />
                  </div>

                  {/* Valid Dates */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Valid From
                      </label>
                      <input
                        type="date"
                        value={formData.valid_from}
                        onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Valid Until
                      </label>
                      <input
                        type="date"
                        value={formData.valid_until}
                        onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                        className="input-field"
                      />
                    </div>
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
                      Offer Image (optional, max 2MB)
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
                          className="w-32 h-32 object-cover rounded-lg"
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
                      {submitting ? 'Saving...' : editingOffer ? 'Update Offer' : 'Create Offer'}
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

export default PromotionalOffers;
