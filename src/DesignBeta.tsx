import { useState, type CSSProperties } from "react";
import type { Book, Card } from "./model";
import { useGrokTheme } from "./theme";

export function BetaLabel() {
  return (
    <span style={{ display: "inline-block", background: "#FFD166", color: "#2A2118", borderRadius: 8,
      padding: "4px 8px", fontSize: 13, lineHeight: "16px", fontWeight: 800 }}>Бета</span>
  );
}

// Обложки для полки. Все иллюстрации встроены, чтобы упражнения работали без сети.
function CoverArt({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 104" width="100%" style={{ display: "block" }}>
      {id === "n50" ? (
        <g transform="translate(90 52)">
          {[-2, -1, 0, 1, 2].map((i) => (
            <path key={i} d="M-65 0 0-23 65 0 0 23Z" transform={`translate(0 ${i * 13})`}
              fill={i === 0 ? "#FF7852" : i === 2 ? "#F6F0E4" : "#CED9DC"} stroke="#34424B" strokeWidth="1.6" />
          ))}
          <path d="M0 3 28 13.5 0 24-28 13.5Z" fill="#34424B" transform="translate(0 13)" />
          <circle cx="0" cy="24" r="13" fill="#FF6841" />
        </g>
      ) : (
        <g transform="translate(90 52)" fill="none" stroke="#F6F0E4" strokeWidth="1.8">
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M-76 0 Q0 -84 76 0 Q0 84 -76 0Z" transform={`scale(1 ${1 - i * .09})`} />
          ))}
          <circle r="34" fill="#FF7650" stroke="none" />
          <circle r="17" fill="#111" stroke="none" />
          <circle cx="10" cy="-10" r="5.5" fill="#F6F0E4" stroke="none" />
        </g>
      )}
    </svg>
  );
}

interface ShelfProps {
  books: Book[];
  wanted: string[];
  stats: (b: Book) => { eps: number; total: number; seen: number; doneEps: number };
  onOpen: (b: Book) => void;
}

