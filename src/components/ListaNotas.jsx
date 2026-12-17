import { useState } from 'react';
import { formatearFecha } from '../lib/fechas';
import './NotasApp.css';

function normalizar(texto) {
  return (texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export default function ListaNotas({ notasIniciales }) {
  const [notas, setNotas] = useState(notasIniciales ?? []);
  const [busqueda, setBusqueda] = useState('');
  const [aviso, setAviso] = useState('');

  const termino = normalizar(busqueda.trim());
  const notasFiltradas = termino
    ? notas.filter(
        (n) =>
          normalizar(n.titulo).includes(termino) ||
          normalizar(n.contenido).includes(termino)
      )
    : notas;

  async function cerrarSesion() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      window.location.href = '/login';
    }
  }

  async function borrarNota(id) {
    const confirmar = window.confirm('¿Querés borrar esta nota?');
    if (!confirmar) return;

    setAviso('');
    try {
      const respuesta = await fetch(`/api/notas/${id}`, {
        method: 'DELETE',
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        setAviso(datos.error || 'No se pudo borrar la nota.');
        return;
      }

      setNotas((prev) => prev.filter((n) => n.id !== id));
    } catch {
      setAviso('Error de conexión al intentar borrar.');
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="/" className="brand">
          <span className="brand-dot" />
          IdeasApp
        </a>

        <button
          type="button"
          className="btn btn-logout"
          onClick={cerrarSesion}
        >
          Salir
        </button>
      </header>

      <main className="main-content">
        {aviso && (
          <div className="banner" role="status">
            <span>{aviso}</span>
            <button
              type="button"
              className="banner-close"
              aria-label="Cerrar aviso"
              onClick={() => setAviso('')}
            >
              ×
            </button>
          </div>
        )}

        <section>
          <div className="list-header">
            <h1>
              {termino
                ? `Mis Notas (${notasFiltradas.length} de ${notas.length})`
                : `Mis Notas (${notas.length})`}
            </h1>

            <a href="/nueva" className="btn btn-primary">
              + Nueva nota
            </a>
          </div>

          {notas.length > 0 && (
            <div className="search-bar">
              <svg
                className="search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>

              <input
                type="search"
                className="search-input"
                aria-label="Buscar notas"
                placeholder="Buscar por título o contenido..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />

              {busqueda && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setBusqueda('')}
                >
                  ×
                </button>
              )}
            </div>
          )}

          {notas.length === 0 ? (
            <div className="empty-state">
              <p>Todavía no tenés notas guardadas.</p>
              <a href="/nueva" className="btn btn-primary">
                Crear mi primera nota
              </a>
            </div>
          ) : notasFiltradas.length === 0 ? (
            <div className="empty-state">
              <p>No se encontraron notas para &ldquo;{busqueda.trim()}&rdquo;.</p>
              <button
                type="button"
                className="btn"
                onClick={() => setBusqueda('')}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <div className="notes-grid">
              {notasFiltradas.map((nota) => (
                <article key={nota.id} className="note-card">
                  <a href={`/editar/${nota.id}`} className="note-card-body">
                    <h2 className="note-card-title">{nota.titulo}</h2>
                    <p className="note-card-preview">{nota.contenido}</p>
                    <span className="note-card-date">
                      {formatearFecha(nota.fecha_actualizacion || nota.fecha_inicio)}
                    </span>
                  </a>

                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => borrarNota(nota.id)}
                  >
                    Borrar
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}