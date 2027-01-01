import type { Keypoint } from '../../types'

export interface ExerciseResult<State> {
  state: State
  prepared: boolean
  completedRep: boolean
  tracking: boolean
  angle: number | null
  leftAngle: number | null
  rightAngle: number | null
  occlusionMs: number
  feedback: string[]
}

export interface Exercise<State> {
  id: string
  name: string
  initialState(): State
  analyze(points: readonly Keypoint[], state: State, timestamp: number): ExerciseResult<State>
}
