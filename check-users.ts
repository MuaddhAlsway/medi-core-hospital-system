import { db } from './lib/db'

async function main() {
  const users = await db.execute('SELECT id, name, email, password_hash IS NOT NULL as has_pw FROM users')
  console.log(JSON.stringify(users.rows, null, 2))
}
main()
