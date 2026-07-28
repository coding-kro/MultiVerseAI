import axios from 'axios';
import { getModel } from '../config/llmModels.js';
import uploadFile from '../utils/uploadFile.js';
import { deductCredits } from '../utils/deductCredits.js';
import { checkAgentLimit } from '../config/agentLimit.js';

export const imageGenAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, 'image');

    const llm = await getModel('imageGen');

    const res = await llm.invoke(`
      You are an elite AI image prompt engineer.
  
      Convert the request into a highly detailed image generation prompt.
  
      Requirements:
      - Cinematic lighting
      - Professional composition
      - Ultra realistic
      - High detail
      - Beautiful color palette
      - Sharp focus
      - 8K quality
      - Photorealistic
      - Depth of field
      - Professional photography
      - Stunning visuals
  
      Return only the image prompt.
  
      User Request:
      ${state.prompt}
    `);

    const prompt = res.content.trim();

    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    const imageRes = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    await deductCredits(state.userId, 'imagegen');

    const imageBuffer = Buffer.from(imageRes.data);

    const publicId = `image-${Date.now()}`;
    const uploadedImage = await uploadFile(imageBuffer, publicId, 'jpg');

    const downloadUrl = uploadedImage.url.replace(
      '/upload/',
      '/upload/fl_attachment/',
    );

    return {
      ...state,
      aiResponse: `# 🖼️ Image Generated Successfully\n\n![Generated Image](${uploadedImage.url})\n\n[⬇️ Download Image](${downloadUrl})`,
    };
  } catch (error) {
    console.log(error);

    return {
      ...state,
      aiResponse: error?.data?.message || '❌ Failed to generate Image',
    };
  }
};
