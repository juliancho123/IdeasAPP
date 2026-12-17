import { db, initDb } from '../../../lib/db';

export const prerender = false;

// PATCH /api/notas/:id -> editar título y/o contenido
export async function PATCH({ params, request }) {
  try {
    await initDb();
    const { id } = params;
    const body = await request.json();
    const contenido = body.contenido?.trim();

    if (!contenido) {
      return new Response(
        JSON.stringify({ error: 'El contenido es obligatorio' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const titulo =
      body.titulo?.trim() ||
      contenido.split(/\s+/).slice(0, 6).join(' ');

    const resultado = await db.execute({
      sql: `UPDATE notas
            SET titulo = ?, contenido = ?, fecha_actualizacion = CURRENT_TIMESTAMP
            WHERE id = ? AND logico = 1
            RETURNING *`,
      args: [titulo, contenido, id],
    });

    if (resultado.rows.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Nota no encontrada' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify(resultado.rows[0]), {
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

// DELETE /api/notas/:id -> borrado lógico (logico = 0)
export async function DELETE({ params }) {
  try {
    await initDb();
    const { id } = params;

    const resultado = await db.execute({
      sql: `UPDATE notas
            SET logico = 0, fecha_actualizacion = CURRENT_TIMESTAMP
            WHERE id = ? AND logico = 1
            RETURNING id`,
      args: [id],
    });

    if (resultado.rows.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Nota no encontrada' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ ok: true, id: Number(id) }), {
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