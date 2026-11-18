import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, FiImage, FiSave, FiX, FiFilter } from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  getHomepageItems,
  createHomepageItem,
  updateHomepageItem,
  deleteHomepageItem,
  toggleHomepageItemActive
} from '../../services/homepageCMSService';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
const assetUrl = (path) => (path ? `${BACKEND_URL}${path}` : '');

const HomepageItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [filterType, setFilterType] = useState('all');

  const [formData, setFormData] = useState({
    section_type: 'services',
    title: '',
    description: '',
    image: null,
    price: '',
    category: '',
    link_url: '',
    link_text: '',
    display_order: 0,
    is_active: true
  });

  const itemTypes = [
    { value: 'all', label: 'All Items' },
    { value: 'services', label: 'Services' },
    { value: 'menu', label: 'Menu Items' },
    { value: 'testimonials', label: 'Testimonials' },
    { value: 'team', label: 'Team Members' },
    { value: 'gallery', label: 'Gallery' },
    { value: 'features', label: 'Features' }
  ];

  useEffect(() => {
    fetchItems();
  }, [filterType]);

  const fetchItems = async () => {
    setLoading(true);
    const params = filterType !== 'all' ? { type: filterType } : {};
    const result = await getHomepageItems(params);
    if (result.error) {
      toast.error(result.error);
      setItems([]);
    } else {
      setItems(result.data?.data || []);
    }
    setLoading(false);
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        section_type: item.section_type,
        title: item.title,
        description: item.description || '',
        image: null,
        price: item.price || '',
        category: item.category || '',
        link_url: item.link_url || '',
        link_text: item.link_text || '',
        display_order: item.display_order,
        is_active: item.is_active
      });
      if (item.image_path) {
        setImagePreview(assetUrl(item.image_path));
      }
    } else {
      setEditingItem(null);
      setFormData({
        section_type: filterType !== 'all' ? filterType : 'services',
        title: '',
        description: '',
        image: null,
        price: '',
        category: '',
        link_url: '',
        link_text: '',
        display_order: 0,
        is_active: true
      });
      setImagePreview(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({
      section_type: 'services',
      title: '',
      description: '',
      image: null,
      price: '',
      category: '',
      link_url: '',
      link_text: '',
      display_order: 0,
      is_active: true
    });
    setImagePreview(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2048000) {
        toast.error('Image size must be less than 2MB');
        return;
      }
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append('section_type', formData.section_type);
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('link_url', formData.link_url);
    data.append('link_text', formData.link_text);
    data.append('display_order', formData.display_order);
    data.append('is_active', formData.is_active ? 1 : 0);
    
    if (formData.image) {
      data.append('image', formData.image);
    }

    const result = editingItem
      ? await updateHomepageItem(editingItem.id, data)
      : await createHomepageItem(data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(editingItem ? 'Item updated!' : 'Item created!');
      handleCloseModal();
      fetchItems();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    const result = await deleteHomepageItem(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Item deleted!');
      fetchItems();
    }
  };

  const handleToggleActive = async (id) => {
    const result = await toggleHomepageItemActive(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Status updated!');
      fetchItems();
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      services: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      menu: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      testimonials: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      team: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      gallery: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
      features: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Homepage Items
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage services, menu items, testimonials, and more
              </p>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  {itemTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => handleOpenModal()}
                className="btn-primary flex items-center gap-2"
              >
                <FiPlus /> Add Item
              </button>
            </div>
          </div>

          {/* Items Grid */}
          {loading ? (
            <LoadingSpinner />
          ) : items.length === 0 ? (
            <div className="card text-center py-12">
              <FiImage className="mx-auto text-6xl text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No items yet. Create your first item!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="card hover:shadow-lg transition-shadow"
                >
                  {/* Image */}
                  <div className="w-full h-48 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden mb-4">
                    {item.image_path ? (
                      <img
                        src={assetUrl(item.image_path)}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiImage className="text-4xl text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getTypeColor(item.section_type)}`}>
                        {item.section_type}
                      </span>
                      {item.category && (
                        <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded">
                          {item.category}
                        </span>
                      )}
                      <span className={`px-2 py-1 text-xs font-medium rounded ml-auto ${
                        item.is_active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {item.title}
                      {item.price && (
                        <span className="ml-2 text-green-600 dark:text-green-400">
                          {item.price}
                        </span>
                      )}
                    </h3>

                    {item.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    {item.link_url && (
                      <a
                        href={item.link_url}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {item.link_text || 'Learn more →'}
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => handleToggleActive(item.id)}
                      className="flex-1 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                      title={item.is_active ? 'Hide' : 'Show'}
                    >
                      {item.is_active ? (
                        <><FiEye className="text-green-600" /> Show</>
                      ) : (
                        <><FiEyeOff className="text-gray-400" /> Hide</>
                      )}
                    </button>
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="flex-1 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                      title="Edit"
                    >
                      <FiEdit2 className="text-blue-600" /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex-1 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-center gap-1"
                      title="Delete"
                    >
                      <FiTrash2 className="text-red-600" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
              <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {editingItem ? 'Edit Item' : 'Add New Item'}
                    </h2>
                    <button
                      onClick={handleCloseModal}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                    >
                      <FiX className="text-xl" />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  {/* Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Section Type *
                    </label>
                    <select
                      value={formData.section_type}
                      onChange={(e) => setFormData({ ...formData, section_type: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="services">Services</option>
                      <option value="menu">Menu Items</option>
                      <option value="testimonials">Testimonials</option>
                      <option value="team">Team Members</option>
                      <option value="gallery">Gallery</option>
                      <option value="features">Features</option>
                    </select>
                  </div>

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
                      placeholder="Grilled Chicken"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="input-field"
                      rows="3"
                      placeholder="Juicy grilled chicken with herbs..."
                    />
                  </div>

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Image (Max 2MB)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="input-field"
                    />
                    {imagePreview && (
                      <div className="mt-2">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}
                  </div>

                  {/* Price & Category */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Price (optional)
                      </label>
                      <input
                        type="text"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="input-field"
                        placeholder="$15.99"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Category (optional)
                      </label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="input-field"
                        placeholder="Main Course"
                      />
                    </div>
                  </div>

                  {/* Link URL & Text */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Link URL (optional)
                      </label>
                      <input
                        type="text"
                        value={formData.link_url}
                        onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                        className="input-field"
                        placeholder="/services/web-design"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Link Text (optional)
                      </label>
                      <input
                        type="text"
                        value={formData.link_text}
                        onChange={(e) => setFormData({ ...formData, link_text: e.target.value })}
                        className="input-field"
                        placeholder="Learn More"
                      />
                    </div>
                  </div>

                  {/* Display Order & Active */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Display Order
                      </label>
                      <input
                        type="number"
                        value={formData.display_order}
                        onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                        className="input-field"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.is_active}
                          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                          className="w-4 h-4"
                        />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Active
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Submit Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                      <FiSave /> {editingItem ? 'Update' : 'Create'} Item
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="btn-secondary"
                    >
                      Cancel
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

export default HomepageItems;
