// Вопросы о себе — побочный квест по мотивам книги Рольфа Добелли
// «Кто ты, когда никто не смотрит?». Это не цитаты и не пересказ:
// свои короткие формулировки в том же духе. Идентификаторы стабильны:
// по ним лежат ответы в прогрессе, их нельзя переименовывать.

export type QKind = "text" | "pick" | "scale";

export interface Question {
  id: string;
  theme: string;
  text: string;
  kind: QKind;
  options?: string[];
  lo?: string;
  hi?: string;
}

export interface Theme {
  id: string;
  emoji: string;
  name: string;
}

export const THEMES: Theme[] = [
  { id: "values", emoji: "🧭", name: "Ценности" },
  { id: "money", emoji: "💰", name: "Деньги" },
  { id: "people", emoji: "💬", name: "Отношения" },
  { id: "time", emoji: "⏳", name: "Время" },
  { id: "fear", emoji: "🌪", name: "Страхи" },
  { id: "work", emoji: "🔨", name: "Работа" },
  { id: "sense", emoji: "🕯", name: "Смерть и смысл" },
  { id: "honest", emoji: "🪞", name: "Честность с собой" },
];

const YES = ["Да", "Нет", "Зависит"];

export const QUESTIONS: Question[] = [
  { id: "v1", theme: "values", kind: "text", text: "Если убрать чужие «надо», что в твоей жизни останется по-настоящему твоим?" },
  { id: "v2", theme: "values", kind: "pick", options: YES, text: "Ты защищаешь свои ценности — или удобную картинку себя?" },
  { id: "v3", theme: "values", kind: "scale", lo: "чужая жизнь", hi: "точно моя", text: "Насколько обычная неделя похожа на жизнь, которую ты называешь своей?" },
  { id: "v4", theme: "values", kind: "text", text: "Какую похвалу ты принимаешь, хотя она про человека, которым ты не являешься?" },
  { id: "v5", theme: "values", kind: "pick", options: YES, text: "Есть принцип, который ты произносишь вслух и нарушаешь, когда никто не видит?" },
  { id: "v6", theme: "values", kind: "text", text: "От чего ты отказался бы, если бы это перестало нравиться людям, на которых ты равняешься?" },
  { id: "v7", theme: "values", kind: "scale", lo: "никак", hi: "заплачу чем угодно", text: "Насколько ты готов заплатить неудобством за то, что правда важно?" },
  { id: "v8", theme: "values", kind: "text", text: "Что ты защищаешь так горячо, что стоит спросить: это твоё или заимствованное?" },

  { id: "m1", theme: "money", kind: "text", text: "На что уходят деньги, о которых ты предпочитаешь не рассказывать?" },
  { id: "m2", theme: "money", kind: "pick", options: ["На жизнь, которую хочу", "На образ для других", "И туда, и туда"], text: "Куда на самом деле смотрят твои покупки?" },
  { id: "m3", theme: "money", kind: "scale", lo: "почти не решают", hi: "решают почти всё", text: "Насколько деньги сейчас решают за тебя, где сказать «да»?" },
  { id: "m4", theme: "money", kind: "text", text: "Какую трату ты называешь мелочью, хотя она повторяется каждый месяц?" },
  { id: "m5", theme: "money", kind: "pick", options: YES, text: "Есть покупка, за которую тебе стыдно — и ты всё равно её повторяешь?" },
  { id: "m6", theme: "money", kind: "text", text: "Если доход на год станет вдвое меньше, от чего ты откажешься последним?" },
  { id: "m7", theme: "money", kind: "scale", lo: "смотрю в сторону", hi: "вижу всё", text: "Насколько честно ты смотришь на подписки, долги и «потом разберусь»?" },

  { id: "p1", theme: "people", kind: "text", text: "Перед кем ты играешь версию себя, которую наедине не выносишь?" },
  { id: "p2", theme: "people", kind: "pick", options: YES, text: "В близких отношениях ты чаще подстраиваешься, чем просишь?" },
  { id: "p3", theme: "people", kind: "text", text: "Какой разговор ты откладываешь, потому что после него всё станет другим?" },
  { id: "p4", theme: "people", kind: "scale", lo: "почти никто", hi: "те, кто мне дорог", text: "Насколько рядом с тобой люди, которые тебе правда нравятся, а не «так вышло»?" },
  { id: "p5", theme: "people", kind: "pick", options: YES, text: "Есть человек, чьё мнение о тебе весит больше твоего?" },
  { id: "p6", theme: "people", kind: "text", text: "Где ты называешь заботой то, что на самом деле контроль?" },
  { id: "p7", theme: "people", kind: "text", text: "Кого ты держишь рядом из страха остаться одному, а не потому что тебе с ним хорошо?" },
  { id: "p8", theme: "people", kind: "scale", lo: "опасно", hi: "можно прямо", text: "Насколько рядом с тобой можно сказать правду и не быть за это наказанным?" },

  { id: "t1", theme: "time", kind: "text", text: "Куда ушла последняя неделя, если вычеркнуть чужие срочности?" },
  { id: "t2", theme: "time", kind: "pick", options: YES, text: "Ты откладываешь свою жизнь на «когда станет посвободнее»?" },
  { id: "t3", theme: "time", kind: "scale", lo: "мимо", hi: "один в один", text: "Насколько календарь совпадает с тем, что ты называешь важным?" },
  { id: "t4", theme: "time", kind: "text", text: "Какое «потом» ты повторяешь уже больше года?" },
  { id: "t5", theme: "time", kind: "text", text: "Чем ты занят, когда никто не ждёт отчёта — и тебя это устраивает?" },
  { id: "t6", theme: "time", kind: "pick", options: YES, text: "Ты путаешь занятость с тем, что правда важно?" },
  { id: "t7", theme: "time", kind: "scale", lo: "почти ничего", hi: "почти всё", text: "Сколько твоего дня ты выбираешь сам?" },
  { id: "t8", theme: "time", kind: "text", text: "Куда на самом деле ушёл бы свободный час без телефона — не «по-хорошему», а по правде?" },

  { id: "f1", theme: "fear", kind: "text", text: "Какой страх ты маскируешь под слово «здравый смысл»?" },
  { id: "f2", theme: "fear", kind: "pick", options: ["Страх провала", "Страх, что получится", "Оба сразу"], text: "Что держит сильнее — страх провала или страх, что получится?" },
  { id: "f3", theme: "fear", kind: "text", text: "Чего ты не пробуешь, потому что уже представил, как над тобой смеются?" },
  { id: "f4", theme: "fear", kind: "scale", lo: "чтобы не пожалеть", hi: "чтобы не разочаровать", text: "Насколько ты живёшь так, чтобы не разочаровать, а не так, чтобы не пожалеть?" },
  { id: "f5", theme: "fear", kind: "text", text: "Какая мысль о себе кажется опасной, если произнести её вслух?" },
  { id: "f6", theme: "fear", kind: "pick", options: YES, text: "Есть страх, который уже не про угрозу, а просто привычка?" },
  { id: "f7", theme: "fear", kind: "scale", lo: "лучше не буду", hi: "готов выглядеть нелепо", text: "Насколько ты готов выглядеть нелепо ради того, что тебе важно?" },

  { id: "w1", theme: "work", kind: "text", text: "Эта работа кормит жизнь, которую ты хочешь, или картинку, которую не стыдно показать?" },
  { id: "w2", theme: "work", kind: "pick", options: YES, text: "Если убрать статус и чужие ожидания, ты остался бы на этой работе?" },
  { id: "w3", theme: "work", kind: "text", text: "Какую часть дел ты делаешь только чтобы не объясняться?" },
  { id: "w4", theme: "work", kind: "scale", lo: "почти не использует", hi: "как раз туда", text: "Насколько работа использует то, что в тебе живое?" },
  { id: "w5", theme: "work", kind: "text", text: "Где ты называешь выгорание ответственностью?" },
  { id: "w6", theme: "work", kind: "pick", options: YES, text: "Ты берёшь задачи, которым внутри уже сказал «нет»?" },
  { id: "w7", theme: "work", kind: "text", text: "Что бы ты перестал делать на работе, если бы результат видел только ты?" },

  { id: "s1", theme: "sense", kind: "text", text: "Если бы впереди был один обычный год без подвигов — что ты перестал бы откладывать?" },
  { id: "s2", theme: "sense", kind: "pick", options: YES, text: "Ты живёшь так, будто время никуда не денется?" },
  { id: "s3", theme: "sense", kind: "text", text: "О чём пожалеешь вероятнее: о сделанном или о том, к чему так и не притронулся?" },
  { id: "s4", theme: "sense", kind: "scale", lo: "никакого", hi: "ещё как", text: "Насколько то, чем занят этот месяц, будет иметь для тебя значение через десять лет?" },
  { id: "s5", theme: "sense", kind: "text", text: "Какую историю о своей жизни ты всё ещё рассказываешь, хотя она уже не твоя?" },
  { id: "s6", theme: "sense", kind: "pick", options: YES, text: "Есть дело, которое ты называешь смыслом и при этом не даёшь ему ни часа?" },
  { id: "s7", theme: "sense", kind: "text", text: "Какой год ты счёл бы прожитым зря — без красивых формулировок?" },
  { id: "s8", theme: "sense", kind: "scale", lo: "всё ещё готовлюсь", hi: "уже живу", text: "Насколько ты уже живёшь, а не готовишься когда-нибудь начать?" },

  { id: "h1", theme: "honest", kind: "text", text: "В чём ты врёшь себе так гладко, что сам этому веришь?" },
  { id: "h2", theme: "honest", kind: "pick", options: YES, text: "Твой оптимизм иногда просто отказ смотреть?" },
  { id: "h3", theme: "honest", kind: "text", text: "Какой факт о себе ты обходишь шуткой?" },
  { id: "h4", theme: "honest", kind: "scale", lo: "сразу отворачиваюсь", hi: "могу побыть с ним", text: "Насколько ты выдерживаешь свой ответ, если он тебе не нравится?" },
  { id: "h5", theme: "honest", kind: "text", text: "Где ты ждёшь, что тебя поймут, хотя сам себе ещё не сказал правду?" },
  { id: "h6", theme: "honest", kind: "pick", options: YES, text: "Ты называешь «я такой» то, что на самом деле «мне так удобнее»?" },
  { id: "h7", theme: "honest", kind: "text", text: "Что ты о себе знаешь и почти никогда не говоришь вслух — даже себе?" },
  { id: "h8", theme: "honest", kind: "scale", lo: "не узнал бы", hi: "узнал бы сразу", text: "Насколько сегодняшний ты узнал бы себя, если бы зрителей не было совсем?" },
];

