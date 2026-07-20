import { spawn, type ChildProcess } from 'child_process'
import { createServer } from 'net'

let server: ChildProcess | null = null
let baseUrl = 'http://localhost:3000'

export function getBaseUrl() { return baseUrl }

function findFreePort(): Promise<number> {
  return new Promise((resolve) => {
    const srv = createServer()
    srv.listen(0, () => {
      const port = (srv.address() as any).port
      srv.close(() => resolve(port))
    })
  })
}

export async function startServer(): Promise<void> {
  const port = 3099 // fixed port for testing
  baseUrl = `http://localhost:${port}`

  return new Promise((resolve, reject) => {
    server = spawn('npx', ['next', 'dev', '--webpack', '-p', String(port)], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true,
      env: { ...process.env, NODE_ENV: 'test' },
    })

    let started = false
    const timeout = setTimeout(() => {
      if (!started) reject(new Error('Server start timeout'))
    }, 90000)

    const onData = (chunk: string) => {
      process.stdout.write(chunk)
      if (!started && (chunk.includes('ready') || chunk.includes('localhost'))) {
        started = true
        clearTimeout(timeout)
        setTimeout(resolve, 1000) // give it a second to stabilize
      }
    }

    server!.stdout?.on('data', (d: Buffer) => onData(d.toString()))
    server!.stderr?.on('data', (d: Buffer) => onData(d.toString()))
    server!.on('error', (e) => { clearTimeout(timeout); reject(e) })
    server!.on('exit', (code) => {
      if (!started) { clearTimeout(timeout); reject(new Error(`Server exited with code ${code}`)) }
    })
  })
}

export async function stopServer(): Promise<void> {
  if (server) {
    server.kill('SIGTERM')
    await new Promise((r) => setTimeout(r, 2000))
    server = null
  }
}
