# Visión artificial · Sprint 01

La rama de partida ya limitaba las inferencias a 24 FPS y probaba WebGPU antes de WebGL. Conservé ambas decisiones. El problema pendiente era una carrera al desmontar durante la creación del detector o una inferencia.

- Cada sesión espera la liberación de la anterior. El diseño asume una sola vista de cámara activa por aplicación.
- Al desmontar, se cancela el cuadro pendiente. Si MoveNet sigue trabajando, se descarta su resultado y se libera el detector en cuanto termina. Una operación del modelo que nunca resuelva también demoraría el siguiente inicio.
- Si falta una pose se emite una lista vacía para limpiar la vista. El renderizado y el ajuste del canvas quedan fuera del hook.
- El HUD muestra inferencias completadas por segundo. El diagnóstico suma el tiempo de la última inferencia y los tensores globales de TensorFlow.js. Se actualiza aproximadamente una vez por segundo.

Comprobaciones locales del hook con Node y ESLint correctas. Falta medir la estabilidad de tensores y rendimiento en sesiones prolongadas con GPU real, alternando cámaras y reintentando ante errores.
