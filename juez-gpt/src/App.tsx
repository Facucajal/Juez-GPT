import { useEffect, useMemo, useRef, useState } from 'react'
import CameraView from './components/CameraView/CameraView'
import FooterBar from './components/FooterBar/FooterBar'
import { usePoseDetection } from './hooks/usePoseDetection'
import { drawLegsOverlay } from './utils/drawUtils'
import DebugPanel, { type DebugHandle, type DebugMetrics } from './components/DebugPanel/DebugPanel'
import { useExercise } from './hooks/useExercise'
import { squatExercise } from './exercises/squat'
import { TRACKING_NOTICE_MS } from './config/pose'
import './styles/App.scss'

import type { Dispatch, SetStateAction } from 'react'
import type Webcam from 'react-webcam'
import type { RefObject } from 'react'

type FacingMode = 'environment' | 'user'
interface SessionProps {
  panel: RefObject<DebugHandle | null>
  report: (metrics: DebugMetrics) => void
  facingMode: FacingMode
  reps: number
  setReps: Dispatch<SetStateAction<number>>
  show: boolean
  setShow: (value: boolean) => void
  restart: (mode: FacingMode) => void
}

const diagnosticsEnabled = () => new URLSearchParams(location.search).has('debug')

function TrainingHud({ angle, fps, reps }: { angle: number | null; fps: number; reps: number }) {
  const tracking = angle !== null
  return (
    <>
      <div className="hud">
        <span className={'status-dot ' + (tracking ? 'ok' : 'no')} />
        <span className="angle-chip">{tracking ? angle : '--'}°</span>
        <span className="fps-badge">{fps} FPS</span>
      </div>
      <div className="reps-counter">
        Repeticiones: <span>{reps}</span>
      </div>
    </>
  )
}

function Session({
  panel,
  report,
  facingMode,
  reps,
  setReps,
  show,
  setShow,
  restart,
}: SessionProps) {
  const [debug] = useState(diagnosticsEnabled)
  const webcamRef = useRef<Webcam>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const exercise = useExercise(squatExercise, () => setReps((n) => n + 1))
  const { angle, prepared } = exercise
  const [ready, setReady] = useState(false)
  const [cameraError, setCameraError] = useState('')

  const mirrored = facingMode === 'user'
  const videoConstraints = useMemo(
    () => ({ facingMode, width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 30 } }),
    [facingMode],
  )

  function clear() {
    const c = canvasRef.current
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height)
  }
  function reset() {
    exercise.reset()
    panel.current?.reset()
    setReps(0)
    clear()
  }
  const { status, error, metrics } = usePoseDetection(
    webcamRef,
    (points) => {
      const timestamp = performance.now()
      const result = exercise.process(points, timestamp)
      panel.current?.frame(points, timestamp, result)
      if (show) drawLegsOverlay(webcamRef, canvasRef, points, result.angle, { mirrored })
    },
    { enabled: ready && !cameraError, debug },
  )
  useEffect(() => {
    if (debug) report(metrics)
  }, [debug, metrics, report])
  const failure = cameraError || error
  const tracking = !failure && angle !== null
  const [warn, setWarn] = useState(false)
  useEffect(() => {
    if (tracking || status !== 'ready') {
      setWarn(false)
      return
    }
    const timer = setTimeout(() => setWarn(true), TRACKING_NOTICE_MS)
    return () => clearTimeout(timer)
  }, [tracking, status])
  const message = !ready
    ? 'Esperando la cámara…'
    : status !== 'ready'
      ? 'Cargando el detector…'
      : !tracking
        ? warn
          ? 'Mostrá la cadera, las rodillas y los tobillos.'
          : ''
        : !prepared
          ? 'Ponete de pie para empezar.'
          : ''
  return (
    <div className="app-container">
      <TrainingHud angle={tracking ? angle : null} fps={metrics.fps} reps={reps} />
      {failure ? (
        <div className="notice" role="alert">
          {failure}
          <button onClick={() => restart(facingMode)}>Reintentar</button>
        </div>
      ) : (
        <>
          <CameraView
            webcamRef={webcamRef}
            canvasRef={canvasRef}
            mirrored={mirrored}
            videoConstraints={videoConstraints}
            webcamKey={facingMode}
            onReady={() => setReady(true)}
            onError={setCameraError}
          />
          {message && (
            <div className="notice" role="status">
              {message}
            </div>
          )}
        </>
      )}
      <FooterBar
        onToggleCamera={() => restart(mirrored ? 'environment' : 'user')}
        onReset={reset}
        showedKeyPoints={show}
        onChangeShowKeyPoints={() => {
          clear()
          setShow(!show)
        }}
      />
    </div>
  )
}

export default function App() {
  const [debug] = useState(diagnosticsEnabled)
  const panel = useRef<DebugHandle>(null)
  const [metrics, report] = useState<DebugMetrics>({
    fps: 0,
    inferenceMs: 0,
    tensors: 0,
    model: '',
    backend: '',
  })
  const [reps, setReps] = useState(0)
  const [show, setShow] = useState(true)
  const [camera, setCamera] = useState<{ mode: FacingMode; id: number }>({ mode: 'user', id: 0 })
  const [hidden, setHidden] = useState(document.hidden)
  useEffect(() => {
    const sync = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  useEffect(() => {
    panel.current?.reset()
  }, [hidden, camera.id])
  return (
    <>
      {debug && <DebugPanel ref={panel} metrics={metrics} />}
      {!hidden && (
        <Session
          panel={panel}
          report={report}
          key={camera.id}
          facingMode={camera.mode}
          reps={reps}
          setReps={setReps}
          show={show}
          setShow={setShow}
          restart={(mode) => setCamera((prev) => ({ mode, id: prev.id + 1 }))}
        />
      )}
    </>
  )
}
