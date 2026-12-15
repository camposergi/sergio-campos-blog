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
5. Hace commit y push, lo que dispara el redeploy en Vercel.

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
- Conecta el repositorio.
- Comando de build: `npm run build`.
- Directorio de salida: `dist`.
