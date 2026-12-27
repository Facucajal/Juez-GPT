# Arquitectura del cliente

App conserva total, cámara seleccionada y visibilidad de puntos. Session aísla cada apertura. CameraView comunica reproducción, permisos y desconexión. El hook usePoseDetection espera a que el video esté listo, selecciona WebGPU o WebGL y ejecuta MoveNet para una persona.

Cada inferencia alimenta detectSquat y drawLegsOverlay. El primero pondera las piernas por confianza y descarta geometrías inválidas. El segundo usa coordenadas de video y refleja la cámara frontal. Video y canvas comparten el ajuste contain.

El hook admite una sesión activa. Espera a que se resuelva la operación en curso antes de liberar el detector y comenzar otra. Una promesa del modelo que nunca termine bloquearía la siguiente sesión.
