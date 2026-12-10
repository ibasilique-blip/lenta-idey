import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FocusEvent } from "react";
import { useGrokTheme } from "./theme";
import {
  BONUS_PER_DAY,
  LONG_AT,
  QUESTIONS,
  THEMES,
  activeQuestionId,
  answeredCount,
  dailyPending,
  daysBetween,
  formatCountdown,
  formatRuDate,
  gainFor,
  msUntilMidnight,
  nextBonusId,
  pickRevisit,
  pluralRu,
  questionById,
  revisitLead,
  shownSqStreak,
  standing,
  themeById,
  type SideQuestState,
} from "./sidequest";

const INK = "#2A1E05";
const GOLD = "#D1A038";

function useReduceMotion(): boolean {
  const [on, setOn] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = () => setOn(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return on;
}

export function UnlockCountdown(p: { prefix: string; style?: CSSProperties }) {
  const [ms, setMs] = useState(() => msUntilMidnight());
  useEffect(() => {
    const id = window.setInterval(() => setMs(msUntilMidnight()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span style={p.style}>{p.prefix + formatCountdown(ms)}</span>;
}

function autoGrow(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  const h = Math.min(el.scrollHeight + 2, 280);
  el.style.height = h + "px";
  el.style.overflowY = el.scrollHeight > 280 ? "auto" : "hidden";
}

function keepInView(el: HTMLElement) {
  const run = () => { try { el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { /* ignore */ } };
  window.setTimeout(run, 150);
  window.setTimeout(run, 500);
}

function ThinkTimer(p: { reduce: boolean; onEnd: () => void }) {
  const th = useGrokTheme();
  const [left, setLeft] = useState(60);
  const ended = useRef(false);
  const onEnd = useRef(p.onEnd);
  onEnd.current = p.onEnd;
  useEffect(() => {
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const remain = Math.max(0, 60 - (Date.now() - t0) / 1000);
      setLeft(remain);
      if (remain <= 0 && !ended.current) { ended.current = true; onEnd.current(); }
    }, 200);
    return () => window.clearInterval(id);
  }, []);
  const secs = Math.ceil(left);
  return (
    <div aria-live="off">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 800, color: secs <= 10 ? th.text.warning : th.text.secondary }}>Ответь не думая</span>
        <span style={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{secs}</span>
      </div>
      {p.reduce ? null : (
        <div style={{ height: 10, borderRadius: 99, background: th.fill.secondary, overflow: "hidden" }}>
          <div style={{ height: "100%", width: (left / 60) * 100 + "%", background: secs <= 10 ? "#F2A31B" : GOLD, borderRadius: 99, transition: "none" }} />
        </div>
      )}
      {secs <= 0 ? <div style={{ marginTop: 8, fontSize: 14, fontWeight: 700 }}>Время вышло. Отправь как есть — или допиши.</div> : null}
    </div>
  );
}

function AnswerBox(p: {
  qid: string;
  onAnswer: (id: string, text: string, pick: string | undefined, fast: boolean) => void;
}) {
  const th = useGrokTheme();
  const reduce = useReduceMotion();
  const q = questionById(p.qid);
  const [text, setText] = useState("");
  const [pick, setPick] = useState<string | undefined>(undefined);
  const [scale, setScale] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [usedFast, setUsedFast] = useState(false);
  const [sent, setSent] = useState(false);
  const onEnd = useRef(() => {});
  onEnd.current = () => { /* таймер просто останавливается на нуле, ответ не уходит сам */ };
  if (!q) return null;
  const options = q.options || ["Да", "Нет", "Зависит"];
  const chosen = q.kind === "scale" ? (scale === null ? undefined : String(scale)) : q.kind === "pick" ? pick : undefined;
  const ready = q.kind === "text" ? !!text.trim() : !!chosen;
  const xp = gainFor(text);
  const stacked = options.some((o) => o.length > 12);
  const fieldStyle: CSSProperties = {
    display: "block", width: "100%", boxSizing: "border-box", minHeight: 90,
    border: "2px solid " + th.border.strong, borderRadius: 16, padding: "14px 16px",
    background: th.bg.base, color: th.text.primary, fontSize: 17, lineHeight: "24px",
    resize: "none", overflow: "hidden", WebkitUserSelect: "text", userSelect: "text",
  };
  const why = (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Почему? Можно пропустить</div>
      <textarea className="kl-area" rows={3} value={text} maxLength={500} placeholder="Как есть, в несколько строк"
        aria-label="Почему"
        ref={(el: HTMLTextAreaElement | null) => { if (el) autoGrow(el); }}
        onChange={(e: ChangeEvent<HTMLTextAreaElement>) => { setText(e.target.value); autoGrow(e.target); }}
        onFocus={(e: FocusEvent<HTMLTextAreaElement>) => keepInView(e.target)}
        style={fieldStyle} />
    </div>
  );
  return (
    <div>
      {!running ? (
        <button className="kl-btn" type="button" onClick={() => { setRunning(true); setUsedFast(true); }}
          style={{ border: "1.5px solid " + th.border.strong, background: "transparent", color: th.text.primary, borderRadius: 14, padding: "12px 14px", fontSize: 15, fontWeight: 700, width: "100%" }}>
          Ответь не думая · 60 с
        </button>
      ) : (
        <div>
          <ThinkTimer reduce={reduce} onEnd={() => onEnd.current()} />
          <button className="kl-btn" type="button" onClick={() => setRunning(false)} style={{ marginTop: 8, border: "none", background: "transparent", color: th.text.secondary, fontSize: 14, fontWeight: 700, padding: "6px 0" }}>Хватит таймера</button>
        </div>
      )}

      {q.kind === "text" ? (
        <textarea className="kl-area" rows={4} value={text} maxLength={500} placeholder="Как есть, можно в несколько строк"
          aria-label="Твой ответ"
          ref={(el: HTMLTextAreaElement | null) => { if (el) autoGrow(el); }}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => { setText(e.target.value); autoGrow(e.target); }}
          onFocus={(e: FocusEvent<HTMLTextAreaElement>) => keepInView(e.target)}
          style={{ ...fieldStyle, marginTop: 14 }} />
      ) : null}

      {q.kind === "pick" ? (
        <div style={{ display: stacked ? "grid" : "flex", gap: 8, marginTop: 14 }}>
          {options.map((o) => {
            const on = pick === o;
            return (
              <button key={o} type="button" className="kl-btn" onClick={() => setPick(o)}
                style={{ flex: 1, minHeight: 48, border: "none", borderRadius: 16, padding: "14px 10px", fontSize: 17, fontWeight: 800, background: on ? th.fill.primary : th.fill.secondary, color: on ? th.text.onPrimary : th.text.primary }}>
                {o}
              </button>
            );
          })}
        </div>
      ) : null}

      {q.kind === "scale" ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ textAlign: "center", fontSize: 42, fontWeight: 800, lineHeight: "46px" }} aria-hidden="true">{scale === null ? "—" : scale}</div>
          <input className="kl-range" type="range" min={1} max={10} step={1} value={scale ?? 5}
            aria-label="Оценка от 1 до 10" aria-valuemin={1} aria-valuemax={10} aria-valuenow={scale ?? undefined}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setScale(Number(e.target.value))}
            onPointerDown={() => setScale((v) => (v === null ? 5 : v))} />
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13, color: th.text.secondary, marginTop: 2 }}>
            <span>1 · {q.lo || "мало"}</span>
            <span style={{ textAlign: "right" }}>10 · {q.hi || "много"}</span>
          </div>
        </div>
      ) : null}

      {q.kind !== "text" && chosen ? why : null}

      <div style={{ marginTop: 8, fontSize: 13, color: th.text.secondary, minHeight: 18 }}>
        {text.trim().length > LONG_AT ? "Развёрнутый ответ · ещё +10 XP" : "За ответ +15 XP. Длиннее " + LONG_AT + " знаков — ещё +10."}
      </div>
      <button className="kl-btn" type="button" disabled={!ready || sent} onClick={() => { setSent(true); p.onAnswer(p.qid, text.trim(), chosen, usedFast); }}
        style={{ display: "block", width: "100%", marginTop: 8, border: "none", borderRadius: 16, padding: "16px 16px", fontWeight: 800, fontSize: 18, background: th.fill.primary, color: th.text.onPrimary, opacity: !ready || sent ? 0.4 : 1 }}>
        {sent ? "Записано" : "Записать · +" + (ready ? xp : 15)}
      </button>
    </div>
  );
}

