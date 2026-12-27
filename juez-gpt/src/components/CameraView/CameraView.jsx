import Webcam from 'react-webcam'
import './CameraView.scss'

const cameraMessages = {
  NotAllowedError: 'Permití el acceso a la cámara en el navegador y volvé a intentar.',
  NotFoundError: 'No encontramos una cámara. Conectá una y volvé a intentar.',
  NotReadableError: 'No pudimos iniciar la cámara. Cerrá otras apps que la estén usando.',
  OverconstrainedError: 'La cámara no admite esta configuración. Probá con otra cámara.',
  'getUserMedia not supported': 'Usá un navegador con acceso a cámara desde HTTPS o localhost.',
}

function CameraView({
  webcamRef,
  canvasRef,
  mirrored,
  videoConstraints,
  webcamKey,
  onReady,
  onError,
}) {
  const reportError = (error) => {
    onError(cameraMessages[error?.name ?? error] ?? 'No se pudo acceder a la cámara.')
  }

  function watchStream(stream) {
    stream.getVideoTracks()[0]?.addEventListener(
      'ended',
      () => {
        if (webcamRef.current?.stream === stream)
          onError('Se interrumpió la conexión con la cámara.')
      },
      { once: true },
    )
  }

  return (
    <div className="camera-container">
      <Webcam
        key={webcamKey}
        ref={webcamRef}
        mirrored={mirrored}
        audio={false}
        videoConstraints={videoConstraints}
        className="camera-video"
        onUserMedia={watchStream}
        onUserMediaError={reportError}
        onPlaying={() => onReady()}
        onError={() => onError('No se pudo reproducir el video de la cámara.')}
      />
      <canvas
        key={'overlay-' + webcamKey}
        ref={canvasRef}
        className="camera-canvas"
        aria-hidden="true"
      />
      <div className="camera-gradient-top" />
      <div className="camera-gradient-bottom" />
    </div>
  )
}

export default CameraView