export const ANSWER_XP = 15;
export const LONG_XP = 10;
export const THEME_BADGE_XP = 20;
export const BONUS_PER_DAY = 2;
export const LONG_AT = 80;

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

export function questionById(id: string): Question | undefined {
  return BY_ID.get(id);
}

export function themeById(id: string): Theme | undefined {
  return THEMES.find((t) => t.id === id);
}

export function pluralRu(n: number, f: [string, string, string]): string {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return f[2];
  if (b > 1 && b < 5) return f[1];
  if (b === 1) return f[0];
  return f[2];
}

export interface SqHist {
  at: string;
  same: boolean;
  text: string;
}

export interface SqAnswer {
  at: string;
  text: string;
  pick?: string;
  fast?: boolean;
  xp: number;
  history: SqHist[];
}

export interface SideQuestState {
  answers: Record<string, SqAnswer>;
  day: string;
  dailyId: string;
  bonusIds: string[];
  streak: number;
  last: string;
  badges: string[];
  revisitDay: string;
  revisitId: string;
}

export function emptySq(): SideQuestState {
  return { answers: {}, day: "", dailyId: "", bonusIds: [], streak: 0, last: "", badges: [], revisitDay: "", revisitId: "" };
}

function cleanHist(raw: unknown): SqHist[] {
  if (!Array.isArray(raw)) return [];
  const out: SqHist[] = [];
  for (const h of raw) {
    if (!h || typeof h !== "object") continue;
    const x = h as Partial<SqHist>;
    if (typeof x.at !== "string" || typeof x.same !== "boolean" || typeof x.text !== "string") continue;
    out.push({ at: x.at, same: x.same, text: x.text.slice(0, 500) });
  }
  return out.slice(-12);
}

