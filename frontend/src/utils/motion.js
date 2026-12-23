// Helpers for movement. Some people get dizzy from it and switch it off in their system.
export const prefersLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Fast at the start, soft at the end
export const easeOut = (part) => 1 - (1 - part) ** 3

// Calls onStep again and again with a number from 0 to 1. Returns a function that stops it.
export function play({ duration, ease = easeOut, onStep, onEnd = () => {} }) {
  if (prefersLessMotion()) {
    onStep(1)
    onEnd()
    return () => {}
  }
  let frame
  const start = performance.now()
  function step(now) {
    const part = Math.min(Math.max(now - start, 0) / duration, 1)
    onStep(ease(part))
    if (part < 1) frame = requestAnimationFrame(step)
    else onEnd()
  }
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}

const COINS = 26

// Gold coins jump out of an element, for example when a trade is complete
export function throwCoins(element) {
  if (!element || prefersLessMotion()) return
  const { left, top, width, height } = element.getBoundingClientRect()

  for (let index = 0; index < COINS; index += 1) {
    const coin = document.createElement('span')
    coin.className = 'coin'
    coin.style.left = `${left + width / 2}px`
    coin.style.top = `${top + height / 2}px`
    document.body.append(coin)

    const direction = Math.PI * (1 + Math.random()) // somewhere in the upper half
    const x = Math.cos(direction) * (90 + Math.random() * 190)
    const y = Math.sin(direction) * (120 + Math.random() * 180)
    const turns = 360 * (2 + Math.floor(Math.random() * 3))
    coin.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
        { transform: `translate(${x * 0.8}px, ${y}px) rotateY(${turns / 2}deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' },
        { transform: `translate(${x}px, ${y + 420}px) rotateY(${turns}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 700, easing: 'cubic-bezier(0.1, 0.7, 0.4, 1)' },
    ).onfinish = () => coin.remove()
  }
}
