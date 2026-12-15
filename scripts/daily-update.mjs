import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const contentDir = join(root, 'src', 'content', 'blog');
const sourcesPath = join(__dirname, 'sources.json');
const MAX_PER_CATEGORY = 1;

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function parseRss(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRegex.exec(xml)) !== null) {
    const block = m[1];
    const get = (tag) => {
      const r = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(block);
      return r ? r[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, '$1').trim() : '';
    };
    items.push({
      title: get('title'),
      link: get('link'),
      description: get('description').replace(/<[^>]+>/g, '').trim(),
      pubDate: get('pubDate'),
    });
  }
  return items;
}

async function translate(text, target = 'es') {
  if (!text) return text;
  const url = process.env.TRANSLATE_URL;
  const key = process.env.TRANSLATE_KEY;
  if (url) {
    try {
      const res = await fetch(`${url.replace(/\/$/, '')}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text.slice(0, 500), source: 'auto', target, format: 'text', api_key: key }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.translatedText) return data.translatedText;
      }
    } catch {
      // fall through
    }
  }
  try {
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 500))}&langpair=en|${target}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.responseData?.translatedText) return data.responseData.translatedText;
    }
  } catch {
    // ignore
  }
  return text;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

async function main() {
  if (!existsSync(contentDir)) mkdirSync(contentDir, { recursive: true });
  const sources = JSON.parse(readFileSync(sourcesPath, 'utf8'));
  let created = 0;

  for (const [category, feeds] of Object.entries(sources)) {
    let count = 0;
    for (const feed of feeds) {
      if (count >= MAX_PER_CATEGORY) break;
      try {
        const res = await fetch(feed.url);
        if (!res.ok) continue;
        const xml = await res.text();
        const items = parseRss(xml);
        for (const item of items) {
          if (count >= MAX_PER_CATEGORY) break;
          if (!item.title) continue;
          const slug = slugify(item.title);
          if (!slug) continue;
          const filePath = join(contentDir, `${slug}.md`);
          if (existsSync(filePath)) continue;

          const title = await translate(item.title);
          const rawDesc = item.description.slice(0, 300);
          const description = await translate(rawDesc);
          const clean = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim();
          const body = `${description.replace(/\s+/g, ' ').trim()}\n\nFuente: [${item.title}](${item.link})`;

          const frontmatter = `---\ntitle: "${clean(title)}"\ndescription: "${clean(description).slice(0, 160)}"\ndate: ${today()}\ncategory: "${category}"\ntags: ["${category.toLowerCase()}"]\ndraft: false\n---\n\n${body}\n`;

          writeFileSync(filePath, frontmatter, 'utf8');
          console.log(`Created: ${slug}.md (${category})`);
          created++;
          count++;
        }
      } catch (err) {
        console.error(`Error fetching ${feed.url}:`, err.message);
      }
    }
  }

  console.log(`Done. Created ${created} post(s).`);
}

main();
