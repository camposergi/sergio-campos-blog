# Sergio Campos — Blog diario de desarrollo

Blog profesional y futurista sobre desarrollo de software: desarrollo de juegos, IA, apps móviles, consolas y homebrew de Sony.

Hecho con Astro + Tailwind CSS v4 + MDX. Salida estática, desplegable en Vercel o Cloudflare Pages.

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre http://localhost:4321

## Añadir una noticia

Crea un archivo `.md` o `.mdx` en `src/content/blog/` con este frontmatter:

```md
---
title: "Tu título"
description: "Resumen corto"
date: 2026-12-16
category: "Desarrollo de juegos"   # Desarrollo de juegos | IA | Apps móviles | Consolas | Homebrew de Sony
tags: ["etiqueta1", "etiqueta2"]
draft: false
---
Tu contenido aquí.
```

## Rutina diaria automática

El repositorio incluye un workflow de GitHub Actions (`.github/workflows/daily-content.yml`) que ejecuta cada día a las 08:00 UTC:

1. Ejecuta `scripts/daily-update.mjs`, que lee las fuentes RSS de `scripts/sources.json`.
2. Por cada categoría elige la noticia más reciente y viral (se puntúan los puntos y comentarios de Hacker News).
3. Traduce título y descripción al español (MyMemory por defecto; LibreTranslate si configuras los secretos `TRANSLATE_URL` y `TRANSLATE_KEY`).
4. Limpia las descripciones truncadas y crea un post `.md` en `src/content/blog/`.
5. Hace commit y push, lo que dispara el redeploy en el alojamiento.

### Ejecutar manualmente

- Desde GitHub: pestaña **Actions** → **Daily Content** → **Run workflow**.
- En local:

```bash
node scripts/daily-update.mjs
npm run build
```

### Personalizar fuentes

Edita `scripts/sources.json`. Cada categoría admite una lista de feeds RSS:

```json
{
  "IA": [
    { "name": "Fuente", "url": "https://ejemplo.com/feed.xml" }
  ]
}
```

### Traducción con LibreTranslate (opcional)

Configura en el repositorio los secretos `TRANSLATE_URL` (p. ej. `https://libretranslate.com`) y `TRANSLATE_KEY`. Sin ellos se usa MyMemory (gratuito, con límites).

## Compilar

```bash
npm run build
```

La salida va a `dist/`.

## Desplegar

### Vercel
- Importa el repositorio en Vercel.
- Preset de framework: Astro.
- Comando de build: `npm run build`.
- Directorio de salida: `dist`.

### Cloudflare Pages

1. Entra en Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Elige el repo `camposergi/sergio-campos-blog` y la rama `main`.
3. En la configuración de build usa:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node version: el archivo `.nvmrc` fija Node 22. Si hace falta, añade la variable `NODE_VERSION=22`.
4. Pulsa **Save and Deploy**. Cloudflare publica en `sergio-campos-blog.pages.dev`.

#### Dominio propio

1. En el proyecto de Pages → **Custom domains** → **Set up a custom domain**.
2. Escribe tu dominio (ej. `tudominio.com`) y pulsa **Continue**.
3. Cloudflare te muestra los registros DNS (normalmente un CNAME a `sergio-campos-blog.pages.dev`). Créalos en tu proveedor de dominio o en Cloudflare DNS.
4. Espera a que el estado sea **Active**. El HTTPS se emite solo.
5. Cambia `site` en `astro.config.mjs` por tu dominio (`https://tudominio.com`) y haz push para que sitemap, RSS y las imágenes OG usen el dominio correcto.
