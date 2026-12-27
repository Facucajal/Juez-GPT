// @vitest-environment jsdom
import { StrictMode, act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDetector } from '@tensorflow-models/pose-detection'
import { usePoseDetection } from '../hooks/usePoseDetection'

vi.mock('@tensorflow/tfjs-backend-webgpu', () => ({}))
vi.mock('@tensorflow/tfjs-backend-webgl', () => ({}))
vi.mock('@tensorflow/tfjs', () => ({
  setBackend: async () => true,
  ready: async () => {},
  getBackend: () => 'webgl',
}))
vi.mock('@tensorflow-models/pose-detection', () => ({
  createDetector: vi.fn(),
  SupportedModels: { MoveNet: 'MoveNet' },
  movenet: { modelType: { SINGLEPOSE_LIGHTNING: 'lightning' } },
}))

const video = { readyState: 4, videoWidth: 640, videoHeight: 480 }
const webcamRef = { current: { video } }
const frames = new Map()
let root
let model
let container

function deferred() {
  let resolve
  const promise = new Promise((done) => {
    resolve = done
  })
  return { promise, resolve }
}

function Probe({ onPose }) {
  const { status } = usePoseDetection(webcamRef, onPose, { enabled: true })
  return status
}

async function render(onPose) {
  await act(async () => {
    root.render(createElement(StrictMode, null, createElement(Probe, { onPose })))
  })
}

async function tick(time) {
  await act(async () => {
    for (const [id, callback] of [...frames]) {
      frames.delete(id)
      callback(time)
    }
  })
}

beforeEach(() => {
  let nextId = 1
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('requestAnimationFrame', (callback) => {
    frames.set(nextId, callback)
    return nextId++
  })
  vi.stubGlobal('cancelAnimationFrame', (id) => frames.delete(id))
  model = { estimatePoses: vi.fn().mockResolvedValue([]), dispose: vi.fn() }
  createDetector.mockReset().mockResolvedValue(model)
  container = document.createElement('div')
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  frames.clear()
})

describe('usePoseDetection under StrictMode', () => {
  it('keeps one detector, uses the latest callback and reports tracking loss', async () => {
    const previous = vi.fn()
    const current = vi.fn()
    await render(previous)
    await render(current)
    expect(createDetector).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(1)
    await tick(performance.now() + 1000)
    expect(previous).not.toHaveBeenCalled()
    expect(current).toHaveBeenCalledWith([], video)
    await act(async () => root.unmount())
    expect(model.dispose).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
  })

  it('disposes a model that finishes loading after unmount', async () => {
    const loading = deferred()
    createDetector.mockReturnValueOnce(loading.promise)
    await render(vi.fn())
    expect(createDetector).toHaveBeenCalledTimes(1)
    await act(async () => root.unmount())
    await act(async () => loading.resolve(model))
    expect(model.dispose).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
  })

  it('never overlaps inferences or publishes late results', async () => {
    const pending = deferred()
    model.estimatePoses.mockReturnValueOnce(pending.promise)
    const onPose = vi.fn()
    await render(onPose)
    await tick(performance.now() + 1000)
    await tick(performance.now() + 2000)
    expect(model.estimatePoses).toHaveBeenCalledTimes(1)
    await act(async () => root.unmount())
    await act(async () => pending.resolve([{ keypoints: [{}] }]))
    expect(onPose).not.toHaveBeenCalled()
    expect(model.dispose).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
  })

  it('stops on an inference error and recovers on remount', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    model.estimatePoses.mockRejectedValueOnce(new Error('inference failed'))
    await render(vi.fn())
    await tick(performance.now() + 1000)
    expect(container.textContent).toBe('error')
    expect(frames.size).toBe(0)
    expect(model.dispose).toHaveBeenCalledTimes(1)
    await act(async () => root.render(null))
    await render(vi.fn())
    expect(container.textContent).toBe('ready')
    expect(frames.size).toBe(1)
  })
})
