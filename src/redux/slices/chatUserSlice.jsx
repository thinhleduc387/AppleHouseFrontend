import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isChatOpen: false,
  isHidden: false,
  isLoading: false,
};

const chatUserSlice = createSlice({
  name: "chatUser",
  initialState,
  reducers: {
    toggleChat: (state) => {
      state.isChatOpen = !state.isChatOpen;
    },
    setHiddenChatUser: (state, action) => {
      state.isHidden = action.payload;
    },
    closeChat: (state) => {
      state.isChatOpen = false;
    },
    setMessages(state, action) {
      state.messages = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  toggleChat,
  closeChat,
  setLoading,
  setHiddenChatUser,
  setMessages,
} = chatUserSlice.actions;

export default chatUserSlice.reducer;
