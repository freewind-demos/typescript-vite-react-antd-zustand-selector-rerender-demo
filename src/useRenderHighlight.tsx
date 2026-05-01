import { useLayoutEffect, useRef } from 'react'

export const useRenderHighlight = () => {
  const ref = useRef<HTMLDivElement>(null)
  const renderCountRef = useRef(0)

  renderCountRef.current += 1

  useLayoutEffect(() => {
    const node = ref.current

    if (!node) {
      return
    }

    const animation = node.animate(
      [
        { outline: '4px solid transparent' },
        { outline: '4px solid currentColor' },
        { outline: '4px solid transparent' },
      ],
      {
        duration: 450,
        easing: 'ease-out',
      },
    )

    return () => {
      animation.cancel()
    }
  })

  return {
    ref,
    renderCount: renderCountRef.current,
  }
}
