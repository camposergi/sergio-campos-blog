import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const astroConfig = readFileSync(join(root, 'astro.config.mjs'), 'utf8');
const siteMatch = astroConfig.match(/site:\s*['"]([^'"]+)['"]/);
const site = (siteMatch ? siteMatch[1] : 'https://sergio-campos-blog.vercel.app').replace(/\/$/, '');
const siteHost = new URL(site).host;
const postsDir = join(root, 'src', 'content', 'blog');
const outDir = join(root, 'public', 'og', 'posts');
const fontPath = join(root, 'node_modules', '@fontsource', 'inter', 'files', 'inter-latin-400-normal.woff');

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const fontData = readFileSync(fontPath);
const font = { name: 'Inter', data: fontData, weight: 400, style: 'normal' };

// Collect posts from markdown frontmatter (simple parse)
import { readdirSync } from 'node:fs';
const files = readdirSync(postsDir).filter((f) => f.endsWith('.md') || f.endsWith('.mdx'));

function parseFrontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  const fm = m[1];
  const get = (key) => {
    const r = new RegExp(`^${key}:\\s*(.*)$`, 'm').exec(fm);
    if (!r) return '';
    return r[1].replace(/^"|"$/g, '').trim();
  };
  return { title: get('title'), category: get('category') };
}

let count = 0;
for (const file of files) {
  const slug = file.replace(/\.(md|mdx)$/, '');
  const outPath = join(outDir, `${slug}.png`);
  if (existsSync(outPath)) continue;
  const content = readFileSync(join(postsDir, file), 'utf8');
  const fm = parseFrontmatter(content);
  if (!fm || !fm.title) continue;

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px',
          background: 'linear-gradient(135deg, #0b0f1a 0%, #1a1f3a 100%)',
          color: '#fff',
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { fontSize: '24px', color: '#00e5ff', letterSpacing: '2px', textTransform: 'uppercase' },
              children: fm.category || 'Blog',
            },
          },
          {
            type: 'div',
            props: {
              style: { fontSize: '56px', fontWeight: 700, lineHeight: 1.1, maxWidth: '1080px' },
              children: fm.title,
            },
          },
          {
            type: 'div',
            props: {
              style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '24px', color: '#a0a0b0' },
              children: [
                { type: 'span', props: { children: 'Sergio Campos' } },
                { type: 'span', props: { children: siteHost } },
              ],
            },
          },
        ],
      },
    },
    { width: 1200, height: 630, fonts: [font] }
  );

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
  const png = resvg.render().asPng();
  writeFileSync(outPath, png);
  count++;
  console.log(`Generated OG: ${slug}.png`);
}

console.log(`Done. Generated ${count} image(s).`);
