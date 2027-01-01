import type { Keypoint, SquatState } from '../../types'
import { UP } from '../../config/pose'

export interface DebugMetrics {
  fps: number
  inferenceMs: number
  tensors: number
  backend: string
  model: string
}

export interface DebugResult {
  state: SquatState
  angle: number | null
  leftAngle: number | null
  rightAngle: number | null
  occlusionMs: number
  completedRep: boolean
  tracking: boolean
}

export interface DebugRecording {
  version: 1
  exercise: 'squat'
  model: string
  backend: string
  frames: {
    timestamp: number
    points: Keypoint[]
    reset: boolean
    phase: SquatState['phase']
    angle: number | null
    completedRep: boolean
  }[]
}

export const FRAME_LIMIT = 3000

export class Recording {
  private start?: number
  private resetPending = true
  readonly data: DebugRecording = {
    version: 1,
    exercise: 'squat',
    model: '',
    backend: '',
    frames: [],
  }

  reset() {
    this.resetPending = true
  }

  append(points: Keypoint[], timestamp: number, result: DebugResult, metrics: DebugMetrics) {
    const { frames } = this.data
    if (frames.length >= FRAME_LIMIT) return
    if (this.start === undefined) {
      // El motor de reproducción empieza sin historial del movimiento previo.
      if (result.completedRep || result.angle === null || result.angle <= UP) return
      this.start = timestamp
      this.data.model = metrics.model
      this.data.backend = metrics.backend
    }
    frames.push({
      timestamp: timestamp - this.start,
      points: points.map(({ name, score, x, y }) => ({ name, score, x, y })),
      reset: this.resetPending,
      phase: result.state.phase,
      angle: result.angle,
      completedRep: result.completedRep,
    })
    this.resetPending = false
  }
}

export function downloadRecording(data: DebugRecording) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'juez-squat-' + Date.now() + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
