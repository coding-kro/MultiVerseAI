import axios from 'axios';

export const getMessages = async (conversationId) => {
  try {
    const { data } = await axios.get(
      `${process.env.CHAT_SERVICE_URL}/get-messages/${conversationId}`,
    );

    return data.messages;
  } catch (error) {
    console.error(
      `Failed to fetch messages for ${conversationId}:`,
      error.message,
    );
    return null;
  }
};
