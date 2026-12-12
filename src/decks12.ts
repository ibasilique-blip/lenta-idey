import type { Book } from "./model";
import { FICTION_12 } from "./decks/fiction";
import { HARD_12 } from "./decks/hard";
import { LIFE_12 } from "./decks/life";
import { SOON_12 } from "./decks/soon";
import { CATALOG_121, SOON_121 } from "./decks/soon121";

export const DECKS_12: Record<string, Book> = { ...LIFE_12, ...HARD_12, ...FICTION_12 };
export { SOON_12, CATALOG_121, SOON_121 };

export function deckReport(decks: Record<string, Book>): { id: string; title: string; tag: string; episodes: number; cards: number }[] {
  return Object.values(decks).map((b) => ({
    id: b.id,
    title: b.title,
    tag: b.tag || "—",
    episodes: b.episodes?.length || 0,
    cards: (b.episodes || []).reduce((n, e) => n + e.cards.length, 0),
  }));
}
