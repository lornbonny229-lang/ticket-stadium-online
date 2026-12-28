import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, FiImage, FiSave, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  getHomepageSections,
  createHomepageSection,
  updateHomepageSection,
  deleteHomepageSection,
  toggleHomepageSectionActive
} from '../../services/homepageCMSService';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');
const assetUrl = (path) => (path ? `${BACKEND_URL}${path}` : '');

const HomepageSections = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    section_key: '',
    title: '',
    subtitle: '',
    description: '',
    image: null,
    buttons: [],
    display_order: 0,
    is_active: true
  });

  const [buttonForm, setButtonForm] = useState({ text: '', url: '', style: 'solid' });

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    setLoading(true);
    const result = await getHomepageSections();
    if (result.error) {
      toast.error(result.error);
      setSections([]);
    } else {
      setSections(result.data?.data || []);
    }
    setLoading(false);
  };

  const handleOpenModal = (section = null) => {
    if (section) {
      setEditingSection(section);
      setFormData({
        section_key: section.section_key,
        title: section.title || '',
        subtitle: section.subtitle || '',
        description: section.description || '',
        image: null,
        buttons: section.buttons || [],
        display_order: section.display_order,
        is_active: section.is_active
      });
      if (section.image_path) {
        setImagePreview(assetUrl(section.image_path));
      }
    } else {
      setEditingSection(null);
      setFormData({
        section_key: '',
        title: '',
        subtitle: '',
        description: '',
        image: null,
        buttons: [],
        display_order: 0,
        is_active: true
      });
      setImagePreview(null);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSection(null);
    setFormData({
      section_key: '',
      title: '',
      subtitle: '',
      description: '',
      image: null,
      buttons: [],
      display_order: 0,
      is_active: true
    });
    setImagePreview(null);
    setButtonForm({ text: '', url: '', style: 'solid' });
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

  const handleAddButton = () => {
    if (!buttonForm.text || !buttonForm.url) {
      toast.error('Please fill button text and URL');
      return;
    }
    setFormData({
      ...formData,
      buttons: [...formData.buttons, { ...buttonForm }]
    });
    setButtonForm({ text: '', url: '', style: 'solid' });
  };

  const handleRemoveButton = (index) => {
    const newButtons = formData.buttons.filter((_, i) => i !== index);
    setFormData({ ...formData, buttons: newButtons });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.section_key.trim()) {
      toast.error('Section Key is required (e.g. hero, about, footer)');
      return;
    }

    const data = new FormData();
    data.append('section_key', formData.section_key);
    data.append('title', formData.title);
    data.append('subtitle', formData.subtitle);
    data.append('description', formData.description);
    data.append('display_order', formData.display_order);
    data.append('is_active', formData.is_active ? 1 : 0);
    
    if (formData.buttons.length > 0) {
      data.append('buttons', JSON.stringify(formData.buttons));
    }
    
    if (formData.image) {
      data.append('image', formData.image);
    }

    const result = editingSection
      ? await updateHomepageSection(editingSection.id, data)
      : await createHomepageSection(data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(editingSection ? 'Section updated!' : 'Section created!');
      handleCloseModal();
      fetchSections();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this section?')) return;

    const result = await deleteHomepageSection(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Section deleted!');
      fetchSections();
    }
  };

  const handleToggleActive = async (id) => {
    const result = await toggleHomepageSectionActive(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Status updated!');
      fetchSections();
    }
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Homepage Sections
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage hero banners, about sections, footer, and more
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="btn-primary flex items-center gap-2"
            >
              <FiPlus /> Add Section
            </button>
          </div>

          {/* Sections List */}
          {sections.length === 0 ? (
            <div className="card text-center py-12">
              <FiImage className="mx-auto text-6xl text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">
                No sections yet. Create your first homepage section!
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="card flex items-center gap-4 hover:shadow-lg transition-shadow"
                >
                  {/* Image Preview */}
                  <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                    {section.image_path ? (
                      <img
                        src={assetUrl(section.image_path)}
                        alt={section.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FiImage className="text-4xl text-gray-400" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded">
                            {section.section_key}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded ${
                            section.is_active
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                          }`}>
                            {section.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                          {section.title || 'Untitled Section'}
                        </h3>
                        {section.subtitle && (
                          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                            {section.subtitle}
                          </p>
                        )}
                        {section.description && (
                          <p className="text-gray-500 dark:text-gray-500 text-sm mt-2 line-clamp-2">
                            {section.description}
                          </p>
                        )}
                        {section.buttons && section.buttons.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {section.buttons.map((btn, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded"
                              >
                                {btn.text}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleActive(section.id)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title={section.is_active ? 'Hide' : 'Show'}
                        >
                          {section.is_active ? (
                            <FiEye className="text-green-600" />
                          ) : (
                            <FiEyeOff className="text-gray-400" />
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenModal(section)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <FiEdit2 className="text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(section.id)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <FiTrash2 className="text-red-600" />
                        </button>
                      </div>
                    </div>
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
                      {editingSection ? 'Edit Section' : 'Add New Section'}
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
                  {/* Section Key — shown prominently at top */}
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <label className="block text-sm font-bold text-blue-700 dark:text-blue-300 mb-2">
                      Section Key * — must be unique (e.g. hero, about, footer, features)
                    </label>
                    <input
                      type="text"
                      value={formData.section_key}
                      onChange={(e) => setFormData({ ...formData, section_key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                      className="input-field"
                      placeholder="e.g. about"
                      required
                      disabled={!!editingSection}
                    />
                    {!editingSection && (
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                        Only lowercase letters, numbers and underscores. Must not already exist.
                      </p>
                    )}
                  </div>

                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="input-field"
                      placeholder="CREATIVE DESIGN"
                    />
                  </div>

                  {/* Subtitle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="input-field"
                      placeholder="Grow Your Business"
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
                      rows="4"
                      placeholder="Detailed description here..."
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

                  {/* Buttons */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Buttons
                    </label>
                    <div className="space-y-2">
                      {formData.buttons.map((btn, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-700 rounded">
                          <span className="flex-1">{btn.text} → {btn.url}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveButton(idx)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={buttonForm.text}
                          onChange={(e) => setButtonForm({ ...buttonForm, text: e.target.value })}
                          placeholder="Button text"
                          className="input-field flex-1"
                        />
                        <input
                          type="text"
                          value={buttonForm.url}
                          onChange={(e) => setButtonForm({ ...buttonForm, url: e.target.value })}
                          placeholder="URL"
                          className="input-field flex-1"
                        />
                        <button
                          type="button"
                          onClick={handleAddButton}
                          className="btn-secondary"
                        >
                          <FiPlus />
                        </button>
                      </div>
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
                      <FiSave /> {editingSection ? 'Update' : 'Create'} Section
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

export default HomepageSections;
