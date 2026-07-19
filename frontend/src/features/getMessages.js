import { api } from '../utils/axios.js';

const getMessages = async (id) => {
  if (!id) return { messages: [] };
  try {
    const { data } = await api.get(`/api/chat/get-messages/${id}`);
    return data;
  } catch (error) {
    console.error(
      `Failed to fetch messages for conversation ${id}:`,
      error?.response?.data?.message || error.message,
    );
    return [];
  }
};

export default getMessages;
