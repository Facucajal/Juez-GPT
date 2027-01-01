import { ExerciseEngine } from './exercises/ExerciseEngine'
import { squatExercise } from '../exercises/squat'
import type { DebugRecording } from '../components/DebugPanel/recording'

export function replay(data: DebugRecording) {
  if (
    data?.version !== 1 ||
    data.exercise !== 'squat' ||
    !Array.isArray(data.frames) ||
    !data.frames.length
  )
    throw new Error('Se necesita una sesión de sentadillas v1 con muestras.')
  const engine = new ExerciseEngine(squatExercise)
  const differences: number[] = []
  let recorded = 0
  let reproduced = 0
  let previous = -1
  for (const frame of data.frames) {
    const { timestamp, points, reset, phase, angle, completedRep } = frame
    if (
      !Number.isFinite(timestamp) ||
      timestamp < 0 ||
      timestamp < previous ||
      !Array.isArray(points) ||
      !points.every((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y)) ||
      typeof reset !== 'boolean' ||
      typeof completedRep !== 'boolean' ||
      !['up', 'down', 'unknown'].includes(phase) ||
      (angle !== null && !Number.isFinite(angle))
    ) {
      throw new Error('Muestra inválida o fuera de orden.')
    }
    previous = timestamp
    if (reset) engine.reset()
    const result = engine.process(points, timestamp)
    if (completedRep) recorded++
    if (result.completedRep) reproduced++
    if (
      completedRep !== result.completedRep ||
      phase !== result.state.phase ||
      angle !== result.angle
    )
      differences.push(timestamp)
  }
  return { samples: data.frames.length, recorded, reproduced, differences }
}
