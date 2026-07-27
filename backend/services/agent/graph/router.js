import { getModel } from '../config/llmModels.js';

export const router = async (state) => {
  if (state.agent && state.agent !== 'auto') {
    return {
      ...state,
      agent: state.agent,
    };
  }

  // console.log('file in router', state.file.mimetype);

  if (state.file) {
    if (state?.file?.mimetype === 'application/pdf') {
      return {
        ...state,
        agent: 'pdfRag',
      };
    }

    if (state.file?.mimetype?.startsWith('image/')) {
      return {
        ...state,
        agent: 'imageAnalyzer',
      };
    }
  }

  const llm = await getModel('router');

  const prompt = ` You are an agent router.
  
  Available agents:

  -chat
  -search
  -coding
  -pdf
  -ppt
  -imageGen

  Rules:

  chat:
  General conversation,
  explanations,
  learning,
  questons.

  search:
  Current events,
  latest information,
  news,
  recent developments,
  internet lookup.

  coding:
  Generate code,
  debug code,
  build projects,
  architecture,
  API design.

  pdf:
  Questions about generate PDFs
  or document context.

  ppt:
  Questions about generate ppts
  or ppt context.

  imageGen:
  Generate image
  create image
  Draw
  Illustrate
  Paint
  Sketch
  Render

  Return ONLY one word:

  chat
  search
  coding
  pdf
  ppt
  imagegen

  User Query:
  ${state.prompt}
  `;

  const response = await llm.invoke(prompt);

  const agent = response.content.trim().toLowerCase();

  return {
    ...state,
    agent,
  };
};
