import { createSlice } from '@reduxjs/toolkit';

const conversationSlice = createSlice({
  name: 'conversation',
  initialState: {
    conversations: [],
    selectedConversation: null,
  },
  reducers: {
    setConversations: (state, action) => {
      state.conversations = action.payload;
    },
    addConversation: (state, action) => {
      // console.log('Action', action);
      // console.log('Action payload', action.payload);
      // console.log('Action payload', action.payload.conversation);

      state.conversations.unshift(action.payload.conversation);
    },
    setSelectConversation: (state, action) => {
      // console.log('Action', action);
      // console.log('Action payload', action.payload);
      // console.log('Action payload', action.payload._id);
      state.selectedConversation = action.payload;
    },
  },
});

export const { setConversations, addConversation, setSelectConversation } =
  conversationSlice.actions;

export default conversationSlice.reducer;
