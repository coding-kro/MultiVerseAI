import { api } from '../utils/axios.js';

export const getConversations = async () => {
  try {
    const { data } = await api.get('/api/chat/get-conversations');
    // console.log('Data conversation:', data.conversations);
    return data.conversations;
  } catch (error) {
    console.log(error);
    return [];
  }
};
