// @vitest-environment jsdom
import { act, type ComponentProps } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '../App'
import * as recording from '../components/DebugPanel/recording'
import type CameraView from '../components/CameraView/CameraView'
import type { Keypoint, WebcamRef } from '../types'

type Camera = Pick<ComponentProps<typeof CameraView>, 'mirrored' | 'onReady' | 'onError'>
type Callback = (points: Keypoint[]) => void
const session = vi.hoisted(() => {
  function missing(): never {
    throw new Error('Session not mounted')
  }
  return {
    camera: { onReady: missing, onError: missing, mirrored: false } as Camera,
    callback: missing as Callback,
    enabled: false,
    metrics: {
      fps: 20,
      tensors: 62,
      inferenceMs: 28,
      model: 'MoveNet Lightning',
      backend: 'webgl',
    },
  }
})
vi.mock('../components/CameraView/CameraView', () => ({
  default: (props: Camera) => {
    session.camera = props
    return null
  },
}))
vi.mock('../hooks/usePoseDetection', () => ({
  usePoseDetection: (_: WebcamRef, callback: Callback, { enabled }: { enabled: boolean }) => {
    Object.assign(session, { callback, enabled })
    return { metrics: session.metrics, status: enabled ? 'ready' : 'idle' }
  },
}))
let root: Root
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
it('solo habilita diagnóstico con ?debug y conserva las muestras al reiniciar o cambiar de cámara', () => {
  expect(document.querySelector('.pose-debug')).toBeNull()
  const previous = location.href
  const download = vi.spyOn(recording, 'downloadRecording').mockImplementation(() => {})
  try {
    history.replaceState(null, '', '?debug')
    act(() => root.render(<App key="debug" />))
    act(() => session.camera.onReady())
    expect(element('.pose-debug').textContent).toContain('MoveNet Lightning')
    const toggle = () => act(() => element('.debug-actions button').click())
    toggle()
    move(170, 75)
    act(() => element('[aria-label="Resetear contador"]').click())
    move(170, 80)
    act(() => element('[aria-label="Cambiar cámara"]').click())
    act(() => session.camera.onReady())
    move(170, 58, 170)
    toggle()
    act(() => element('.debug-actions button:last-child').click())
    expect(download).toHaveBeenCalledOnce()
    const [data] = download.mock.calls[0]
    expect(data.frames.map((f) => f.reset)).toEqual([true, false, true, false, true, false, false])
    expect(data.frames.filter((f) => f.completedRep)).toHaveLength(1)
    expect(count()).toBe('1')
  } finally {
    history.replaceState(null, '', previous)
  }
})
it('actualiza la preparación aunque el ángulo mostrado siga en 160°', () => {
  move(159.9)
  expect(document.querySelector('[role=status]')).toBeTruthy()
  move(160.1)
  expect(document.querySelector('[role=status]')).toBeNull()
})
function move(...angles: number[]) {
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
function element(selector: string) {
  const el = document.querySelector<HTMLElement>(selector)
  if (!el) throw new Error('Missing element ' + selector)
  return el
}
function count() {
  return element('.reps-counter span').textContent
}
it('conserva las completas y cancela la pendiente al cambiar de cámara', () => {
  move(170, 70, 170, 70)
  act(() => element('[aria-label="Cambiar cámara"]').click())
  expect(session.enabled).toBe(false)
  expect(session.camera.mirrored).toBe(false)
  act(() => session.camera.onReady())
  move(170)
  expect(count()).toBe('1')
  act(() => element('[aria-label="Resetear contador"]').click())
  move(70, 170)
  expect(count()).toBe('0')
})
it('detiene la detección al perder la cámara y permite reintentar', () => {
  move(170, 80, 170, 80)
  act(() => session.camera.onError('Desconectada'))
  expect(session.enabled).toBe(false)
  act(() => element('[role="alert"] button').click())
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
    act(() => {
      vi.advanceTimersByTime(499)
    })
    expect(document.querySelector('[role=status]')).toBeNull()
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(element('[role=status]').textContent).toContain('cadera')
    move(175)
    expect(count()).toBe('1')
    expect(document.querySelector('[role=status]')).toBeNull()
  } finally {
    vi.useRealTimers()
  }
})
