import { api } from '../utils/axios.js';

export const getConversations = async () => {
  try {
    const { data } = await api.get('/api/chat/get-conversations');

    return data?.conversations || [];
  } catch (error) {
    console.error(
      'Error fetching conversations:',
      error?.response?.data?.message || error.message,
    );

    return [];
  }
};
