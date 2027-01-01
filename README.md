# Juez-GPT

Contador experimental de sentadillas en el navegador con React, TypeScript, MoveNet Lightning y TensorFlow.js. Procesa la cámara localmente. La carga inicial del modelo requiere conexión.

## Desarrollo

Con Node.js 22.12+ o 24 y npm, desde la raíz del repositorio ejecutá

```powershell
cd juez-gpt
npm ci
npm run dev
```

Abrí la URL que imprime Vite, normalmente http://localhost:5173/Juez-GPT/. Para el diagnóstico agregá `?debug`. La cámara necesita localhost o HTTPS.

Permití el acceso, mostrá cadera, rodilla y tobillo y empezá de pie. El contador exige un ángulo superior a 160°, luego inferior a 90° y finalmente superior a 160°. El contador conserva la fase hasta 750 ms desde la última medición válida. El aviso aparece tras 500 ms sin seguimiento. Superar la tolerancia, ocultar la pestaña o cambiar de cámara interrumpe el ciclo y conserva las repeticiones completas. Recargar borra el total.

El criterio es geométrico y experimental. La perspectiva afecta la medición. Todavía falta validación con personas y dispositivos reales.

## Desarrollo y seguimiento

- [Arquitectura](docs/ARCHITECTURE.md) y [decisiones](docs/DECISIONS.md)
- [Pruebas](docs/TESTING.md) y [cambios](docs/CHANGELOG.md)
- [Roadmap](docs/ROADMAP.md) y [Sprint 01](docs/sprints/sprint-01/PROGRESS.md)

## Publicación manual

El flujo de GitHub Actions en .github/workflows/pages.yml verifica el código y publica únicamente juez-gpt/dist. Para ejecutarlo, el archivo debe llegar a la rama predeterminada y el repositorio debe usar GitHub Actions como origen de Pages. Lanzar el flujo manualmente desde Actions cuando se quiera publicar. La base de Vite es /Juez-GPT/.

## Diagnóstico y reproducción

Abrí [la versión con diagnóstico](https://facucajal.github.io/Juez-GPT/?debug), tocá **Grabar** y quedate de pie hasta que veas el número de muestras. Podés plegar el panel para entrenar. Tocá **Detener** y **Exportar JSON** antes de cerrar o recargar. La captura se detiene a las 3.000 inferencias.

El archivo contiene coordenadas, confianza, tiempos relativos, estado, ángulos, repeticiones y datos del detector. Se descarga localmente, sin audio ni imágenes. Guardalo en test-data/ en la raíz del repositorio, excluido de Git.

Desde juez-gpt/ ejecutá `npm run replay -- ../test-data/sesion.json` con el nombre de tu archivo. Compara la fase, el ángulo y la marca de repetición de cada muestra. Las diferencias se indican en milisegundos desde el inicio y generan código de salida 1. Los totales acumulan las repeticiones de todos los segmentos grabados. La comparación valida la reproducción del algoritmo, no la calidad deportiva del movimiento.
