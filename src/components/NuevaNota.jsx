import { useCallback, useEffect, useRef, useState } from 'react';
import { formatearFecha } from '../lib/fechas';
import GrabadorVoz from './GrabadorVoz';
import './NotasApp.css';

const AUTOSAVE_DELAY_MS = 1000;

export default function NuevaNota() {
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');
  const [estadoGuardado, setEstadoGuardado] = useState(''); // '' | 'pendiente' | 'guardando' | 'guardado' | 'error'
  const [saliendo, setSaliendo] = useState(false);
  const [aviso, setAviso] = useState('');

  const notaIdRef = useRef(null);
  const ultimoGuardadoRef = useRef({ titulo: '', contenido: '' });
  const valoresActualesRef = useRef({ titulo: '', contenido: '' });
  const timerRef = useRef(null);
  const promesaGuardadoRef = useRef(null);
  const omitirAvisoSalidaRef = useRef(false);

  valoresActualesRef.current = { titulo, contenido };

  const contenidoLimpio = contenido.trim();
  const tituloLimpio = titulo.trim();
  const hayCambiosSinGuardar =
    contenidoLimpio.length > 0 &&
    (tituloLimpio !== ultimoGuardadoRef.current.titulo ||
      contenidoLimpio !== ultimoGuardadoRef.current.contenido);

  const guardarNota = useCallback(async () => {
    if (promesaGuardadoRef.current) {
      await promesaGuardadoRef.current;
    }

    const tituloAEnviar = valoresActualesRef.current.titulo.trim();
    const contenidoAEnviar = valoresActualesRef.current.contenido.trim();

    if (!contenidoAEnviar) {
      setEstadoGuardado('');
      return true;
    }

    if (
      tituloAEnviar === ultimoGuardadoRef.current.titulo &&
      contenidoAEnviar === ultimoGuardadoRef.current.contenido &&
      notaIdRef.current !== null
    ) {
      setEstadoGuardado('guardado');
      return true;
    }

    const tarea = (async () => {
      setEstadoGuardado('guardando');
      try {
        const esEdicion = notaIdRef.current !== null;
        const url = esEdicion ? `/api/notas/${notaIdRef.current}` : '/api/notas';
        const method = esEdicion ? 'PATCH' : 'POST';

        const respuesta = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            titulo: tituloAEnviar,
            contenido: contenidoAEnviar,
          }),
        });

        const datos = await respuesta.json().catch(() => ({}));

        if (!respuesta.ok) {
          setEstadoGuardado('error');
          setAviso(datos.error || 'No se pudo guardar la nota.');
          return false;
        }

        if (!esEdicion && datos.id != null) {
          notaIdRef.current = datos.id;
        }

        ultimoGuardadoRef.current = {
          titulo: tituloAEnviar,
          contenido: contenidoAEnviar,
        };
        setAviso('');

        const cambioMientrasGuardaba =
          valoresActualesRef.current.titulo.trim() !== tituloAEnviar ||
          valoresActualesRef.current.contenido.trim() !== contenidoAEnviar;

        if (!cambioMientrasGuardaba) {
          setEstadoGuardado('guardado');
        }
        return true;
      } catch {
        setEstadoGuardado('error');
        setAviso('Error de conexión al guardar la nota.');
        return false;
      } finally {
        promesaGuardadoRef.current = null;
      }
    })();

    promesaGuardadoRef.current = tarea;
    const ok = await tarea;

    // Si el usuario siguió escribiendo mientras se guardaba, guardamos la última versión
    if (ok) {
      const nuevoTitulo = valoresActualesRef.current.titulo.trim();
      const nuevoContenido = valoresActualesRef.current.contenido.trim();
      if (
        nuevoContenido.length > 0 &&
        (nuevoTitulo !== ultimoGuardadoRef.current.titulo ||
          nuevoContenido !== ultimoGuardadoRef.current.contenido)
      ) {
        return guardarNota();
      }
    }

    return ok;
  }, []);

  // Autoguardado con debounce al dejar de escribir
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!contenidoLimpio) {
      if (notaIdRef.current === null) {
        setEstadoGuardado('');
      }
      return;
    }

    if (
      tituloLimpio === ultimoGuardadoRef.current.titulo &&
      contenidoLimpio === ultimoGuardadoRef.current.contenido &&
      notaIdRef.current !== null
    ) {
      return;
    }

    setEstadoGuardado('pendiente');
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      guardarNota();
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [tituloLimpio, contenidoLimpio, guardarNota]);

  // Avisar si intenta cerrar la pestaña justo mientras hay texto pendiente o guardándose
  useEffect(() => {
    if (!hayCambiosSinGuardar && estadoGuardado !== 'guardando') return;

    function manejarBeforeUnload(event) {
      if (omitirAvisoSalidaRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    }

    window.addEventListener('beforeunload', manejarBeforeUnload);
    return () => window.removeEventListener('beforeunload', manejarBeforeUnload);
  }, [hayCambiosSinGuardar, estadoGuardado]);

  async function manejarSalida(event) {
    if (saliendo) {
      event.preventDefault();
      return;
    }

    const destino = event.currentTarget.getAttribute('href') || '/';

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (promesaGuardadoRef.current || hayCambiosSinGuardar) {
      event.preventDefault();
      setSaliendo(true);
      const ok = await guardarNota();
      setSaliendo(false);
      if (ok) {
        omitirAvisoSalidaRef.current = true;
        window.location.href = destino;
      }
    }
  }

  const textoEstado =
    estadoGuardado === 'guardando' || saliendo
      ? 'Guardando...'
      : estadoGuardado === 'guardado'
        ? 'Guardado'
        : '';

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
                disabled={saliendo}
              />
            </div>
          </div>

          <div className="notebook-page">
            <div className="notebook-spiral" aria-hidden="true" />
            <div className="notebook-header">
              {textoEstado && (
                <span className="save-status" aria-live="polite">
                  {textoEstado}
                </span>
              )}
              <span>{formatearFecha('')}</span>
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
