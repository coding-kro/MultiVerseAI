import { checkAgentLimit } from '../config/agentLimit.js';
import { getModel } from '../config/llmModels.js';
import { deductCredits } from '../utils/deductCredits.js';
import { generatePdf } from '../utils/generatePdf.js';
import uploadFile from '../utils/uploadFile.js';

export const pdfAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, 'pdf');

    const llm = await getModel('pdf');

    const prompt = ` 
    You are an expert document writer.

    Return ONLY valid JSON.

    Do NOT return markdown.

    Do NOT return explanations.

    Structure:

    {
    "title":"",
    "subtitle":"",
    "section":[
    {
    "heading":"",
    "points":[]
    }
    ]
    }

    Generate 4-8 sections.

    Each section should have 3-6 concise bullet points.

    Topic:
    ${state.prompt}
    `;

    const res = await llm.invoke(prompt);

    const data = JSON.parse(res.content);

    await deductCredits(state.userId, 'pdf');

    const pdfBuffer = await generatePdf(data);

    const publicId = `pdf-${Date.now()}`;

    const uploadedPdf = await uploadFile(pdfBuffer, publicId, 'pdf');

    const downloadUrl = uploadedPdf.url.replace(
      '/upload/',
      '/upload/fl_attachment/',
    );

    return {
      ...state,
      aiResponse: `# PDF Generated\n\n**${data.title}**\n\n[📄 Download PDF](${downloadUrl})`,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: error?.data?.message || '❌ Failed to generate PDF...',
    };
  }
};