export function normSq(raw: unknown): SideQuestState {
  const base = emptySq();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const o = raw as Partial<SideQuestState>;
  const answers: Record<string, SqAnswer> = {};
  if (o.answers && typeof o.answers === "object" && !Array.isArray(o.answers)) {
    for (const [id, v] of Object.entries(o.answers)) {
      if (!v || typeof v !== "object") continue;
      const a = v as Partial<SqAnswer>;
      if (typeof a.at !== "string" || typeof a.text !== "string") continue;
      answers[id] = {
        at: a.at,
        text: a.text.slice(0, 500),
        pick: typeof a.pick === "string" ? a.pick.slice(0, 80) : undefined,
        fast: !!a.fast,
        xp: typeof a.xp === "number" && a.xp > 0 ? a.xp : 0,
        history: cleanHist(a.history),
      };
    }
  }
  return {
    answers,
    day: typeof o.day === "string" ? o.day : "",
    dailyId: typeof o.dailyId === "string" ? o.dailyId : "",
    bonusIds: Array.isArray(o.bonusIds) ? o.bonusIds.filter((x): x is string => typeof x === "string").slice(0, BONUS_PER_DAY) : [],
    streak: typeof o.streak === "number" && o.streak > 0 ? Math.floor(o.streak) : 0,
    last: typeof o.last === "string" ? o.last : "",
    badges: Array.isArray(o.badges) ? o.badges.filter((x): x is string => typeof x === "string" && THEMES.some((t) => t.id === x)) : [],
    revisitDay: typeof o.revisitDay === "string" ? o.revisitDay : "",
    revisitId: typeof o.revisitId === "string" ? o.revisitId : "",
  };
}

