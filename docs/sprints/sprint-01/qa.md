# QA del Sprint 01

Las 23 pruebas pasaron en Vitest. ESLint y Prettier también pasaron sobre `juez-gpt/src/tests/`.

| Archivo | Casos | Qué comprueba |
| --- | ---: | --- |
| `geometry.test.js` | 10 | Distingue 0° de mediciones inválidas y cubre puntos coincidentes, ausentes o no finitos. |
| `squat.test.js` | 9 | Exige una posición inicial de pie, valida ambas piernas, pondera la confianza y descarta ciclos interrumpidos. |
| `usePoseDetection.test.js` | 4 | Verifica una sola instancia en StrictMode, actualización del callback, desmontaje durante la carga o inferencia, y recuperación tras un error. |

Se simularon los puntos corporales, TensorFlow y los fotogramas para poder reproducir pérdidas de seguimiento y demoras sin cámara ni red. El hook se montó en React con jsdom.

Estas pruebas no miden memoria de GPU, precisión en personas reales ni alineación visual en móviles. Quedan para una sesión con cámara física.