function RevisitCard(p: { sq: SideQuestState; today: string; onRevisit: (id: string, same: boolean, text: string) => void }) {
  const th = useGrokTheme();
  const id = pickRevisit(p.sq, p.today);
  const [no, setNo] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  if (!id) return null;
  const a = p.sq.answers[id];
  const q = questionById(id);
  if (!a || !q) return null;
  const stood = standing(a);
  const days = daysBetween(stood.at, p.today);
  const theme = themeById(q.theme);
  const fieldStyle: CSSProperties = {
    display: "block", width: "100%", boxSizing: "border-box", minHeight: 90,
    border: "2px solid " + th.border.strong, borderRadius: 16, padding: "14px 16px",
    background: th.bg.base, color: th.text.primary, fontSize: 17, lineHeight: "24px",
    resize: "none", overflow: "hidden",
  };
  return (
    <div style={{ marginTop: 14, background: th.bg.subtle, border: "1px solid " + th.border.default, borderRadius: 22, padding: "16px 16px 14px" }}>
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: th.text.secondary }}>{(theme ? theme.emoji + " " + theme.name : "Вопрос") + " · сверка"}</div>
      <div style={{ fontSize: 15, color: th.text.secondary, marginTop: 8, lineHeight: "21px" }}>{q.text}</div>
      <div style={{ fontSize: 17, fontWeight: 700, lineHeight: "24px", marginTop: 12 }}>{revisitLead(days)}</div>
      <div style={{ fontSize: 17, lineHeight: "24px", marginTop: 6, whiteSpace: "pre-wrap" }}>{"«" + stood.body + "»"}</div>
      <div style={{ fontSize: 17, fontWeight: 800, marginTop: 12 }}>Думаешь так же?</div>
      {sent ? <div style={{ marginTop: 10, fontSize: 16, fontWeight: 700 }}>Записано в историю.</div> : no ? (
        <div style={{ marginTop: 12 }}>
          <textarea className="kl-area" rows={3} value={text} maxLength={500} placeholder="Что теперь думаешь иначе? Можно оставить пустым"
            aria-label="Новый ответ"
            ref={(el: HTMLTextAreaElement | null) => { if (el) autoGrow(el); }}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) => { setText(e.target.value); autoGrow(e.target); }}
            onFocus={(e: FocusEvent<HTMLTextAreaElement>) => keepInView(e.target)}
            style={fieldStyle} />
          <button className="kl-btn" type="button" onClick={() => { setSent(true); p.onRevisit(id, false, text.trim()); }}
            style={{ width: "100%", marginTop: 10, border: "none", borderRadius: 16, padding: "14px 16px", fontWeight: 800, fontSize: 17, background: th.fill.primary, color: th.text.onPrimary }}>
            Сохранить новый ответ
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="kl-btn" type="button" onClick={() => { setSent(true); p.onRevisit(id, true, ""); }}
            style={{ flex: 1, minHeight: 48, border: "none", borderRadius: 16, padding: "14px 10px", fontSize: 17, fontWeight: 800, background: th.fill.primary, color: th.text.onPrimary }}>Да</button>
          <button className="kl-btn" type="button" onClick={() => setNo(true)}
            style={{ flex: 1, minHeight: 48, border: "1.5px solid " + th.border.strong, borderRadius: 16, padding: "14px 10px", fontSize: 17, fontWeight: 800, background: "transparent", color: th.text.primary }}>Уже нет</button>
        </div>
      )}
    </div>
  );
}