export function shiftDay(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y || 1970, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + delta);
  return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
}

export function daysBetween(from: string, to: string): number {
  const pa = from.split("-").map(Number);
  const pb = to.split("-").map(Number);
  const a = new Date(pa[0] || 1970, (pa[1] || 1) - 1, pa[2] || 1).getTime();
  const b = new Date(pb[0] || 1970, (pb[1] || 1) - 1, pb[2] || 1).getTime();
  return Math.round((b - a) / 86400000);
}

export function shownSqStreak(sq: SideQuestState, today: string): number {
  if (!sq.last) return 0;
  if (sq.last === today || sq.last === shiftDay(today, -1)) return sq.streak;
  return 0;
}

export function bumpSqStreak(sq: SideQuestState, today: string): SideQuestState {
  if (sq.last === today) return sq;
  const streak = sq.last === shiftDay(today, -1) ? sq.streak + 1 : 1;
  return { ...sq, streak, last: today };
}

export function gainFor(text: string): number {
  return ANSWER_XP + (text.trim().length > LONG_AT ? LONG_XP : 0);
}

export function withDaily(sq: SideQuestState, today: string): SideQuestState {
  const known = (id: string) => BY_ID.has(id);
  if (sq.day === today && (sq.dailyId === "" || known(sq.dailyId))) {
    const bonusIds = sq.bonusIds.filter(known).slice(0, BONUS_PER_DAY);
    if (bonusIds.length === sq.bonusIds.length && bonusIds.every((id, i) => id === sq.bonusIds[i])) return sq;
    return { ...sq, bonusIds };
  }
  const next = QUESTIONS.find((q) => !sq.answers[q.id]);
  return { ...sq, day: today, dailyId: next ? next.id : "", bonusIds: [] };
}

