import { create } from 'zustand'

interface SessionState {
  taskId: string | null
  startTime: number | null
  elapsed: number
  isRunning: boolean
  startSession: (taskId: string) => void
  stopSession: () => number
  tick: () => void
}

export const useSessionStore = create<SessionState>((set, get) => ({
  taskId: null,
  startTime: null,
  elapsed: 0,
  isRunning: false,
  startSession: (taskId) =>
    set({ taskId, startTime: Date.now(), elapsed: 0, isRunning: true }),
  stopSession: () => {
    const { startTime } = get()
    const elapsed = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0
    set({ taskId: null, startTime: null, elapsed: 0, isRunning: false })
    return elapsed
  },
  tick: () => {
    const { startTime, isRunning } = get()
    if (isRunning && startTime) {
      set({ elapsed: Math.floor((Date.now() - startTime) / 1000) })
    }
  },
}))
