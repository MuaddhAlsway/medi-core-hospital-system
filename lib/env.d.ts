declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string
    DATABASE_AUTH_TOKEN: string
  }
}

declare module '@libsql/client' {
  export interface Config { url: string; authToken?: string }
  export interface Row { [key: string]: unknown }
  export interface ResultSet { rows: Row[]; rowsAffected: number; columns?: string[] }
  export interface InStatement { sql: string; args?: unknown[] }
  export type InValue = string | number | boolean | null | bigint
  export type InArgs = InValue[]
  export interface Client {
    execute(sql: string, args?: InArgs): Promise<ResultSet>
    executeMany(sql: string, values: readonly unknown[][]): Promise<{ rows: unknown[]; rowsAffected: number }>
    batch(statements: (InStatement | [string, InArgs?])[]): Promise<ResultSet[]>
    close(): void
  }
  export function createClient(config: Config): Client
}
