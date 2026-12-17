import {
  createSessionToken,
  getSessionCookieOptions,
  isPinConfigured,
  SESSION_COOKIE_NAME,
  verifyPin,
} from '../../../lib/auth';

export const prerender = false;

export async function POST({ request, cookies, url }) {
  if (!isPinConfigured()) {
    return new Response(
      JSON.stringify({
        error: 'Falta configurar la variable APP_PIN en el servidor.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: 'Solicitud inválida.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!verifyPin(body?.pin)) {
    return new Response(
      JSON.stringify({ error: 'PIN o contraseña incorrectos.' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  cookies.set(
    SESSION_COOKIE_NAME,
    createSessionToken(),
    getSessionCookieOptions(request, url)
  );

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
