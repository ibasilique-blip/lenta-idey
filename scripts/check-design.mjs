// Проверяем настоящий каталог через установленный Vite. Браузер и тестовая БД не нужны.
import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  configFile: false, appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { BOOKS } = await server.ssrLoadModule("/src/App.tsx");
  const { SOON_121 } = await server.ssrLoadModule("/src/decks12.ts");
  const ids = BOOKS.map((b) => b.id);
  assert.equal(new Set(ids).size, ids.length, "В каталоге повторяются id");
  assert.deepEqual(ids.slice(59, 63), ["n49", "n50", "n51", "n52"]);
  assert.ok(SOON_121.every((b) => !b.episodes && !["n50", "n51"].includes(b.id)));

  // Номер эпизода и номер карточки входят в ключ сохранения. Порядок вариантов тоже важен.
  const layout = {
    n50: ["hook idea quiz now", "idea gloss steps try", "idea ask flip series",
      "idea flip quiz try", "idea ask quiz depth", "idea ask try recap"],
    n51: ["hook figure flip quiz", "idea flip quiz type", "idea ask steps try",
      "idea flip quiz now", "idea flip quiz try", "idea ask quiz recap"],
  };
  const expectedAnswers = { n50: [1, 2, 0, 0, 2, 1, 0, 2], n51: [1, 2, 0, 2, 0, 1, 0, 2, 1] };
  for (const [id, pattern] of Object.entries(layout)) {
    const b = BOOKS.find((entry) => entry.id === id);
    assert.ok(b?.beta && b.kind === "nf" && b.sources?.length, id);
    assert.equal(b.episodes.length, pattern.length, id);
    const answers = [];
    for (const [ei, ep] of b.episodes.entries()) {
      const key = id + ":" + ei;
      const before = answers.length;
      assert.ok(ep.title.trim() && ep.tease.trim(), key);
      const kinds = ep.cards.map((c) => c.demo ?? (c.ask ? "ask" : c.flip ? "flip" : c.t));
      assert.equal(kinds.join(" "), pattern[ei], key);
      for (const [ci, card] of ep.cards.entries()) {
        const k = key + ":" + ci;
        assert.ok(card.text.trim(), k);
        if (card.t === "idea") assert.ok(card.q?.trim(), k);
        if (card.t === "now") assert.ok(card.seconds > 0 && card.cta, k);
        if (card.demo) assert.equal(card.t, "now", k);
        if (card.flip) assert.ok(card.flip.a && card.flip.b, k);
        if (card.t === "recap") assert.ok(card.points?.length && card.ownPrompt, k);
        if (card.t === "steps") assert.equal(card.steps?.length, 2, k);
        const questions = card.steps ?? (card.ask ? [card.ask] : card.t === "quiz" ? [card] : []);
        for (const q of questions) {
          assert.ok(q === card || q.q?.trim(), k);
          assert.equal(q.options.length, 3, k);
          assert.equal(new Set(q.options.map((o) => o.trim())).size, 3, k);
          assert.ok(q.options[q.correct]?.trim() && (q === card.ask || q.why?.trim()), k);
          answers.push(q.correct);
        }
      }
      assert.ok(answers.length > before, key);
    }
    assert.deepEqual(answers, expectedAnswers[id], id);
    console.log(`${id} · 6 эпизодов · 24 карточки · вопросов — ${answers.length}`);
  }
} finally {
  await server.close();
}
