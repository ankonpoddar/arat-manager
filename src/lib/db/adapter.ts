import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import path from 'path';

let dbInstance: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  const sqlite = new Database(path.join(process.cwd(), 'arat.db'));
  dbInstance = drizzle(sqlite, { schema });
  return dbInstance;
}

export function resetDb() {
  dbInstance = null;
}