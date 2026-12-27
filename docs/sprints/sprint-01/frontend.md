# Frontend · Sprint 01

Se mantuvieron los controles de cámara frontal y trasera y la vista de piernas. El video y el canvas ahora muestran el cuadro completo con `object-fit: contain`. Esto evita recortes y puede dejar bandas libres a los costados. El canvas toma la resolución nativa de cada video y se redimensiona solo si cambia. Se refleja la coordenada horizontal en la vista frontal y se limpia la capa cuando faltan puntos.

CameraView avisa cuando el video comienza a reproducirse y comunica errores de permisos, ausencia de cámara, incompatibilidad, reproducción y desconexión a App.

## Verificación

- ESLint pasó en CameraView, drawUtils y syncCanvasToVideo.
- Una prueba puntual de Node con canvas simulado comprobó el cambio de 1280 × 720 a 720 × 1280, la reflexión frontal, la orientación trasera y la limpieza sin puntos.
- Falta comprobar permisos, cambio de cámara, desconexión y alineación sobre video real en celular y escritorio.
