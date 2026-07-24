import axios from 'axios';
import { getModel } from '../config/llmModels.js';
import uploadFile from '../utils/uploadFile.js';

export const imageGenAgent = async (state) => {
  try {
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
    // console.log('PROMPT', prompt);

    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`;

    // console.log('IMAGE URL', imageUrl);

    // console.log('Step 1: Prompt generated');

    // Download image
    const imageRes = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    // console.log('Step 2: Image downloaded');
    // console.log('IMAGE RES', imageRes);

    // Convert ArrayBuffer to Buffer
    const imageBuffer = Buffer.from(imageRes.data);

    // console.log(imageRes.data);
    // console.log(imageBuffer);
    // console.log(Buffer.isBuffer(imageBuffer));
    // console.log(imageBuffer.length);

    // console.log('Step 3: Buffer created');
    // Upload to Cloudinary

    const publicId = `image-${Date.now()}`;
    const uploadedImage = await uploadFile(imageBuffer, publicId, 'jpg');

    // console.log('Step 4: Uploaded to Cloudinary');

    // console.log('CLOUDINARY DATA', uploadedImage);
    // console.log('CLOUDINARY DATA URL', uploadedImage.url);

    const downloadUrl = uploadedImage.url.replace(
      '/upload/',
      '/upload/fl_attachment/',
    );

    return {
      ...state,
      aiResponse: `# 🖼️ Image Generated Successfully\n\n![Generated Image](${uploadedImage.url})\n\n[⬇️ Download Image](${downloadUrl})`,
    };
  } catch (error) {
    return {
      ...state,
      aiResponse: '❌ Failed to generate Image',
    };
  }
};
