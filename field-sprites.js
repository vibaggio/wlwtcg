/* WildLens • original pixel layers. The same drawings serve the badge, the
   dressing room, the expedition and the catalogue. Coordinates are logical pixels. */
const FieldSprites = (() => {
  const ink = '#252433',
    white = '#fff4cf',
    gold = '#ffbf47',
    amber = '#c67333',
    cyan = '#61dce2';
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  const tint = (col, f) =>
    '#' +
    col
      .slice(1)
      .match(/../g)
      .map((k) =>
        clamp(parseInt(k, 16) * (1 - Math.abs(f)) + (f > 0 ? 255 * f : 0))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  function surface(width = 48, height = 54) {
    const grid = Array.from({ length: height }, () => Array(width).fill(null));
    function dot(x, y, color) {
      if (x >= 0 && x < width && y >= 0 && y < height) grid[y][x] = color;
    }
    function box(x, y, w, h, c, corner = 0) {
      for (let j = 0; j < h; j++) {
        const inset = Math.max(0, corner - Math.min(j, h - 1 - j));
        for (let i = inset; i < w - inset; i++) dot(x + i, y + j, c);
      }
    }
    function oval(x, y, rx, ry, c) {
      for (let j = -ry; j <= ry; j++) {
        const dx = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.25)) ** 2));
        box(x - dx, y + j, 1 + 2 * dx, 1, c);
      }
    }
    function line(x, y, x2, y2, c, w = 1) {
      const count = Math.max(1, Math.abs(x2 - x), Math.abs(y2 - y));
      for (let i = 0; i <= count; i++)
        box(Math.round(x + ((x2 - x) * i) / count), Math.round(y + ((y2 - y) * i) / count), w, w, c);
    }
    function stamp(x, y, rows, palette) {
      rows.forEach((row, j) =>
        [...row].forEach((k, i) => {
          if (palette[k]) dot(x + i, y + j, palette[k]);
        }),
      );
    }
    function tile(x, y, w, h, c, border = ink, r = 1) {
      box(x, y, w, h, border, r);
      box(x + 1, y + 1, w - 2, h - 2, c, Math.max(0, r - 1));
    }
    function layer(source, x = 0, y = 0, outline = false) {
      if (outline)
        source.forEach((row, j) =>
          row.forEach((c, i) => {
            if (c) {
              box(x + i - 1, y + j, 3, 1, ink);
              box(x + i, y + j - 1, 1, 3, ink);
            }
          }),
        );
      source.forEach((row, j) =>
        row.forEach((c, i) => {
          if (c) dot(x + i, y + j, c);
        }),
      );
    }
    return { grid, dot, box, oval, line, stamp, tile, layer };
  }
  const cloths = {
    comum: '#339478',
    colete: '#e19d3d',
    jaleco: '#e9f8e9',
    moletom: '#9364b7',
    poncho: '#e76640',
    xadrez: '#bf403d',
    regata: '#36afba',
  };
  function outfit(key, skin = '#ffc38e') {
    const { grid, box, line, dot, tile } = surface(26, 18);
    const fabric = cloths[key] || cloths.comum,
      shade = tint(fabric, -0.32),
      light = tint(fabric, 0.38);
    const bare = key === 'regata',
      vest = key === 'colete',
      cape = key === 'poncho',
      coat = key === 'jaleco';
    const sleeve = bare ? skin : vest ? '#347763' : fabric;
    for (const x of [0, 20]) {
      box(x, 3, 6, 10, tint(sleeve, -0.35), 2);
      box(x + 1, 3, 5, 8, sleeve, 1);
      box(x + 1, 4, 2, 4, tint(sleeve, 0.32));
      if (!bare) box(x, 10, 6, 2, shade);
    }
    box(4, 1, 18, 14, shade, 2);
    box(5, 1, 15, 12, fabric, 1);
    box(6, 2, 2, 9, light);
    box(18, 4, 2, 8, shade);
    if (vest || coat) {
      box(10, 1, 6, 13, '#1e4850');
      box(11, 3, 4, 10, '#338676');
      for (const x of [5, 16]) {
        line(x, 2, x + 4, 2, light);
        tile(x, 8, 5, 5, shade, shade);
        box(x, 8, 5, 2, light);
        dot(x + 2, 10, ink);
      }
      if (coat) {
        box(5, 13, 6, 4, fabric);
        box(15, 13, 6, 4, shade);
        box(15, 13, 5, 3, fabric);
        line(8, 2, 11, 8, shade);
        line(17, 2, 14, 8, shade);
        box(8, 6, 1, 4, '#36639c');
        box(7, 7, 1, 3, '#df5342');
        box(6, 9, 4, 2, light);
      } else {
        box(6, 4, 4, 2, shade);
        box(16, 4, 3, 2, light);
        dot(17, 4, white);
      }
    } else if (cape) {
      for (let j = 0; j < 10; j++) {
        const d = Math.floor(j / 2);
        box(4 - d, 3 + j, 18 + 2 * d, 1, j === 8 ? gold : j === 9 ? shade : fabric);
      }
      line(5, 5, 2, 10, light);
      line(20, 5, 23, 10, shade);
      line(12, 5, 12, 14, shade);
      box(15, 8, 4, 1, white);
      box(3, 0, 20, 4, shade, 1);
      box(4, 0, 18, 3, light, 1);
    } else if (key === 'xadrez') {
      for (const x of [2, 7, 12, 17, 22]) box(x, 4, 2, 8, '#713041');
      for (const y of [5, 9]) {
        box(1, y, 24, 2, '#8d3240');
        box(1, y, 24, 1, '#f28a62');
      }
      box(12, 3, 2, 11, '#512d39');
      for (const y of [6, 9, 12]) dot(12, y, white);
    } else if (key === 'moletom') {
      box(3, 0, 20, 5, shade, 2);
      box(4, 0, 18, 4, light, 1);
      box(8, 9, 10, 4, shade, 1);
      for (const x of [10, 15]) {
        box(x, 4, 1, 4, white);
        dot(x, 7, gold);
      }
    } else {
      if (bare) {
        box(4, 1, 3, 9, skin);
        box(19, 1, 3, 9, skin);
        box(7, 2, 1, 8, white);
        box(18, 2, 1, 8, white);
        box(8, 9, 10, 2, white);
      } else {
        box(5, 1, 2, 12, '#263e42');
        box(18, 1, 2, 12, '#263e42');
        box(5, 9, 2, 1, gold);
        box(18, 9, 2, 1, gold);
      }
      box(14, 6, 3, 3, white, 1);
      dot(15, 7, shade);
    }
    line(9, 1, 12, 4, ink, 2);
    line(15, 1, 12, 4, ink, 2);
    box(10, 1, 6, 2, skin);
    box(12, 3, 2, 1, skin);
    if (key === 'comum' || vest || key === 'xadrez') {
      line(8, 1, 12, 4, amber, 2);
      line(16, 1, 12, 4, gold, 2);
      line(12, 5, 10, 7, gold, 2);
      box(10, 2, 4, 1, white);
    }
    return grid;
  }
  function hat(key, custom) {
    const { grid, box, oval, line, dot, tile } = surface(34, 16);
    const c =
      custom ||
      {
        chapeu: '#db9549',
        palha: '#f6ce72',
        bone: '#348375',
        bandana: '#dc5647',
        gorro: '#935a98',
        capacete: '#f9b531',
        lamp: '#384567',
      }[key] ||
      '#377453';
    const dark = tint(c, -0.37),
      light = tint(c, 0.4);
    if (key === 'bandana') {
      line(5, 10, 1, 14, dark, 2);
      line(5, 9, 0, 10, c, 3);
      box(4, 6, 26, 6, dark, 2);
      box(5, 6, 24, 4, c, 1);
      for (let i = 6; i < 28; i += 5) {
        box(i, 8, 3, 1, white);
        dot(i + 1, 7, white);
        dot(i + 1, 9, white);
      }
    } else if (key === 'gorro') {
      oval(16, 3, 4, 3, '#dccfac');
      oval(15, 2, 3, 2, white);
      box(6, 4, 22, 10, dark, 4);
      box(7, 4, 18, 8, c, 3);
      for (let x = 10; x < 26; x += 4) box(x, 6, 1, 4, light);
      box(4, 10, 26, 5, dark, 1);
      box(5, 10, 22, 4, c);
      box(5, 10, 21, 1, light);
      box(20, 11, 4, 3, gold);
      dot(22, 12, ink);
    } else if (key === 'chapeu' || key === 'palha') {
      box(7, 2, 20, 10, dark, 3);
      box(8, 2, 16, 8, c, 2);
      box(10, 2, 12, 1, light);
      line(9, 4, 9, 7, light);
      box(7, 8, 20, 3, key === 'palha' ? '#bd4731' : '#653838');
      box(0, 10, 34, 4, dark, 1);
      box(1, 10, 31, 2, c);
      box(3, 10, 21, 1, light);
      box(0, 9, 2, 3, c);
      box(32, 9, 2, 3, c);
      if (key === 'palha') {
        for (let y = 4; y < 8; y += 2) for (let x = 8 + (y % 4); x < 24; x += 4) box(x, y, 2, 1, dark);
        for (let x = 2; x < 31; x += 5) box(x, 12, 2, 1, c);
      } else {
        line(22, 9, 26, 4, '#1f6757', 2);
        line(24, 8, 29, 7, '#8ec459');
        box(21, 8, 3, 3, gold, 1);
        dot(22, 9, white);
      }
    } else if (key === 'bone' || key === 'capacete' || key === 'lamp') {
      box(5, 2, 24, 11, dark, 4);
      box(6, 2, 19, 10, c, 3);
      box(8, 4, 3, 5, light, 1);
      box(5, 11, 26, 3, dark, 1);
      box(7, 10, 25, 2, c);
      box(10, 10, 19, 1, light);
      if (key === 'bone') {
        box(15, 1, 4, 2, dark);
        box(14, 5, 6, 4, white, 1);
        box(16, 6, 2, 2, c);
        box(28, 11, 5, 2, dark);
      } else if (key === 'capacete') {
        box(14, 1, 6, 9, light, 1);
        box(18, 2, 2, 8, dark);
        box(7, 8, 6, 1, white);
        box(21, 8, 6, 1, white);
      } else {
        box(5, 7, 24, 4, ink);
        tile(13, 5, 9, 8, gold, ink, 2);
        box(15, 6, 5, 5, white, 1);
        box(16, 7, 3, 3, cyan, 1);
      }
    }
    return grid;
  }
  function glasses(key) {
    const { grid, tile, box, line } = surface(24, 8);
    const c = key === 'protecao' ? amber : ink;
    box(0, 2, 3, 2, c);
    box(21, 2, 3, 2, c);
    box(10, 2, 4, 2, c);
    for (const x of [1, 13]) {
      tile(x, 0, 10, 8, key === 'sol' ? '#253452' : key === 'protecao' ? '#56bfc9' : null, c, 2);
      if (key === 'sol') {
        box(x + 1, 1, 8, 2, '#436280');
        line(x + 2, 4, x + 5, 1, '#75b5c1');
        line(x + 6, 3, x + 7, 2, white);
      } else {
        line(x + 2, 2, x + 3, 1, white);
        if (key === 'protecao') {
          box(x, 0, 10, 1, gold);
          line(x + 3, 6, x + 8, 1, cyan);
        }
      }
    }
    return grid;
  }
  function tool(key) {
    const { grid, stamp } = surface(16, 16);
    const images = {
      camera: [
        '.....XXXX....',
        '..ggXwwwwX...',
        '.XXXXggggXXX.',
        'XwwwwXXwwwwwX',
        'XgggXbbXggggX',
        'XggXbllbXgggX',
        'XgXbwcolbXygX',
        'XgXblcubbXggX',
        'XggXbubbXgggX',
        'XgggXbbXggggX',
        '.XXXXXXXXXXX.',
      ],
      binoculo: [
        '..XXX..XXX..',
        '..XwX..XwX..',
        '.XgggXXgggX.',
        '.XgggXXgggX.',
        '.XgbbggbbgX.',
        '..yyyXXyyy..',
        '.XbbbXXbbbX.',
        'XblwlXXlwlbX',
        'XblueXXluebX',
        'XbueeXXueebX',
        '.XbbbXXbbbX.',
        '..XXX..XXX..',
      ],
      lupa: [
        '......XXXXX..',
        '.....XgggggX.',
        '....XgwlllcgX',
        '....XgwlccugX',
        '....XglccuugX',
        '....XgcuuuugX',
        '....XguuuubgX',
        '....bXgggggX.',
        '...XXbXXXXX..',
        '..XyyX.......',
        '.XttX........',
        'XttX.........',
        '.XX..........',
      ],
      lanterna: [
        '....XXXXX',
        '...XywwwyX',
        '...XwwwwwX',
        '...XyyyyyX',
        '....XtttX',
        '....XgbbX',
        '....XgybX',
        '....XgbbX',
        '....XgggX',
        '....XgbbX',
        '....XgbbX',
        '....XyyyX',
        '.....XXX.',
      ],
      prancheta: [
        '....XXXX....',
        '.XXXgwwgXXX.',
        'XtttggggtttX',
        'XtywwwwwwytX',
        'XtywbwwwwytX',
        'XtywwwuuwytX',
        'XtywwuucwytX',
        'XtywuuwwwytX',
        'XtywwwwwgytX',
        'XtywggwwgytX',
        'XtywwwwwyytX',
        'XttttttttttX',
        '.XXXXXXXXXX.',
      ],
    };
    stamp(0, 0, images[key] || [], {
      X: ink,
      w: white,
      g: '#758794',
      b: '#38435d',
      e: '#1b2b47',
      l: cyan,
      u: '#237a99',
      c: '#b7f6dc',
      y: gold,
      t: amber,
      o: '#316585',
    });
    return grid;
  }
  function gear(key) {
    const { grid, layer, box, line, oval, tile } = surface(38, 38);
    if (key === 'binoculars') {
      line(8, 9, 13, 3, ink, 2);
      line(13, 3, 24, 3, ink, 2);
      line(24, 3, 29, 9, ink, 2);
      tile(13, 13, 12, 9, '#788493');
      tile(17, 12, 4, 8, '#eaa744');
      for (const x of [3, 21]) {
        tile(x + 3, 6, 9, 6, '#82a5a2');
        tile(x + 2, 10, 11, 15, '#355551', ink, 2);
        box(x + 3, 11, 3, 11, '#5d8e7b');
        box(x + 2, 15, 11, 2, gold);
        oval(x + 7, 25, 7, 7, ink);
        oval(x + 7, 25, 6, 6, '#8696a9');
        oval(x + 7, 25, 5, 5, ink);
        oval(x + 7, 25, 4, 4, '#20466b');
        oval(x + 6, 24, 3, 3, '#2e95ad');
        oval(x + 5, 23, 2, 2, cyan);
        box(x + 4, 22, 2, 2, white);
        box(x + 8, 27, 2, 1, cyan);
      }
    } else {
      if (key !== 'basic') {
        for (const end of key === 'tripod' ? [5, 30, 18] : [18]) {
          line(18, 14, end, 34, ink, 3);
          line(19, 15, end + 1, 33, '#8292a0');
          box(end, 34, 4, 2, ink);
          box(Math.round((18 + end) / 2), 24, 3, 2, gold);
        }
        tile(14, 13, 11, 5, '#4d636a');
        line(21, 16, 32, 19, ink, 2);
        box(29, 17, 6, 4, ink, 1);
      }
      const camera = tool('camera');
      layer(
        camera.flatMap((row) => Array(2).fill(row.flatMap((x) => [x, x]))),
        6,
        key === 'basic' ? 8 : 0,
      );
    }
    return grid;
  }
  const skins = ['#ffc28c', '#d98b5b', '#a95d3a', '#794331', '#f7aa76', '#c37546'];
  const hairColors = ['#503033', '#252233', '#9c4831', '#49314a', '#d9ccb6', '#e8913f', '#563431'];
  function face(s, p) {
    const { box, dot, oval, line, layer } = s,
      skin = skins[p.skin],
      shadow = tint(skin, -0.21),
      hi = tint(skin, 0.2);
    const hair = hairColors[p.hair],
      mid = tint(hair, 0.2),
      shine = tint(hair, 0.37);
    const long = ['tail', 'braid', 'wave'].includes(p.style);
    if (p.style === 'tail') {
      oval(8, 15, 6, 6, ink);
      oval(8, 15, 5, 5, hair);
      oval(6, 22, 4, 8, ink);
      oval(6, 22, 3, 7, hair);
      line(5, 14, 4, 23, mid, 2);
      line(5, 25, 8, 30, hair, 2);
      box(7, 13, 5, 5, amber, 1);
      box(7, 13, 3, 4, gold, 1);
    }
    if (long) {
      oval(21, 20, 13, 11, ink);
      oval(21, 19, 12, 11, hair);
    }
    oval(22, 16, 14, 12, ink);
    oval(22, 16, 13, 11, hair);
    if (p.style === 'curl') {
      for (const [x, y] of [
        [11, 13],
        [14, 9],
        [20, 7],
        [26, 8],
        [32, 11],
        [34, 15],
        [29, 14],
        [17, 13],
        [22, 12],
      ]) {
        oval(x, y, 5, 5, ink);
        oval(x, y, 4, 4, hair);
        oval(x - 1, y - 2, 2, 1, mid);
      }
    }
    for (const x of [10, 34]) {
      oval(x, 22, 3, 3, ink);
      oval(x, 22, 2, 2, shadow);
      box(x - 1, 21, 2, 2, skin);
    }
    box(10, 12, 25, 18, ink, 5);
    box(11, 12, 23, 17, shadow, 5);
    box(12, 13, 21, 15, skin, 4);
    box(13, 16, 18, 9, skin);
    box(14, 17, 3, 1, hi);
    if (p.style !== 'bald') {
      box(10, 11, 24, 5, hair, 2);
      if (p.style === 'curl') {
        for (const [x, y] of [
          [11, 15],
          [16, 13],
          [22, 14],
          [28, 13],
          [33, 15],
        ]) {
          oval(x, y, 3, 3, hair);
          box(x - 1, y - 2, 2, 1, mid);
        }
      } else if (long || p.style === 'swept') {
        line(22, 9, 11, 17, hair, 4);
        line(25, 11, 17, 16, hair, 2);
        line(26, 10, 32, 16, hair, 3);
        line(21, 7, 12, 14, mid, 2);
        line(20, 8, 17, 10, shine);
        line(27, 8, 31, 12, mid);
      } else {
        for (let x = 11; x < 30; x += 6) line(x, 13, x + 3, 15, hair, 2);
        line(13, 10, 17, 7, mid, 2);
        line(19, 9, 21, 7, shine);
        box(23, 8, 5, 2, mid);
      }
      box(10, 14, 3, 7, hair, 1);
      box(32, 13, 3, 8, hair, 1);
    }
    for (const x of [16, 27]) {
      box(x - 1, 17, 4, 1, hair);
      box(x, 19, 3, 5, ink, 1);
      box(x, 20, 3, 3, ink);
      dot(x, 19, '#fffef5');
      dot(x + 1, 19, white);
      dot(x + 1, 23, '#734139');
      if (long) dot(x === 16 ? x - 1 : x + 3, 19, ink);
      box(x === 16 ? 13 : 29, 23, 3, 1, p.skin === 3 ? '#c56d52' : '#e97c69');
    }
    if (p.beard) {
      line(12, 23, 16, 28, hair, 2);
      line(31, 23, 27, 28, hair, 2);
      box(16, 27, 13, 4, hair, 2);
      box(18, 25, 9, 2, hair, 1);
      box(21, 28, 4, 1, mid);
    }
    box(22, 22, 2, 2, shadow);
    box(22, 22, 1, 1, hi);
    box(21, 26, 4, 1, p.beard ? white : '#742f30');
    dot(20, 25, p.beard ? white : '#742f30');
    dot(25, 25, p.beard ? white : '#742f30');
    if (p.style === 'braid' || p.style === 'wave') {
      for (let y = 20; y < 36; y += 4) {
        const x = y % 8 === 4 ? 10 : 9;
        oval(x, y, 3, 3, ink);
        oval(x, y, 2, 3, hair);
        line(x - 1, y - 1, x + 1, y, mid);
      }
      box(8, 34, 4, 2, gold);
    }
    if (p.hat !== 'none') layer(hat(p.hat, p.color), 5, 1, true);
    if (p.eyes !== 'none') layer(glasses(p.eyes), 11, 18);
  }
  function person(c = {}) {
    const fem = c.body === 'fem',
      s = surface(),
      { box, tile, layer, line, dot } = s;
    const skin = skins[0];
    tile(6, 27, 13, 13, '#aa5838', ink, 2);
    box(7, 29, 3, 9, '#d5863d');
    tile(5, 32, 6, 7, '#974832');
    box(6, 33, 4, 2, gold);
    box(12, 39, 20, 6, ink);
    box(14, 40, 16, 4, '#203645');
    for (const x of [12, 23]) {
      tile(x, 41, 10, 9, '#38526a');
      box(x + 1, 43, 4, 4, '#54728c');
      box(x + 1, 45, 7, 1, '#233950');
      tile(x - 1, 47, 12, 6, '#724033', ink, 1);
      box(x, 50, 9, 1, '#b96537');
      box(x + 2, 48, 5, 1, gold);
      box(x + 6, 49, 3, 1, '#cc8650');
      box(x, 52, 10, 1, ink);
    }
    layer(outfit(c.outfit, skin), 9, 28, true);
    if (c.outfit !== 'jaleco') {
      box(13, 41, 18, 2, '#613b31');
      tile(19, 40, 6, 4, amber, gold);
      tile(26, 39, 5, 5, '#ad5931');
      dot(28, 41, gold);
    }
    for (const x of [9, 31]) {
      tile(x, 38, 6, 6, '#ce754e', ink, 2);
      box(x + 1, 39, 4, 3, skin, 1);
    }
    face(s, {
      skin: 0,
      hair: fem ? 2 : 0,
      style: fem ? 'tail' : 'short',
      hat: c.cabeca || 'none',
      eyes: c.olhos || 'none',
    });
    if (c.mao && c.mao !== 'none') {
      const raised = c.mao === 'lanterna' || c.mao === 'lupa';
      line(34, 40, 38, 37, ink, 3);
      line(34, 40, 38, 37, skin);
      layer(tool(c.mao), 34, raised ? 26 : 32);
      box(34, 38, 4, 4, ink, 1);
      box(34, 38, 3, 3, skin, 1);
    }
    return s.grid;
  }
  // Palette, silhouette, headwear, eyewear and field jacket for each portrait.
  const portraits = {
    av1: [0, 0, 'short', 'chapeu', 'none', '459574', 'dd953e', 'comum'],
    av2: [1, 2, 'tail', 'bandana', 'none', 'df9052', 'ce4234', 'regata'],
    av3: [2, 1, 'short', 'bone', 'none', '43afbe', '1e5661', 'colete', true],
    av4: [0, 5, 'wave', 'gorro', 'oculos', '709cd0', '405e94', 'moletom'],
    av5: [3, 1, 'curl', 'none', 'none', 'd18553', 'f98950', 'xadrez'],
    av6: [4, 0, 'short', 'palha', 'sol', 'ffbf42', 'efbd58', 'regata'],
    av7: [1, 3, 'short', 'lamp', 'none', '3c5089', '534576', 'poncho'],
    av8: [5, 0, 'braid', 'none', 'oculos', 'c6a063', 'f5db90', 'jaleco'],
    lvl10: [2, 0, 'tail', 'bone', 'none', 'b97040', 'cf7137', 'colete'],
    lvl20: [4, 1, 'short', 'gorro', 'oculos', '5089ad', '85bad7', 'moletom', true],
    lvl30: [3, 1, 'wave', 'chapeu', 'none', '32847b', '389575', 'xadrez'],
    lvl40: [1, 4, 'swept', 'bandana', 'sol', '63478c', '9b68be', 'poncho'],
    lvl50: [5, 1, 'braid', 'lamp', 'none', '2d405c', 'ffb927', 'colete'],
    ins_saber: [1, 4, 'bald', 'none', 'oculos', '58517f', 'faaf48', 'jaleco', true],
    ins_especie: [3, 0, 'braid', 'capacete', 'none', '367e94', 'e8efee', 'jaleco'],
    ins_arena: [0, 3, 'swept', 'bandana', 'none', 'b44146', 'fead2a', 'xadrez'],
    ins_familia: [2, 1, 'curl', 'none', 'oculos', '815a91', 'c5a1dd', 'moletom'],
    ins_bioma: [4, 2, 'tail', 'chapeu', 'none', '206844', '73ac47', 'comum'],
    ins_colecao: [1, 0, 'short', 'bone', 'oculos', 'b56834', 'f8ae29', 'colete'],
    ins_completo: [2, 4, 'wave', 'lamp', 'sol', '154266', '38dedd', 'poncho'],
  };
  function portrait(key) {
    const [skin, hair, style, head, eyes, bg, tone, suit, beard] = Object.hasOwn(portraits, key)
      ? portraits[key]
      : portraits.av1;
    const special = /^(lvl|ins_)/.test(key),
      base = '#' + bg,
      color = '#' + tone,
      s = surface(44, 43);
    const { box, layer, oval, line } = s;
    box(0, 0, 44, 43, base);
    oval(14, 11, 16, 15, tint(base, 0.2));
    oval(10, 8, 9, 8, tint(base, 0.4));
    for (let x = 0; x < 45; x += 4) box(x, 20 + ((x * 7) % 11), 4, 24, tint(base, -0.34));
    box(0, 36, 44, 7, tint(base, -0.55));
    layer(outfit(suit, skins[skin]), 9, 28, true);
    face(s, { skin, hair, style, hat: head, eyes, color, beard });
    if (special) {
      for (const [x, y] of [
        [6, 15],
        [36, 9],
        [39, 21],
      ]) {
        line(x - 1, y, x + 1, y, white);
        line(x, y - 2, x, y + 2, white);
      }
    }
    return s.grid.slice(0, 40).map((row) => row.slice(2, 42));
  }
  function crop(grid) {
    const used = grid.filter((row) => row.some(Boolean));
    if (!used.length) return [[null]];
    const left = Math.min(...used.map((row) => row.findIndex(Boolean))),
      right = Math.max(...used.map((row) => row.findLastIndex(Boolean)));
    return used.map((row) => row.slice(left, right + 1));
  }
  function piece(slot, key) {
    if (slot === 'gear') return crop(gear(key));
    if (slot === 'mao') return crop(tool(key));
    const part = slot === 'outfit' ? outfit(key) : slot === 'cabeca' ? hat(key) : glasses(key);
    const s = surface();
    s.layer(part, 1, 1, slot !== 'olhos');
    return crop(s.grid);
  }
  // Cache only the three fixed landscapes. Never store any player's appearance.
  const backgrounds = new Map();
  function paint(canvas, draw, scene) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let pixels = backgrounds.get(scene);
    if (!pixels) {
      const grid = draw(),
        w = grid[0].length,
        palette = new Map();
      pixels = ctx.createImageData(w, grid.length);
      grid.forEach((row, y) =>
        row.forEach((color, x) => {
          if (!color) return;
          if (!palette.has(color)) {
            const rgb = parseInt(color.slice(1), 16);
            palette.set(color, [rgb >> 16, (rgb >> 8) & 255, rgb & 255, 255]);
          }
          pixels.data.set(palette.get(color), 4 * (y * w + x));
        }),
      );
      if (scene !== undefined) backgrounds.set(scene, pixels);
    }
    canvas.width = pixels.width;
    canvas.height = pixels.height;
    ctx.putImageData(pixels, 0, 0);
  }
  function Pixel({ draw, token, style, className, label }) {
    const ref = React.useRef(null);
    React.useLayoutEffect(() => {
      paint(ref.current, draw, className === 'fs-land' ? token : undefined);
    }, [token]);
    return React.createElement('canvas', {
      ref,
      className,
      role: label ? 'img' : undefined,
      'aria-label': label,
      'aria-hidden': !label,
      style: { display: 'block', imageRendering: 'pixelated', ...style },
    });
  }
  function Character({ cfg, scale = 4 }) {
    return React.createElement(Pixel, {
      draw: () => person(cfg || {}),
      token: JSON.stringify(cfg),
      className: 'fs-person',
      style: { width: 32 * scale, height: 36 * scale },
    });
  }
  function Item({ item }) {
    return React.createElement(Pixel, {
      draw: () => piece(item.slot, item.key),
      token: item.slot + ':' + item.key,
      className: 'fs-piece',
    });
  }
  function Portrait({ akey, size = 40, onClick, lang }) {
    const h = React.createElement,
      level = /^lvl/.test(akey),
      special = level || /^ins_/.test(akey);
    const border = special ? '#' + (portraits[akey]?.[6] || 'edbb68') : '#285747';
    return h(
      onClick ? 'button' : 'span',
      {
        type: onClick ? 'button' : undefined,
        onClick,
        'aria-label': onClick
          ? lang === 'en'
            ? 'Customize avatar and character'
            : 'Personalizar avatar e personagem'
          : undefined,
        className: 'fs-avatar',
        style: { width: size, height: size, '--av-edge': border },
      },
      h(Pixel, { draw: () => portrait(akey), token: akey }),
      special && h('span', { className: 'fs-medal', 'aria-hidden': true }, level ? akey.slice(3) : '✦'),
    );
  }
  return { person, portrait, piece, Character, Portrait, Item, Pixel, surface };
})();

