import api from '../api/axios';

// ===============================================
// HOMEPAGE SECTIONS (Hero, About, Footer, etc.)
// ===============================================

export const getHomepageSections = async () => {
  try {
    const response = await api.get('/admin/homepage/sections');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch sections' };
  }
};

export const getHomepageSection = async (id) => {
  try {
    const response = await api.get(`/admin/homepage/sections/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch section' };
  }
};

export const createHomepageSection = async (formData) => {
  try {
    const response = await api.post('/admin/homepage/sections', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return { data: response.data, error: null };
  } catch (error) {
    const data = error.response?.data;
    if (data?.errors) {
      const messages = Object.values(data.errors).flat().join(', ');
      return { data: null, error: messages };
    }
    return { data: null, error: data?.message || 'Failed to create section' };
  }
};

export const updateHomepageSection = async (id, formData) => {
  try {
    const response = await api.post(`/admin/homepage/sections/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to update section' };
  }
};

export const deleteHomepageSection = async (id) => {
  try {
    const response = await api.delete(`/admin/homepage/sections/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to delete section' };
  }
};

export const toggleHomepageSectionActive = async (id) => {
  try {
    const response = await api.put(`/admin/homepage/sections/${id}/toggle-active`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to toggle status' };
  }
};

// ===============================================
// HOMEPAGE ITEMS (Services, Menu, Testimonials)
// ===============================================

export const getHomepageItems = async (params = {}) => {
  try {
    const response = await api.get('/admin/homepage/items', { params });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch items' };
  }
};

export const getHomepageItem = async (id) => {
  try {
    const response = await api.get(`/admin/homepage/items/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch item' };
  }
};

export const createHomepageItem = async (formData) => {
  try {
    const response = await api.post('/admin/homepage/items', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to create item' };
  }
};

export const updateHomepageItem = async (id, formData) => {
  try {
    const response = await api.post(`/admin/homepage/items/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to update item' };
  }
};

export const deleteHomepageItem = async (id) => {
  try {
    const response = await api.delete(`/admin/homepage/items/${id}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to delete item' };
  }
};

export const toggleHomepageItemActive = async (id) => {
  try {
    const response = await api.put(`/admin/homepage/items/${id}/toggle-active`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to toggle status' };
  }
};

// ===============================================
// PUBLIC API (For Customer Homepage)
// ===============================================

export const getPublicHomepageSections = async () => {
  try {
    const response = await api.get('/homepage/sections');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch sections' };
  }
};

export const getSectionByKey = async (key) => {
  try {
    const response = await api.get(`/homepage/sections/${key}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch section' };
  }
};

export const getItemsByType = async (type) => {
  try {
    const response = await api.get(`/homepage/items/${type}`);
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch items' };
  }
};

export const getAllContent = async () => {
  try {
    const response = await api.get('/homepage/content');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch content' };
  }
};

// Alias for backward compatibility
export const getPublicHomepageContent = getAllContent;

// ===============================================
// PROMOTIONAL OFFERS (Public)
// ===============================================

export const getPromotionalOffers = async () => {
  try {
    const response = await api.get('/promotional-offers');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: error.response?.data?.message || 'Failed to fetch offers' };
  }
};
