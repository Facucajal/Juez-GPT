// @vitest-environment jsdom
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import DebugPanel, { type DebugHandle } from '../components/DebugPanel/DebugPanel'
import * as records from '../components/DebugPanel/recording'

const metrics = { model: 'MoveNet', backend: 'webgl', fps: 20, inferenceMs: 26, tensors: 23 }
const result: records.DebugResult = {
  state: { phase: 'up', lastValid: 1000, completed: false, angle: 173 },
  angle: 173,
  leftAngle: 173,
  rightAngle: null,
  tracking: true,
  completedRep: false,
  occlusionMs: 0,
}
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('limita el tamaño y copia las coordenadas sin redondear', () => {
  const recording = new records.Recording()
  const points = [{ name: 'left_knee', x: 3.12345678, y: 4, score: 0.83 }]
  recording.append(points, 1000, result, metrics)
  points[0].x = 0
  for (let i = 1; i <= records.FRAME_LIMIT; i++) recording.append([], 1000 + i, result, metrics)
  expect(recording.data.frames).toHaveLength(records.FRAME_LIMIT)
  expect(recording.data.frames[0].points[0].x).toBe(3.12345678)
})

it('graba solo bajo demanda, registra reinicios y permite exportar tras detener', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const download = vi.spyOn(records, 'downloadRecording').mockImplementation(() => {})
  const ref = createRef<DebugHandle>()
  const container = document.createElement('div')
  const root = createRoot(container)
  act(() => root.render(<DebugPanel ref={ref} metrics={metrics} />))
  try {
    const [toggle, save] = container.querySelectorAll('button')
    const frame = (t: number) => act(() => ref.current?.frame([], t, result))
    frame(400)
    expect(save.disabled).toBe(true)
    act(() => toggle.click())
    act(() => ref.current?.frame([], 950, { ...result, angle: 75 }))
    act(() => ref.current?.frame([], 980, { ...result, completedRep: true }))
    frame(1000)
    frame(1020.125)
    expect(save.disabled).toBe(true)
    act(() => ref.current?.reset())
    frame(1800)
    act(() => toggle.click())
    frame(2200)
    act(() => save.click())
    expect(download).toHaveBeenCalledWith(
      expect.objectContaining({
        version: 1,
        exercise: 'squat',
        model: 'MoveNet',
        backend: 'webgl',
        frames: [
          expect.objectContaining({ timestamp: 0, reset: true }),
          expect.objectContaining({ timestamp: 20.125, reset: false }),
          expect.objectContaining({ timestamp: 800, reset: true }),
        ],
      }),
    )
  } finally {
    act(() => root.unmount())
  }
})
