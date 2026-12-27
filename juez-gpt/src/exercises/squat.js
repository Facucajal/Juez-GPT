import { getAngle } from '../utils/mathUtils'
import { MIN_CONFIDENCE, DOWN, UP, TRACKING_GRACE_MS } from '../config/pose'

function measureLeg(points, side) {
  const joints = ['hip', 'knee', 'ankle'].map((j) => points.find((p) => p?.name === side + '_' + j))
  if (!joints.every((p) => Number.isFinite(p?.score) && p.score > MIN_CONFIDENCE)) return null
  const angle = getAngle(...joints)
  if (angle === null) return null
  return { angle, weight: joints.reduce((sum, p) => sum + p.score, 0) / 3 }
}

export function detectSquat(keypoints, previous, now) {
  // Medir desde la última observación válida, incluso si no llegaron fotogramas.
  let phase = previous && now - previous.lastValid <= TRACKING_GRACE_MS ? previous.phase : 'unknown'
  const legs = ['left', 'right'].map((side) => measureLeg(keypoints ?? [], side)).filter(Boolean)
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
