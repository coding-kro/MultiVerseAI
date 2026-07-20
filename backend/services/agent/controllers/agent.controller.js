import axios from 'axios';
import { graph } from '../graph/graph.js';
import { addMessage } from '../config/memory.js';

export const agent = async (req, res) => {
  const { prompt, conversationId, agent } = req.body;

  if (!prompt || !conversationId) {
    return res
      .status(400)
      .json({ message: 'Missing prompt or conversationId' });
  }

  try {
    const data = await axios.post(
      `${process.env.CHAT_SERVICE_URL}/save-message`,
      {
        conversationId,
        role: 'user',
        content: prompt,
      },
    );

    const result = await graph.invoke({
      prompt,
      conversationId,
      agent,
    });

    const response = result.aiResponse;
    const images = result.images || [];

    await Promise.all([
      addMessage({ conversationId, role: 'user', content: prompt }),

      addMessage({ conversationId, role: 'assistant', content: response }),

      axios.post(`${process.env.CHAT_SERVICE_URL}/save-message`, {
        conversationId,
        role: 'assistant',
        content: response,
        images,
      }),
    ]);

    return res.status(200).json({
      answer: response,
      images,
    });
  } catch (error) {
    return res.status(500).json({
      message: `Error in agent controller ${error.message || error}`,
    });
  }
};
