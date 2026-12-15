import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const contentDir = join(root, 'src', 'content', 'blog');
const sourcesPath = join(__dirname, 'sources.json');
const MAX_PER_CATEGORY = 1;
const MAX_AGE_DAYS = 14;

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function decodeHtml(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function parseRss(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRegex.exec(xml)) !== null) {
    const block = m[1];
    const get = (tag) => {
      const r = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(block);
      return r ? r[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, '$1').trim() : '';
    };
    items.push({
      title: decodeHtml(get('title')),
      link: get('link').trim(),
      description: decodeHtml(get('description')).replace(/<[^>]+>/g, ' ').trim(),
      pubDate: get('pubDate'),
    });
  }
  return items;
}

function cleanDesc(s) {
  let t = s;
  t = t.replace(/Points:\s*\d+/gi, '');
  t = t.replace(/#\s*Comments:\s*\d+/gi, '');
  t = t.replace(/Comments URL:\s*\S+/gi, '');
  t = t.replace(/\s+/g, ' ').trim();
  if (/^https?:\/\//i.test(t)) return '';
  t = t.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
  return t;
}

function scoreItem(item) {
  let s = 0;
  const pm = item.description.match(/Points:\s*(\d+)/i);
  if (pm) s += parseInt(pm[1], 10);
  const cm = item.description.match(/Comments:\s*(\d+)/i);
  if (cm) s += parseInt(cm[1], 10) * 2;
  return s;
}

function isRecent(pubDate) {
  if (!pubDate) return true;
  const d = new Date(pubDate);
  if (isNaN(d.getTime())) return true;
  const days = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24);
  return days <= MAX_AGE_DAYS;
}

function truncate(s, n) {
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > n * 0.6 ? cut.slice(0, lastSpace) : cut;
  return base.trim() + '…';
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

function yamlStr(s) {
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\s+/g, ' ').trim() + '"';
}

async function main() {
  if (!existsSync(contentDir)) mkdirSync(contentDir, { recursive: true });
  const sources = JSON.parse(readFileSync(sourcesPath, 'utf8'));
  let created = 0;

  for (const [category, feeds] of Object.entries(sources)) {
    const candidates = [];
    for (const feed of feeds) {
      try {
        const res = await fetch(feed.url);
        if (!res.ok) continue;
        const xml = await res.text();
        const items = parseRss(xml);
        for (const item of items) {
          if (!item.title || !isRecent(item.pubDate)) continue;
          const slug = slugify(item.title);
          if (!slug) continue;
          const filePath = join(contentDir, `${slug}.md`);
          if (existsSync(filePath)) continue;
          const desc = cleanDesc(item.description);
          if (desc.length < 40) continue;
          candidates.push({ item, slug, filePath, score: scoreItem(item), desc });
        }
      } catch (err) {
        console.error(`Error fetching ${feed.url}:`, err.message);
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const pick = candidates[0];
    if (!pick) continue;

    const { item, slug, filePath, desc } = pick;
    const title = await translate(item.title);
    const description = await translate(desc.slice(0, 300));
    const cleanDescription = description.replace(/\s+/g, ' ').trim();
    const body = `${cleanDescription}\n\nFuente: [${item.title}](${item.link})`;

    const frontmatter = `---\ntitle: ${yamlStr(title)}\ndescription: ${yamlStr(truncate(cleanDescription, 160))}\ndate: ${today()}\ncategory: ${yamlStr(category)}\ntags: [${yamlStr(category.toLowerCase())}]\ntype: article\ndraft: false\n---\n\n${body}\n`;

    writeFileSync(filePath, frontmatter, 'utf8');
    console.log(`Created: ${slug}.md (${category}) [score ${pick.score}]`);
    created++;
  }

  console.log(`Done. Created ${created} post(s).`);
}

main();
