// ============================================================
// SensAi Desktop — Store del Agente (chat)
// ============================================================

import { create } from "zustand";
import type { ChatMessage, Message } from "../types/agent";

interface AgentStoreState {
  /** Mensajes mostrados en la UI del chat */
  messages: ChatMessage[];
  /** Historial crudo en el formato que espera la API de Gemini */
  history: Message[];
  /** Si el agente esta procesando una respuesta */
  isThinking: boolean;
  /** Ultimo error ocurrido, si lo hay */
  error: string | null;

  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  updateLastMessage: (updates: Partial<ChatMessage>) => void;
  setHistory: (history: Message[]) => void;
  setThinking: (isThinking: boolean) => void;
  setError: (error: string | null) => void;
  clear: () => void;
}

export const useAgentStore = create<AgentStoreState>((set) => ({
  messages: [],
  history: [],
  isThinking: false,
  error: null,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
    })),

  updateLastMessage: (updates) =>
    set((state) => {
      if (state.messages.length === 0) return state;
      const messages = [...state.messages];
      const lastIndex = messages.length - 1;
      messages[lastIndex] = { ...messages[lastIndex], ...updates };
      return { messages };
    }),

  setHistory: (history) => set({ history }),
  setThinking: (isThinking) => set({ isThinking }),
  setError: (error) => set({ error }),

  clear: () => set({ messages: [], history: [], isThinking: false, error: null }),
}));
