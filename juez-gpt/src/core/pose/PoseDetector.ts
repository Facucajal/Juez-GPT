import type { Keypoint } from '../../types'

export interface PoseDetector {
  readonly model: string
  readonly backend: string
  estimate(video: HTMLVideoElement): Promise<Keypoint[]>
  tensorCount?(): number
  dispose(): void
}

export type PoseDetectorFactory = (signal: AbortSignal) => Promise<PoseDetector>

export class BackendError extends Error {}
