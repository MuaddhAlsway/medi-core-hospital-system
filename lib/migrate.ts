import { db } from './db'
import fs from 'node:fs'
import path from 'node:path'

export async function migrate() {
  const sql = fs.readFileSync(path.join(process.cwd(), 'lib/schema.sql'), 'utf-8')
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  await db.batch(statements.map((s) => ({ sql: s + ';', args: [] })))
  console.log('Migration complete')
}
