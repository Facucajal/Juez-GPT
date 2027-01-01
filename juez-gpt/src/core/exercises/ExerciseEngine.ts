import type { Keypoint } from '../../types'
import type { Exercise } from './Exercise'

// El tiempo lo aporta la cámara o la grabación, siempre en milisegundos.
export class ExerciseEngine<State> {
  private state: State
  private lastTimestamp = -Infinity

  constructor(private readonly exercise: Exercise<State>) {
    this.state = exercise.initialState()
  }

  process(points: readonly Keypoint[], timestamp: number) {
    if (!Number.isFinite(timestamp) || timestamp < this.lastTimestamp) {
      throw new RangeError('Los tiempos de una sesión deben ser finitos y no decrecientes.')
    }
    const result = this.exercise.analyze(points, this.state, timestamp)
    this.state = result.state
    this.lastTimestamp = timestamp
    return result
  }

  reset() {
    this.state = this.exercise.initialState()
    this.lastTimestamp = -Infinity
  }
}
