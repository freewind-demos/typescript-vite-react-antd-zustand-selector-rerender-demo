import { create } from 'zustand'

export type DemoState = {
  count: number
  color: string
  increment: () => void
  cycleColor: () => void
}

const colors = ['volcano', 'gold', 'lime', 'cyan', 'geekblue']

export const useDemoStore = create<DemoState>()((set) => ({
  count: 0,
  color: colors[0],
  increment: () => set((state) => ({ count: state.count + 1 })),
  cycleColor: () =>
    set((state) => {
      const index = colors.indexOf(state.color)
      const nextIndex = (index + 1) % colors.length

      return {
        color: colors[nextIndex],
      }
    }),
}))