export function activeQuestionId(sq: SideQuestState): string | null {
  if (sq.dailyId && !sq.answers[sq.dailyId] && BY_ID.has(sq.dailyId)) return sq.dailyId;
  for (const id of sq.bonusIds) {
    if (!sq.answers[id] && BY_ID.has(id)) return id;
  }
  return null;
}

export function dailyPending(sq: SideQuestState): boolean {
  return !!sq.dailyId && !sq.answers[sq.dailyId] && BY_ID.has(sq.dailyId);
}

export function nextBonusId(sq: SideQuestState): string | null {
  if (sq.bonusIds.length >= BONUS_PER_DAY) return null;
  if (dailyPending(sq)) return null;
  const reserved = new Set([sq.dailyId, ...sq.bonusIds]);
  const q = QUESTIONS.find((item) => !sq.answers[item.id] && !reserved.has(item.id));
  return q ? q.id : null;
}

export function newlyCompletedThemes(answers: Record<string, SqAnswer>, badges: string[]): string[] {
  const have = new Set(badges);
  const out: string[] = [];
  for (const t of THEMES) {
    if (have.has(t.id)) continue;
    const qs = QUESTIONS.filter((q) => q.theme === t.id);
    if (qs.length > 0 && qs.every((q) => !!answers[q.id])) out.push(t.id);
  }
  return out;
}

export function standing(a: SqAnswer): { at: string; body: string } {
  const hist = a.history || [];
  for (let i = hist.length - 1; i >= 0; i--) {
    if (!hist[i].same && hist[i].text.trim()) return { at: hist[i].at, body: hist[i].text.trim() };
  }
  const bits = [a.pick, a.text.trim()].filter(Boolean);
  return { at: a.at, body: bits.join(" — ") || "…" };
}

export function pickRevisit(sq: SideQuestState, today: string): string | null {
  const ids: string[] = [];
  for (const q of QUESTIONS) {
    const a = sq.answers[q.id];
    if (!a) continue;
    if ((a.history || []).some((h) => daysBetween(h.at, today) >= 0 && daysBetween(h.at, today) < 7)) continue;
    if (daysBetween(standing(a).at, today) < 7) continue;
    ids.push(q.id);
  }
  if (!ids.length) return null;
  if (sq.revisitDay === today && sq.revisitId && ids.indexOf(sq.revisitId) >= 0) return sq.revisitId;
  ids.sort((a, b) => {
    const da = standing(sq.answers[a]).at;
    const db = standing(sq.answers[b]).at;
    return da < db ? -1 : da > db ? 1 : a < b ? -1 : 1;
  });
  return ids[0];
}

export function revisitLead(days: number): string {
  if (days >= 7 && days < 14) return "Неделю назад ты ответил:";
  return days + " " + pluralRu(days, ["день", "дня", "дней"]) + " назад ты ответил:";
}

const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

export function formatRuDate(iso: string, nowYear?: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d || m < 1 || m > 12) return iso;
  const year = nowYear ?? new Date().getFullYear();
  return d + " " + MONTHS[m - 1] + (y !== year ? " " + y : "");
}

export function msUntilMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return h + " ч " + m + " мин";
  if (m > 0) return m + " мин " + sec + " с";
  return sec + " с";
}

export function answeredCount(sq: SideQuestState): number {
  return QUESTIONS.reduce((n, q) => n + (sq.answers[q.id] ? 1 : 0), 0);
}

