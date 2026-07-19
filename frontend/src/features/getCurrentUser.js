import { api } from '../utils/axios.js';

export const getCurrentUser = async () => {
  try {
    const { data } = await api.get('/api/me');

    return data;
  } catch (error) {
    console.error(
      'Unexpected error fetching current user:',
      error?.response?.data?.message || error.message,
    );
    return null;
  }
};
