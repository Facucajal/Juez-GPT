import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import type { Keypoint } from '../../types'
import { MIN_CONFIDENCE } from '../../config/pose'
import {
  downloadRecording,
  FRAME_LIMIT,
  Recording,
  type DebugMetrics,
  type DebugResult,
} from './recording'
import './DebugPanel.scss'

export type { DebugMetrics, DebugRecording } from './recording'

export interface DebugHandle {
  frame(points: Keypoint[], timestamp: number, result: DebugResult): void
  reset(): void
}

const joints = { shoulder: 'Hombro', hip: 'Cadera', knee: 'Rodilla', ankle: 'Tobillo' }
const angleText = (value?: number | null) => (value == null ? '—' : Math.round(value) + '°')

export default function DebugPanel({
  metrics,
  ref,
}: {
  metrics: DebugMetrics
  ref: Ref<DebugHandle>
}) {
  const recording = useRef<Recording | null>(null)
  const active = useRef(false)
  const lastUpdate = useRef(-Infinity)
  const [running, setRunning] = useState(false)
  const [count, setCount] = useState(0)
  const [sample, setSample] = useState<{ points: Keypoint[]; result: DebugResult } | null>(null)

  function stop() {
    active.current = false
    setRunning(false)
    setCount(recording.current?.data.frames.length ?? 0)
  }

  useImperativeHandle(
    ref,
    () => ({
      frame(points, timestamp, result) {
        if (active.current && recording.current) {
          recording.current.append(points, timestamp, result, metrics)
          if (recording.current.data.frames.length >= FRAME_LIMIT) stop()
        }
        // El archivo conserva cada inferencia aunque el panel se refresque a 5 Hz.
        if (timestamp - lastUpdate.current >= 200) {
          lastUpdate.current = timestamp
          setSample({ points, result })
          setCount(recording.current?.data.frames.length ?? 0)
        }
      },
      reset() {
        recording.current?.reset()
        lastUpdate.current = -Infinity
        setSample(null)
      },
    }),
    [metrics],
  )

  function toggle() {
    if (running) return stop()
    if (
      count &&
      !window.confirm('¿Reemplazar la grabación local? Exportala primero si querés conservarla.')
    )
      return
    recording.current = new Recording()
    active.current = true
    setRunning(true)
    setCount(0)
  }

  const result = sample?.result
  return (
    <details open className="pose-debug">
      <summary>Diagnóstico {running && <strong>● {count}</strong>}</summary>
      <div>
        <p>
          {metrics.model} · {metrics.backend}
        </p>
        <p>
          {metrics.fps} FPS · {metrics.inferenceMs} ms · {metrics.tensors} tensores
        </p>
        <table>
          <thead>
            <tr>
              <th>Confianza</th>
              <th>Izq.</th>
              <th>Der.</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(joints).map(([joint, label]) => (
              <tr key={joint}>
                <th>{label}</th>
                {['left', 'right'].map((side) => {
                  const score = sample?.points.find((p) => p.name === side + '_' + joint)?.score
                  return (
                    <td
                      key={side}
                      className={score != null && score > MIN_CONFIDENCE ? '' : 'weak'}
                    >
                      {score == null ? '—' : Math.round(score * 100) + '%'}
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr>
              <th>Ángulo</th>
              <td>{angleText(result?.leftAngle)}</td>
              <td>{angleText(result?.rightAngle)}</td>
            </tr>
          </tbody>
        </table>
        <p>
          {result?.state.phase.toUpperCase() ?? '—'} · {angleText(result?.angle)} · Oclusión{' '}
          {Math.round(result?.occlusionMs ?? 0)} ms
        </p>
        <p>
          {count === FRAME_LIMIT
            ? 'Límite alcanzado. Exportá el JSON.'
            : running
              ? count
                ? 'Grabando puntos, sin video.'
                : 'Ponete de pie para iniciar la grabación.'
              : count
                ? count + ' muestras en memoria.'
                : 'Empezá de pie. Solo guarda puntos.'}
        </p>
        <div className="debug-actions">
          <button type="button" onClick={toggle}>
            {running ? 'Detener' : 'Grabar'}
          </button>
          <button
            type="button"
            disabled={running || !count}
            onClick={() => recording.current && downloadRecording(recording.current.data)}
          >
            Exportar JSON
          </button>
        </div>
      </div>
    </details>
  )
}
