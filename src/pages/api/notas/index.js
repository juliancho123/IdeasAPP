import { db, initDb } from '../../../lib/db';

// Le avisa a Astro que esta ruta corre en el servidor en cada petición (no se genera estática)
export const prerender = false;

// GET /api/notas -> devuelve todas las notas activas (más nuevas primero)
export async function GET() {
  try {
    await initDb();
    const resultado = await db.execute(
      'SELECT * FROM notas WHERE logico = 1 ORDER BY id DESC'
    );

    return new Response(JSON.stringify(resultado.rows), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// POST /api/notas -> crea una nota nueva
export async function POST({ request }) {
  try {
    await initDb();
    const body = await request.json();
    const contenido = body.contenido?.trim();

    if (!contenido) {
      return new Response(
        JSON.stringify({ error: 'El contenido es obligatorio' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Si no viene título, usamos automáticamente las primeras palabras del contenido
    const titulo =
      body.titulo?.trim() ||
      contenido.split(/\s+/).slice(0, 6).join(' ');

    const resultado = await db.execute({
      sql: 'INSERT INTO notas (titulo, contenido) VALUES (?, ?) RETURNING *',
      args: [titulo, contenido],
    });

    return new Response(JSON.stringify(resultado.rows[0]), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({ error: 'Error interno del servidor' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}