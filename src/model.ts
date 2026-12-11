export type CardType = "hook" | "idea" | "example" | "try" | "quiz" | "recap" | "gloss" | "duel" | "myth" | "now" | "steps";
export type DeckTag = "тизер" | "сложная" | "практика" | "дуэль" | "миф";

export interface Term { term: string; plain: string }
export interface Line { who: string; text: string }
export interface StepQ { q: string; options: string[]; correct: number; why: string }
export interface DuelQ { q: string; options: string[]; correct: number }

export interface Card {
  t: CardType;
  head?: string;
  text: string;
  options?: string[];
  correct?: number;
  why?: string;
  points?: string[];
  note?: string;
  cta?: string;
  q?: string;
  end?: { stem: string; options: string[]; correct: number };
  ask?: { q: string; options: string[]; correct: number };
  ownPrompt?: string;
  flip?: { ctx?: string; a: string; b: string };
  terms?: Term[];
  dialogue?: Line[];
  trick?: DuelQ;
  counter?: DuelQ;
  steps?: StepQ[];
  claim?: string;
  seconds?: number;
  demo?: "series" | "figure" | "type" | "depth";
}

export interface Episode { title: string; tease: string; cards: Card[] }

export interface Book {
  id: string;
  title: string;
  full?: string;
  author: string;
  kind: "nf" | "fic";
  hue: string;
  ink: string;
  track: string;
  blurb: string;
  episodes?: Episode[];
  tag?: DeckTag;
  emoji?: string;
  beta?: boolean;
  sources?: { label: string; href: string }[];
}

export const TAG_NAME: Record<DeckTag, string> = {
  "тизер": "тизер",
  "сложная": "сложная",
  "практика": "практика",
  "дуэль": "дуэль",
  "миф": "миф или наука",
};

export function isBoss(b?: Book): boolean {
  return !!b && b.tag === "сложная";
}
export function gainSeen(b?: Book): number { return isBoss(b) ? 8 : 5; }
export function gainOpen(b?: Book): number { return isBoss(b) ? 5 : 3; }
export function gainTry(b?: Book): number { return isBoss(b) ? 8 : 5; }
export function gainOwn(b?: Book): number { return isBoss(b) ? 8 : 5; }
export function gainEp(b?: Book): number { return isBoss(b) ? 40 : 25; }
export function gainQuiz(b: Book | undefined, ok: boolean): number {
  return ok ? (isBoss(b) ? 16 : 10) : (isBoss(b) ? 4 : 2);
}
export function gainPartial(b?: Book): number {
  return Math.round((gainQuiz(b, true) + gainQuiz(b, false)) / 2);
}
export function scoreMulti(b: Book | undefined, rights: number, total: number): { ok: boolean; xp: number } {
  if (rights >= total) return { ok: true, xp: gainQuiz(b, true) };
  if (rights <= 0) return { ok: false, xp: gainQuiz(b, false) };
  return { ok: false, xp: gainPartial(b) };
}
export function focusSeconds(b?: Book): number { return isBoss(b) ? 140 : 90; }

export function soonPitch(b: Book): string {
  if (b.tag === "тизер" || (b.kind === "fic" && !b.tag)) {
    return "Когда дойдём до неё, будет короткий тизер: настроение, темы и вопросы, с которыми открывать книгу. Без пересказа сюжета.";
  }
  if (b.tag === "сложная") return "Колода будет длиннее и труднее: словарь простыми словами, сценарии, где легко промахнуться в чтении. XP за неё выше.";
  if (b.tag === "практика") return "В колоде будут в основном короткие упражнения «попробуй сейчас», а не длинная теория.";
  if (b.tag === "дуэль") return "Колода будет из коротких ходов: найти уловку или шаблон в чужой мысли и выбрать ответ, который на это не ведётся.";
  if (b.tag === "миф") return "В колоде будут карточки «миф или наука?»: где у книги есть опора в исследованиях, а где идея красивая, но неподтверждённая.";
  return "Здесь появится колода: несколько коротких эпизодов с крючками, мыслями, примерами и проверками.";
}
