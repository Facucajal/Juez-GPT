import { describe, expect, it } from 'vitest'
import { detectSquat } from '../exercises/squat'

import type { Keypoint, SquatState } from '../types'

function leg(degrees: number, side = 'left', score = 1) {
  const radians = (degrees * Math.PI) / 180
  return [
    { name: side + '_hip', x: 1, y: 0, score },
    { name: side + '_knee', x: 0, y: 0, score },
    { name: side + '_ankle', x: Math.cos(radians), y: Math.sin(radians), score },
  ]
}

function analyze(...frames: Keypoint[][]) {
  let state: SquatState | undefined
  let reps = 0
  for (const [i, frame] of frames.entries()) {
    state = detectSquat(frame, state, i * 50)
    if (state.completed) reps++
  }
  return { ...state, reps }
}

describe('detectSquat', () => {
  it.each(['left', 'right'])('counts each full cycle once using the %s leg', (side) => {
    const frames = [170, 80, 79, 100, 170, 170, 80, 170].map((a) => leg(a, side))
    expect(analyze(...frames).reps).toBe(2)
  })

  it('requires an initial standing frame and sufficient depth', () => {
    expect(analyze(leg(80), leg(170), leg(105), leg(170)).reps).toBe(0)
  })

  it('weights the angles by confidence', () => {
    const frame = [...leg(80), ...leg(120, 'right', 0.6)]
    expect(analyze(frame).angle).toBe(95)
  })

  it('uses the reliable side if the other leg is incomplete', () => {
    const frame = [...leg(170).slice(0, 2), ...leg(80, 'right')]
    expect(analyze(leg(170), frame, leg(170)).reps).toBe(1)
  })

  const collapsed = leg(170)
  Object.assign(collapsed[2], { x: 0, y: 0 })
  it.each<[string, Keypoint[]]>([
    ['missing pose', []],
    ['missing ankle', leg(170).slice(0, 2)],
    ['insufficient confidence', leg(170, 'left', 0.5)],
    ['coincident joints', collapsed],
  ])('keeps the pending repetition without counting on brief %s', (_, lost) => {
    const frames = [leg(170), leg(80), lost]
    expect(analyze(...frames)).toMatchObject({ reps: 0, phase: 'down', angle: null })
    expect(analyze(...frames, leg(170)).reps).toBe(1)
  })
})

it.each([100, 300, 650, 750])('tolera %i ms antes y después de detectar profundidad', (gap) => {
  const up = detectSquat(leg(176), null, 0)
  const lost = detectSquat([], up, 50)
  const down = detectSquat(leg(58), lost, gap)
  const again = detectSquat([], down, gap + 50)
  expect(detectSquat(leg(170), again, gap * 2).completed).toBe(true)
})
it('no inventa profundidad durante el corte', () => {
  expect(analyze(leg(175), leg(105), [], [], leg(110), leg(175)).reps).toBe(0)
})
it('vence aunque falten fotogramas y las pérdidas repetidas no extienden el plazo', () => {
  const down = detectSquat(leg(60), detectSquat(leg(175), null, 0), 50)
  expect(detectSquat(leg(175), down, 801).completed).toBe(false)
  const lost = detectSquat([], down, 700)
  expect(detectSquat([], lost, 801).phase).toBe('unknown')
  expect(detectSquat(leg(175), lost, 801).completed).toBe(false)
})
