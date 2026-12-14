// Run from the repository root with React 18 UMD, Playwright and Chromium.
// No credentials, game API or player data. Use only local files.
const { chromium } = require("playwright");
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const base = path.join(__dirname, ".."),
  read = (f) => fs.readFileSync(path.join(base, f), "utf8");
const index = read("index.html"),
  app = read("app.min.js");
const boot = app.lastIndexOf("ReactDOM.createRoot");
assert.ok(boot > 0);
const styles = [...index.matchAll(/<link\b[^>]*>|<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
  .map((m) => {
    if (m[1]) return m[1];
    const f = m[0].match(/href="([\w.-]+\.css)/)?.[1];
    return f ? read(f) : "";
  })
  .join("\n");
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 375, height: 820 }, serviceWorkers: "block" });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.origin !== "https://studio.invalid") return r.abort();
      if (u.pathname === "/")
        return r.fulfill({ contentType: "text/html", body: '<!doctype html><main id="root"></main>' });
      if (/^\/brand\/(type\/[a-z0-9-]+\.woff|mark\.svg)$/.test(u.pathname))
        return r.fulfill({ path: path.join(base, u.pathname) });
      return r.abort();
    });
    await p.goto("https://studio.invalid/");
    await p.addStyleTag({ content: styles });
    for (const pkg of ["react", "react-dom"])
      await p.addScriptTag({ path: path.join(base, "node_modules", pkg, "umd", pkg + ".production.min.js") });
    await p.addScriptTag({ content: "const supabase={createClient(){return {}}}" });
    for (const f of ["field-notebook.js", "card-studio.js", "app.min.js", "shop-and-album.js"])
      await p.addScriptTag({ content: f === "app.min.js" ? app.slice(0, boot) : read(f) });
    assert.deepEqual(errors, []);
    await p.evaluate(() => {
      const h = React.createElement;
      const cards = Object.freeze(
        Array.from({ length: 5 }, (_, i) =>
          Object.freeze({
            card_id: "copy-" + i,
            common_name: "Teste " + i,
            scientific_name: "Genus species",
            family: "Test",
            primary_biome: "Cerrado",
            rarity_tier: i === 0 ? "lendaria_reversa" : "comum",
            photographer: "Foto de teste",
            serial_number: i + 1,
            max_supply: 10,
            attributes: { mass: { value: 32, unit: "kg" } },
            ability: "search",
            habitats: ["Rio", "Lagoa"],
            float_score: "0.012345",
            art_style_key: ["holo_full_art", "common_frame", "full_art", "holographic", "common_frame"][i],
          }),
        ),
      );
      window.calls = [];
      const client = {
        rpc: async (method, payload) => {
          window.calls.push({ method, payload });
          if (method === "app_field_notebook_cards") return { data: cards };
          if (method === "app_send_feedback") return window.offline ? { error: true } : { data: "received" };
          throw Error(method);
        },
      };
      const root = ReactDOM.createRoot(document.getElementById("root"));
      function Pack() {
        const [order, setOrder] = React.useState([]);
        return h(PackStage, {
          cards,
          order,
          setOrder,
          summary: {},
          lang: "pt",
          skipMotion: true,
          finish: () => (window.done = true),
        });
      }
      window.mount = (userId = "test", lang = "pt", empty = false) =>
        root.render(
          h(
            WildLensCards.Provider,
            { userId, key: userId },
            h(WildLensCards.Entry, { cards: empty ? [] : cards, loading: false, client, lang }),
            h("div", { id: "book" }, h(FieldCard, { card: cards[0], lang })),
            h("div", { id: "album", className: "albent" }, h(DepositedCard, { card: cards[1], lang })),
            h(Pack),
          ),
        );
      window.mount();
    });
    const el = (s) => p.locator(s);
    await el("#book .cs-jade .cs-field").waitFor();
    assert.equal(await el("#album .cs-atlas .cs-foil").count(), 0);
    await el(".cs-entry .cs-cta").click();
    const frames = ["atlas", "kraft", "jade", "film", "water", "sun"];
    assert.deepEqual(
      await el(".cs-grid [data-frame]").evaluateAll((a) => a.map((c) => c.dataset.frame)),
      frames,
    );
    const opts = el(".cs-dialog .cs-fields:visible select");
    await opts.nth(0).selectOption("copy-1");
    await opts.nth(1).selectOption("holographic");
    await opts.nth(2).selectOption("field");
    await el(".cs-grid .cs-field .stat").first().waitFor();
    assert.equal(await el(".cs-grid .cs-specular").count(), 6);
    assert.equal(await el(".cs-grid .cs-field .stat").count(), 12);
    for (const id of frames) {
      await el(".cs-current select").selectOption(id);
      assert.equal(await el("#album .cs-" + id).count(), 1);
      assert.equal(await el("#album .cs-specular").count(), 0);
      assert.equal(await el("#book .cs-specular").count(), 1);
    }
    await el(".cs-tile").last().getByText("Comparar", { exact: true }).click();
    assert.equal(await el(".cs-pair .tcard").count(), 2);
    assert.ok(await el(".cs-dialog").evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
    assert.deepEqual(await p.evaluate(() => calls.map((c) => c.method)), ["app_field_notebook_cards"]);
    await el(".cs-tile").last().getByText("Avaliar", { exact: true }).click();
    await el(".cs-review select").nth(1).selectOption("4");
    await el(".cs-review select").nth(2).selectOption("fácil");
    await el(".cs-review textarea").fill("Comentário de teste");
    await p.evaluate(() => (window.offline = true));
    await el(".cs-review [type=submit]").click();
    await el(".cs-review [role=alert]").waitFor();
    assert.equal(await el(".cs-review textarea").inputValue(), "Comentário de teste");
    await p.evaluate(() => (window.offline = false));
    await el(".cs-review [type=submit]").click();
    await el(".cs-sent").waitFor();
    assert.equal(await p.evaluate(() => calls.at(-1).payload.p_context.model), "sun");
    await p.keyboard.press("Escape");
    await el(".wl-envelope-trigger").click();
    for (let i = 0; i < 5; i++) {
      await el(".wl-single .cs-sun").waitFor();
      assert.equal(await el(".wl-single .cs-name").textContent(), "Teste " + i);
      await el(".wl-reveal-next").click();
    }
    assert.equal(await p.evaluate(() => window.done), true);
    await el("#album button").first().click();
    await el(".modal .cs-inspector").waitFor();
    assert.ok((await el(".modal .cs-imprint").first().textContent()).includes("0,012345"));
    await p.evaluate(() => mount("other", "en"));
    await el(".cs-entry").getByText("Card studio", { exact: true }).waitFor();
    assert.equal(await el(".cs-entry select").inputValue(), "auto");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.evaluate(() => mount());
    await el("#album .cs-sun.cs-static").waitFor();
    await el(".cs-entry select").selectOption("classic");
    await el("#album .tcard:not(.cs-specimen)").waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "Card studio passed: six frames, two players, preview, voting, book, album, pack, classic and reduced motion.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
