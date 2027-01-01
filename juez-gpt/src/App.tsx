import { useEffect, useMemo, useRef, useState } from 'react'
import CameraView from './components/CameraView/CameraView'
import FooterBar from './components/FooterBar/FooterBar'
import { usePoseDetection } from './hooks/usePoseDetection'
import { drawLegsOverlay } from './utils/drawUtils'
import { detectSquat } from './exercises/squat'
import { TRACKING_NOTICE_MS } from './config/pose'
import './styles/App.scss'

import type { Dispatch, SetStateAction } from 'react'
import type Webcam from 'react-webcam'
import type { SquatState } from './types'

type FacingMode = 'environment' | 'user'
interface SessionProps {
  facingMode: FacingMode
  reps: number
  setReps: Dispatch<SetStateAction<number>>
  show: boolean
  setShow: (value: boolean) => void
  restart: (mode: FacingMode) => void
}

const debug = import.meta.env.DEV && new URLSearchParams(location.search).has('debug')

function Session({ facingMode, reps, setReps, show, setShow, restart }: SessionProps) {
  const webcamRef = useRef<Webcam>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const position = useRef<SquatState>(null)
  const [prepared, setPrepared] = useState(false)
  const [ready, setReady] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [angle, setAngle] = useState<number | null>(null)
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
    position.current = null
    setPrepared(false)
    setReps(0)
    setAngle(null)
    clear()
  }
  const { status, error, metrics } = usePoseDetection(
    webcamRef,
    (points) => {
      const state = detectSquat(points, position.current, performance.now())
      position.current = state
      if (state.completed) setReps((n) => n + 1)
      setPrepared(state.phase !== 'unknown')
      const current = state.angle
      setAngle(current)
      if (show) drawLegsOverlay(webcamRef, canvasRef, points, current, { mirrored })
    },
    { enabled: ready && !cameraError, debug },
  )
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
      <div className="hud">
        <span className={'status-dot ' + (tracking ? 'ok' : 'no')} />
        <span className="angle-chip">{tracking ? angle : '--'}°</span>
        <span className="fps-badge">{metrics.fps} FPS</span>
      </div>
      <div className="reps-counter">
        Repeticiones: <span>{reps}</span>
      </div>
      {debug && (
        <div className="diagnostics">
          {metrics.inferenceMs} ms · {metrics.tensors} tensores
        </div>
      )}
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
  const [reps, setReps] = useState(0)
  const [show, setShow] = useState(true)
  const [camera, setCamera] = useState<{ mode: FacingMode; id: number }>({ mode: 'user', id: 0 })
  const [hidden, setHidden] = useState(document.hidden)
  useEffect(() => {
    const sync = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  if (hidden) return null
  return (
    <Session
      key={camera.id}
      facingMode={camera.mode}
      reps={reps}
      setReps={setReps}
      show={show}
      setShow={setShow}
      restart={(mode) => setCamera((prev) => ({ mode, id: prev.id + 1 }))}
    />
  )
}