function Badges(p: { sq: SideQuestState }) {
  const th = useGrokTheme();
  return (
    <div aria-label={"Значки " + p.sq.badges.length + " из " + THEMES.length} style={{ display: "flex", gap: 6, overflowX: "auto", marginTop: 12, paddingBottom: 2 }}>
      {THEMES.map((t) => {
        const on = p.sq.badges.indexOf(t.id) >= 0;
        return (
          <span key={t.id} title={on ? "Значок: " + t.name : t.name} style={{ flex: "none", opacity: on ? 1 : 0.38, background: on ? "#FFD166" : th.fill.secondary, color: on ? INK : th.text.secondary, borderRadius: 99, padding: "6px 10px", fontSize: 13, fontWeight: 800 }}>
            {t.emoji + (on ? " " + t.name : "")}
          </span>
        );
      })}
    </div>
  );
}

export function SideQuestScreen(p: {
  mode: "quest" | "journal";
  sq: SideQuestState;
  today: string;
  onBack: () => void;
  onJournal: () => void;
  onAnswer: (id: string, text: string, pick: string | undefined, fast: boolean) => void;
  onBonus: () => void;
  onRevisit: (id: string, same: boolean, text: string) => void;
}) {
  const th = useGrokTheme();
  const qid = activeQuestionId(p.sq);
  useEffect(() => { window.scrollTo(0, 0); }, [p.mode, qid]);
  const wrap: CSSProperties = { maxWidth: 480, margin: "0 auto", padding: "14px 14px 28px", fontFamily: th.font.family, color: th.text.primary, boxSizing: "border-box" };
  const quiet: CSSProperties = { border: "none", background: th.fill.secondary, color: th.text.primary, borderRadius: 999, padding: "10px 16px", fontSize: 15, fontWeight: 600 };
  const streak = shownSqStreak(p.sq, p.today);
  const n = answeredCount(p.sq);
  const allDone = n >= QUESTIONS.length;

  if (p.mode === "journal") {
    const groups = THEMES.map((t) => {
      const items = QUESTIONS.filter((q) => q.theme === t.id && p.sq.answers[q.id]);
      return { t, items };
    }).filter((g) => g.items.length > 0);
    return (
      <div style={wrap}>
        <button className="kl-btn" type="button" onClick={p.onBack} style={quiet}>‹ К вопросу</button>
        <div style={{ fontSize: 30, lineHeight: "34px", fontWeight: 800, letterSpacing: "-0.02em", marginTop: 14 }}>Мои ответы</div>
        <div style={{ fontSize: 15, color: th.text.secondary, marginTop: 4 }}>{n + " " + pluralRu(n, ["ответ", "ответа", "ответов"]) + " · по мотивам книги Добелли"}</div>
        {groups.length === 0 ? (
          <div style={{ marginTop: 18, background: th.bg.subtle, border: "1px dashed " + th.border.strong, borderRadius: 20, padding: 18, fontSize: 16, lineHeight: "23px" }}>
            Пока пусто. Ответ на вопрос дня появится здесь.
          </div>
        ) : groups.map(({ t, items }) => {
          const total = QUESTIONS.filter((q) => q.theme === t.id).length;
          const badge = p.sq.badges.indexOf(t.id) >= 0;
          return (
            <section key={t.id} style={{ marginTop: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{t.emoji + " " + t.name}</div>
                <div style={{ fontSize: 13, color: th.text.secondary, fontWeight: 700 }}>{items.length + " из " + total + (badge ? " · значок" : "")}</div>
              </div>
              <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
                {items.map((q) => {
                  const a = p.sq.answers[q.id];
                  const body = [a.pick, a.text.trim()].filter(Boolean).join(" — ");
                  return (
                    <article key={q.id} style={{ background: th.bg.subtle, border: "1px solid " + th.border.default, borderRadius: 18, padding: "14px 14px 12px" }}>
                      <div style={{ fontSize: 13, color: th.text.tertiary, fontWeight: 700 }}>{formatRuDate(a.at) + (a.fast ? " · не думая" : "")}</div>
                      <div style={{ fontSize: 15, lineHeight: "21px", color: th.text.secondary, marginTop: 6 }}>{q.text}</div>
                      <div style={{ fontSize: 17, lineHeight: "24px", fontWeight: 700, marginTop: 8, whiteSpace: "pre-wrap" }}>{body || "…"}</div>
                      {(a.history || []).length > 0 ? (
                        <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
                          {a.history.map((h, i) => (
                            <div key={h.at + ":" + i} style={{ fontSize: 14, lineHeight: "20px", color: th.text.secondary }}>
                              {formatRuDate(h.at) + " · " + (h.same ? "всё ещё так" : h.text.trim() ? "уже иначе: «" + h.text.trim() + "»" : "уже иначе")}
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  const active = qid ? questionById(qid) : undefined;
  const theme = active ? themeById(active.theme) : undefined;
  const isDaily = !!active && active.id === p.sq.dailyId;
  const bonusLeft = BONUS_PER_DAY - p.sq.bonusIds.length;
  const canBonus = !qid && nextBonusId(p.sq) !== null;
  const todayAnswer = p.sq.dailyId && p.sq.answers[p.sq.dailyId] && p.sq.answers[p.sq.dailyId].at === p.today ? p.sq.answers[p.sq.dailyId] : undefined;

  return (
    <div style={wrap}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <button className="kl-btn" type="button" onClick={p.onBack} style={quiet}>‹ Назад</button>
        <button className="kl-btn" type="button" onClick={p.onJournal} style={quiet}>Мои ответы</button>
      </div>

      <div style={{ marginTop: 16, borderRadius: 26, background: GOLD, color: INK, padding: "20px 18px 16px" }}>
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase" }}>По мотивам книги Добелли</div>
        <div style={{ fontSize: 28, lineHeight: "32px", fontWeight: 800, marginTop: 6 }}>Вопросы о себе</div>
        <div style={{ fontSize: 15, lineHeight: "21px", marginTop: 8 }}>Один вопрос в день и ещё два, если захочется. Не цитаты — свои вопросы в том же духе.</div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <span style={{ background: "rgba(42,30,5,0.12)", borderRadius: 99, padding: "6px 12px", fontSize: 14, fontWeight: 800 }}>{"Серия " + streak + " " + pluralRu(streak, ["день", "дня", "дней"])}</span>
          <span style={{ background: "rgba(42,30,5,0.12)", borderRadius: 99, padding: "6px 12px", fontSize: 14, fontWeight: 800 }}>{n + " из " + QUESTIONS.length}</span>
        </div>
      </div>

      {active && theme ? (
        <div style={{ marginTop: 14, background: th.bg.subtle, border: "1px solid " + th.border.default, borderRadius: 22, padding: "16px 16px 14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: th.text.secondary }}>{theme.emoji + " " + theme.name}</div>
            <div style={{ fontSize: 12, fontWeight: 800, color: INK, background: "#FFD166", borderRadius: 99, padding: "4px 8px" }}>{isDaily ? "вопрос дня" : "ещё один"}</div>
          </div>
          <div style={{ fontSize: 22, lineHeight: "30px", fontWeight: 800, marginTop: 12 }}>{active.text}</div>
          <div style={{ marginTop: 16 }}>
            <AnswerBox key={active.id} qid={active.id} onAnswer={p.onAnswer} />
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 14 }}>
          {todayAnswer ? (
            <div style={{ background: th.bg.subtle, border: "1px solid " + th.border.default, borderRadius: 22, padding: "16px 16px 14px" }}>
              <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: ".08em", textTransform: "uppercase", color: th.text.secondary }}>Вопрос дня отвечен</div>
              <div style={{ fontSize: 16, lineHeight: "23px", marginTop: 8 }}>{questionById(p.sq.dailyId)?.text}</div>
              <div style={{ fontSize: 17, fontWeight: 700, lineHeight: "24px", marginTop: 8, whiteSpace: "pre-wrap" }}>{"«" + standing(todayAnswer).body + "»"}</div>
              {allDone ? <div style={{ marginTop: 10, fontSize: 14, lineHeight: "20px" }}>Это был последний новый вопрос. Дальше иногда будут возвращаться старые ответы.</div> : null}
            </div>
          ) : allDone ? (
            <div style={{ background: th.fill.accentSubtle, borderRadius: 22, padding: 16, fontSize: 16, lineHeight: "23px", fontWeight: 700 }}>
              Все {QUESTIONS.length} вопросов отвечены. Старые ответы иногда возвращаются: спросим, думаешь ли ты так же.
            </div>
          ) : null}

          {canBonus ? (
            <button className="kl-btn" type="button" onClick={p.onBonus}
              style={{ width: "100%", marginTop: 12, border: "none", borderRadius: 18, padding: "16px 16px", fontSize: 18, fontWeight: 800, background: th.fill.primary, color: th.text.onPrimary }}>
              {"Ещё один · осталось " + bonusLeft}
            </button>
          ) : null}

          {!dailyPending(p.sq) ? <RevisitCard sq={p.sq} today={p.today} onRevisit={p.onRevisit} /> : null}
        </div>
      )}

      {!allDone ? (
        <div style={{ marginTop: 16, textAlign: "center", fontSize: 14, color: th.text.secondary, fontWeight: 700 }}>
          {canBonus || qid ? (
            <UnlockCountdown prefix="Следующий вопрос дня через " />
          ) : (
            <UnlockCountdown prefix="На сегодня всё. Новый вопрос через " />
          )}
        </div>
      ) : null}

      <Badges sq={p.sq} />

      <div style={{ marginTop: 18, fontSize: 13, lineHeight: "19px", color: th.text.tertiary, textAlign: "center" }}>
        Вопросы написаны по мотивам книги Рольфа Добелли «Кто ты, когда никто не смотрит?». Это не цитаты.
      </div>
    </div>
  );
}
