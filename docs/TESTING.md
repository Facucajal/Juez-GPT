# Verificación

Desde juez-gpt/ ejecutar `npm run typecheck`, `npm run lint`, `npm test` y `npm run build`. Usar `npm run format` para aplicar Prettier. Vitest simula puntos, cámara, fotogramas y TensorFlow. La compilación genera dist/ con base /Juez-GPT/.

## Prueba física pendiente

1. Abrir /Juez-GPT/?debug en desarrollo. Denegar cámara, habilitar el permiso y reintentar. Verificar mensajes y recuperación.
2. Alternar frontal y trasera, girar el teléfono y comprobar la superposición en rodilla y tobillo. Ocultar puntos y comprobar que se limpia el dibujo.
3. Empezar abajo, subir y verificar cero. Completar tres ciclos y verificar tres. Salir del cuadro durante el descenso y regresar de pie. El total debe permanecer en tres.
4. Registrar dispositivo, navegador, FPS, milisegundos de la última inferencia y tensores tras el calentamiento y cada minuto durante diez minutos. Repetir cambios de cámara y buscar crecimiento sostenido. Los tensores no miden toda la memoria de GPU.

Para la prueba de salida del cuadro, permanecer fuera más de 750 ms. Una interrupción breve entre mediciones válidas debe conservar la fase. Si no se observó profundidad, volver de pie no debe sumar.
