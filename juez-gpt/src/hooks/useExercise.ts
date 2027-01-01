import { useEffect, useMemo, useState } from 'react'
import type { Keypoint } from '../types'
import type { Exercise } from '../core/exercises/Exercise'
import { ExerciseEngine } from '../core/exercises/ExerciseEngine'

export function useExercise<State>(exercise: Exercise<State>, onRep: () => void) {
  const engine = useMemo(() => new ExerciseEngine(exercise), [exercise])
  const [prepared, setPrepared] = useState(false)
  const [angle, setAngle] = useState<number | null>(null)

  useEffect(() => {
    setPrepared(false)
    setAngle(null)
  }, [engine])

  function process(points: readonly Keypoint[], timestamp: number) {
    const result = engine.process(points, timestamp)
    setPrepared(result.prepared)
    setAngle(result.angle)
    if (result.completedRep) onRep()
    return result
  }

  function reset() {
    engine.reset()
    setPrepared(false)
    setAngle(null)
  }

  return { process, reset, prepared, angle }
}
