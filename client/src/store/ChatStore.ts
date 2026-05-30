import api from "@/lib/api";
import { create } from "zustand";
import toast from "react-hot-toast";

interface Chat {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  messages: Message[];
  isLoading: boolean;
  isChatLoading: boolean;
  isAiLoading: boolean;
  error: string | null;

  fetchChats: () => Promise<void>;
  fetchChat: (chatId: string) => Promise<void>;
  createChat: (title?: string) => Promise<Chat | undefined>;
  deleteChat: (chatId: string) => Promise<void>;
  sendMessage: (chatId: string, content: string) => Promise<void>;
  resetChat: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  currentChat: null,
  messages: [],
  isLoading: false,
  isChatLoading: false,
  isAiLoading: false,
  error: null,

  // ---------------- RESET ----------------
  resetChat: () => {
    set({
      currentChat: null,
      messages: [],
      isAiLoading: false,
      error: null,
    });
  },

  // ---------------- FETCH CHATS ----------------
  fetchChats: async () => {
    try {
      set({ isChatLoading: true });
      const { data } = await api.get("/chats", { withCredentials: true });
      set({ chats: data.chats, isChatLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to fetch chats",
        isChatLoading: false,
      });
    }
  },

  // ---------------- FETCH SINGLE CHAT ----------------
  fetchChat: async (chatId) => {
    try {
      set({ isLoading: true });

      const { data } = await api.get(`/conversation/${chatId}`, {
        withCredentials: true,
      });

      const messages: Message[] = data.messages.map((m: any) => ({
        id: m._id || crypto.randomUUID(),
        role: m.role,
        content: m.content,
      }));

      set({
        messages,
        isLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to fetch chat",
        isLoading: false,
      });
    }
  },

  // ---------------- CREATE CHAT ----------------
  createChat: async (title = "New Chat") => {
    try {
      set({ isLoading: true });
      const { data } = await api.post(
        "/chats",
        { title },
        { withCredentials: true }
      );

      set((state) => ({
        chats: [data.chat, ...state.chats],
        isLoading: false,
      }));

      return data.chat;
    } catch (err: any) {
      set({
        error: err.response?.data?.error || "Failed to create chat",
        isLoading: false,
      });
    }
  },

  // ---------------- DELETE CHAT ----------------
  deleteChat: async (chatId) => {
    try {
      await api.delete(`/chats/${chatId}`, { withCredentials: true });
      set((state) => ({
        chats: state.chats.filter((c) => c._id !== chatId),
      }));
    } catch (err: any) {
      toast.error("Failed to delete chat");
    }
  },

  // ---------------- SEND MESSAGE (GPT-LIKE BEHAVIOR) ----------------
 sendMessage: async (chatId: string, content: string) => {
  const { isAiLoading, messages } = get();

  if (!content.trim()) return;

  if (isAiLoading) {
    toast.error("Assistant is still responding. Please wait...");
    return;
  }

  const userMessage: Message = {
    id: crypto.randomUUID(),
    role: "user",
    content,
  };

  const assistantPlaceholderId = crypto.randomUUID();

  set({
    messages: [
      ...messages,
      userMessage,
      {
        id: assistantPlaceholderId,
        role: "assistant",
        content: "",
      },
    ],
    isAiLoading: true,
    error: null,
  });

  try {
    const apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const res = await fetch(
      `${apiBaseUrl}/api/conversation/${chatId}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ content }),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || `Request failed with status ${res.status}`);
    }

    if (!res.body) {
      throw new Error("No response body received from server");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      fullText += chunk;

      set((state) => {
        const updated = [...state.messages];
        const index = updated.findIndex(
          (msg) => msg.id === assistantPlaceholderId
        );

        if (index !== -1) {
          updated[index] = {
            ...updated[index],
            content: fullText,
          };
        }

        return { messages: updated };
      });
    }

    if (!fullText.trim()) {
      throw new Error("Empty response received from AI service");
    }
  } catch (err: any) {
    console.error("Streaming error:", err);
    toast.error("Streaming failed");

    set((state) => {
      const updated = [...state.messages];
      const index = updated.findIndex(
        (msg) => msg.id === assistantPlaceholderId
      );

      if (index !== -1) {
        updated[index] = {
          ...updated[index],
          content: "⚠️ Error getting response",
        };
      }

      return {
        messages: updated,
        error: err?.message || "Streaming failed",
      };
    });
  } finally {
    set({ isAiLoading: false });
  }
},

}));
