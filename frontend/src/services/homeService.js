import api, { handleApiError } from './api';

/**
 * Get all active hero banners
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getHeroBanners = async () => {
  try {
    const response = await api.get('/hero-banners');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};

/**
 * Get all active and valid promotional offers
 * @returns {Promise<{data: object|null, error: string|null}>}
 */
export const getPromotionalOffers = async () => {
  try {
    const response = await api.get('/promotional-offers');
    return { data: response.data, error: null };
  } catch (error) {
    return { data: null, error: handleApiError(error) };
  }
};
