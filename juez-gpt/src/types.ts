import type { RefObject } from 'react'
import type Webcam from 'react-webcam'

export type WebcamRef = RefObject<Webcam | null>
export type CanvasRef = RefObject<HTMLCanvasElement | null>

export interface Keypoint {
  x: number
  y: number
  score?: number
  name?: string
}

export interface SquatState {
  phase: 'unknown' | 'up' | 'down'
  angle: number | null
  lastValid: number | undefined
  completed: boolean
}
