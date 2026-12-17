import { useEffect, useRef, useState } from 'react';
import { formatearFecha } from '../lib/fechas';
import GrabadorVoz from './GrabadorVoz';
import './NotasApp.css';

export default function EditarNota({ notaInicial }) {
  const [titulo, setTitulo] = useState(notaInicial.titulo || '');
  const [contenido, setContenido] = useState(notaInicial.contenido || '');
  const [guardadoOriginal, setGuardadoOriginal] = useState({
    titulo: notaInicial.titulo || '',
    contenido: notaInicial.contenido || '',
  });
  const [fechaNota, setFechaNota] = useState(
    notaInicial.fecha_actualizacion || notaInicial.fecha_inicio || ''
  );
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState('');
  const omitirAvisoSalidaRef = useRef(false);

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

  function manejarSalida(event) {
    if (!hayCambios) return;
    if (!window.confirm('Tenés cambios sin guardar. ¿Querés salir igual?')) {
      event.preventDefault();
      return;
    }
    omitirAvisoSalidaRef.current = true;
  }

  async function guardarNota() {
    const contenidoLimpio = contenido.trim();
    if (!contenidoLimpio) {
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

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setAviso(datos.error || 'No se pudo guardar la nota.');
        return;
      }

      const nuevoTitulo = datos.titulo || '';
      const nuevoContenido = datos.contenido || '';
      setTitulo(nuevoTitulo);
      setContenido(nuevoContenido);
      setGuardadoOriginal({ titulo: nuevoTitulo, contenido: nuevoContenido });
      setFechaNota(datos.fecha_actualizacion || datos.fecha_inicio || '');
      setAviso('¡Nota guardada!');
    } catch {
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
            <a href="/" className="btn" onClick={manejarSalida}>
              ‹ Volver
            </a>

            <input
              type="text"
              className="title-input"
              placeholder="Título (opcional — se genera solo si queda vacío)"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />

            <div className="editor-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={borrarNota}
                disabled={guardando}
              >
                Borrar
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={guardarNota}
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>

          <div className="notebook-page">
            <div className="notebook-spiral" aria-hidden="true" />
            <div className="notebook-header">
              <GrabadorVoz
                onTextoDictado={(texto) =>
                  setContenido((prev) =>
                    prev && !/[\s\n]$/.test(prev) ? `${prev} ${texto}` : `${prev}${texto}`
                  )
                }
                onError={setAviso}
                disabled={guardando}
              />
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
    </div>
  );
}