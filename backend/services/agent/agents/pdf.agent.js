import { getModel } from '../config/llmModels.js';
import { generatePdf } from '../utils/generatePdf.js';
import uploadImage from '../utils/uploadImage.js';

export const pdfAgent = async (state) => {
  try {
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

    const pdfBuffer = await generatePdf(data);

    const uploadedPdf = await uploadImage(pdfBuffer);

    return {
      ...state,
      aiResponse: `# PDF Generated\n\n**${data.title}**\n\n[📄 Download PDF](${uploadedPdf.url})`,
    };
  } catch (error) {
    console.log(error);
    return {
      ...state,
      aiResponse: '❌ Failed to generate PDF...',
    };
  }
};