export function DesignShelf({ books, wanted, stats, onOpen }: ShelfProps) {
  const th = useGrokTheme();
  return (
    <section aria-labelledby="design-beta" style={{ marginTop: 20 }}>
      <h2 id="design-beta" style={{ display: "flex", alignItems: "center", gap: 9, margin: "0 0 12px", fontSize: 20, fontWeight: 800 }}>
        Дизайн <BetaLabel />
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
        {books.map((b) => {
          const { eps, total, seen, doneEps } = stats(b);
          const pct = Math.round(seen / total * 100);
          const marked = wanted.includes(b.id) && !seen;
          return (
            <button type="button" className="kl-btn" key={b.id} onClick={() => onOpen(b)}
              style={{ display: "flex", flexDirection: "column", textAlign: "left", alignItems: "stretch", minWidth: 0,
                color: b.ink, background: b.hue, border: "1px solid " + th.border.default, borderRadius: 18, padding: "14px 12px" }}>
              <span style={{ fontSize: "clamp(16px, 5.2vw, 22px)", lineHeight: 1.1, letterSpacing: "-.025em", fontWeight: 800, textWrap: "balance" }}>
                {b.title}
              </span>
              <span style={{ fontSize: "clamp(11px, 3.2vw, 13px)", lineHeight: 1.4, margin: "5px 0 10px" }}>{b.author}</span>
              <span style={{ marginTop: "auto" }}><CoverArt id={b.id} /></span>
              <span style={{ margin: "10px 0 6px", fontWeight: 700, fontSize: 12, display: "flex", gap: 4, alignItems: "center", justifyContent: "space-between" }}>
                <span>{doneEps === eps ? "Пройдено" : seen ? `${seen} из ${total}` : `${eps} эпизодов`}</span>
                {marked ? <span aria-label="Из «Хочу следующей»" role="img" style={{ color: "#FFD166" }}>★</span> : <span>{pct}%</span>}
              </span>
              <span style={{ display: "block", height: 4, borderRadius: 4, background: b.track }}>
                <span style={{ display: "block", width: pct + "%", height: "100%", borderRadius: 4, background: b.ink }} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function BookSources({ sources }: { sources: NonNullable<Book["sources"]> }) {
  const th = useGrokTheme();
  return (
    <details style={{ marginTop: 20, fontSize: 15, lineHeight: 1.45 }}>
      <summary style={{ cursor: "pointer", fontWeight: 700, padding: "12px 0" }}>Об издании и источниках</summary>
      <div style={{ color: th.text.secondary, marginBottom: 8 }}>Идеи автора пересказаны своими словами. Макеты и задания созданы для этой колоды.</div>
      {sources.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer"
          style={{ display: "block", padding: "10px 0", color: th.text.accent, textUnderlineOffset: 3 }}>{label} ↗</a>
      ))}
    </details>
  );
}

function Series({ changed, mono }: { changed: boolean; mono: boolean }) {
  const pointer = mono ? "#232625" : "#E84A20";
  return (
    <svg viewBox="0 0 312 126" width="100%" role="img" style={{ display: "block" }}
      aria-label={(changed ? "Квадратное радио и круглые часы." : "Радио и часы в одинаковых квадратных корпусах со скруглениями.") +
        (mono ? " Деления и указатели чёрные." : " На обоих тонкие деления и оранжевые указатели.")}>
      <g fill="#303736">
        <rect x="34" y="12" width="102" height="102" rx="14" />
        <rect x="176" y="12" width="102" height="102" rx={changed ? 51 : 14} />
      </g>
      <g fill="#EBE9DF">
        <rect x="34" y="9" width="102" height="102" rx="14" />
        <rect x="176" y="9" width="102" height="102" rx={changed ? 51 : 14} />
      </g>
      <g fill="#232625">
        {Array.from({ length: 128 }, (_, i) => <circle key={i} cx={47.5 + i % 16 * 5} cy={23 + Math.floor(i / 16) * 5} r="1.65" />)}
        {Array.from({ length: 21 }, (_, i) => <rect key={i} x={47 + i * 2.4} y={79} width={i % 5 ? .7 : 1.4} height={i % 5 ? 5 : 10} />)}
        <rect x="70" y="73" width="3" height="19" fill={pointer} />
        <circle cx="114" cy="83" r="11" /><path d="M114 74v5" stroke="#F9F4E9" strokeWidth="2" />
      </g>
      <g transform="translate(227 60)" stroke="#232625">
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={i % 5 ? "M0-41v4" : "M0-41v9"} strokeWidth={i % 5 ? .8 : 2} transform={`rotate(${i * 6})`} />
        ))}
        <path d="M-20-12 0 0 27-16" strokeWidth="4" fill="none" />
        <path d="M0-8v42" transform="rotate(-25)" stroke={pointer} strokeWidth="2" />
        <circle r="4" stroke="none" fill={pointer} />
      </g>
    </svg>
  );
}

function Figure({ hint }: { hint: boolean }) {
  return (
    <svg viewBox="0 0 312 126" width="100%" role="img" style={{ display: "block" }}
      aria-label={hint ? "В просвете буквы М видна стрелка вверх." : "Чёрная геометрическая буква М с фигурным вырезом внизу."}>
      <g transform="translate(90 17)">
        <path d="M0 92V0H39L66 27 93 0H132V92H76V70H97L66 39 35 70H56V92Z" fill="#161819" />
        {hint && <path d="M56 92V70H35L66 39 97 70H76V92Z" fill="#F45A32" />}
      </g>
    </svg>
  );
}

function Portal({ bare }: { bare: boolean }) {
  return (
    <svg viewBox="0 0 312 126" width="100%" role="img" style={{ display: "block" }}
      aria-label={bare ? "Тёмный прямоугольный проём на светлой стене." : "Тот же проём окружён рядами полос. Чем ближе к проёму, тем они уже."}>
      <path fill="#E4DFD6" d="M0 0H312V112H0Z" />
      <path fill="#AEC2C4" d="M0 112H312V126H0Z" />
      {!bare && Array.from({ length: 10 }, (_, i) => {
        const d = 49 * (0.78 ** i - 0.78 ** 10);
        return <path key={i} d={`M${134 - 2.25 * d} 112V${46 - d}H${178 + 2.25 * d}V112`}
          stroke="#24455B" strokeWidth={1 + d * 0.12} fill="none" />;
      })}
      <path fill="#161819" d="M134 46H178V112H134Z" />
      <circle cx="156" cy="61" r="3.6" fill="#FF7549" />
    </svg>
  );
}

const toggleStyle: CSSProperties = {
  border: 0, background: "#232625", color: "#FFF9EC", flex: 1, minHeight: 44,
  padding: "8px 6px", fontSize: 15, fontWeight: 700,
};

// Варианты иллюстрации можно сравнивать сколько угодно. XP начисляет сама карточка.
export function DesignDemo({ kind }: { kind: NonNullable<Card["demo"]> }) {
  const [active, setActive] = useState(false);
  const [mono, setMono] = useState(false);
  const actions = {
    series: ["Сменить корпус", "Вернуть корпус"],
    type: ["Сменить шрифт", "Вернуть шрифт"],
    figure: ["Показать подсказку", "Скрыть подсказку"],
    depth: ["Убрать полосы", "Вернуть полосы"],
  };
  return (
    <div style={{ marginTop: 12, background: "#FFF9EC", color: "#232625", borderRadius: 16, overflow: "hidden" }}>
      {kind === "series" && <Series changed={active} mono={mono} />}
      {kind === "figure" && <Figure hint={active} />}
      {kind === "depth" && <Portal bare={active} />}
      {kind === "type" && (
        <div style={{ padding: "18px 4px", textAlign: "center" }}>
          <div style={{ font: `bold 28px/1.1 ${active ? "system-ui, sans-serif" : "Georgia, serif"}` }}>Гарантия<br />на десять лет</div>
          <div role="status" style={{ fontSize: 13, marginTop: 10 }}>{active ? "Гротеск" : "Антиква"}</div>
        </div>
      )}
      <div style={{ display: "flex", gap: 1 }}>
        <button type="button" className="kl-btn" onClick={() => setActive(!active)} style={toggleStyle}>
          {actions[kind][active ? 1 : 0]}
        </button>
        {kind === "series" && (
          <button type="button" className="kl-btn" onClick={() => setMono(!mono)} style={toggleStyle}>
            {mono ? "Вернуть цвет" : "Убрать цвет"}
          </button>
        )}
      </div>
      {active && kind === "figure" && (
        <div role="status" style={{ padding: "12px 14px", fontSize: 16, lineHeight: 1.4 }}>
          В просвете буквы М спрятана стрелка. На афише её можно заметить со второго взгляда. А хватит ли первого на развилке в метро?
        </div>
      )}
    </div>
  );
}
