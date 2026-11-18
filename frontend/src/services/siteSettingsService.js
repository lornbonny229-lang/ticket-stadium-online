import api from '../api/axios';

// ===============================================
// PUBLIC API (For all pages)
// ===============================================

export const getPublicSettings = async () => {
  try {
    const response = await api.get('/settings');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch settings' };
  }
};

export const getPublicSetting = async (key) => {
  try {
    const response = await api.get(`/settings/${key}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch setting' };
  }
};

// ===============================================
// ADMIN API (For settings management)
// ===============================================

export const getAdminSettings = async () => {
  try {
    const response = await api.get('/admin/settings');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch settings' };
  }
};

export const getAdminSetting = async (key) => {
  try {
    const response = await api.get(`/admin/settings/${key}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch setting' };
  }
};

export const updateSetting = async (key, value) => {
  try {
    const response = await api.put(`/admin/settings/${key}`, {
      setting_value: value
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to update setting' };
  }
};

export const bulkUpdateSettings = async (settings) => {
  try {
    const response = await api.post('/admin/settings/bulk-update', {
      settings: settings
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to update settings' };
  }
};
