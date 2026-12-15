import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

const CATEGORIES = ['Desarrollo de juegos', 'IA', 'Apps móviles', 'Consolas', 'Homebrew de Sony'];

export async function getStaticPaths() {
  return CATEGORIES.map((c) => ({ params: { category: c.toLowerCase().replace(/\s+/g, '-') } }));
}

export async function GET(context) {
  const slug = context.params.category;
  const category = CATEGORIES.find((c) => c.toLowerCase().replace(/\s+/g, '-') === slug);
  const posts = (await getCollection('blog', ({ data }) => !data.draft && (category ? data.category === category : true)))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  return rss({
    title: category ? `Sergio Campos — ${category}` : 'Sergio Campos',
    description: category ? `Noticias de ${category}` : 'Blog de desarrollo',
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.description,
      link: `/blog/${p.id}/`,
    })),
  });
}
