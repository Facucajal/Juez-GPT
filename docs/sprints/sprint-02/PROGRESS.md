# Sprint 02 · TypeScript estricto

Base local `dece5d7` en feature/Estabilizacion. Rama de trabajo `feature/typescript`.

| Responsable | Cambios |
| --- | --- |
| Integración | Configuración, entrada de React, tipos compartidos en src/types.ts y chequeo previo a Vite. |
| Visión | Tipó las mediciones opcionales, el estado de la sentadilla y el ciclo asíncrono. El hook solo requiere la propiedad video de la cámara. |
| Frontend | Tipó los componentes y el dibujo con interfaces del navegador. Conservó el espejo y los controles. |
| QA | Migró 34 pruebas con simulaciones de video y MoveNet. Cubren geometría, continuidad, detector y sesión. |

Se mantienen los umbrales de 90° y 160°, la confianza superior a 0,5, la tolerancia de 750 ms y el aviso a los 500 ms. Queda verificar en hardware real y ejecutar el flujo de Pages cuando se decida publicar.

La revisión independiente comparó la versión transpilada con la base y no detectó cambios en el conteo ni en el ciclo del detector. Pasaron TypeScript, ESLint, 34 pruebas y el build. Vite advierte sobre el tamaño del JS (462 kB gzip).
