# Sprint 01

- Se corrigieron la liberación de MoveNet, el manejo de geometría inválida y el conteo de ciclos interrumpidos.
- Se agregó recuperación de cámara, diagnóstico en desarrollo y ajuste proporcional de video y canvas.
- Se incorporaron Vitest, jsdom, Prettier y scripts de verificación. La carpeta de ejercicios pasó a src/exercises/.

## Corrección de oclusiones breves
Se conserva la fase hasta 750 ms, se demora el aviso central y se excluye test-data/ de Git. Vitest incluye cortes antes y después de detectar profundidad y pausas sin fotogramas.

## Sprint 02
Cliente y pruebas en TypeScript estricto. El build ejecuta typecheck antes de Vite. Se agregó un flujo manual de GitHub Pages.

## Sprint 03 y 03.1
Se separaron detector y motor. Se añadió diagnóstico opcional en producción, exportación local de articulaciones y reproducción del conteo desde JSON.
