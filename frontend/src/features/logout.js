import { api } from '../utils/axios.js';

const logout = async () => {
  try {
    const { data } = await api.get('/api/auth/logout');
    console.log('Logout feature', data);
  } catch (error) {
    console.error('Logout failed:', error?.response?.data || error.message);
  }
};

export default logout;
