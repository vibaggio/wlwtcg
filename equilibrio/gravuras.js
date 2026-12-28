// Gravuras originais do Estúdio. A coleção usa React e a mesa usa SVG nativo.
// Cada documento instala uma única cópia dos desenhos.
globalThis.EmaeGravuras = function (h) {
  "use strict";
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
  function definitions() {
    return h("svg", { width: 0, height: 0, "aria-hidden": true, focusable: "false",
      style: { position: "absolute", overflow: "hidden" } },
      h("defs", null, ...[1, 2, 3, 4, 5].flatMap(i => [seal(i), engraving(i)])));
  }
  return { definitions, symbol };
};
