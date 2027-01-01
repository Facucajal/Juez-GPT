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
