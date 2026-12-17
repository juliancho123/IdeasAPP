import { useState } from 'react';
import './NotasApp.css';

export default function LoginForm({ pinConfigurado, nextUrl = '/' }) {
  const [pin, setPin] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  async function manejarSubmit(event) {
    event.preventDefault();
    if (!pinConfigurado || enviando) return;

    const pinLimpio = pin.trim();
    if (!pinLimpio) {
      setError('Ingresá tu PIN o contraseña.');
      return;
    }

    setEnviando(true);
    setError('');

    try {
      const respuesta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinLimpio }),
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        setError(datos.error || 'No se pudo iniciar sesión.');
        return;
      }

      window.location.href = nextUrl;
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="app-shell">
      <main className="login-shell">
        <div className="login-card">
          <div className="brand login-brand">
            <span className="brand-dot" />
            <span>IdeasApp</span>
          </div>

          <h1 className="login-title">Tu cuaderno privado</h1>
          <p className="login-subtitle">
            Ingresá tu PIN o contraseña para ver tus notas.
          </p>

          {!pinConfigurado && (
            <div className="banner" role="alert">
              <span>
                Falta configurar <code>APP_PIN</code> en el archivo <code>.env</code>{' '}
                (o en las variables de entorno de Vercel) y reiniciar el servidor.
              </span>
            </div>
          )}

          {error && (
            <div className="banner" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={manejarSubmit}>
            <input
              type="password"
              className="login-input"
              placeholder="PIN o contraseña"
              aria-label="PIN o contraseña"
              autoComplete="current-password"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={!pinConfigurado || enviando}
            />

            <button
              type="submit"
              className="btn btn-primary login-submit"
              disabled={!pinConfigurado || enviando}
            >
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
