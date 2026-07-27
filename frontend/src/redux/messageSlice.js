import { createSlice } from '@reduxjs/toolkit';

const messageSlice = createSlice({
  name: 'message',
  initialState: {
    messages: [],
    artifacts: [],
    isLoadingAni: false,
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setArtifacts: (state, action) => {
      state.artifacts = action.payload;
    },
    setIsLoadingAni: (state, action) => {
      state.isLoadingAni = action.payload;
    },
  },
});

export const { setMessages, addMessage, setArtifacts, setIsLoadingAni } =
  messageSlice.actions;

export default messageSlice.reducer;
