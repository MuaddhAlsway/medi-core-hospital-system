import { getUserFromToken } from './auth'

export type AuthUser = {
  id: string
  name: string
  role: string
}

export async function getAuthUser(request: Request): Promise<AuthUser | null> {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return null
  const user = await getUserFromToken(auth.slice(7))
  if (!user) return null
  return { id: user.id, name: user.name, role: user.role }
}

export function shouldScopeData(user: AuthUser | null): boolean {
  if (!user) return false
  return user.role === 'doctor' || user.role === 'nurse'
}
