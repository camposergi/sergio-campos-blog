const ogImages: Record<string, string> = {
  'Desarrollo de juegos': '/og/game-dev.jpg',
  'IA': '/og/ai.jpg',
  'Apps móviles': '/og/mobile.jpg',
  'Consolas': '/og/consoles.jpg',
  'Homebrew de Sony': '/og/homebrew.jpg',
};

export function ogImageFor(category: string): string {
  return ogImages[category] ?? '/og/game-dev.jpg';
}
