import { createClient } from '@libsql/client'
import fs from 'node:fs'
import path from 'node:path'

const envPath = path.join(process.cwd(), '.env.local')
if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  const envs = fs.readFileSync(envPath, 'utf-8').split('\n').filter(Boolean)
  for (const e of envs) {
    const [k, ...v] = e.split('=')
    if (!process.env[k]) process.env[k] = v.join('=')
  }
}

export const db = createClient({
  url: process.env.DATABASE_URL!,
  authToken: process.env.DATABASE_AUTH_TOKEN!,
})
