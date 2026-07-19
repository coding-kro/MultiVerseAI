import { api } from '../utils/axios.js';

export const createConversation = async () => {
  try {
    const { data } = await api.post('/api/chat/create-conversation');
    return data;
  } catch (error) {
    console.error(
      'Failed to create conversation:',
      error?.response?.data || error.message,
    );

    return [];
  }
};
