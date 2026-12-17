import { createClient } from '@libsql/client';

export const db = createClient({
  url: (process.env.TURSO_DATABASE_URL ?? import.meta.env.TURSO_DATABASE_URL)?.trim(),
  authToken: (process.env.TURSO_AUTH_TOKEN ?? import.meta.env.TURSO_AUTH_TOKEN)?.trim(),
});

export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS notas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT,
      contenido TEXT NOT NULL,
      fecha_inicio TEXT DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion TEXT DEFAULT CURRENT_TIMESTAMP,
      logico INTEGER DEFAULT 1
    )
  `);
}