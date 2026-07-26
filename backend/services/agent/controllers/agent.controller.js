import axios from 'axios';
import { graph } from '../graph/graph.js';
import { addMessage } from '../config/memory.js';

export const agent = async (req, res) => {
  const { prompt, conversationId, agent } = req.body;
  const file = req.file;

  console.log('file', file);

  const userId = req.headers['x-user-id'];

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
      userId,
      file,
    });

    console.log('RESULT', result);

    const response = result?.aiResponse;
    const images = result?.images || [];
    const artifacts = result?.artifacts || [];

    await Promise.all([
      addMessage({ conversationId, role: 'user', content: prompt }),

      addMessage({ conversationId, role: 'assistant', content: response }),

      axios.post(`${process.env.CHAT_SERVICE_URL}/save-message`, {
        conversationId,
        role: 'assistant',
        content: response,
        images,
        artifacts,
      }),
    ]);
    // console.log('RESULT', result);
    // console.log('RESULT ARTIFACT', result.artifacts);

    // console.log('RESPONSE', response);
    // console.log('RESPONSE ARTIFACTS', response?.artifacts);
    // console.log('ARTIFACTS', artifacts);

    return res.status(200).json({
      answer: response,
      images,
      artifacts,
    });
  } catch (error) {
    console.error(error);
    console.error(error.stack);

    return res.status(500).json({
      message: `Error in agent controller ${error.message || error}`,
    });
  }
};
