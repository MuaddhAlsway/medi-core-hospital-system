import { createClient, type Client } from '@libsql/client'

let _db: Client | null = null
let _url = ''
let _token = ''

export function getDb(url: string, token: string): Client {
  if (!_db || _url !== url || _token !== token) {
    _url = url
    _token = token
    _db = createClient({ url, authToken: token })
  }
  return _db
}
