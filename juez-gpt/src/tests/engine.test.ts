import { describe, expect, it } from 'vitest'
import { ExerciseEngine } from '../core/exercises/ExerciseEngine'
import { squatExercise } from '../exercises/squat'

function leg(deg: number, side = 'left', score = 1) {
  const rad = (deg * Math.PI) / 180
  return [
    { name: side + '_hip', x: 1, y: 0, score },
    { name: side + '_knee', x: 0, y: 0, score },
    { name: side + '_ankle', x: Math.cos(rad), y: Math.sin(rad), score },
  ]
}

describe('ExerciseEngine', () => {
  it('expone las dos mediciones y el ángulo ponderado en el mismo resultado', () => {
    const engine = new ExerciseEngine(squatExercise)
    expect(engine.process([...leg(80), ...leg(120, 'right', 0.6)], 0)).toMatchObject({
      leftAngle: 80,
      rightAngle: 120,
      angle: 95,
      prepared: false,
      tracking: true,
      feedback: ['stand_up'],
    })
    expect(engine.process([...leg(170), ...leg(60, 'right', 0.5)], 50)).toMatchObject({
      leftAngle: 170,
      rightAngle: null,
      angle: 170,
      prepared: true,
      tracking: true,
      feedback: [],
    })
  })
  it('reproduce cortes alrededor de los 58° sin reutilizar ángulos ocultos', () => {
    const engine = new ExerciseEngine(squatExercise)
    engine.process(leg(175), 2800)
    engine.process([], 2900)
    engine.process(leg(58), 3000)
    expect(engine.process([], 3050)).toMatchObject({
      tracking: false,
      angle: null,
      occlusionMs: 50,
      state: { phase: 'down' },
      completedRep: false,
    })
    expect(engine.process(leg(175), 3150)).toMatchObject({ completedRep: true, occlusionMs: 0 })
    expect(engine.process(leg(175), 3200).completedRep).toBe(false)
  })
  it('aísla sesiones y reinicia el reloj y la fase', () => {
    const first = new ExerciseEngine(squatExercise)
    const second = new ExerciseEngine(squatExercise)
    first.process(leg(175), 500)
    first.process(leg(80), 750)
    expect(second.process(leg(170), 800).completedRep).toBe(false)
    first.reset()
    expect(first.process(leg(170), 0).completedRep).toBe(false)
  })
  it('rechaza tiempos inválidos sin alterar la última fase válida', () => {
    const engine = new ExerciseEngine(squatExercise)
    engine.process(leg(175), 100)
    expect(() => engine.process(leg(58), 90)).toThrow(RangeError)
    expect(() => engine.process(leg(58), NaN)).toThrow(RangeError)
    expect(engine.process(leg(175), 150).completedRep).toBe(false)
  })
})
