import { readFile } from 'node:fs/promises';
import { createClient } from '@libsql/client';

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (!url) {
  console.error('Falta definir TURSO_DATABASE_URL en las variables de entorno.');
  process.exit(1);
}

const schemaSql = await readFile(new URL('../schema.sql', import.meta.url), 'utf8');
const db = createClient({ url, authToken });

try {
  await db.executeMultiple(schemaSql);
  console.log('Esquema aplicado correctamente.');
} finally {
  db.close();
}
