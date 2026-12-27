import { MIN_CONFIDENCE, DOWN } from '../config/pose'
import type { WebcamRef, CanvasRef, Keypoint } from '../types'
import { getAngle } from './mathUtils'
import { syncCanvasToVideo } from './syncCanvasToVideo'

const legConnections = ['left', 'right'].flatMap((side) => [
  [side + '_hip', side + '_knee'],
  [side + '_knee', side + '_ankle'],
])
const legNames = new Set(legConnections.flat())
const connections = [
  ...legConnections,
  ['left_shoulder', 'left_elbow'],
  ['left_elbow', 'left_wrist'],
  ['right_shoulder', 'right_elbow'],
  ['right_elbow', 'right_wrist'],
  ['left_shoulder', 'right_shoulder'],
  ['left_shoulder', 'left_hip'],
  ['right_shoulder', 'right_hip'],
  ['left_hip', 'right_hip'],
]

function draw(
  webcamRef: WebcamRef,
  canvasRef: CanvasRef,
  keypoints: readonly Keypoint[],
  angle: number | null,
  mirrored: boolean,
  legsOnly: boolean,
) {
  const canvas = canvasRef.current
  const ctx = canvas?.getContext('2d')
  if (!ctx || !canvas) return
  const ready = syncCanvasToVideo(webcamRef, canvasRef)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!ready || !keypoints?.length) return

  const points = new Map<string, Pick<Keypoint, 'x' | 'y'>>()
  ctx.fillStyle = 'red'
  for (const point of keypoints) {
    if (
      !((point?.score ?? 0) > MIN_CONFIDENCE) ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y)
    )
      continue
    if (legsOnly && (!point.name || !legNames.has(point.name))) continue
    const x = mirrored ? canvas.width - point.x : point.x
    if (point.name) points.set(point.name, { x, y: point.y })
    ctx.beginPath()
    ctx.arc(x, point.y, 4, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.lineWidth = 2
  ctx.strokeStyle =
    legsOnly && angle !== null && Number.isFinite(angle)
      ? angle < DOWN
        ? 'orange'
        : 'green'
      : 'lime'
  ctx.beginPath()
  for (const [a, b] of legsOnly ? legConnections : connections) {
    const start = points.get(a)
    const end = points.get(b)
    if (!start || !end) continue
    ctx.moveTo(start.x, start.y)
    ctx.lineTo(end.x, end.y)
  }
  ctx.stroke()

  if (legsOnly) return
  ctx.font = '18px Arial'
  for (const side of ['left', 'right']) {
    const knee = points.get(side + '_knee')
    const hip = points.get(side + '_hip')
    const ankle = points.get(side + '_ankle')
    if (!knee || !hip || !ankle) continue
    const value = getAngle(hip, knee, ankle)
    if (value === null || !Number.isFinite(value)) continue
    ctx.fillStyle = value < DOWN ? 'red' : 'green'
    ctx.fillText('Ángulo: ' + value.toFixed(1) + '°', knee.x + 10, knee.y - 10)
  }
}

export function drawLegsOverlay(
  webcamRef: WebcamRef,
  canvasRef: CanvasRef,
  keypoints: readonly Keypoint[],
  angle: number | null,
  { mirrored = true } = {},
) {
  draw(webcamRef, canvasRef, keypoints, angle, mirrored, true)
}

export function drawKeypointsAndSkeleton(
  webcamRef: WebcamRef,
  canvasRef: CanvasRef,
  keypoints: readonly Keypoint[],
  angle: number | null,
  { mirrored = true } = {},
) {
  draw(webcamRef, canvasRef, keypoints, angle, mirrored, false)
}
