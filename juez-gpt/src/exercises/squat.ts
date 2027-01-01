import { getAngle } from '../utils/mathUtils'
import { MIN_CONFIDENCE, DOWN, UP, TRACKING_GRACE_MS } from '../config/pose'

import type { Keypoint, SquatState } from '../types'

function reliable(point: Keypoint | undefined): point is Keypoint & { score: number } {
  return (
    typeof point?.score === 'number' && Number.isFinite(point.score) && point.score > MIN_CONFIDENCE
  )
}

function measureLeg(points: Keypoint[], side: 'left' | 'right') {
  const joints = ['hip', 'knee', 'ankle'].map((j) => points.find((p) => p?.name === side + '_' + j))
  if (!joints.every(reliable)) return null
  const angle = getAngle(joints[0], joints[1], joints[2])
  if (angle === null) return null
  return { angle, weight: joints.reduce((sum, p) => sum + p.score, 0) / 3 }
}

export function detectSquat(
  keypoints: Keypoint[] | null | undefined,
  previous: SquatState | null | undefined,
  now: number,
): SquatState {
  // Medir desde la última observación válida, incluso si no llegaron fotogramas.
  let phase: SquatState['phase'] =
    previous?.lastValid !== undefined && now - previous.lastValid <= TRACKING_GRACE_MS
      ? previous.phase
      : 'unknown'
  const legs = (['left', 'right'] as const)
    .map((side) => measureLeg(keypoints ?? [], side))
    .filter((leg) => leg !== null)
  if (!legs.length) return { phase, lastValid: previous?.lastValid, angle: null, completed: false }

  const angle =
    legs.length === 1
      ? legs[0].angle
      : legs.reduce((sum, l) => sum + l.angle * l.weight, 0) /
        legs.reduce((sum, l) => sum + l.weight, 0)
  const completed = angle > UP && phase === 'down'
  if (angle < DOWN && phase === 'up') phase = 'down'
  else if (angle > UP) phase = 'up'
  return { phase, lastValid: now, angle: Math.round(angle), completed }
}
