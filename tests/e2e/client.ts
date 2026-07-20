export type TestResult = {
  name: string
  passed: boolean
  error?: string
  duration: number
}

let tests: TestResult[] = []
let suiteStart = 0
let currentCategory = ''

export function startSuite() {
  tests = []
  suiteStart = Date.now()
}

export function category(name: string) {
  currentCategory = name
  console.log(`\n  ▸ ${name}`)
}

export async function test(name: string, fn: () => Promise<void>): Promise<void> {
  const start = Date.now()
  try {
    await fn()
    tests.push({ name: `${currentCategory} › ${name}`, passed: true, duration: Date.now() - start })
    process.stdout.write('.')
  } catch (e: any) {
    tests.push({ name: `${currentCategory} › ${name}`, passed: false, error: e.message || String(e), duration: Date.now() - start })
    process.stdout.write('✗')
  }
}

export function expectEq(actual: any, expected: any, msg?: string) {
  const a = typeof actual === 'object' ? JSON.stringify(actual) : String(actual)
  const e = typeof expected === 'object' ? JSON.stringify(expected) : String(expected)
  if (a !== e) throw new Error(msg ? `${msg}: expected ${e}, got ${a}` : `expected ${e}, got ${a}`)
}

export function expectOk(actual: any, msg?: string) {
  if (!actual) throw new Error(msg ?? `expected truthy, got ${actual}`)
}

export function expectThrow(fn: () => Promise<any>, msg?: string): Promise<void> {
  return fn().then(
    () => { throw new Error(msg ?? 'expected error but none thrown') },
    () => {},
  )
}

export function printReport() {
  const passed = tests.filter((t) => t.passed).length
  const failed = tests.filter((t) => !t.passed)
  const total = tests.length
  const duration = ((Date.now() - suiteStart) / 1000).toFixed(1)

  console.log(`\n\n╔══════════════════════════════════════╗`)
  console.log(`║  E2E TEST RESULTS                    ║`)
  console.log(`╠══════════════════════════════════════╣`)
  console.log(`║  ${String(passed).padStart(3)} passed  ${String(failed.length).padStart(3)} failed  ${String(total).padStart(3)} total  ║`)
  console.log(`║  Duration: ${duration}s               ║`)
  console.log(`╚══════════════════════════════════════╝`)

  if (failed.length > 0) {
    console.log(`\n  FAILURES:`)
    for (const f of failed) {
      console.log(`  ✗ ${f.name} (${f.duration}ms)`)
      if (f.error) console.log(`    ${f.error}`)
    }
  }
  return failed.length
}

export async function fetchApi(path: string, options?: RequestInit): Promise<Response> {
  const baseUrl = 'http://localhost:3000'
  const url = `${baseUrl}${path}`
  const isFormData = options?.body instanceof FormData
  const res = await fetch(url, {
    ...options,
    headers: isFormData ? { ...options?.headers as Record<string, string> ?? {} } : { 'Content-Type': 'application/json', ...options?.headers },
  })
  return res
}

export async function fetchJson(path: string, options?: RequestInit): Promise<any> {
  const res = await fetchApi(path, options)
  const text = await res.text()
  try {
    return { status: res.status, data: text ? JSON.parse(text) : null }
  } catch {
    return { status: res.status, data: text }
  }
}
