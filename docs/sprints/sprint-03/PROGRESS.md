# Sprint 03 y 03.1

La base es el PR #3 de TypeScript integrado en main. El trabajo nuevo vive en feature/modular-architecture.

| Responsable | Cambio y verificación |
| --- | --- |
| Visión | Separó la selección de WebGPU y WebGL y la creación de MoveNet del ciclo de inferencia. Probó la fábrica con simulaciones. |
| Motor | Introdujo ExerciseEngine y useExercise. El adaptador mantiene la regla de 90° y 160°, confianza superior a 0,5 y ventana de 750 ms. Se simuló el descenso a 58° con cortes. |
| Frontend | Incorporó un panel plegable con confianza, ángulos, fase, oclusión y métricas. Conserva cada inferencia y refresca los datos visuales hasta 5 veces por segundo. |
| QA | Probó la exportación con siete muestras y tres marcas de reinicio. Identificó el riesgo de iniciar una captura durante un movimiento. |
| Integración | La grabación espera una extensión inicial sin repetición pendiente. Se añadió reproducción local, detección de diferencias y pruebas del ciclo JSON. |

Los cambios se verifican con datos sintéticos. Queda validar permisos, descarga y rendimiento con dispositivos reales.
