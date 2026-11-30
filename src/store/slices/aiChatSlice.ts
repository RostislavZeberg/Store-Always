// src\store\slices\aiChatSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  action?: "apply_filters" | "check_order" | "message";
  payload?: Record<string, unknown>;
}

interface AIChatState {
  isOpen: boolean;
  isLoading: boolean;
  messages: ChatMessage[];
}

const initialState: AIChatState = {
  isOpen: false,
  isLoading: false,
  messages: [
    {
      role: "assistant",
      content:
        "Здравствуйте! Я AI-консультант ShopOnline. Я могу помочь подобрать товар по параметрам или проверить статус вашего заказа. Чем помочь?",
      action: "message",
    },
  ],
};

const aiChatSlice = createSlice({
  name: "aiChat",
  initialState,
  reducers: {
    toggleChat: (state) => {
      state.isOpen = !state.isOpen;
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    clearChat: (state) => {
      state.messages = initialState.messages;
    },
  },
});

export const { toggleChat, addMessage, setLoading, clearChat } =
  aiChatSlice.actions;
export default aiChatSlice.reducer;
