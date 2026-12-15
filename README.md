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
```
