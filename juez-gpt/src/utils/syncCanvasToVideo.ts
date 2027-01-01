import type { WebcamRef, CanvasRef } from '../types'

// El canvas usa las coordenadas de MoveNet. CSS escala ambas capas por igual.
export function syncCanvasToVideo(webcamRef: WebcamRef, canvasRef: CanvasRef) {
  const video = webcamRef.current?.video
  const canvas = canvasRef.current
  if (!canvas || !video?.videoWidth || !video.videoHeight) return false
  if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth
  if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight
  return true
}
