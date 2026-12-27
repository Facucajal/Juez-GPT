type Point = { x: number; y: number }
type InputPoint = Partial<Point> | null | undefined

function isPoint(p: InputPoint): p is Point {
  return Number.isFinite(p?.x) && Number.isFinite(p?.y)
}

export function getAngle(a: InputPoint, b: InputPoint, c: InputPoint): number | null {
  if (!isPoint(a) || !isPoint(b) || !isPoint(c)) return null
  const x = a.x - b.x,
    y = a.y - b.y,
    u = c.x - b.x,
    v = c.y - b.y
  const denominator = Math.hypot(x, y) * Math.hypot(u, v)
  if (!denominator || !Number.isFinite(denominator)) return null
  const cosine = (x * u + y * v) / denominator
  if (!Number.isFinite(cosine)) return null
  return (Math.acos(Math.max(-1, Math.min(1, cosine))) * 180) / Math.PI
}
