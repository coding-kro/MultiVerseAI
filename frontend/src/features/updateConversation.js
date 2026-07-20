import { api } from '../utils/axios.js';

export const updateConversation = async (payload) => {
  try {
    const { data } = await api.patch('/api/chat/update-conversation', payload);

    return data;
  } catch (error) {
    console.error(
      'Failed to update conversation:',
      error?.response?.data || error.message,
    );

    return [];
  }
};
