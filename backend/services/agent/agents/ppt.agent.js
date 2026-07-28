import { checkAgentLimit } from '../config/agentLimit.js';
import { getModel } from '../config/llmModels.js';
import { deductCredits } from '../utils/deductCredits.js';
import { generatePpt } from '../utils/generatePpt.js';
import uploadFile from '../utils/uploadFile.js';

export const pptAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, 'ppt');

    const llm = await getModel('ppt');

    const prompt = `
    You are a professional presentation designer.

    Return ONLY valid JSON.

    Format:

    {
    "title":"",
    "subtitle":"",
    "slides":[
    {
    "title":"",
    "points":[
    "",
    "",
    "",
    "",
    ]
    }
    ]
    }

    Rules:

    - Generate exactly 6 content slides.
    - Each slide should have 4-6 concise bullet points.
    - No markdown.
    - No explanation.
    - No code block.
    - Return ONLY JSON.

    Topic:
    ${state.prompt}
    `;

    const res = await llm.invoke(prompt);
    // console.log(JSON.parse(res.content));

    const data = JSON.parse(res.content);

    await deductCredits(state.userId, 'ppt');

    const ppt = await generatePpt(data);

    // console.log('PPT', ppt);

    const pptBuffer = await ppt.write({
      outputType: 'nodebuffer',
    });
    // console.log(Buffer.isBuffer(pptBuffer)); // should be true

    // console.log('PPT BUFFER', pptBuffer);

    const publicId = `presentation-${Date.now()}`;

    const uploadPpt = await uploadFile(pptBuffer, publicId, 'pptx');

    // console.log('UPLOAD PPT RESULT', uploadPpt);

    return {
      ...state,
      aiResponse: `# Presentation Generated\n\n**${data.title}**\n\n[📄 Download PPT](${uploadPpt.url})`,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || '❌ Failed to generate PPT...',
    };
  }
};
