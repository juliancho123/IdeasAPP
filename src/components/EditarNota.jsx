import { useEffect, useRef, useState } from 'react';
import { formatearFecha } from '../lib/fechas';
import GrabadorVoz from './GrabadorVoz';
import './NotasApp.css';

export default function EditarNota({ notaInicial }) {
  const [titulo, setTitulo] = useState(notaInicial.titulo || '');
  const [contenido, setContenido] = useState(notaInicial.contenido || '');
  const [guardadoOriginal] = useState({
    titulo: notaInicial.titulo || '',
    contenido: notaInicial.contenido || '',
  });
  const [fechaNota] = useState(
    notaInicial.fecha_actualizacion || notaInicial.fecha_inicio || ''
  );
  const [guardando, setGuardando] = useState(false);
  const [mostrarModalSalida, setMostrarModalSalida] = useState(false);
  const [aviso, setAviso] = useState('');
  const omitirAvisoSalidaRef = useRef(false);
  const destinoSalidaRef = useRef('/');

  const hayCambios =
    titulo !== guardadoOriginal.titulo || contenido !== guardadoOriginal.contenido;

  useEffect(() => {
    if (!hayCambios) return;

    function manejarBeforeUnload(event) {
      if (omitirAvisoSalidaRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener('beforeunload', manejarBeforeUnload);
    return () => window.removeEventListener('beforeunload', manejarBeforeUnload);
  }, [hayCambios]);

  useEffect(() => {
    if (!mostrarModalSalida) return;

    function manejarKeyDown(event) {
      if (event.key === 'Escape' && !guardando) {
        setMostrarModalSalida(false);
      }
    }

    window.addEventListener('keydown', manejarKeyDown);
    return () => window.removeEventListener('keydown', manejarKeyDown);
  }, [mostrarModalSalida, guardando]);

  function manejarSalida(event) {
    if (!hayCambios) return;
    event.preventDefault();
    destinoSalidaRef.current = event.currentTarget.getAttribute('href') || '/';
    setMostrarModalSalida(true);
  }

  function descartarYSalir() {
    omitirAvisoSalidaRef.current = true;
    window.location.href = destinoSalidaRef.current;
  }

  async function guardarYSalir() {
    const contenidoLimpio = contenido.trim();
    if (!contenidoLimpio) {
      setMostrarModalSalida(false);
      setAviso('Escribí algo en el cuaderno antes de guardar.');
      return;
    }

    setGuardando(true);
    setAviso('');

    try {
      const respuesta = await fetch(`/api/notas/${notaInicial.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: titulo.trim(),
          contenido: contenidoLimpio,
        }),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        setMostrarModalSalida(false);
        setAviso(datos.error || 'No se pudo guardar la nota.');
        return;
      }

      omitirAvisoSalidaRef.current = true;
      window.location.href = destinoSalidaRef.current;
    } catch {
      setMostrarModalSalida(false);
      setAviso('Error de conexión con el servidor.');
    } finally {
      setGuardando(false);
    }
  }

  async function borrarNota() {
    const confirmar = window.confirm('¿Querés borrar esta nota?');
    if (!confirmar) return;

    setAviso('');
    try {
      const respuesta = await fetch(`/api/notas/${notaInicial.id}`, {
        method: 'DELETE',
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        setAviso(datos.error || 'No se pudo borrar la nota.');
        return;
      }

      omitirAvisoSalidaRef.current = true;
      window.location.href = '/';
    } catch {
      setAviso('Error de conexión al intentar borrar.');
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a href="/" className="brand" onClick={manejarSalida}>
          <span className="brand-dot" />
          IdeasApp
        </a>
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
          <div className="editor-toolbar">
            <a
              href="/"
              className="btn btn-icon"
              onClick={manejarSalida}
              aria-label="Volver"
              title="Volver"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </a>

            <input
              type="text"
              className="title-input"
              placeholder="Título (opcional)"
              aria-label="Título de la nota"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />

            <div className="editor-actions">
              <GrabadorVoz
                onTextoDictado={(texto) =>
                  setContenido((prev) =>
                    prev && !/[\s\n]$/.test(prev) ? `${prev} ${texto}` : `${prev}${texto}`
                  )
                }
                onError={setAviso}
                disabled={guardando}
              />

              <button
                type="button"
                className="btn btn-icon btn-danger"
                onClick={borrarNota}
                disabled={guardando}
                aria-label="Borrar nota"
                title="Borrar"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  <line x1="10" x2="10" y1="11" y2="17" />
                  <line x1="14" x2="14" y1="11" y2="17" />
                </svg>
              </button>
            </div>
          </div>

          <div className="notebook-page">
            <div className="notebook-spiral" aria-hidden="true" />
            <div className="notebook-header">
              <span>{formatearFecha(fechaNota)}</span>
            </div>
            <textarea
              className="notebook-textarea"
              placeholder="Escribí tu idea acá..."
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
              autoFocus
            />
          </div>
        </section>
      </main>

      {mostrarModalSalida && (
        <div
          className="modal-backdrop"
          onClick={() => !guardando && setMostrarModalSalida(false)}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-salida-titulo"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="modal-salida-titulo" className="modal-title">
              Cambios sin guardar
            </h2>
            <p className="modal-text">
              Hay cambios en esta nota. ¿Querés guardar antes de salir?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn"
                onClick={() => setMostrarModalSalida(false)}
                disabled={guardando}
              >
                Seguir editando
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={descartarYSalir}
                disabled={guardando}
              >
                Descartar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={guardarYSalir}
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
