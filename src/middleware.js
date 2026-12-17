import { defineMiddleware } from 'astro:middleware';
import { isValidSessionToken, SESSION_COOKIE_NAME } from './lib/auth';

const PUBLIC_PATHS = new Set([
  '/login',
  '/api/auth/login',
  '/api/auth/logout',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon.ico',
]);

const PUBLIC_PREFIXES = ['/icons/', '/_astro/'];

function isPublicPath(pathname) {
  if (PUBLIC_PATHS.has(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;
  const token = context.cookies.get(SESSION_COOKIE_NAME)?.value;
  const autenticado = isValidSessionToken(token);

  if (pathname === '/login' && autenticado) {
    return context.redirect('/');
  }

  if (isPublicPath(pathname)) {
    return next();
  }

  if (!autenticado) {
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'No autorizado' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const destino =
      pathname === '/'
        ? '/login'
        : `/login?next=${encodeURIComponent(pathname + search)}`;
    return context.redirect(destino);
  }

  return next();
});
