// WildLens • alpha presentation layer. The renderer never updates a card or rolls its attributes.
(() => {
  "use strict";
  if (
    !window.React ||
    !window.HTMLDialogElement?.prototype?.showModal ||
    !window.CSS?.supports("width", "1cqw") ||
    getComputedStyle(document.documentElement).getPropertyValue("--wl-studio").trim() !== "1"
  )
    return;
  const h = React.createElement;
  const styles = [
    { id: "atlas", name: "Atlas", pt: "Coleção essencial", en: "Everyday collection" },
    { id: "kraft", name: "Caderneta", pt: "Caderno de viagem", en: "Travel journal" },
    { id: "jade", name: "Reserva", pt: "Série de colecionador", en: "Collector series" },
    { id: "film", name: "Fotograma", pt: "Dia da Fotografia", en: "Photography Day" },
    { id: "water", name: "Várzea", pt: "Áreas úmidas", en: "Wetlands" },
    { id: "sun", name: "Jubileu", pt: "Aniversário Ema'ẽ", en: "Ema'ẽ anniversary" },
  ];
  const isFoil = (card) => ["holographic", "holo_full_art"].includes(card.art_style_key);
  const labels = (en) => [
    { id: "legacy", name: en ? "Legacy" : "Legado", pt: "Modelo original", en: "Original frame" },
    ...styles,
  ];
  // A saved copy, including a binder snapshot, owns its frame. Only the
  // studio simulator passes a preview ID. No client-side draw or ID hash.
  const issued = (card) => styles.find((s) => s.id === card?.frame_key)?.id || "legacy";
  const modelName = (id, en) => labels(en).find((s) => s.id === id)?.name || labels(en)[0].name;
  function resolve(preview, card) {
    return styles.findIndex((s) => s.id === (preview ?? issued(card)));
  }
  function odds(en) {
    return en
      ? "Each pack card has an 80% chance of Legacy and a 20% chance of a bonus frame."
      : "Cada carta do pacote tem 80% de chance de ser Legado e 20% de vir com uma moldura bônus.";
  }
  function preferences(key) {
    try {
      const saved = key && JSON.parse(localStorage.getItem(key));
      return { motion: saved?.motion !== false };
    } catch {
      return { motion: true };
    }
  }
  const Studio = React.createContext(null);
  const Pack = React.createContext(false);
  function PackFrames({ children }) {
    const [equilibrio, setEquilibrio] = React.useState(!!globalThis.EmaeAcervo);
    return h(Pack.Provider, { value: { equilibrio, setEquilibrio } }, children);
  }
  function PackLabel({ card, lang }) {
    const id = issued(card);
    const en = lang === "en";
    const prefix = id === "legacy" ? (en ? "Frame" : "Moldura") : (en ? "Bonus" : "Bônus");
    return h(
      "span",
      { className: "cs-pack-label", "data-design": id },
      h(
        "svg",
        {
          "aria-hidden": true,
          viewBox: "0 0 20 20",
          width: 16,
          height: 16,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.45,
          strokeLinejoin: "round",
        },
        h("rect", { x: 3.5, y: 1.5, width: 13, height: 17, rx: 2.2, fill: "var(--swatch)" }),
        h("path", { d: "M6.5 12V5H13.5V12ZM7 15H13" }),
      ),
      h("span", { className: "cs-frame-prefix" }, prefix),
      h("strong", null, modelName(id, en)),
    );
  }
  function PackTools({ lang, cards }) {
    const active = React.useContext(Pack);
    const [zoom, setZoom] = React.useState(false);
    if (!active || !cards.length) return null;
    const en = lang === "en";
    const count = cards.filter((card) => issued(card) !== "legacy").length;
    const result = !count
      ? (en ? "All Legacy frames" : "Todas as molduras são Legado")
      : en
        ? count + (count === 1 ? " bonus frame" : " bonus frames")
        : count + (count === 1 ? " moldura bônus" : " molduras bônus");
    return h(
      "div",
      { className: "cs-pack-tools" + (zoom ? " cs-pack-large" : "") },
      h("div", { className: "cs-pack-copy" }, h("strong", null, result), h("span", null, odds(en))),
      h(
        "div",
        { className: "cs-pack-actions" },
        globalThis.EmaeAcervo && button(active.equilibrio ? (en ? "View Super Trump" : "Ver Super Trunfo") : (en ? "View Equilíbrio" : "Ver Equilíbrio"), () => active.setEquilibrio((v) => !v),
          "eq-pack-view"),
        button(
          zoom ? (en ? "Back to grid" : "Voltar à grade") : (en ? "Enlarge cards" : "Ampliar cartas"),
          () => setZoom((v) => !v),
          "cs-zoom-button",
          { "aria-pressed": zoom },
        ),
      ),
    );
  }

  function Provider({ userId, children }) {
    const key = userId ? "wl_card_design_v1_" + userId : null;
    const [pref, setPref] = React.useState(() => preferences(key)),
      [saved, setSaved] = React.useState(true);
    const [reduce, setReduce] = React.useState(
      () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false,
    );
    React.useEffect(() => {
      const q = window.matchMedia?.("(prefers-reduced-motion: reduce)"),
        reader = (e) => setReduce(e.matches);
      q?.addEventListener?.("change", reader);
      const storage = (e) => {
        if (key && e.key === key) {
          setPref(preferences(key));
          setSaved(true);
        }
      };
      window.addEventListener("storage", storage);
      return () => {
        q?.removeEventListener?.("change", reader);
        window.removeEventListener("storage", storage);
      };
    }, [key]);
    const motion = pref.motion && !reduce;
    React.useLayoutEffect(() => {
      document.documentElement.classList.toggle("cs-reduced", !motion);
      return () => document.documentElement.classList.remove("cs-reduced");
    }, [motion]);
    const customize = React.useCallback(
      (diff) => {
        if (!key) return;
        const next = { ...pref, ...diff };
        setPref(next);
        try {
          localStorage.setItem(key, JSON.stringify(next));
          setSaved(true);
        } catch {
          setSaved(false);
        }
      },
      [key, pref],
    );
    const value = React.useMemo(
      () => ({ motion, reduce, saved, customize, authorized: !!key }),
      [pref, motion, reduce, saved, key, customize],
    );
    return h(Studio.Provider, { value }, h(Symbols), children);
  }
  const bitmap = {
    comum: "M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z",
    incomum: "M12 2L22 20H2Z",
    rara: "M12 1L22 12 12 23 2 12Z",
    lendaria: "M12 1L15 8 23 9 17 14 19 22 12 18 5 22 7 14 1 9 9 8Z",
    lendaria_reversa: "M12 23L15 16 23 15 17 10 19 2 12 6 5 2 7 10 1 15 9 16Z M12 9L9 12 12 15 15 12Z",
  };
  const ico = {
    leaf: "M5 17Q0 5 21 3q0 19-15 15m-3 3L15 9",
    flash: "m11 4 2.4 6L20 12l-6.6 2L11 21l-2.4-7L2 12l6.6-2Z M19 1v5m-2.5-2.5h5",
  };
  function icon(k, size = 18) {
    return h(
      "svg",
      {
        className: "cs-glyph",
        viewBox: "0 0 24 24",
        width: size,
        height: size,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinejoin: "round",
        strokeLinecap: "round",
        "aria-hidden": true,
      },
      h("path", { d: ico[k] }),
    );
  }
  // Alinha o centro de área de cada figura com o aro. No triângulo, y passa de (2+20+20)/3 a 12.
  const offsetY = { incomum: -2, lendaria: -0.6, lendaria_reversa: 0.6 };
  function editionIcon(key, badge = false) {
    if (!Object.hasOwn(bitmap, key)) return null;
    const shape = h("path", { d: bitmap[key], fill: "currentColor", fillRule: "evenodd",
      transform: badge && offsetY[key] ? `translate(0 ${offsetY[key]})` : undefined });
    // Aro e figura compartilham a origem, sem arredondamentos de pixels separados.
    return h("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": true },
      badge && h("circle", { cx: 12, cy: 12, r: 11.415, fill: "#0b211f", stroke: "currentColor", strokeWidth: 1.17 }),
      badge ? h("g", null, shape) : shape);
  }
  const arr = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  function lines(n, stroke, step = 360 / n, start = 0) {
    return arr(n, (i) => h("path", { key: i, transform: "rotate(" + (start + i * step) + ")", d: stroke }));
  }
  function seal(theme) {
    let disk = (r, w = 1, strokeDasharray) => h("circle", { r, fill: "none", strokeWidth: w, strokeDasharray });
    let motif = [
      h("path", {
        d: "M-23 21 Q-44 -16 28 -29 Q32 36-23 21 M-30 30 14 -13 M-11 12-14 -7 M-6 6 11 6",
        strokeWidth: 3,
      }),
      [lines(4, "M0 -38 6 -7 0 0 -6 -7Z M0 -38V0 M-6 -7 -18 -19 -8 -4"), disk(26), disk(33, 2, "1.5 4.26")],
      [lines(8, "M0 -39 7 -22 0 -10 -7 -22Z M0 -39V-10 M8 -20 10 -24 12 -19"), disk(32), disk(8, 2), disk(4)],
      [disk(30, 2), lines(6, "M0 -30 16 0 8 14"), disk(35, 3, "1.4 4.7")],
      [
        h("path", {
          d: "M-29 3Q-22 16-11 7 T9 7 T29 6 M-25 16Q-20 26-10 17T10 17T25 18 M-28 -3Q-21 5-10 -3 T10 -3 T28 -4 M-14 -10 A14 14 0 0 1 14 -10",
          strokeWidth: 3,
        }),
        arr(9, (i) =>
          h("path", { key: i, transform: "translate(0,-10) rotate(" + (-72 + i * 18) + ")", d: "M0 -19V-25" }),
        ),
      ],
      [lines(24, "M0 -20 -2 -30 0 -39 2 -30Z"), lines(8, "M0 -18 14 -8"), disk(19, 2), disk(6)],
    ][theme];
    return h(
      "symbol",
      {
        id: "cs-seal-" + theme,
        viewBox: "-50 -50 100 100",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.75,
        "aria-hidden": true,
      },
      h("circle", { r: 48, fill: "var(--badge)", strokeWidth: 2.4 }),
      disk(43, 1.1),
      motif,
    );
  }
  function engraving(t) {
    let line = (d, width = 0.45) => h("path", { d, strokeWidth: width });
    let c = arr(4, (i) =>
      h(
        "g",
        {
          key: i,
          transform:
            "translate(" +
            (i % 2 ? 100 : 0) +
            " " +
            (i >= 2 ? 140 : 0) +
            ") scale(" +
            (i % 2 ? -1 : 1) +
            " " +
            (i >= 2 ? -1 : 1) +
            ")",
        },
        t === 2
          ? line("M1.7 24V8L8 1.7H24 M2.8 18V8L8 2.8H18 M1.7 5V1.7H5Z M4.2 10 10 4.2H6.5L4.2 6.5Z", 0.32)
          : t === 5
            ? line("M2 21V9Q9 9 9 2H21 M3 14V10Q10 10 10 3H14 M3 3H7Q7 7 3 7Z", 0.37)
            : null,
      ),
    );
    return h(
      "symbol",
      {
        id: "cs-art-" + t,
        viewBox: "0 0 100 140",
        preserveAspectRatio: "none",
        fill: "none",
        stroke: "currentColor",
        "aria-hidden": true,
      },
      t === 1
        ? h(
            "g",
            { opacity: 0.24 },
            arr(24, (i) =>
              h("path", {
                key: i,
                d: "M-30 " + (108 + i * 2) + "q30 -10 40 0 t34 0 t35 0 q10 -12 38 -18",
                strokeWidth: 0.18,
                transform: "rotate(-17 90 85)",
              }),
            ),
            line("M0 10h100M0 8h100M0 12h100", 0.22),
          )
        : null,
      t === 2 || t === 5
        ? [
            h("rect", { x: 2.1, y: 2.1, width: 95.8, height: 135.8, rx: t === 2 ? 6 : 8, strokeWidth: 0.24 }),
            c,
            t === 5
              ? h(
                  "g",
                  { transform: "translate(50 45)", opacity: 0.29, strokeWidth: 0.28 },
                  lines(100, "M0 38 0 47"),
                )
              : null,
          ]
        : null,
      t === 3
        ? h(
            "g",
            { fill: "currentColor", stroke: "none" },
            [2, 96].map((x) =>
              arr(23, (i) => h("rect", { key: i, x, y: i * 5.65 + 5, width: 2.1, height: 3, rx: 0.5 })),
            ),
          )
        : null,
      t === 4
        ? h(
            "g",
            { opacity: 0.45 },
            arr(17, (i) =>
              h("path", {
                key: i,
                strokeWidth: 0.3,
                d:
                  "M-4 " +
                  (74 + i * 1.6) +
                  " Q12 " +
                  (84 + i * 0.9) +
                  " 43 " +
                  (77 + i * 1.7) +
                  " T104 " +
                  (80 + i * 1.5),
              }),
            ),
            arr(10, (i) =>
              h("path", {
                key: i,
                d: "M-2 " + (130 + i * 1.2) + " Q25 " + (144 + i) + " 49 " + (134 + i) + " T102 " + (134 + i),
                strokeWidth: 0.23,
              }),
            ),
          )
        : null,
    );
  }
  function foil(t) {
    return h(
      "div",
      { className: "cs-foil", "aria-hidden": true },
      h("div", { className: "cs-facets" }),
      h("div", { className: "cs-beam" }),
      [
        [7, 25, 4],
        [15, 83, 3],
        [89, 17, 6],
        [94, 65, 3],
        [27, 91, 2.5],
        [75, 88, 5],
        [4, 56, 2],
        [81, 8, 2],
      ].map(([x, y, w], i) =>
        h("i", {
          key: i,
          style: { left: x + "%", top: y + "%", width: w + "%", animationDelay: (i % 4) * 0.08 + "s" },
        }),
      ),
    );
  }

  const Symbols = React.memo(function Symbols() {
    return h(
      "svg",
      {
        width: 0,
        height: 0,
        "aria-hidden": true,
        focusable: "false",
        style: { position: "absolute", overflow: "hidden" },
      },
      h(
        "defs",
        null,
        styles.slice(1).map((s, i) => h(React.Fragment, { key: s.id }, seal(i + 1), engraving(i + 1))),
      ),
    );
  });
  function symbol(cls, kind, i) {
    return h(
      "svg",
      {
        className: "cs-" + cls,
        "aria-hidden": true,
        viewBox: kind === "art" ? "0 0 100 140" : "0 0 100 100",
        preserveAspectRatio: "none",
      },
      h("use", { href: "#cs-" + kind + "-" + i }),
    );
  }
  function pictureError(event) {
    const im = event.currentTarget;
    im.hidden = true;
    im.parentElement.classList.add("cs-missing");
  }
  function reset(e) {
    const el = e.currentTarget.querySelector(".cs-beam");
    if (el) {
      el.style.removeProperty("--dx");
      el.style.removeProperty("--dy");
    }
  }
  function trace(e) {
    if (e.pointerType === "touch" || e.currentTarget.closest(".pack-no-motion")) return;
    const el = e.currentTarget.querySelector(".cs-beam"),
      rect = e.currentTarget.getBoundingClientRect();
    if (!el || !rect.width || !rect.height) return;
    el.style.setProperty("--dx", ((e.clientX - rect.left) / rect.width - 0.5) * 58 + "%");
    el.style.setProperty("--dy", ((e.clientY - rect.top) / rect.height - 0.5) * 20 + "%");
  }
  function shine(root) {
    if (!root || root.closest?.(".pack-no-motion") || document.documentElement.classList.contains("cs-reduced"))
      return;
    for (const el of root.querySelectorAll(".cs-specular")) {
      const beam = el.querySelector(".cs-beam");
      if (!beam) continue;
      beam.getAnimations?.().forEach((a) => a.cancel());
      if (beam.animate)
        beam.animate([{ transform: "translate3d(-58%,0,0)" }, { transform: "translate3d(58%,0,0)" }], {
          duration: 1120,
          easing: "ease-out",
          direction: el.dataset.tier === "lendaria_reversa" ? "reverse" : "normal",
        });
      el.classList.remove("cs-sweep");
      void el.offsetWidth;
      el.classList.add("cs-sweep");
    }
  }
  function touch(e) {
    if (e.pointerType === "touch") shine(e.currentTarget.parentElement);
  }
  function metrics(card, field, en) {
    if (field) {
      if (typeof field === "string") return h("div", { className: "cs-wl-stats cs-off" }, field);
      return h("div", { className: "cs-wl-stats cs-field" }, field);
    }
    return h(
      "div",
      { className: "cs-wl-stats" },
      ATTR_ORDER.map((k, i) => {
        let a = card.attributes?.[k],
          v = fmtCardValue(a?.value);
        return h(
          "div",
          { className: "cs-metric", key: k },
          h(
            "div",
            { className: "cs-v", style: { fontSize: (v.length > 6 ? 4.4 : v.length > 4 ? 5.7 : 7.1) + "cqw" } },
            v,
            a?.unit && h("span", { className: "cs-u" }, attrUnitLabel(k, a.unit, en)),
          ),
          h(
            "span",
            { className: "cs-k" },
            h(AttrIcon, { attrKey: k, size: "4.4cqw" }),
            (en ? ATTR_SHORT_EN : ATTR_SHORT)[k],
          ),
        );
      }),
    );
  }
  function printFace(card, t, field, lang, reveal, motion) {
    const en = lang === "en";
    const rankIcon = editionIcon(card.rarity_tier, true);
    const holo = ["holographic", "holo_full_art"].includes(card.art_style_key),
      full = ["full_art", "holo_full_art"].includes(card.art_style_key);
    const r = rarityOf(card.rarity_tier),
      b = biomeStyle(card.primary_biome),
      status = iucnBadge(card.conservation_status);
    const value = Number(card.float_score),
      valid = card.float_score != null && String(card.float_score).trim() !== "" &&
        Number.isFinite(value) && value >= 0 && value <= 1;
    const name = card.common_name || "—",
      long = name.length > 19,
      format = card.art_style_key || "common_frame";
    const size = long ? (t === 3 ? 6.95 : 5.85) : name.length > 14 ? (t === 3 ? 8.75 : 7.1) : t === 3 ? 9.2 : 8.6;
    return h(
      "div",
      {
        className:
          "tcard cs-specimen cs-" +
          styles[t].id +
          (holo ? " cs-specular" : "") +
          (full ? " cs-bleed" : "") +
          (reveal ? " reveal" : "") +
          (motion ? "" : " cs-static"),
        onPointerMove: holo && motion ? trace : undefined,
        onPointerLeave: holo && motion ? reset : undefined,
        onPointerDown: holo && motion ? touch : undefined,
        style: { "--tone": r.color, "--green": b.d },
        "data-tier": card.rarity_tier,
        "data-style": format,
        "data-frame": styles[t].id,
      },
      h("div", { className: "cs-ground" }),
      h(
        "div",
        { className: "cs-photograph" },
        card.image_url
          ? h("img", {
              src: card.image_url,
              alt: [name, cardAuthor(card.photographer)].filter(Boolean).join(" · "),
              loading: "lazy",
              decoding: "async",
              key: card.image_url,
              onError: pictureError,
              style: { objectPosition: (card.focal_x ?? 50) + "% " + (card.focal_y ?? 50) + "%" },
            })
          : h("span", null, en ? "Photo coming soon" : "Foto em breve"),
        holo && foil(t),
      ),
      h("div", { className: "cs-baseplate" }),
      t > 0 && symbol("engrave", "art", t),
      t === 1 && !full && h("div", { className: "cs-tape", "aria-hidden": true }),
      h(
        "div",
        { className: "cs-ribbon" },
        h(JournalMark, { className: "cs-wl-lock" }),
      ),
      h(
        "div",
        { className: "cs-photo-foot" },
        h(
          "span",
          { className: "cs-biotag", title: card.primary_biome },
          icon("leaf", "3.9cqw"),
          en && b.s === "Amplo" ? "Widespread" : b.s,
        ),
      ),
      t > 0 && h("div", { className: "cs-emblem" }, symbol("seal", "seal", t)),
      h(
        "div",
        { className: "cs-caption" },
        h("strong", { className: "cs-name", style: { fontSize: size + "cqw" } }, name),
        h(
          "span",
          { className: "cs-taxon" },
          h(
            "i",
            { style: { fontSize: card.scientific_name?.length > 22 ? "3.9cqw" : "4.45cqw" } },
            card.scientific_name || "—",
          ),
          h("span", null, card.family || "—"),
          h("b", { title: card.conservation_status }, status?.code || "—"),
        ),
      ),
      metrics(card, field, en),
      valid && h("div", { className: "cs-meter", role: "meter", "aria-label": "Float",
        "aria-valuemin": 0, "aria-valuemax": 1, "aria-valuenow": value },
        h("span", { style: { width: Math.round(value * 1e6) / 1e4 + "%" } })),
      h(
        "div",
        {
          className: "cs-imprint",
          "data-long":
            (card.photographer || "").length > 15 ||
            String(card.serial_number || "").length + String(card.max_supply || "").length > 9,
        },
        h("span", { className: "cs-author" }, cardAuthor(card.photographer) || "—"),
        h(
          "b",
          null,
          card.serial_number
            ? (en ? "No. " : "Nº ") + card.serial_number + (card.max_supply ? "/" + card.max_supply : "")
            : "—",
        ),
        rankIcon && h("span", { className: "cs-tier", role: "img", "aria-label": rarityLabel(card.rarity_tier, en) }, rankIcon),
      ),
    );
  }

  function missing(view, lang) {
    const en = lang === "en";
    return view.failure
      ? en
        ? "Field data unavailable"
        : "Dados indisponíveis"
      : !view.rules
        ? en
          ? "Loading field data…"
          : "Carregando dados…"
        : en
          ? "No Field Notebook entry"
          : "Sem ficha no Caderno de Campo";
  }
  const Face = React.memo(function Face({ c, lang, reveal, fieldInfo, notebookView, model }) {
    const studio = React.useContext(Studio);
    const index = resolve(model, c);
    const pack = React.useContext(Pack);
    // A emissão determina a frente. A modalidade troca somente o conteúdo do painel.
    const equilibrio = !!(notebookView?.equilibrio || pack?.equilibrio);
    if ((equilibrio || (!notebookView && !fieldInfo)) && globalThis.EmaeAcervo?.animal(c)) {
      const holo = isFoil(c);
      const motion = studio?.motion ?? !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const props = {
        className: [holo && "cs-specular", reveal && "reveal", !motion && "cs-static"].filter(Boolean).join(" "),
        "data-tier": c.rarity_tier,
        style: { "--eq-rarity": rarityOf(c.rarity_tier).color },
        onPointerMove: holo && motion ? trace : undefined,
        onPointerLeave: holo && motion ? reset : undefined,
        onPointerDown: holo && motion ? touch : undefined,
      };
      return h(EmaeAcervo.Fauna, { card: c, lang, frame: styles[index]?.id || "legacy", props, reveal, equilibrio,
        engraving: index > 0 ? symbol("engrave", "art", index) : null,
        emblem: index > 0 ? symbol("seal", "seal", index) : null,
        foil: holo ? foil(Math.max(0, index)) : null });
    }
    const field = notebookView?.equilibrio ? EmaeAcervo.stats(c,lang) : notebookView && !notebookView.rules?.has(c.card_id) ? missing(notebookView, lang) : fieldInfo;
    if (index === -1) {
      const info = typeof field === "string" ? h("div", { className: "cs-legacy-note" }, field) : field;
      return h(ClassicFace, { c, lang, reveal, fieldInfo: info });
    }
    return printFace(
      c,
      index,
      field,
      lang,
      reveal,
      studio?.motion ?? !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    );
  });
  function button(text, action, className = "cs-alt", props = {}) {
    return h("button", { type: "button", className, onClick: action, ...props }, text);
  }
  function select(title, value, options, choose, extra = {}) {
    return h(
      "label",
      { className: "cs-select" },
      h("span", null, title),
      h(
        "select",
        { value, title: options.find(([id]) => id === value)?.[1], onChange: (e) => choose(e.target.value), ...extra },
        options.map(([id, label]) => h("option", { key: id, value: id }, label)),
      ),
    );
  }
  const choices = (en) => labels(en).map((x) => [x.id, x.name]);
  function Inspector({ lang, card, scene }) {
    const studio = React.useContext(Studio);
    if (!studio?.authorized) return null;
    return h(
      "div",
      { className: "cs-inspector" },
      h(PackLabel, { card, lang }),
      studio.motion && isFoil(card) && issued(card) !== "legacy" &&
        button(lang === "en" ? "Shine" : "Passar luz", () => shine(scene.current)),
    );
  }
  // The launcher and dialog share the lifetime of the Today cover.
  function Shortcut({ lang, client, loadCards }) {
    const studio = React.useContext(Studio);
    const [open, show] = React.useState(false);
    if (!studio?.authorized) return null;
    return h(
      React.Fragment,
      null,
      button(lang === "en" ? "Card studio" : "Estúdio de cartas", () => show(true), "cs-shortcut", {
        "aria-haspopup": "dialog",
        "aria-expanded": open,
      }),
      open && h(Gallery, { loadCards, client, lang, studio, close: () => show(false) }),
    );
  }
  function Feedback({ client, lang, model, choose, sample }) {
    const en = lang === "en",
      t = (pt, eng) => (en ? eng : pt);
    const [score, rate] = React.useState(""),
      [readable, clarity] = React.useState(""),
      [note, write] = React.useState(""),
      [result, status] = React.useState(""),
      busy = React.useRef(false);
    const pending = result === "sending";
    const valid = score !== "" && readable !== "";
    async function send(e) {
      e.preventDefault();
      if (!valid || busy.current) return;
      busy.current = true;
      status("sending");
      const review = { source: "estudio_cartas_alfa_v1", model, appearance: Number(score), legibility: readable };
      const text = [
        "[Estúdio de cartas] " + modelName(model, false),
        "Visual " + score + "/5",
        "Leitura " + readable,
        note.trim(),
      ]
        .filter(Boolean)
        .join(" · ");
      try {
        const response = await client.rpc("app_send_feedback", {
          p_category: "sugestao",
          p_area: "Cartas",
          p_message: text,
          p_context: review,
        });
        status(response.error || !response.data ? "error" : "sent");
      } catch {
        status("error");
      } finally {
        busy.current = false;
      }
    }
    if (result === "sent")
      return h(
        "div",
        { className: "cs-sent", role: "status" },
        h("strong", null, t("Opinião recebida. Obrigado!", "Thanks for your feedback!")),
        button(t("Avaliar outro modelo", "Rate another design"), () => {
          status("");
          rate("");
          clarity("");
          write("");
        }),
      );
    return h(
      "form",
      { className: "cs-review", onSubmit: send },
      sample && h("div", { className: "ea-review-card" }, sample(model)),
      h("h3", null, t("O que achou da moldura?", "How does this frame look?")),
      h(
        "div",
        { className: "cs-fields" },
        select(t("Modelo avaliado", "Design"), model, choices(en), choose, { disabled: pending }),
        select(
          t("Visual", "Appearance"),
          score,
          [["", t("Dê uma nota", "Rate it")], ...["5", "4", "3", "2", "1"].map((n) => [n, n + " / 5"])],
          rate,
          { disabled: pending, required: true },
        ),
        select(
          t("Leitura dos dados", "Reading the card"),
          readable,
          [
            ["", t("Escolha", "Choose")],
            ["fácil", t("Fácil", "Easy")],
            ["regular", t("Regular", "Fair")],
            ["difícil", t("Difícil", "Difficult")],
          ],
          clarity,
          { disabled: pending, required: true },
        ),
      ),
      h(
        "label",
        { className: "cs-select" },
        t("O que você mudaria? (opcional)", "What would you change? (optional)"),
        h("textarea", {
          rows: 3,
          maxLength: 600,
          disabled: pending,
          value: note,
          onChange: (e) => write(e.target.value),
        }),
      ),
      h(
        "div",
        { className: "cs-row" },
        h(
          "small",
          null,
          t("Só enviamos sua avaliação quando você confirmar.", "Your review is only sent when you submit."),
        ),
        h(
          "button",
          { type: "submit", className: "cs-cta", disabled: !valid || pending },
          pending ? t("Enviando…", "Sending…") : t("Enviar opinião", "Send feedback"),
        ),
      ),
      result === "error" &&
        h(
          "p",
          { role: "alert" },
          t(
            "Não foi possível enviar. Seus comentários continuam aqui. Tente mais tarde.",
            "Unable to send. Your comments are still here. Try again later.",
          ),
        ),
    );
  }

  function Magnifier() {
    return h("svg", { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none",
      stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", "aria-hidden": true },
      h("circle", { cx: 10, cy: 10, r: 7 }),
      h("path", { d: "m15 15 6 6M7 10h6m-3-3v6" }));
  }

  // Use the same card renderer and notebook context even in the enlarged view.
  function CloseUp({ card, frames, start, lang, close }) {
    const en = lang === "en", ref = React.useRef(null);
    const [position, move] = React.useState(start);
    const step = (by) => move((n) => (n + by + frames.length) % frames.length);
    const id = frames[position], many = frames.length > 1;
    React.useLayoutEffect(() => {
      const d = ref.current;
      d.showModal();
      return () => d.close();
    }, []);
    return h(
      "dialog",
      {
        ref, className: "ea-closeup", "aria-labelledby": "ea-large-frame",
        onCancel: (e) => { e.preventDefault(); e.stopPropagation(); close() },
        onClick: (e) => { if (e.target === ref.current) close() },
        onKeyDown: (e) => {
          if (!many || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
          }
        },
      },
      h("div", { className: "ea-closeup-inner" },
        h("div", { className: "cs-row" },
          h("strong", { id: "ea-large-frame", "aria-live": "polite" },
            modelName(id, en), many && h("small", null, position + 1 + " / " + frames.length)),
          button("×", close, "cs-close", { "aria-label": en ? "Close enlarged view" : "Fechar ampliação" })),
        h("div", { className: "cs-print" }, h(StudioCard, { card, id, lang })),
        many && h("div", { className: "ea-browse" },
          button(en ? "← Previous" : "← Anterior", () => step(-1)),
          button(en ? "Next →" : "Próxima →", () => step(1)))),
    );
  }

  // Only the motion preference persists. Frames and finishes stay local to this preview.
  function Gallery({ loadCards, lang, studio, client, close }) {
    const [cards, setCards] = React.useState([]);
    const [status, setStatus] = React.useState("loading");
    const loading = status === "loading";
    React.useEffect(() => {
      if (!loading) return;
      let current = true;
      async function read() {
        try {
          const { data, error } = await loadCards();
          if (!current) return;
          if (error || !Array.isArray(data)) throw new Error();
          setCards(data);
          setStatus("ready");
        } catch {
          if (current) setStatus("error");
        }
      }
      read();
      return () => { current = false };
    }, [loadCards, loading]);
    const en = lang === "en",
      t = (pt, eng) => (en ? eng : pt),
      dialog = React.useRef(null),
      grid = React.useRef(null);
    const examples = typeof landingGalleryCards === "undefined" ? [] : landingGalleryCards;
    const owned = cards.length > 0,
      list = owned || status !== "ready" ? cards : examples;
    const [pick, setPick] = React.useState(""),
      [finish, setFinish] = React.useState("actual"),
      [page, change] = React.useState("gallery");
    const [left, setLeft] = React.useState("legacy"),
      [right, setRight] = React.useState("jade");
    const [feedbackFor, setFeedbackFor] = React.useState("legacy");
    const [reviewKey, startReview] = React.useState(0);
    const [zoom, enlarge] = React.useState(null);
    const navigation = React.useRef(null);
    const key = (c, i) => String(c.card_id || "demo-" + i);
    const original = list.find((c, i) => key(c, i) === pick) || list.find(isFoil) || list[0];
    const [failedImage, markUnavailable] = React.useState(null);
    const unavailable = original && (!original.image_url || original.image_url === failedImage);
    const preview = original && {
      ...original,
      image_url: unavailable ? null : original.image_url,
      art_style_key: finish === "actual" ? original.art_style_key : finish,
    };
    const view = React.useContext(NotebookView);
    const [field, setField] = React.useState(!!view && owned);
    const [lookup, update] = React.useState(null),
      [error, fail] = React.useState(false),
      [attempt, retry] = React.useState(0);
    React.useEffect(() => {
      if (globalThis.EmaeAcervo || !field || !owned || view || lookup) return;
      let live = true;
      fail(false);
      client
        .rpc("app_field_notebook_cards")
        .then(({ data, error }) => {
          if (!live) return;
          if (error) fail(true);
          else update(new Map((data || []).map((r) => [r.card_id, r])));
        })
        .catch(() => {
          if (live) fail(true);
        });
      return () => {
        live = false;
      };
    }, [field, owned, view, client, attempt, lookup]);
    const notebook = field && owned ? view || (globalThis.EmaeAcervo ? { equilibrio: true, lang } : { rules: lookup, failure: error, lang }) : null;
    React.useLayoutEffect(() => {
      const d = dialog.current,
        old = document.body.style.overflow;
      d.showModal();
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = old;
        d.close();
      };
    }, []);
    React.useEffect(() => {
      if (grid.current && studio.motion) shine(grid.current);
    }, [pick, finish, page, left, right]);
    const models = choices(en);
    const forms = [
      ["actual", t("Original", "Original")],
      ["common_frame", t("Com moldura", "Framed")],
      ["holographic", t("Holográfica", "Holographic")],
      ["full_art", t("Arte completa", "Full art")],
      ["holo_full_art", t("Arte completa holográfica", "Holographic full art")],
    ];
    function tab(next) {
      change(next);
      dialog.current.scrollTop = 0;
      navigation.current.querySelector('[data-view="' + next + '"]').focus({ preventScroll: true });
    }
    function review(id) {
      // A single draft belongs to the design chosen from the gallery.
      if (id !== feedbackFor) startReview((n) => n + 1);
      setFeedbackFor(id);
      tab("rate");
    }
    const frames = page === "compare" ? [left, right] : models.map(([id]) => id);
    function print(id, index) {
      const name = modelName(id, en);
      const open = () => enlarge(index == null ? { frames: [id], start: 0 } : { frames, start: index });
      return h(React.Fragment, null,
        h("div", { className: "cs-print", onClick: open }, h(StudioCard, { card: preview, id, lang })),
        h("div", { className: "cs-title" },
          h("h3", null, name),
          button(h(Magnifier), open, "ea-magnify", {
            "aria-label": t("Ampliar ", "Enlarge ") + name, "aria-haspopup": "dialog",
          })),
      );
    }
    function tile(id, i) {
      const selected = owned && issued(original) === id;
      return h(
        "article",
        { key: i, className: "cs-tile", "data-issued": selected || undefined },
        page === "compare" &&
          select(t("Moldura ", "Frame ") + (i ? "B" : "A"), id, models, i ? setRight : setLeft),
        print(id, i),
        page === "gallery" &&
          h("small", { className: "ea-caption" },
            selected ? t("Deste exemplar", "Issued frame") : labels(en)[i][en ? "en" : "pt"]),
        h(
          "div",
          { className: "cs-actions" },
          page === "gallery" &&
            button(t("Comparar", "Compare"), () => {
              const base = issued(original);
              setLeft(id !== base ? base : id === "legacy" ? "jade" : "legacy");
              setRight(id);
              tab("compare");
            }, "cs-alt", { "aria-label": t("Comparar ", "Compare ") + modelName(id, en) }),
          button(t("Avaliar", "Rate"), () => review(id), "cs-alt", {
            "aria-label": t("Avaliar ", "Rate ") + modelName(id, en),
          }),
        ),
      );
    }
    return ReactDOM.createPortal(
      h(
        "dialog",
        {
          ref: dialog,
          id: "ea-studio", className: "cs-dialog ea-studio",
          onErrorCapture: (event) => {
            const img = event.target;
            if (img.matches(".cs-print img") && img.getAttribute("src") === original?.image_url)
              markUnavailable(original.image_url);
          },
          "aria-labelledby": "cs-title",
          onCancel: (e) => {
            e.preventDefault();
            close();
          },
          onClick: (e) => {
            if (e.target === dialog.current) close();
          },
        },
        h(
          "div",
          { className: "cs-content" },
          h(
            "div",
            { className: "cs-head cs-row" },
            h(
              "div",
              { className: "cs-heading" },
              h("h2", { id: "cs-title" }, t("Estúdio de cartas", "Card studio")),
              h("span", { className: "cs-alpha" }, t("Alfa", "Alpha")),
            ),
            button("×", close, "cs-close", { "aria-label": t("Fechar estúdio", "Close studio") }),
            h(
              "nav",
              { ref: navigation, "aria-label": t("Opções do estúdio", "Studio options") },
              [
                ["gallery", t("Modelos", "Designs")],
                ["compare", t("Comparar", "Compare")],
                ["rate", t("Opinião", "Feedback")],
              ].map(([id, label]) =>
                button(label, () => tab(id), page === id ? "cs-on" : "cs-alt", {
                  key: id, "data-view": id,
                  "aria-pressed": page === id,
                }),
              ),
            ),
          ),
          h(
            "div",
            { hidden: page !== "rate" },
            h(NotebookView.Provider, { value: notebook },
              h(Feedback, { key: reviewKey, client, lang, model: feedbackFor, choose: setFeedbackFor,
                sample: page === "rate" && preview ? print : null })),
          ),
          page !== "rate" && status === "error" &&
            h("p", { role: "alert" },
              t("Não foi possível carregar as cartas. ", "Could not load cards. "),
              button(t("Tentar novamente", "Retry"), () => setStatus("loading")),
            ),
          page !== "rate" && status !== "error" &&
            (preview
              ? h(
                  React.Fragment,
                  null,
                  h(
                    "div",
                    { className: "cs-fields ea-settings" },
                    select(
                      owned ? t("Seu exemplar", "Your copy") : t("Demonstração", "Demo"),
                      key(original, list.indexOf(original)),
                      list.map((c, i) => [
                        key(c, i),
                        c.common_name + (c.serial_number ? " · " + (en ? "No. " : "Nº ") + c.serial_number : ""),
                      ]),
                      setPick,
                    ),
                    select(t("Acabamento", "Finish"), finish, forms, setFinish),
                    owned &&
                      select(
                        t("Modo de jogo", "Game mode"),
                        field ? "field" : "super",
                        [
                          ["super", t("Super Trunfo", "Super Trump")],
                          ["field", globalThis.EmaeAcervo ? "Equilíbrio" : t("Caderno de Campo", "Field Notebook")],
                        ],
                        (id) => setField(id === "field"),
                      ),
                  ),
                  h(
                    "div",
                    { className: "cs-row cs-current" },
                    owned && h(PackLabel, { card: original, lang }),
                    !owned && h("small", null, t("Galeria pública", "Public gallery")),
                    unavailable && h("small", { role: "status" }, t("Foto indisponível", "Photo unavailable")),
                    finish !== "actual" && h("span", { className: "ea-trial", role: "status" }, t("Simulação", "Preview")),
                    isFoil(preview) && studio.motion &&
                      button(t("Passar luz", "Shine"), () => shine(grid.current)),
                    h(
                      "label",
                      { className: "cs-check" },
                      h("input", {
                        type: "checkbox",
                        checked: !studio.motion,
                        disabled: studio.reduce,
                        onChange: (e) => studio.customize({ motion: !e.target.checked }),
                      }),
                      t("Sem movimento", "Reduce motion"),
                    ),
                  ),
                  !studio.saved && h("small", { role: "status" },
                    t("Preferência de movimento válida só nesta sessão.", "Motion setting for this session only.")),
                  error && field && button(t("Tentar carregar o Caderno novamente", "Retry Field Notebook"),
                    () => retry((v) => v + 1)),
                  h(
                    NotebookView.Provider,
                    { value: notebook },
                    h(
                      "div",
                      { ref: grid, className: "cs-grid" + (page === "compare" ? " cs-pair" : "") },
                      frames.map(tile),
                    ),
                  ),
                  h("details", { className: "ea-frame-info" },
                    h("summary", null, t("Sobre as molduras", "About frames")),
                    h("p", null, owned
                      ? t("Experimente as sete molduras e os acabamentos. Sua carta continua como veio no pacote.",
                          "Try all seven frames and finishes. Your card stays as it came in the pack.")
                      : t("Exemplos da galeria pública. Abra um pacote para ver seus exemplares.",
                          "Public gallery samples. Open a pack to see your own cards.")),
                    h("p", null, odds(en))),
                )
              : h(
                  "p",
                  { role: "status" },
                  loading
                    ? t("Carregando cartas…", "Loading cards…")
                    : t("Abra um pacote para testar seus exemplares.", "Open a pack to try your cards."),
                )),
          zoom && h(NotebookView.Provider, { value: notebook },
            h(CloseUp, { ...zoom, card: preview, lang, close: () => enlarge(null) })),
        ),
      ),
      document.body,
    );
  }
  function StudioCard({ card, id, lang }) {
    const notebookView = React.useContext(NotebookView);
    const info = notebookView && !notebookView.equilibrio ? notebookStats(notebookView.rules?.get(card.card_id), lang) : null;
    return h(Face, { c: card, lang, fieldInfo: info, notebookView, model: id });
  }
  function supportFinish(format) {
    if (!isFoil({ art_style_key: format })) return;
    const motion = !document.documentElement.classList.contains("cs-reduced") &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return {
      foil: foil(0),
      props: {
        className: motion ? "cs-specular" : "cs-specular cs-static",
        onPointerMove: motion ? trace : undefined,
        onPointerLeave: motion ? reset : undefined,
        onPointerDown: motion ? touch : undefined,
      },
    };
  }
  window.WildLensCards = Object.freeze({
    supportFinish,
    editionIcon,
    Provider,
    Symbols,
    Face,
    Inspector,
    Shortcut,
    PackFrames,
    PackLabel,
    PackTools,
  });
})();
