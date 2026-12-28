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
    for (const f of ["field-notebook.js", "equilibrio/gravuras.js", "card-studio.js", "app.min.js", "shop-and-album.js"])
      await p.addScriptTag({ content: f === "app.min.js" ? app.slice(0, boot) : read(f) });
    assert.deepEqual(errors, []);
    await p.evaluate(() => {
      const h = React.createElement;
      const cards = Object.freeze(
        Array.from({ length: 5 }, (_, i) =>
          Object.freeze({
            card_id: "copy-" + i,
            common_name: [0, 2, 3].includes(i) ? "Rabo-branco-de-garganta-rajada" : "Teste " + i,
            scientific_name: i === 0 ? "Phaethornis eurynome" : "Genus species",
            family: i === 0 ? "Trochilidae" : "Test",
            primary_biome: "Cerrado",
            rarity_tier: i === 0 ? "lendaria_reversa" : "comum",
            photographer: "Fotógrafo - Foto de teste",
            serial_number: i + 1,
            max_supply: 10,
            attributes: { mass: { value: 32, unit: "kg" } },
            ability: "search",
            habitats: ["Rio", "Lagoa"],
            float_score: "0.012345",
            frame_key: ["jade", "atlas", undefined, "legacy", "film"][i],
            art_style_key: ["holo_full_art", "common_frame", "full_art", "holographic", "common_frame"][i],
          }),
        ),
      );
      window.EmaeAcervo = { animal:()=>null, stats:()=>h("div",null,h("div",{className:"stat"},"Água"),h("div",{className:"stat"},"Teia")) };
      window.calls = [];
      window.reads = 0;
      const client = {
        rpc: async (method, payload) => {
          window.calls.push({ method, payload });
          if (method === "app_send_feedback") return window.offline ? { error: true } : { data: "received" };
          throw Error(method);
        },
      };
      const root = ReactDOM.createRoot(document.getElementById("root"));
      function Pack({ lang }) {
        return h(PackReveal, {
          cards,
          lang,
          coins: 0,
          onClose: () => {},
          summary: { discoveries: [], names: [], alts: [] },
        });
      }
      window.mount = (userId = "test", lang = "pt", empty = false) =>
        root.render(
          h(
            WildLensCards.Provider,
            { userId, key: userId },
            h(WildLensCards.Shortcut, { client, lang, loadCards: async () => {
              window.reads++;
              if (window.failRead) return { error: true };
              return { data: empty ? [] : cards };
            } }),
            h("div", { id: "book" }, h(NotebookView.Provider,{value:{equilibrio:true,lang}},h(CardFace,{c:cards[0],lang}))),
            h("div", { id: "album", className: "albent" }, h(DepositedCard, { card: cards[1], lang })),
            h(Pack, { lang }),
          ),
        );
      localStorage.setItem("wl_card_design_v1_test", JSON.stringify({ model: "sun" }));
      window.mount();
    });
    const el = (s) => p.locator(s);
    await el("#book .cs-jade .cs-field").waitFor();
    assert.equal(await el("#album .cs-atlas .cs-foil").count(), 0);
    assert.equal(await p.evaluate(() => reads), 0);
    assert.equal(await el(".cs-entry, .cs-dialog").count(), 0);
    const launcher = el(".cs-shortcut");
    await p.evaluate(() => { window.failRead = true; });
    await launcher.click();
    await el(".cs-dialog [role=alert]").waitFor();
    await p.evaluate(() => { window.failRead = false; });
    await p.getByRole("button", { name: "Tentar novamente" }).click();
    await el(".cs-grid").waitFor();
    assert.equal(await p.evaluate(() => reads), 2);
    const frames = ["legacy", "atlas", "kraft", "jade", "film", "water", "sun"];
    assert.deepEqual(
      await el(".cs-grid [data-frame]").evaluateAll((a) => a.map((c) => c.dataset.frame)),
      frames,
    );
    const opts = el(".cs-dialog .cs-fields:visible select");
    await opts.nth(0).selectOption("copy-1");
    await opts.nth(1).selectOption("holographic");
    await opts.nth(2).selectOption("field");
    await el(".cs-grid .cs-field .stat").first().waitFor();
    assert.deepEqual(await el(".cs-grid .cs-author").allTextContents(), Array(6).fill("Foto de teste"));
    assert.deepEqual(await el(".cs-grid .cs-wl-lock").allTextContents(), Array(6).fill("Ema'ẽ"));
    assert.equal(await el(".cs-grid .cs-specular").count(), 6);
    assert.equal(await el(".cs-grid .cs-field .stat").count(), 12);
    assert.equal(await el(".cs-current .cs-pack-label").getAttribute("data-design"), "atlas");
    assert.equal(await el(".cs-current select, .cs-keep-button").count(), 0);
    assert.equal(await el("#album .cs-atlas").count(), 1);
    assert.equal(await el("#album .cs-specular").count(), 0);
    assert.equal(await el("#book .cs-jade.cs-specular").count(), 1);
    await el(".cs-tile").last().getByText("Comparar", { exact: true }).click();
    assert.equal(await el(".cs-pair .tcard").count(), 2);
    assert.ok(await el(".cs-dialog").evaluate((n) => n.scrollWidth <= n.clientWidth + 1));
    assert.deepEqual(await p.evaluate(() => calls.map((c) => c.method)), []);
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
    // Server-assigned copies, including a historical record with no frame key.
    const drawn = [];
    const summary = () =>
      el(".pack-grid .tcard").evaluateAll((cards) => cards.map((card) => card.dataset.frame));
    await el(".pack-motion-choice input").check();
    await el(".wl-envelope-trigger").click();
    for (let i = 0; i < 5; i++) {
      const front = el(".wl-single .tcard");
      await front.waitFor();
      const design = await front.getAttribute("data-frame");
      drawn.push(design);
      assert.equal(await front.locator(".cs-author,.pcred,.fcred").textContent(), "Foto de teste");
      assert.ok(frames.includes(design));
      assert.equal(await el(".wl-opening-stage .cs-pack-label").getAttribute("data-design"), design);
      assert.equal(
        await el(".wl-single :is(.cs-name, .fa-name, .pname)").textContent(),
        [0, 2, 3].includes(i) ? "Rabo-branco-de-garganta-rajada" : "Teste " + i,
      );
      assert.equal(await el(".wl-single :is(.cs-specular,.holo)").count(), i === 0 || i === 3 ? 1 : 0);
      assert.equal(await front.evaluate((e) => e.getAnimations({ subtree: true }).length), 0);
      await el(".wl-reveal-next").click();
    }
    await el(".cs-pack-tools").waitFor();
    assert.deepEqual(await summary(), drawn);
    assert.deepEqual(drawn, ["jade", "atlas", "legacy", "legacy", "film"]);
    assert.equal(await el(".cs-pack-copy strong").textContent(), "3 molduras bônus");
    for (const width of [320, 390, 768, 1280]) {
      await p.setViewportSize({ width, height: 840 });
      await p.evaluate(() => document.fonts.ready);
      const issues = await el(".pack-grid").evaluate((root) => {
        const problems = [];
        for (const node of root.querySelectorAll(
          ".pname,.fa-name,.sci,.pcred,.fcred,.cs-name,.cs-taxon,.cs-metric,.cs-tier,.cs-imprint,.cs-pack-label,.pack-card-identity,.cs-ribbon",
        ))
          if (node.scrollWidth > node.clientWidth + 1) problems.push(node.className);
        for (const c of root.querySelectorAll('[data-frame="legacy"]')) {
          const rect = (s) => c.querySelector(s).getBoundingClientRect();
          if (
            rect(".pname,.fa-name").bottom > rect(".sci").top + 0.5 ||
            rect(".statrow").bottom > rect(".floatbar").top + 0.5 ||
            rect(".floatbar").bottom > rect(".pfoot,.fa-foot").top + 0.5 ||
            rect(".pfoot,.fa-foot").bottom > c.getBoundingClientRect().bottom
          ) problems.push("legacy overlap");
        }
        for (const c of root.querySelectorAll(".cs-specimen")) {
          const rect = (s) => c.querySelector(s).getBoundingClientRect();
          if (c.querySelector(".cs-holotag") || /\bHolo\b/.test(c.innerText)) problems.push("unexpected finish badge");
          if (
            rect(".cs-name").top < rect(".cs-photo-foot").bottom ||
            rect(".cs-taxon").bottom > rect(".cs-wl-stats").top ||
            rect(".cs-wl-stats").bottom > rect(".cs-meter").top + 0.25
          )
            problems.push("overlap");
          const mark = c.querySelector('.cs-imprint .cs-tier[role="img"]');
          if (!mark || !mark.getAttribute("aria-label") || mark.textContent || !mark.querySelector("svg") ||
              rect(".cs-tier").left < rect(".cs-imprint b").right || rect(".cs-tier").top <= rect(".cs-meter").bottom)
            problems.push("rarity symbol");
          for (const icon of c.querySelectorAll(".cs-k svg,.cs-tier svg,.cs-photo-foot svg")) {
            const r = icon.getBoundingClientRect(),
              outer = icon.parentElement.getBoundingClientRect();
            if (
              !r.width ||
              r.left < outer.left - 1 ||
              r.right > outer.right + 1 ||
              Math.abs(r.top + r.height / 2 - outer.top - outer.height / 2) > 1
            )
              problems.push("icon");
          }
        }
        return problems;
      });
      assert.deepEqual(issues, [], "Layout at " + width + "px");
    }
    await p.setViewportSize({ width: 375, height: 820 });
    const cardWidth = async () => (await el(".pack-grid .tcard").first().boundingBox()).width;
    const small = await cardWidth();
    await el(".cs-zoom-button").click();
    assert.ok((await cardWidth()) > small);
    assert.deepEqual(await summary(), drawn);
    assert.equal(await el("#album .tcard").getAttribute("data-frame"), drawn[1]);
    assert.equal(await el("#book .tcard").getAttribute("data-frame"), drawn[0]);
    assert.equal(await el(".cs-keep-button").count(), 0);
    await el("#album button").first().click();
    await el(".modal .cs-inspector").waitFor();
    assert.doesNotMatch(await el(".modal .cs-imprint").first().textContent(), /0[.,]012345/);
    assert.equal(await el(".modal .cs-meter").first().getAttribute("aria-valuenow"), "0.012345");
    assert.match(await el(".modal .detrow").allTextContents().then(rows => rows.join(" ")), /0,012345/);
    await p.evaluate(() => mount("other", "en"));
    await p.getByRole("button", { name: "Card studio", exact: true }).waitFor();
    assert.equal(await el("#album .tcard").getAttribute("data-frame"), "atlas");
    await p.getByRole("button", { name: "Reveal all", exact: true }).click();
    assert.deepEqual(await summary(), drawn);
    assert.equal(await el(".cs-pack-label").first().locator(".cs-frame-prefix").textContent(), "Bonus");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.evaluate(() => mount());
    await el("#album .cs-atlas.cs-static").waitFor();
    await launcher.click();
    await el(".cs-grid .tcard[data-frame=legacy]").waitFor();
    await p.keyboard.press("Escape");
    assert.equal(await el("#album .tcard").getAttribute("data-frame"), "atlas");
    assert.deepEqual(errors, []);
    console.log(
      "Card studio passed: seven frames, two players, preview, voting, book, album, alpha draws, zoom, pack replay, classic and reduced motion.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
