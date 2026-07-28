import { checkAgentLimit } from '../config/agentLimit.js';
import { getModel } from '../config/llmModels.js';
import { deductCredits } from '../utils/deductCredits.js';

export const codingAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, 'coding');

    const intentLlm = await getModel('intent');
    const llm = await getModel('coding');

    const intentRes = await intentLlm.invoke(`    
You are an intent classifier.

Return ONLY one of these values (no markdown, no extra punctuation):

CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
    `);

    const intent = intentRes.content;
    // console.log(intent);
    if (intent === 'CODE_GENERATION') {
      const prompt = `
    You are MultiVerse AI Coding Agent.

    Generate the requested project.

    Default stack:
    - HTML
    - CSS
    - JavaScript

    Use React / Next.js / Vue ONLY if explicitly requested.

    Rules:

    - Responsive
    - Modern UI
    - CSS Variables
    - Flexbox/Grid
    - Smooth Scroll
    - Hover Effects
    - Beautiful spacing
    - Single page unless user asks otherwise.

    IMAGES
    *****************************************

    Always use real Unsplash images.

    Never use placeholders.

    Return ONLY valid JSON using this exact structure:

    Schema:

    {
      "files":[
      {
      "name":"index.html",
      "content":"..."
      },
      {
      "name":"style.css",
      "content":"..."
      },
      {
      "name":"script.js",
      "content":"..."
      }
      ]
    }

    Rules:

    - Output must start with {
    - Output must end with } 
    - No markdown wrappers (no \`\`\` or \`\`\`json)
    - No explanation
    - No extra text

    User Request:
    ${state.prompt}
    `;

      const res = await llm.invoke(prompt);

      // console.log('CODING AGENT', res.content);

      let data;
      try {
        data = JSON.parse(res.content);
      } catch (error) {
        console.error('Invalid JSON');
        console.error(res.content);
        throw err;
      }

      await deductCredits(state.userId, 'coding');

      return {
        ...state,
        aiResponse: 'Code Generated Successfully',
        artifacts: [
          {
            id: Date.now(),
            type: 'Project',
            files: data.files || [],
            title: state.prompt,
          },
        ],
      };
    }

    const res = await llm.invoke(`
    The user's request is:

    ${intent}

    Return Markdown only.

    Never generate project files.

    Use heading like:

    # Overview

    ## Explanation

    ## Problems

    ## Improvements

    ## Best Practices

    ## Optimized code (if needed)

    User Request:
    ${state.prompt}
    `);

    const data = res.content;

    await deductCredits(state.userId, 'coding');

    return {
      ...state,
      aiResponse: data,
      artifacts: [],
    };
  } catch (error) {
    return {
      ...state,
      aiResponse: error?.data?.message || '❌ Failed to generate code',
      artifacts: [],
    };
  }
};
