import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { createServer } from 'vite'

const path = process.argv[2]
if (!path) throw new Error('Uso: npm run replay -- ruta/al/archivo.json')
const data = JSON.parse(await readFile(path, 'utf8'))
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { replay } = await server.ssrLoadModule('/src/core/replay.ts')
  const result = replay(data)
  process.stdout.write(JSON.stringify(result, null, 2) + '\n')
  if (result.differences.length) process.exitCode = 1
} finally {
  await server.close()
}
