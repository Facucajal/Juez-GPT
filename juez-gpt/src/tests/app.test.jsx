// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App'
const session = vi.hoisted(() => ({}))
vi.mock('../components/CameraView/CameraView', () => ({
  default: (props) => {
    session.camera = props
    return null
  },
}))
vi.mock('../hooks/usePoseDetection', () => ({
  usePoseDetection: (_, callback, { enabled }) => {
    Object.assign(session, { callback, enabled })
    return { metrics: { fps: 0 }, status: enabled ? 'ready' : 'idle' }
  },
}))
let root
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root = createRoot(document.body.appendChild(document.createElement('div')))
  act(() => root.render(<App />))
  act(() => session.camera.onReady())
})
afterEach(() => {
  vi.restoreAllMocks()
  act(() => root.unmount())
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})
it('descarta el descenso al ocultar la pestaña', () => {
  move(170, 80, 170, 80)
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  expect(document.querySelector('.hud')).toBeNull()
  hidden.mockReturnValue(false)
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  act(() => session.camera.onReady())
  move(170)
  expect(count()).toBe('1')
})
it('actualiza la preparación aunque el ángulo mostrado siga en 160°', () => {
  move(159.9)
  expect(document.querySelector('[role=status]')).toBeTruthy()
  move(160.1)
  expect(document.querySelector('[role=status]')).toBeNull()
})
function move(...angles) {
  for (const a of angles) {
    const radians = (a * Math.PI) / 180
    act(() =>
      session.callback(
        ['hip', 'knee', 'ankle'].map((part, i) => ({
          name: 'left_' + part,
          x: [1, 0, Math.cos(radians)][i],
          y: i === 2 ? Math.sin(radians) : 0,
          score: 1,
        })),
      ),
    )
  }
}
function count() {
  return document.querySelector('.reps-counter span').textContent
}
it('conserva las completas y cancela la pendiente al cambiar de cámara', () => {
  move(170, 70, 170, 70)
  act(() => document.querySelector('[aria-label="Cambiar cámara"]').click())
  expect(session.enabled).toBe(false)
  expect(session.camera.mirrored).toBe(false)
  act(() => session.camera.onReady())
  move(170)
  expect(count()).toBe('1')
  act(() => document.querySelector('[aria-label="Resetear contador"]').click())
  move(70, 170)
  expect(count()).toBe('0')
})
it('detiene la detección al perder la cámara y permite reintentar', () => {
  move(170, 80, 170, 80)
  act(() => session.camera.onError('Desconectada'))
  expect(session.enabled).toBe(false)
  act(() => document.querySelector('[role="alert"] button').click())
  act(() => session.camera.onReady())
  expect(session.enabled).toBe(true)
  move(170)
  expect(count()).toBe('1')
})
it('demora el aviso de pérdida y lo cancela al recuperar las piernas', () => {
  vi.useFakeTimers()
  try {
    move(175, 58)
    act(() => session.callback([]))
    act(() => vi.advanceTimersByTime(499))
    expect(document.querySelector('[role=status]')).toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(document.querySelector('[role=status]').textContent).toContain('cadera')
    move(175)
    expect(count()).toBe('1')
    expect(document.querySelector('[role=status]')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})
