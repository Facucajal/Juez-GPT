import { useEffect, useRef, useState } from 'react'
import { createMoveNetDetector } from '../core/pose/MoveNetDetector'
import { BackendError, type PoseDetectorFactory } from '../core/pose/PoseDetector'
import type { RefObject } from 'react'
import type Webcam from 'react-webcam'
import type { Keypoint } from '../types'

const emptyMetrics = { fps: 0, inferenceMs: 0, tensors: 0, backend: '', model: '' }
interface DetectionOptions {
  enabled?: boolean
  debug?: boolean
  targetFps?: number
  createDetector?: PoseDetectorFactory
}
interface DetectorState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  error: string
  metrics: typeof emptyMetrics
}

// TensorFlow comparte backend. Al cambiar de cámara esperamos a que termine
// la sesión anterior, incluso si React ya desmontó el componente.
let previousSession = Promise.resolve()

function nextFrame(signal: AbortSignal) {
  return new Promise<number | null>((resolve) => {
    const id = requestAnimationFrame((timestamp) => {
      signal.removeEventListener('abort', cancel)
      resolve(timestamp)
    })
    function cancel() {
      cancelAnimationFrame(id)
      resolve(null)
    }
    signal.addEventListener('abort', cancel, { once: true })
  })
}

export function usePoseDetection(
  webcamRef: RefObject<Pick<Webcam, 'video'> | null>,
  onPoseDetected: (points: Keypoint[], video: HTMLVideoElement | null | undefined) => void,
  {
    enabled = true,
    debug = false,
    targetFps = 24,
    createDetector = createMoveNetDetector,
  }: DetectionOptions = {},
) {
  const latest = useRef({ onPoseDetected, debug })
  const [state, setState] = useState<DetectorState>({
    status: 'idle',
    error: '',
    metrics: emptyMetrics,
  })

  useEffect(() => {
    latest.current = { onPoseDetected, debug }
  }, [onPoseDetected, debug])

  useEffect(() => {
    if (!enabled) {
      setState({ status: 'idle', error: '', metrics: emptyMetrics })
      return
    }
    const controller = new AbortController()
    const { signal } = controller
    setState({ status: 'loading', error: '', metrics: emptyMetrics })

    async function run() {
      if (signal.aborted) return
      const detector = await createDetector(signal)

      try {
        if (signal.aborted) return
        const info = { backend: detector.backend, model: detector.model }
        setState({ status: 'ready', error: '', metrics: { ...emptyMetrics, ...info } })
        let windowStart = performance.now()
        let frames = 0
        let lastInference = -Infinity
        let hadPose = false
        let inferenceMs = 0
        while (!signal.aborted) {
          const timestamp = await nextFrame(signal)
          if (signal.aborted || timestamp === null) break

          const video = webcamRef.current?.video
          if (video && video.readyState >= 2 && video.videoWidth && video.videoHeight) {
            if (timestamp - lastInference >= 1000 / targetFps) {
              lastInference = timestamp
              const start = performance.now()
              const points = await detector.estimate(video)
              if (signal.aborted || video !== webcamRef.current?.video) continue
              inferenceMs = performance.now() - start
              frames++
              latest.current.onPoseDetected(points, video)
              hadPose = points.length > 0
            }
          } else if (hadPose) {
            latest.current.onPoseDetected([], video)
            hadPose = false
          }

          const now = performance.now()
          const elapsed = now - windowStart
          if (elapsed >= 1000) {
            const metrics = {
              ...info,
              fps: Math.round((frames * 1000) / elapsed),
              inferenceMs: latest.current.debug && frames ? Math.round(inferenceMs) : 0,
              tensors: latest.current.debug ? (detector.tensorCount?.() ?? 0) : 0,
            }
            setState({ status: 'ready', error: '', metrics })
            frames = 0
            windowStart = now
          }
        }
      } finally {
        detector.dispose()
      }
    }

    previousSession = previousSession.then(run).catch((cause) => {
      if (signal.aborted) return
      console.error('Error de detección', cause)
      const error =
        cause instanceof BackendError
          ? cause.message
          : 'Falló la carga del modelo o la detección. Volvé a intentarlo.'
      setState({ status: 'error', error, metrics: emptyMetrics })
    })
    return () => controller.abort()
  }, [webcamRef, enabled, targetFps, createDetector])

  return state
}