export function questShareLines(sq: SideQuestState, today: string): string[] {
  const n = answeredCount(sq);
  const st = shownSqStreak(sq, today);
  const lines = [
    "Вопросы о себе: отвечено " + n + " из " + QUESTIONS.length + ", серия квеста: " + st + " " + pluralRu(st, ["день", "дня", "дней"]),
  ];
  const recent = QUESTIONS.map((q) => ({ q, a: sq.answers[q.id] })).filter((x): x is { q: Question; a: SqAnswer } => !!x.a);
  recent.sort((x, y) => {
    if (x.a.at !== y.a.at) return x.a.at < y.a.at ? 1 : -1;
    const rx = x.q.id === sq.dailyId ? 0 : sq.bonusIds.indexOf(x.q.id) + 1;
    const ry = y.q.id === sq.dailyId ? 0 : sq.bonusIds.indexOf(y.q.id) + 1;
    return ry - rx;
  });
  const top = recent.slice(0, 3);
  if (top.length) {
    lines.push("Последние ответы:");
    for (const { q, a } of top) {
      const theme = themeById(q.theme);
      const body = standing(a).body.replace(/\s+/g, " ").slice(0, 160);
      const ask = q.text.length > 80 ? q.text.slice(0, 77) + "…" : q.text;
      lines.push("— (" + (theme ? theme.name : q.theme) + ") " + ask + " → " + body);
    }
  }
  return lines;
}

export function mergeSq(a: SideQuestState, b: SideQuestState, today: string): SideQuestState {
  const answers: Record<string, SqAnswer> = { ...b.answers };
  for (const id of Object.keys(a.answers)) {
    const A = a.answers[id];
    const B = answers[id];
    if (!B) { answers[id] = { ...A, history: A.history.slice() }; continue; }
    const first = A.at <= B.at ? A : B;
    const second = first === A ? B : A;
    const history = first.history.slice();
    const seen = new Set(history.map((h) => h.at + "|" + (h.same ? "1" : "0") + "|" + h.text));
    for (const h of second.history) {
      const k = h.at + "|" + (h.same ? "1" : "0") + "|" + h.text;
      if (!seen.has(k)) { history.push(h); seen.add(k); }
    }
    if ((second.text !== first.text || second.pick !== first.pick) && second.at !== first.at) {
      const k = second.at + "|0|" + second.text;
      if (!seen.has(k)) history.push({ at: second.at, same: false, text: second.text });
    }
    history.sort((x, y) => (x.at < y.at ? -1 : x.at > y.at ? 1 : 0));
    answers[id] = {
      at: first.at,
      text: first.text,
      pick: first.pick,
      fast: !!(first.fast || second.fast),
      xp: Math.max(A.xp, B.xp),
      history: history.slice(-12),
    };
  }
  const dayOf = (s: SideQuestState) => (s.day && s.day <= today ? s.day : "");
  const dayA = dayOf(a);
  const dayB = dayOf(b);
  const prefer = dayA > dayB ? a : dayB > dayA ? b : a;
  let bonusIds = prefer.bonusIds.slice(0, BONUS_PER_DAY);
  if (dayA && dayA === dayB) {
    const u = a.bonusIds.slice();
    for (const id of b.bonusIds) if (u.indexOf(id) < 0) u.push(id);
    bonusIds = u.slice(0, BONUS_PER_DAY);
  }
  const real = (d: string) => !!d && d <= today;
  let last = real(a.last) ? a.last : "";
  let streak = real(a.last) ? a.streak : 0;
  if (real(b.last) && b.last > last) { last = b.last; streak = b.streak; }
  else if (b.last === last && real(b.last)) streak = Math.max(streak, b.streak);
  const badges = a.badges.slice();
  for (const id of b.badges) if (badges.indexOf(id) < 0) badges.push(id);
  const revisitPrefer = (a.revisitDay || "") >= (b.revisitDay || "") ? a : b;
  return {
    answers,
    day: prefer.day && prefer.day <= today ? prefer.day : "",
    dailyId: prefer.day && prefer.day <= today ? prefer.dailyId : "",
    bonusIds,
    streak,
    last,
    badges,
    revisitDay: revisitPrefer.revisitDay && revisitPrefer.revisitDay <= today ? revisitPrefer.revisitDay : "",
    revisitId: revisitPrefer.revisitDay && revisitPrefer.revisitDay <= today ? revisitPrefer.revisitId : "",
  };
}
