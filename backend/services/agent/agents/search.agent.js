import { searchTool } from '../config/tavily.js';

export const searchAgent = async (state) => {
  try {
    if (!state.prompt) {
      throw new Error('Search prompt is missing');
    }

    const results = await searchTool.invoke({
      query: state.prompt,
    });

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
