import { getDb, resetDb } from './adapter';
import * as schema from './schema';

let dbPromise: Promise<any> | null = null;

export function getDbInstance() {
  if (!dbPromise) {
    dbPromise = getDb();
  }
  return dbPromise;
}

export function resetDbInstance() {
  dbPromise = null;
  resetDb();
}

// For API routes (server-side)
export async function db() {
  const instance = await getDbInstance();
  return instance;
}