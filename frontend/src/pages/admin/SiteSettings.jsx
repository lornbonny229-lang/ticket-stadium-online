import React, { useState, useEffect } from 'react';
import { IoSaveOutline, IoRefreshOutline, IoColorPaletteOutline, IoTextOutline } from 'react-icons/io5';
import AdminLayout from '../../layouts/AdminLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { getAdminSettings, bulkUpdateSettings } from '../../services/siteSettingsService';

/**
 * Site Settings Page - Font, Colors, Typography
 */
const SiteSettings = () => {
  const [settings, setSettings] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Available font options
  const fontOptions = [
    { value: 'Inter, system-ui, sans-serif', label: 'Inter (Default)' },
    { value: 'Arial, sans-serif', label: 'Arial' },
    { value: 'Helvetica, sans-serif', label: 'Helvetica' },
    { value: 'Roboto, sans-serif', label: 'Roboto' },
    { value: 'Open Sans, sans-serif', label: 'Open Sans' },
    { value: 'Lato, sans-serif', label: 'Lato' },
    { value: 'Poppins, sans-serif', label: 'Poppins' },
    { value: 'Montserrat, sans-serif', label: 'Montserrat' },
    { value: 'Georgia, serif', label: 'Georgia' },
    { value: 'Times New Roman, serif', label: 'Times New Roman' },
    { value: '"Courier New", monospace', label: 'Courier New' },
  ];

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await getAdminSettings();
      
      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.data?.data) {
        setSettings(result.data.data);
        
        // Convert array to object for form
        const settingsObj = {};
        result.data.data.forEach(setting => {
          settingsObj[setting.setting_key] = setting.setting_value;
        });
        setFormData(settingsObj);
      }
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await bulkUpdateSettings(formData);
      
      if (result.error) {
        setError(result.error);
        return;
      }

      setSuccess('Settings saved successfully! Refresh the page to see changes.');
      
      // Apply changes to current page
      applySettings(formData);
      
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const applySettings = (settings) => {
    const root = document.documentElement;
    
    if (settings.font_family) {
      root.style.setProperty('--font-family', settings.font_family);
    }
    
    if (settings.base_font_size) {
      root.style.setProperty('--base-font-size', `${settings.base_font_size}px`);
    }
    
    if (settings.heading_font_multiplier) {
      root.style.setProperty('--heading-multiplier', settings.heading_font_multiplier);
    }
    
    if (settings.primary_color) {
      root.style.setProperty('--primary-color', settings.primary_color);
    }
    
    if (settings.secondary_color) {
      root.style.setProperty('--secondary-color', settings.secondary_color);
    }
  };

  const handleReset = () => {
    // Reset to defaults
    const defaults = {
      font_family: 'Inter, system-ui, sans-serif',
      base_font_size: '16',
      heading_font_multiplier: '1.5',
      primary_color: '#3B82F6',
      secondary_color: '#8B5CF6',
    };
    setFormData(defaults);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Site Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Customize the appearance of your website
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900 dark:bg-opacity-20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-green-800 dark:text-green-200">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900 dark:bg-opacity-20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {/* Typography Settings */}
        <div className="card mb-6">
          <div className="flex items-center mb-6">
            <IoTextOutline className="text-2xl text-blue-600 dark:text-blue-400 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Typography Settings
            </h2>
          </div>

          <div className="space-y-6">
            {/* Font Family */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Font Family
              </label>
              <select
                value={formData.font_family || ''}
                onChange={(e) => handleChange('font_family', e.target.value)}
                className="input w-full"
              >
                {fontOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                This font will be applied to all text on the website
              </p>
            </div>

            {/* Base Font Size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Base Font Size: {formData.base_font_size}px
              </label>
              <input
                type="range"
                min="12"
                max="24"
                step="1"
                value={formData.base_font_size || 16}
                onChange={(e) => handleChange('base_font_size', e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>Small (12px)</span>
                <span>Medium (16px)</span>
                <span>Large (24px)</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Base size for regular text. Headings will scale proportionally.
              </p>
            </div>

            {/* Heading Font Multiplier */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Heading Size Multiplier: {formData.heading_font_multiplier}x
              </label>
              <input
                type="range"
                min="1"
                max="2.5"
                step="0.1"
                value={formData.heading_font_multiplier || 1.5}
                onChange={(e) => handleChange('heading_font_multiplier', e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span>Smaller (1x)</span>
                <span>Normal (1.5x)</span>
                <span>Larger (2.5x)</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                How much larger headings should be compared to regular text
              </p>
            </div>

            {/* Preview */}
            <div 
              className="p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
              style={{
                fontFamily: formData.font_family || 'Inter, system-ui, sans-serif',
                fontSize: `${formData.base_font_size || 16}px`
              }}
            >
              <h3 
                className="font-bold mb-2"
                style={{
                  fontSize: `${(formData.base_font_size || 16) * (formData.heading_font_multiplier || 1.5)}px`
                }}
              >
                Preview Heading
              </h3>
              <p className="text-gray-700 dark:text-gray-300">
                This is how regular text will look on your website. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
            </div>
          </div>
        </div>

        {/* Color Settings */}
        <div className="card mb-6">
          <div className="flex items-center mb-6">
            <IoColorPaletteOutline className="text-2xl text-purple-600 dark:text-purple-400 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Color Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Primary Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Primary Color
              </label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={formData.primary_color || '#3B82F6'}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  className="h-12 w-20 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.primary_color || '#3B82F6'}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  className="input flex-1"
                  placeholder="#3B82F6"
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Used for buttons, links, and primary elements
              </p>
            </div>

            {/* Secondary Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Secondary Color
              </label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={formData.secondary_color || '#8B5CF6'}
                  onChange={(e) => handleChange('secondary_color', e.target.value)}
                  className="h-12 w-20 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={formData.secondary_color || '#8B5CF6'}
                  onChange={(e) => handleChange('secondary_color', e.target.value)}
                  className="input flex-1"
                  placeholder="#8B5CF6"
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Used for accents and secondary elements
              </p>
            </div>
          </div>

          {/* Color Preview */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div 
              className="p-4 rounded-lg text-white text-center font-semibold"
              style={{ backgroundColor: formData.primary_color || '#3B82F6' }}
            >
              Primary Color Preview
            </div>
            <div 
              className="p-4 rounded-lg text-white text-center font-semibold"
              style={{ backgroundColor: formData.secondary_color || '#8B5CF6' }}
            >
              Secondary Color Preview
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleReset}
            className="btn-secondary flex items-center gap-2"
            disabled={saving}
          >
            <IoRefreshOutline />
            Reset to Defaults
          </button>

          <button
            onClick={handleSave}
            className="btn-primary flex items-center gap-2"
            disabled={saving}
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" />
                Saving...
              </>
            ) : (
              <>
                <IoSaveOutline />
                Save Changes
              </>
            )}
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <h3 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
            💡 Pro Tip
          </h3>
          <p className="text-sm text-blue-800 dark:text-blue-300">
            These settings will apply to all pages across the entire website. 
            Changes take effect immediately for all visitors.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SiteSettings;
