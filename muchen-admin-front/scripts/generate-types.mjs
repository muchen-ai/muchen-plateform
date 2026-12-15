// 复用 Vite 的自动导入、全局组件规则，在干净检出时也可直接执行类型检查。
import { createServer } from 'vite'

const server = await createServer({
  mode: 'env.local',
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error'
})
await server.close()
