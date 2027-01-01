import { getAngle } from '../utils/mathUtils'
import { MIN_CONFIDENCE, DOWN, UP, TRACKING_GRACE_MS } from '../config/pose'

import type { Keypoint, SquatState } from '../types'
import type { Exercise } from '../core/exercises/Exercise'

function reliable(point: Keypoint | undefined): point is Keypoint & { score: number } {
  return (
    typeof point?.score === 'number' && Number.isFinite(point.score) && point.score > MIN_CONFIDENCE
  )
}

function measureLeg(points: readonly Keypoint[], side: 'left' | 'right') {
  const joints = ['hip', 'knee', 'ankle'].map((j) => points.find((p) => p?.name === side + '_' + j))
  if (!joints.every(reliable)) return null
  const angle = getAngle(joints[0], joints[1], joints[2])
  if (angle === null) return null
  return { angle, weight: joints.reduce((sum, p) => sum + p.score, 0) / 3 }
}

type Leg = ReturnType<typeof measureLeg>

function advance(left: Leg, right: Leg, previous: SquatState, now: number): SquatState {
  // Medir desde la última observación válida, incluso si no llegaron fotogramas.
  let phase: SquatState['phase'] =
    previous?.lastValid !== undefined && now - previous.lastValid <= TRACKING_GRACE_MS
      ? previous.phase
      : 'unknown'
  const legs = [left, right].filter((leg) => leg !== null)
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

export const squatExercise: Exercise<SquatState> = {
  id: 'squat',
  name: 'Sentadilla',
  initialState: () => ({ phase: 'unknown', angle: null, lastValid: undefined, completed: false }),
  analyze(points, previous, timestamp) {
    const left = measureLeg(points, 'left')
    const right = measureLeg(points, 'right')
    const state = advance(left, right, previous, timestamp)
    const tracking = state.angle !== null
    const prepared = state.phase !== 'unknown'
    return {
      state,
      prepared,
      tracking,
      completedRep: state.completed,
      angle: state.angle,
      leftAngle: left ? Math.round(left.angle) : null,
      rightAngle: right ? Math.round(right.angle) : null,
      occlusionMs: state.lastValid === undefined ? 0 : timestamp - state.lastValid,
      feedback: !tracking ? ['tracking_lost'] : prepared ? [] : ['stand_up'],
    }
  },
}

export function detectSquat(
  keypoints: Keypoint[] | null | undefined,
  previous: SquatState | null | undefined,
  now: number,
): SquatState {
  return squatExercise.analyze(keypoints ?? [], previous ?? squatExercise.initialState(), now).state
}
