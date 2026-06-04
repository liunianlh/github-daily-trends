import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

export function hasDatabaseConfig(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): mysql.Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  pool ??= mysql.createPool({
    uri: process.env.DATABASE_URL,
    dateStrings: true
  });
  return pool;
}

export async function closePool(): Promise<void> {
  if (!pool) {
    return;
  }

  const currentPool = pool;
  pool = null;
  await currentPool.end();
}

export async function queryRows<T>(sql: string, values: unknown[] = []): Promise<T[]> {
  const [rows] = await getPool().query(sql, values);
  return rows as T[];
}

export async function executeWrite(sql: string, values: unknown[] = []): Promise<mysql.ResultSetHeader> {
  const [result] = await getPool().execute(sql, values as any[]);
  return result as mysql.ResultSetHeader;
}
