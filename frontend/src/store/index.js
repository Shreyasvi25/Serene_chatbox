import { create } from 'zustand'

const stored = () => {
  try {
    return JSON.parse(localStorage.getItem('serene_user')) || null
  } catch { return null }
}

export const useAuthStore = create((set) => ({
  user:            stored(),
  token:           localStorage.getItem('serene_token') || null,
  isAuthenticated: !!localStorage.getItem('serene_token'),

  login: (user, token) => {
    localStorage.setItem('serene_token', token)
    localStorage.setItem('serene_user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('serene_token')
    localStorage.removeItem('serene_user')
    set({ user: null, token: null, isAuthenticated: false })
  },
}))

export const useChatStore = create((set, get) => ({
  sessions:       [],
  activeSession:  null,
  messages:       [],
  isStreaming:    false,
  crisisData:     null,

  setSessions:      (sessions)      => set({ sessions }),
  setActiveSession: (session)       => set({ activeSession: session, messages: [], crisisData: null }),
  setMessages:      (messages)      => set({ messages }),
  setStreaming:     (isStreaming)   => set({ isStreaming }),
  setCrisisData:    (crisisData)    => set({ crisisData }),
  clearCrisis:      ()              => set({ crisisData: null }),

  appendMessage: (msg) => set((state) => ({
    messages: [...state.messages, msg]
  })),

  appendToken: (token) => set((state) => {
    const msgs = [...state.messages]
    const last = msgs[msgs.length - 1]
    if (last && last.role === 'assistant' && last.streaming) {
      msgs[msgs.length - 1] = { ...last, content: last.content + token }
    }
    return { messages: msgs }
  }),

  finalizeStreaming: () => set((state) => {
    const msgs = [...state.messages]
    const last = msgs[msgs.length - 1]
    if (last?.streaming) {
      msgs[msgs.length - 1] = { ...last, streaming: false }
    }
    return { messages: msgs, isStreaming: false }
  }),
}))

export const useMoodStore = create((set) => ({
  moodHistory: [],
  summary:     null,
  setHistory:  (moodHistory) => set({ moodHistory }),
  setSummary:  (summary)     => set({ summary }),
}))
