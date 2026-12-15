const map: Record<string, string> = {
  'Desarrollo de juegos': 'https://placehold.co/1200x630/05070d/39f6ff?text=Desarrollo+de+juegos',
  'IA': 'https://placehold.co/1200x630/05070d/ff3df0?text=IA',
  'Apps móviles': 'https://placehold.co/1200x630/05070d/38bdf8?text=Apps+m%C3%B3viles',
  'Consolas': 'https://placehold.co/1200x630/05070d/fbbf24?text=Consolas',
  'Homebrew de Sony': 'https://placehold.co/1200x630/05070d/39f6ff?text=Homebrew+de+Sony',
};
export function ogImageFor(category: string): string {
  return map[category] ?? 'https://placehold.co/1200x630/05070d/39f6ff?text=Sergio+Campos';
}
