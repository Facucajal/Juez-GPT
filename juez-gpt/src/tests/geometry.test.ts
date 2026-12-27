import { describe, expect, it } from 'vitest'
import { getAngle } from '../utils/mathUtils'

import type { Keypoint } from '../types'

const hip = { x: 1, y: 0 }
const knee = { x: 0, y: 0 }

describe('getAngle', () => {
  it.each<[Keypoint, number]>([
    [{ x: 2, y: 0 }, 0],
    [{ x: 0, y: 1 }, 90],
    [{ x: -1, y: 0 }, 180],
    [{ x: 1, y: -1 }, 45],
  ])('measures %o in degrees', (ankle, degrees) => {
    expect(getAngle(hip, knee, ankle)).toBeCloseTo(degrees)
  })

  it.each([knee, undefined, null, {}, { x: NaN, y: 1 }, { x: 0, y: Infinity }])(
    'rejects invalid endpoints %o instead of reporting full extension',
    (point) => {
      expect(getAngle(point, knee, hip)).toBeNull()
      expect(getAngle(hip, knee, point)).toBeNull()
    },
  )
})