// Postcards behind the fitting room. Fixed seed keeps scenery still while changing pieces.
function fieldPostcard(variant = 0) {
  const { grid, box, line, oval, dot } = FieldSprites.surface(176, 110);
  let seed = 1451;
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  const night = variant === 2,
    forest = variant === 1;
  const [sky, sun, high, mist, ridge, tree, deep, earth, grass, tips] = [
    [
      ['#80c8c5', '#a1d6c8', '#c3e0c4', '#f7e2ab', '#ffd493', '#ffbc79'],
      '#fff4b4',
      '#ffebba',
      '#d0b679',
      '#8a9a68',
      '#45745c',
      '#214a40',
      '#c5965a',
      '#789842',
      '#c9ce5c',
    ],
    [
      ['#83c5cd', '#9bd8d0', '#b7e1ce', '#d3ecc5', '#f5e9bd', '#efe6a8'],
      '#fffad7',
      '#f5ffdc',
      '#80bf96',
      '#499785',
      '#216a59',
      '#103a38',
      '#988761',
      '#51a85b',
      '#b4da59',
    ],
    [
      ['#19214d', '#25366c', '#3e4f83', '#645f97', '#9e7caa', '#e49a98'],
      '#feefcb',
      '#b1abd8',
      '#71699c',
      '#414d7c',
      '#173c5d',
      '#0c203c',
      '#625682',
      '#377383',
      '#69c7aa',
    ],
  ][variant];
  sky.forEach((tone, j) => {
    box(0, j * 10, 176, 10, tone);
    if (j) for (let i = 0; i < 15; i++) box(rand(176), j * 10 - rand(3), rand(14), 1, tone);
  });
  if (night) for (let i = 0; i < 75; i++) dot(rand(176), rand(38), i % 4 ? high : sun);
  oval(119, 27, 12, 12, sun);
  if (night) oval(124, 23, 10, 10, sky[2]);
  for (const [x, y] of [
    [15, 23],
    [127, 34],
    [69, 14],
    [104, 36],
    [51, 32],
  ]) {
    box(x, y, 20, 1, high);
    box(x + 2, y - 2, 12, 2, high, 1);
    box(x - 7, y + 1, 36, 1, high);
    box(x + 22, y - 1, 6, 1, high);
  }
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < 176; x++) {
      const y = Math.round(41 + 7 * i + Math.sin(x * 0.053 + i * 3) * 5 + Math.sin(x * 0.17 + i) * 2 + rand(3));
      box(x, y, 1, 70 - y, [mist, ridge, tree][i]);
    }
  for (let i = 0; i < 38; i++) {
    const x = rand(176),
      h = (Math.abs(x - 85) > 46 ? 13 : 3) + rand(6);
    oval(x, 62 - h, rand(5) + 3, rand(4) + 2, tree);
    box(x, 62 - h, 2, h, tree);
  }
  const pool = night ? '#4d6895' : forest ? '#69b8a6' : '#7bb6a2';
  box(0, 64, 176, 29, pool);
  for (let i = 0; i < 160; i++) {
    const x = rand(176),
      y = rand(27);
    box(x, 64 + y, rand(12) + 1, 1, Math.abs(x - 115) < 14 ? (i % 2 ? sun : high) : i % 3 ? ridge : mist);
  }
  function palm(x, y, h, col) {
    line(x, y, x - 3, y - h, col, 3);
    const top = y - h;
    for (const [dx, dy] of [
      [-19, 3],
      [-14, -8],
      [-8, -13],
      [-2, -15],
      [9, -12],
      [16, -6],
      [20, 3],
      [9, 7],
      [-11, 8],
    ]) {
      for (let j = 0; j < 13; j++) {
        const t = j / 12,
          px = x - 3 + Math.round(dx * t),
          py = top + Math.round(dy * t - Math.sin(t * 3) * 4);
        line(px, py, px + Math.sign(dx), py + Math.round(4 * t) + rand(3), col, j % 3 ? 1 : 2);
      }
    }
  }
  if (!forest) {
    palm(47, 65, 23, tree);
    palm(36, 65, 15, tree);
    palm(153, 72, 36, deep);
  }
  for (const [x, y] of [
    [58, 20],
    [65, 24],
    [53, 25],
  ]) {
    line(x - 3, y - 1, x, y + 1, tree);
    line(x, y + 1, x + 3, y - 1, tree);
  }
  function leaf(x, y, dx, dy, col) {
    for (let i = 0; i <= 14; i++) {
      const r = i / 14,
        w = Math.round(Math.sin(Math.PI * r) * 2);
      box(x + Math.round(dx * r) - w, y + Math.round(dy * r) - w, 1 + w * 2, 1 + w * 2, col);
    }
  }
  for (const side of [0, 1]) {
    const x = side ? 175 : 0,
      d = side ? -1 : 1;
    if (forest || !side) {
      line(x + d * 5, 83, x + d * 17, 20, deep, 7);
      line(x + d * 18, 30, x + d * 39, 4, deep, 4);
      for (let i = 0; i < 55; i++) {
        const a = rand(forest ? 61 : 46),
          b = rand(33) - a * 0.27;
        oval(x + a * d, Math.round(b), rand(10) + 3, rand(6) + 3, i < 19 ? tree : deep);
      }
      for (let i = 0; i < 7; i++) {
        const a = x + d * rand(34);
        line(a, 0, a, 25 + rand(22), deep);
      }
    }
    for (let i = 0; i < 22; i++) {
      const a = x + d * rand(38),
        b = 84 - rand(14);
      oval(a, b, rand(9) + 4, 4, tree);
      oval(a, b + 3, rand(9) + 4, 5, deep);
    }
  }
  oval(87, 108, 113, 26, grass);
  oval(87, 105, 60, 20, earth);
  for (let i = 0; i < 100; i++) {
    const x = rand(176),
      y = rand(25) + 85;
    if (Math.abs(x - 87) < 40) box(x, y, rand(4) + 1, 1, i % 3 ? ridge : mist);
    else line(x, y, x - 1, y - rand(5), i % 2 ? tips : tree);
  }
  for (const side of [0, 1]) {
    const dir = side ? -1 : 1;
    for (let i = 0; i < 52; i++) {
      const x = side ? 175 - rand(47) : rand(47),
        y = 89 + rand(25);
      leaf(x, y, dir * (rand(28) - 13), -rand(20) - 3, [tree, grass, deep, deep][i % 4]);
      if (i % 7 === 0) oval(x, y - 11, 1, 2, night ? sun : '#ff9253');
    }
    oval(side ? 157 : 16, 115, 61, 15, deep);
  }
  if (night) for (let i = 0; i < 34; i++) dot(rand(176), 45 + rand(45), '#ffe586');
  return grid;
}
