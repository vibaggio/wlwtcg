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
    { id: "kraft", name: "Caderneta", pt: "Expedições", en: "Expeditions" },
    { id: "jade", name: "Reserva", pt: "Série de colecionador", en: "Collector series" },
    { id: "film", name: "Fotograma", pt: "Dia da Fotografia", en: "Photography Day" },
    { id: "water", name: "Várzea", pt: "Áreas úmidas", en: "Wetlands" },
    { id: "sun", name: "Jubileu", pt: "Aniversário WildLens", en: "WildLens anniversary" },
  ];
  const isFoil = (card) => ["holographic", "holo_full_art"].includes(card.art_style_key);
  const labels = (en) => [
    ...styles,
    { id: "auto", name: en ? "Automatic" : "Automático" },
    { id: "mixed", name: en ? "Mixed collection" : "Coleção variada" },
    { id: "classic", name: en ? "Classic" : "Clássico" },
  ];
  const modelName = (id, en) => labels(en).find((x) => x.id === id)?.name || "Atlas";
  function resolve(id, card) {
    if (id === "classic") return -1;
    if (id === "mixed") {
      // Deterministic through filtering, reordering and opening an album.
      const key = String(card.card_id || [card.scientific_name, card.serial_number, card.float_score].join("/"));
      let hash = 0;
      for (let i = 0; i < key.length; i++) hash = (Math.imul(hash, 31) + key.charCodeAt(i)) >>> 0;
      return hash % styles.length;
    }
    const fixed = styles.findIndex((s) => s.id === id);
    return fixed < 0 ? (isFoil(card) ? 2 : 0) : fixed;
  }
  function preferences(key) {
    try {
      const saved = key && JSON.parse(localStorage.getItem(key));
      return {
        model: labels(false).some((s) => s.id === saved?.model) ? saved.model : "auto",
        motion: saved?.motion !== false,
      };
    } catch {
      return { model: "auto", motion: true };
    }
  }
  const Studio = React.createContext(null);
  // During the alpha, opening a pack always previews the mixed collection.
  // The immutable, randomly assigned copy ID supplies the draw. Never resample
  // on render, sort, receipt recovery or zoom. The selection is cosmetic only.
  const Pack = React.createContext(false);
  function PackFrames({ children }) {
    return h(Pack.Provider, { value: true }, children);
  }
  function PackLabel({ card, lang }) {
    if (!React.useContext(Pack)) return null;
    const frame = styles[resolve("mixed", card)];
    return h(
      "span",
      { className: "cs-pack-label", "data-design": frame.id },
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
      h("span", { className: "cs-frame-prefix" }, lang === "en" ? "Frame" : "Moldura"),
      h("strong", null, frame.name),
    );
  }
  function PackTools({ lang, cards }) {
    const studio = React.useContext(Studio);
    const active = React.useContext(Pack);
    const [zoom, setZoom] = React.useState(false);
    const [previous, setPrevious] = React.useState(null);
    if (!active || !cards.length) return null;
    const en = lang === "en",
      t = (pt, eng) => (en ? eng : pt);
    const keep = studio?.model === "mixed";
    function apply() {
      if (keep && previous) {
        studio.customize({ model: previous });
        setPrevious(null);
      } else if (!keep) {
        setPrevious(studio.model);
        studio.customize({ model: "mixed" });
      }
    }
    return h(
      "div",
      { className: "cs-pack-tools" + (zoom ? " cs-pack-large" : "") },
      h(
        "div",
        { className: "cs-pack-copy" },
        h("strong", null, t("Molduras do alfa", "Alpha frames")),
        h(
          "span",
          { role: "status" },
          keep
            ? studio.saved
              ? t(
                  "Coleção variada ativa. Cada carta mantém sua moldura.",
                  "Mixed collection on. Each card keeps its frame.",
                )
              : t("Coleção variada ativa só nesta sessão.", "Mixed collection is on for this session only.")
            : t(
                "Cada carta recebe uma das seis molduras ao acaso.",
                "Each card gets one of six frames at random.",
              ),
        ),
      ),
      h(
        "div",
        { className: "cs-pack-actions" },
        button(
          zoom ? t("Voltar à grade", "Back to grid") : t("Ampliar cartas", "Enlarge cards"),
          () => setZoom((v) => !v),
          "cs-zoom-button",
          { "aria-pressed": zoom },
        ),
        studio?.authorized &&
          (!keep || previous) &&
          button(
            keep ? t("Desfazer", "Undo") : t("Usar em toda a coleção", "Use across collection"),
            apply,
            "cs-keep-button",
          ),
      ),
    );
  }

  function Provider({ userId, children }) {
    const key = userId ? "wl_card_design_v1_" + userId : null;
    const [pref, setPref] = React.useState(() => preferences(key)),
      [saved, setSaved] = React.useState(true);
    const [open, show] = React.useState(false),
      [reduce, setReduce] = React.useState(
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
      () => ({ model: pref.model, motion, reduce, saved, customize, open, show, authorized: !!key }),
      [pref, motion, reduce, saved, open, key, customize],
    );
    return h(Studio.Provider, { value }, h(Symbols), children);
  }
  const bitmap = {
    comum: "M12 4a8 8 0 1 0 .01 0Z",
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
    const holo = ["holographic", "holo_full_art"].includes(card.art_style_key),
      full = ["full_art", "holo_full_art"].includes(card.art_style_key);
    const r = rarityOf(card.rarity_tier),
      b = biomeStyle(card.primary_biome),
      status = iucnBadge(card.conservation_status);
    const value = Number(card.float_score),
      valid = card.float_score != null && Number.isFinite(value),
      pc = valid ? Math.max(0, Math.min(100, Math.round(value * 1000) / 10)) : 0,
      score = valid ? String(card.float_score).replace(".", en ? "." : ",") : "—";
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
              alt: [name, card.photographer].filter(Boolean).join(" · "),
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
        h("span", { className: "cs-wl-lock" }, h("img", { src: "brand/mark.svg", alt: "" }), "WildLens"),
        h(
          "span",
          { className: "cs-tier" },
          h(
            "svg",
            { width: "4.5cqw", height: "4.5cqw", viewBox: "0 0 24 24", "aria-hidden": true },
            h("path", {
              fill: r.color,
              stroke: "currentColor",
              strokeWidth: 1.05,
              fillRule: "evenodd",
              d: bitmap[card.rarity_tier] || bitmap.comum,
            }),
          ),
          rarityLabel(card.rarity_tier, en),
        ),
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
        holo && h("span", { className: "cs-holotag" }, icon("flash", "3.8cqw"), "Holo"),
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
      h("div", { className: "cs-meter", title: "Float " + score }, h("span", { style: { width: pc + "%" } })),
      h(
        "div",
        {
          className: "cs-imprint",
          "data-long":
            (card.photographer || "").length > 15 ||
            score.length > 8 ||
            String(card.serial_number || "").length + String(card.max_supply || "").length > 9,
        },
        h("span", { className: "cs-author" }, card.photographer ? "© " + card.photographer : "—"),
        h("span", { className: "cs-score", title: "Float", "aria-label": "Float " + score }, score),
        h(
          "b",
          null,
          card.serial_number
            ? (en ? "No. " : "Nº ") + card.serial_number + (card.max_supply ? "/" + card.max_supply : "")
            : "—",
        ),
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
    // The public gallery is mounted in a separate React root. It shares the definitions, never account settings.
    const inPack = React.useContext(Pack);
    const index = resolve(inPack ? "mixed" : model || studio?.model || "auto", c);
    if (index === -1) return h(ClassicFace, { c, lang, reveal, fieldInfo });
    const field = notebookView && !notebookView.rules?.has(c.card_id) ? missing(notebookView, lang) : fieldInfo;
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
        { value, onChange: (e) => choose(e.target.value), ...extra },
        options.map(([id, label]) => h("option", { key: id, value: id }, label)),
      ),
    );
  }
  const choices = (en) => labels(en).map((x) => [x.id, x.name]);
  function modelChoice(studio, en, onChoice) {
    return select(en ? "Card frame" : "Moldura das cartas", studio.model, choices(en), (model) => {
      studio.customize({ model });
      onChoice?.(model);
    });
  }
  function Inspector({ lang, card, scene }) {
    const studio = React.useContext(Studio),
      en = lang === "en";
    const inPack = React.useContext(Pack);
    if (!studio?.authorized) return null;
    if (inPack)
      return h(
        "div",
        { className: "cs-inspector" },
        h(PackLabel, { card, lang }),
        studio.motion && isFoil(card) && button(en ? "Shine" : "Passar luz", () => shine(scene.current)),
      );
    return h(
      "div",
      { className: "cs-inspector" },
      modelChoice(studio, en),
      studio.motion &&
        isFoil(card) &&
        studio.model !== "classic" &&
        button(en ? "Shine" : "Passar luz", () => shine(scene.current)),
      h(
        "small",
        { role: "status" },
        studio.saved
          ? en
            ? "Applies to your view on this device."
            : "Vale para sua visualização neste dispositivo."
          : en
            ? "For this session only."
            : "Disponível apenas nesta sessão.",
      ),
    );
  }
  function Shortcut({ lang, onNavigate }) {
    const studio = React.useContext(Studio);
    if (!studio?.authorized) return null;
    return button(
      lang === "en" ? "Card studio" : "Estúdio de cartas",
      () => {
        studio.show(true);
        onNavigate("colecao");
      },
      "cs-shortcut",
      { "aria-haspopup": "dialog" },
    );
  }
  function Entry({ cards, loading, client, lang }) {
    const studio = React.useContext(Studio),
      en = lang === "en";
    if (!studio?.authorized) return null;
    const hint =
      studio.model === "auto"
        ? en
          ? "Atlas for regular cards, Reserva for foils."
          : "Atlas para cartas sem brilho e Reserva para holográficas."
        : studio.model === "mixed"
          ? en
            ? "Each card keeps the frame from its pack."
            : "Cada exemplar mantém a moldura do pacote."
          : studio.model === "classic"
            ? en
              ? "Original WildLens design."
              : "Visual original do WildLens."
            : en
              ? "Same frame for every card."
              : "A mesma moldura para todas as cartas.";
    return h(
      "section",
      { className: "cs-entry" },
      h(
        "div",
        null,
        h("strong", null, en ? "Card studio" : "Estúdio de cartas"),
        h("span", { className: "cs-alpha" }, en ? "Alpha" : "Alfa"),
        h(
          "small",
          { role: "status" },
          studio.saved
            ? hint
            : en
              ? "Changes last for this session only."
              : "O navegador só permitiu salvar nesta sessão.",
        ),
      ),
      modelChoice(studio, en),
      button(en ? "Try & rate" : "Testar e avaliar", () => studio.show(true), "cs-cta", {
        "aria-haspopup": "dialog",
      }),
      studio.open && h(Gallery, { cards, client, lang, loading, studio }),
    );
  }
  function Feedback({ client, lang, initial }) {
    const en = lang === "en",
      t = (pt, eng) => (en ? eng : pt);
    const [model, choose] = React.useState(initial),
      [score, rate] = React.useState(""),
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
      h("h3", null, t("Qual modelo você manteria?", "Which design would you keep?")),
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

  // The four finish simulations are confined to this dialog. Only the frame and motion
  // preference survive closing it. The actual edition always comes from the inventory.
  function Gallery({ cards, lang, loading, studio, client }) {
    const en = lang === "en",
      t = (pt, eng) => (en ? eng : pt),
      dialog = React.useRef(null),
      grid = React.useRef(null);
    const examples = typeof landingGalleryCards === "undefined" ? [] : landingGalleryCards;
    const owned = cards.length > 0,
      list = owned ? cards : loading ? [] : examples;
    const [pick, setPick] = React.useState(""),
      [finish, setFinish] = React.useState("actual"),
      [page, change] = React.useState("gallery");
    const [left, setLeft] = React.useState("classic"),
      [right, setRight] = React.useState(styles.some((x) => x.id === studio.model) ? studio.model : "jade");
    const [feedbackFor, setFeedbackFor] = React.useState(studio.model);
    const key = (c, i) => String(c.card_id || "demo-" + i);
    const original = list.find((c, i) => key(c, i) === pick) || list.find(isFoil) || list[0];
    const preview = original && (finish === "actual" ? original : { ...original, art_style_key: finish });
    const close = () => studio.show(false);
    const view = React.useContext(NotebookView);
    const [field, setField] = React.useState(!!view && owned);
    const [lookup, update] = React.useState(null),
      [error, fail] = React.useState(false),
      [attempt, retry] = React.useState(0);
    React.useEffect(() => {
      if (!field || !owned || view || lookup) return;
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
    const notebook = field && owned ? view || { rules: lookup, failure: error, lang } : null;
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
    const models = choices(en).filter(([id]) => !["auto", "mixed"].includes(id));
    const forms = [
      ["actual", t("Acabamento original", "Original finish")],
      ["common_frame", t("Com moldura", "Framed")],
      ["holographic", t("Holográfica", "Holographic")],
      ["full_art", t("Arte completa", "Full art")],
      ["holo_full_art", t("Arte completa holográfica", "Holographic full art")],
    ];
    function tab(next) {
      change(next);
      dialog.current.scrollTop = 0;
    }
    function review(id) {
      setFeedbackFor(id);
      tab("rate");
    }
    function tile(id, i) {
      const selected = studio.model === id;
      return h(
        "article",
        { key: i, className: "cs-tile" },
        page === "compare" &&
          select(t("Moldura ", "Frame ") + (i ? "B" : "A"), id, models, i ? setRight : setLeft),
        h("div", { className: "cs-print" }, h(StudioCard, { card: preview, id, lang })),
        h(
          "div",
          { className: "cs-title" },
          h("h3", null, modelName(id, en)),
          page === "gallery" && h("small", null, styles[i][en ? "en" : "pt"]),
        ),
        h(
          "div",
          { className: "cs-actions" },
          button(
            selected ? t("Em uso", "In use") : t("Usar", "Use"),
            () => {
              studio.customize({ model: id });
              setFeedbackFor(id);
            },
            selected ? "cs-on" : "cs-cta",
            { "aria-pressed": selected },
          ),
          page === "gallery" &&
            button(t("Comparar", "Compare"), () => {
              setLeft("classic");
              setRight(id);
              tab("compare");
            }),
          button(t("Avaliar", "Rate"), () => review(id)),
        ),
      );
    }
    return ReactDOM.createPortal(
      h(
        "dialog",
        {
          ref: dialog,
          className: "cs-dialog",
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
            { className: "cs-head" },
            h(
              "div",
              { className: "cs-heading" },
              h("h2", { id: "cs-title" }, t("Estúdio de cartas", "Card studio")),
              h("span", { className: "cs-alpha" }, t("Alfa", "Alpha")),
            ),
            button("×", close, "cs-close", { "aria-label": t("Fechar estúdio", "Close studio") }),
          ),
          h(
            "div",
            { className: "cs-row" },
            h(
              "nav",
              { "aria-label": t("Opções do estúdio", "Studio options") },
              [
                ["gallery", t("Modelos", "Designs")],
                ["compare", t("Comparar", "Compare")],
                ["rate", t("Opinião", "Feedback")],
              ].map(([id, label]) =>
                button(label, () => tab(id), page === id ? "cs-on" : "cs-alt", {
                  key: id,
                  "aria-pressed": page === id,
                }),
              ),
            ),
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
          h(
            "div",
            { hidden: page !== "rate" },
            h(Feedback, { client, lang, initial: feedbackFor, key: feedbackFor }),
          ),
          page !== "rate" &&
            (preview
              ? h(
                  React.Fragment,
                  null,
                  h(
                    "div",
                    { className: "cs-fields" },
                    select(
                      owned ? t("Seu exemplar", "Your copy") : t("Demonstração", "Demo"),
                      key(original, list.indexOf(original)),
                      list.map((c, i) => [
                        key(c, i),
                        c.common_name + (c.serial_number ? " · " + (en ? "No. " : "Nº ") + c.serial_number : ""),
                      ]),
                      setPick,
                    ),
                    select(t("Simular acabamento", "Preview finish"), finish, forms, setFinish),
                    owned &&
                      select(
                        t("Modo de jogo", "Game mode"),
                        field ? "field" : "super",
                        [
                          ["super", t("Super Trunfo", "Super Trump")],
                          ["field", t("Caderno de Campo", "Field Notebook")],
                        ],
                        (id) => setField(id === "field"),
                      ),
                  ),
                  h(
                    "p",
                    { className: "cs-help" },
                    owned
                      ? t(
                          "As seis molduras são grátis no alfa. Só o visual muda para você.",
                          "All six frames are free in alpha. Only your view changes.",
                        )
                      : t(
                          "Exemplos da galeria pública. Abra um pacote para ver seus exemplares.",
                          "Public gallery samples. Open a pack to see your own cards.",
                        ),
                    " ",
                    finish !== "actual" &&
                      h(
                        "b",
                        null,
                        t(
                          "Simulação. O acabamento original permanece no jogo.",
                          "Preview only. Your card retains its original finish.",
                        ),
                      ),
                  ),
                  error &&
                    field &&
                    button(t("Tentar carregar o Caderno novamente", "Retry Field Notebook"), () =>
                      retry((v) => v + 1),
                    ),
                  h(
                    "div",
                    { className: "cs-row cs-current" },
                    modelChoice(studio, en, setFeedbackFor),
                    h(
                      "small",
                      { role: "status" },
                      studio.saved
                        ? t("Escolha salva neste dispositivo.", "Selection saved on this device.")
                        : t("Escolha válida só nesta sessão.", "Selection valid for this session only."),
                    ),
                    isFoil(preview) &&
                      studio.motion &&
                      button(t("Passar luz", "Shine"), () => shine(grid.current), "cs-alt"),
                  ),
                  h(
                    NotebookView.Provider,
                    { value: notebook },
                    h(
                      "div",
                      { ref: grid, className: "cs-grid" + (page === "compare" ? " cs-pair" : "") },
                      page === "compare" ? [tile(left, 0), tile(right, 1)] : styles.map((s, i) => tile(s.id, i)),
                    ),
                  ),
                )
              : h(
                  "p",
                  { role: "status" },
                  loading
                    ? t("Carregando cartas…", "Loading cards…")
                    : t("Abra um pacote para testar seus exemplares.", "Open a pack to try your cards."),
                )),
        ),
      ),
      document.body,
    );
  }
  function StudioCard({ card, id, lang }) {
    const notebookView = React.useContext(NotebookView);
    const info = notebookView ? notebookStats(notebookView.rules?.get(card.card_id), lang) : null;
    return h(Face, { c: card, lang, fieldInfo: info, notebookView, model: id });
  }
  window.WildLensCards = Object.freeze({
    Provider,
    Face,
    Entry,
    Inspector,
    Shortcut,
    PackFrames,
    PackLabel,
    PackTools,
  });
})();
