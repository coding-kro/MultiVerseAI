import { searchTool } from '../config/tavily.js';
import { deductCredits } from '../utils/deductCredits.js';

export const searchAgent = async (state) => {
  try {
    if (!state.prompt) {
      throw new Error('Search prompt is missing');
    }

    const results = await searchTool.invoke({
      query: state.prompt,
    });

    await deductCredits(state.userId, 'search');

    return {
      ...state,
      searchResults: results.results,
      images: results.images,
    };
  } catch (error) {
    console.error('SEARCH AGENT ERROR:', error.message);
    return {
      ...state,
      searchResults: [],
      images: [],
    };
  }
};
