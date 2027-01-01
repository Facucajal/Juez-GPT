import { expect, it } from 'vitest'
import { Recording } from '../components/DebugPanel/recording'
import { replay } from '../core/replay'
import { ExerciseEngine } from '../core/exercises/ExerciseEngine'
import { squatExercise } from '../exercises/squat'

it('reproduce el JSON, conserva cortes, respeta reinicios y detecta divergencias', () => {
  const capture = new Recording()
  const engine = new ExerciseEngine(squatExercise)
  const metrics = { model: 'test', backend: 'test', fps: 20, tensors: 0, inferenceMs: 1 }
  for (const [i, a] of [180, 60, null, 180, 60, 180].entries()) {
    if (i === 5) {
      engine.reset()
      capture.reset()
    }
    const t = 500 + i * 150
    const points =
      a === null
        ? []
        : [
            { name: 'left_knee', x: 0, y: 0, score: 1 },
            { name: 'left_hip', x: 1, y: 0, score: 1 },
            {
              name: 'left_ankle',
              x: Math.cos((a * Math.PI) / 180),
              y: Math.sin((a * Math.PI) / 180),
              score: 1,
            },
          ]
    capture.append(points, t, engine.process(points, t), metrics)
  }
  expect(replay(JSON.parse(JSON.stringify(capture.data)))).toEqual({
    samples: 6,
    recorded: 1,
    reproduced: 1,
    differences: [],
  })
  capture.data.frames[5].reset = false
  expect(replay(capture.data).differences).toEqual([750])
  capture.data.frames[2].timestamp = -1
  expect(() => replay(capture.data)).toThrow()
})
