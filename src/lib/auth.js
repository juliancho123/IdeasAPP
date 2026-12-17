import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'ideasapp_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 días

function getConfiguredPin() {
  return (process.env.APP_PIN ?? import.meta.env.APP_PIN ?? '').trim();
}

function getSessionSecret() {
  return (
    (process.env.APP_SESSION_SECRET ?? import.meta.env.APP_SESSION_SECRET ?? '').trim() ||
    getConfiguredPin()
  );
}

export function isPinConfigured() {
  return getConfiguredPin().length > 0;
}

function safeEqual(a, b) {
  const hashA = createHash('sha256').update(String(a)).digest();
  const hashB = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(hashA, hashB);
}

export function verifyPin(inputPin) {
  if (!isPinConfigured()) return false;
  return safeEqual(String(inputPin ?? '').trim(), getConfiguredPin());
}

export function createSessionToken() {
  return createHmac('sha256', getSessionSecret())
    .update('ideasapp:authenticated:v1')
    .digest('hex');
}

export function isValidSessionToken(token) {
  if (!token || !isPinConfigured()) return false;
  return safeEqual(token, createSessionToken());
}

export function getSessionCookieOptions(request, url) {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure:
      request.headers.get('x-forwarded-proto') === 'https' ||
      url.protocol === 'https:',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
