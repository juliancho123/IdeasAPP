# IdeasApp — Notas Rápidas

Aplicación web personal *mobile-first* para capturar ideas de forma rápida por **texto** o **dictado por voz**, pensada para funcionar en el día a día y ser instalable como **PWA** desde el celular o la computadora.

## Funcionalidades

- **CRUD completo de notas:** crear, editar y borrar notas (borrado lógico en base de datos), con generación automática de título a partir de las primeras 6 palabras si queda vacío.
- **Dictado por voz:** transcripción directa al cuaderno usando la Web Speech API del navegador.
- **Buscador instantáneo:** filtro en tiempo real por título o contenido, sin distinguir mayúsculas ni tildes.
- **Confirmación al salir sin guardar:** aviso al volver atrás o cerrar la pestaña si hay cambios pendientes.
- **Seguridad con PIN / contraseña:** middleware de Astro y sesión mediante cookie `HttpOnly` firmada con HMAC-SHA256.
- **Instalable como PWA:** archivo `manifest.webmanifest` e íconos listos para agregar a la pantalla de inicio.

## Stack tecnológico

- **Framework:** Astro 7 (SSR con adaptador `@astrojs/vercel`)
- **UI interactiva:** React 19 (Arquitectura de Islas) + CSS propio
- **Base de datos:** SQLite local en desarrollo / **Turso** (libSQL) en producción vía `@libsql/client`

## Cómo correrla en local

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Copiar `.env.example` a `.env` y configurar al menos la base local y tu PIN:

   ```env
   TURSO_DATABASE_URL=file:local.db
   APP_PIN=elegi_un_pin_seguro
   ```

3. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Compilar para producción:

   ```bash
   npm run build
   ```

Para crear la tabla `notas` por primera vez (en SQLite local o en Turso), ejecutá:

```bash
npm run db:init
```

También podés aplicar manualmente el archivo `schema.sql` en Turso.

## Despliegue en la nube (Vercel + Turso)

1. Crear una base de datos en [Turso](https://turso.tech) y generar un **Auth Token**.
2. Importar el repositorio en [Vercel](https://vercel.com) (detecta Astro automáticamente gracias a `@astrojs/vercel`).
3. Cargar en **Environment Variables** de Vercel:
   - `TURSO_DATABASE_URL`: URL `libsql://...` de Turso.
   - `TURSO_AUTH_TOKEN`: token de Turso.
   - `APP_PIN`: PIN o contraseña personal para proteger la app.
   - `APP_SESSION_SECRET` *(opcional, recomendado)*: clave aleatoria para firmar la cookie de sesión.
4. Desplegar el proyecto.
