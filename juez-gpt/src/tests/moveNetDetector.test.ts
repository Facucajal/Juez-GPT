// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest'
import { createDetector, type PoseDetector } from '@tensorflow-models/pose-detection'
import { setBackend } from '@tensorflow/tfjs'
import { BackendError } from '../core/pose/PoseDetector'
import { createMoveNetDetector } from '../core/pose/MoveNetDetector'

vi.mock('@tensorflow/tfjs-backend-webgpu', () => ({}))
vi.mock('@tensorflow/tfjs-backend-webgl', () => ({}))
vi.mock('@tensorflow/tfjs', () => ({
  setBackend: vi.fn(),
  ready: async () => {},
  memory: () => ({ numTensors: 29 }),
}))
vi.mock('@tensorflow-models/pose-detection', () => ({
  createDetector: vi.fn(),
  SupportedModels: { MoveNet: 'MoveNet' },
  movenet: { modelType: { SINGLEPOSE_LIGHTNING: 'lightning' } },
}))

beforeEach(() => vi.resetAllMocks())

it('prefiere WebGPU, usa WebGL si falla y expone el modelo y las mediciones', async () => {
  vi.mocked(setBackend).mockResolvedValueOnce(false).mockResolvedValueOnce(true)
  const model = {
    estimatePoses: vi.fn<PoseDetector['estimatePoses']>(),
    reset: vi.fn(),
    dispose: vi.fn(),
  }
  vi.mocked(createDetector).mockResolvedValue(model)
  const detector = await createMoveNetDetector(new AbortController().signal)
  expect(vi.mocked(setBackend).mock.calls).toEqual([['webgpu'], ['webgl']])
  expect(createDetector).toHaveBeenCalledWith('MoveNet', { modelType: 'lightning' })
  expect(detector.backend).toBe('webgl')
  expect(detector.model).toBe('MoveNet Lightning')
  expect(detector.tensorCount?.()).toBe(29)
  const video = document.createElement('video')
  const points = [{ name: 'left_knee', x: 2, y: 5, score: 0.87 }]
  model.estimatePoses.mockResolvedValueOnce([{ keypoints: points }]).mockResolvedValueOnce([])
  expect(await detector.estimate(video)).toEqual(points)
  expect(await detector.estimate(video)).toEqual([])
  detector.dispose()
  expect(model.dispose).toHaveBeenCalledTimes(1)
})

it('informa el error cuando ningún backend está disponible', async () => {
  vi.mocked(setBackend).mockResolvedValue(false)
  await expect(createMoveNetDetector(new AbortController().signal)).rejects.toThrow(BackendError)
  expect(createDetector).not.toHaveBeenCalled()
})

it('no carga el modelo tras cancelar la selección del backend', async () => {
  const controller = new AbortController()
  vi.mocked(setBackend).mockImplementation(async () => {
    controller.abort()
    return true
  })
  await expect(createMoveNetDetector(controller.signal)).rejects.toMatchObject({
    name: 'AbortError',
  })
  expect(createDetector).not.toHaveBeenCalled()
})
