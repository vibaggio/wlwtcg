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
    anorak: '#2676bc',
    safari: '#d0a567',
    pala: '#8c3345',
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
    } else if (key === 'anorak') {
      // Folded hood, turquoise yoke, storm flap and reflective sleeve bands.
      box(2, 0, 22, 5, '#224069', 2);
      box(3, 0, 20, 4, '#54bcee', 2);
      box(6, 1, 14, 2, shade);
      for (const x of [1, 20]) {
        box(x, 5, 5, 2, '#55c9cf');
        box(x, 7, 5, 1, '#eaf6ea');
        box(x, 10, 5, 2, '#224069');
      }
      for (const x of [4, 14]) {
        box(x, 4, 8, 2, '#55c9cf');
        box(x, 6, 8, 1, '#224069');
        box(x, 7, 8, 1, light);
      }
      line(6, 11, 9, 8, shade, 2);
      line(16, 8, 19, 11, shade, 2);
      line(6, 11, 9, 8, cyan);
      line(16, 8, 19, 11, cyan);
      box(11, 4, 3, 11, '#18385c');
      box(12, 4, 1, 10, '#79bafe');
      box(12, 5, 2, 3, gold);
      box(17, 4, 3, 1, white);
    } else if (key === 'safari') {
      // Rolled short sleeves, epaulettes, buttoned flap pockets and collar.
      for (const x of [0, 21]) {
        box(x, 7, 5, 5, tint(skin, -0.23));
        box(x + 1, 7, 3, 5, skin);
        box(x, 6, 5, 2, '#986537');
        box(x, 6, 5, 1, light);
        box(x + 1, 3, 3, 1, '#58613b');
        dot(x + 2, 3, gold);
      }
      for (const x of [5, 15]) {
        tile(x, 6, 6, 6, '#bc874a', '#825433');
        box(x, 6, 6, 2, '#f4cf88');
        dot(x + 2, 8, ink);
        box(x + 1, 9, 1, 2, light);
      }
      box(12, 5, 2, 9, '#935c35');
      for (const y of [6, 9, 12]) dot(12, y, white);
      line(7, 2, 10, 5, shade, 2);
      line(17, 2, 14, 5, shade, 2);
      line(7, 2, 10, 5, white);
      line(17, 2, 14, 5, white);
      box(16, 4, 4, 1, '#48755d');
    } else if (key === 'pala') {
      // Wool diamonds follow the fall of the cloth. Fringe hangs below the belt.
      for (let x = 0; x < 26; ++x) {
        const d = Math.min(x, 25 - x), y = Math.floor(d / 4);
        const fold = [3, 4, 8, 16, 17, 22].includes(x);
        box(x, 4, 1, 9 + y, fold ? shade : fabric);
        dot(x, 4 + y, '#d46758');
        dot(x, 6 + y, '#f1bf78');
        const indent = Math.abs((x % 5) - 2);
        dot(x, 7 + y + indent, white);
        dot(x, 11 + y - indent, white);
        if (!indent) dot(x, 9 + y, gold);
        dot(x, 12 + y, '#542d43');
        if (x % 2) box(x, 13 + y, 1, 2, '#e6b975');
      }
      box(4, 1, 18, 4, '#552035', 2);
      line(6, 1, 11, 5, '#be5548', 2);
      line(18, 1, 13, 5, '#c85d4c', 2);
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
        cangaceiro: '#a45532',
        viseira: '#d94a39',
        touca: '#227c8c',
        lamp: '#384567',
      }[key] ||
      '#377453';
    const dark = tint(c, -0.37),
      light = tint(c, 0.4);
    if (key === 'cangaceiro') {
      // Upturned leather brim, hand stitching and three star-shaped studs.
      box(5, 2, 24, 12, dark, 4);
      box(6, 2, 21, 9, c, 3);
      box(9, 3, 15, 1, light);
      box(5, 7, 24, 5, '#5d3431');
      for (let x = 1; x <= 32; x++) {
        const d = Math.min(x, 33 - x);
        const y = 4 + Math.min(5, Math.floor(d / 2));
        box(x, y, 1, 6, dark);
        box(x, y, 1, 4, '#ca7439');
        dot(x, y, '#f5bc66');
        if (d % 2) dot(x, y + 4, '#edb16a');
      }
      for (const [x, y] of [[6, 9], [16, 10], [27, 9]]) {
        oval(x, y, 3, 3, '#7b3e2f');
        line(x - 2, y, x + 2, y, gold);
        line(x, y - 2, x, y + 2, gold);
        for (const dx of [-1, 1]) for (const dy of [-1, 1]) dot(x + dx, y + dy, white);
        dot(x, y, dark);
      }
    } else if (key === 'viseira') {
      box(4, 7, 26, 6, dark, 2);
      box(5, 7, 24, 4, c, 1);
      box(7, 7, 18, 1, light);
      box(5, 10, 23, 1, white);
      box(9, 11, 25, 3, dark, 1);
      box(10, 11, 22, 1, '#f1714b');
      box(12, 13, 20, 1, '#ffd98a');
      box(15, 8, 3, 2, gold);
      dot(18, 8, white);
    } else if (key === 'touca') {
      oval(22, 3, 4, 3, '#df8d45');
      oval(21, 2, 3, 2, '#ffcd6e');
      box(19, 2, 3, 1, white);
      box(5, 4, 24, 10, dark, 4);
      box(7, 4, 18, 8, c, 3);
      for (let x = 9; x <= 24; x += 3) line(x + 1, 6, x, 9, light);
      box(4, 9, 26, 6, dark, 1);
      box(5, 10, 24, 4, '#245270');
      for (let x = 5; x <= 26; x += 4) {
        dot(x, 11, white);
        dot(x + 1, 12, white);
        dot(x + 2, 11, white);
        dot(x + 3, 10, gold);
      }
      box(5, 14, 24, 1, light);
    } else if (key === 'bandana') {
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
    const c = key === 'protecao' ? amber : key === 'ambar' ? '#523335' : ink;
    box(0, 2, 3, 2, c);
    box(21, 2, 3, 2, c);
    box(10, 2, 4, 2, c);
    for (const x of [1, 13]) {
      tile(x, 0, 10, 8, key === 'sol' ? '#253452' : key === 'protecao' ? '#56bfc9' : null, c, 2);
      if (key === 'ambar') {
        box(x + 1, 1, 8, 6, '#be542d', 1);
        box(x + 1, 1, 8, 4, '#f59a2c', 1);
        box(x + 1, 1, 8, 2, gold, 1);
        line(x + 2, 4, x + 5, 1, white);
        line(x + 4, 4, x + 7, 1, '#ffe28d');
        box(x + 2, 6, 6, 1, '#862c2a');
      } else if (key === 'sol') {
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
  const cameraFinishes = {
    'cam-musgo': ['#476143', '#a8cc60', '#ddeb92', '#293d36'],
    'cam-cobre': ['#99442b', '#f8aa54', '#ffe2ae', '#5d3028'],
    'cam-azul': ['#264571', '#57cee3', '#c5f9fe', '#1e3053'],
  };
  function tool(key, camera) {
    const { grid, stamp } = surface(16, key === 'rede' ? 24 : 18);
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
        '..XytX.......',
        '.XytX........',
        '.XytX........',
        'XytX.........',
        'XttX.........',
        'XttX.........',
        '.XX..........',
      ],
      lanterna: [
        '....XXXXX.',
        '...XywwwyX',
        '...XwwwwwX',
        '...XyyyyyX',
        '...XgtbgbX',
        '....XtttX.',
        '....XgbbX.',
        '....XgybX.',
        '....XgbbX.',
        '....XgggX.',
        '....XgbbX.',
        '....XgbbX.',
        '....XgbbX.',
        '....XgbbX.',
        '....XyyyX.',
        '.....XXX..',
      ],
      bussola: [
        '.....XXX.....',
        '....XyyyX....',
        '....XyXyX....',
        '...XXXXXXX...',
        '..XtywwwytX..',
        '.XywwebwwwyX.',
        '.XywbbbrrwyX.',
        '.XwebbrrbbeX.',
        '.XwbbXywbbwX.',
        '.XwebllbbbeX.',
        '.XywllbbbwyX.',
        '.XywwwbwwwyX.',
        '..XtywwwytX..',
        '...XtttttX...',
        '....XXXXX....',
      ],
      cantil: [
        '....XXXXX...',
        '....XgbgX...',
        '....XyyyXXX.',
        '...XXgbgX.X.',
        '..XppppppXX.',
        '.XpmwwmmmmX.',
        'XpmhhmmmmmpX',
        'XpmhmmmmmpdX',
        'XpmhmwwwmpdX',
        'XpmmwwmwwpdX',
        'XpmmmwmwmpdX',
        'XpmmmmmmmpdX',
        'XpmpmmppppdX',
        '.XddddddddX.',
        '..XXXXXXXX..',
      ],
      rede: [
        '........XXXX..',
        '......XXwwwwX.',
        '.....XwwXXXXwX',
        '....XwXX..XwwX',
        '....XwX.XXwwXX',
        '....XwXXwwXXcX',
        '....XwwwXXcXcX',
        '.....XXXcXcXX.',
        '.....XyyXcXgX.',
        '.....XytXXggX.',
        '.....XytXggX..',
        '.....XytXgX...',
        '....XytXXX....',
        '....XytX......',
        '....XytX......',
        '....XytX......',
        '...XytX.......',
        '...XytX.......',
        '...XbbX.......',
        '...XgbX.......',
        '...XgbX.......',
        '...XgbX.......',
        '...XgbX.......',
        '....XX........',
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
    const finish = key === 'camera' && Object.hasOwn(cameraFinishes, camera) ? cameraFinishes[camera] : null;
    stamp(0, 0, images[key] || [], {
      X: ink,
      w: finish ? finish[1] : white,
      g: finish ? finish[0] : '#758794',
      b: '#38435d',
      e: '#1b2b47',
      l: cyan,
      u: '#237a99',
      c: '#b7f6dc',
      y: gold,
      t: amber,
      o: '#316585',
      r: '#ff6253',
      m: '#529776',
      h: '#a8d971',
      p: '#376855',
      d: '#244245',
    });
    if (finish) {
      // A woven wrist loop passes under the base and ends behind the thumb.
      // Keep the lens reflection, shutter and supporting fingers unobstructed.
      const [body, trim, glint, shade] = finish;
      stamp(0, 0, [
        '.............',
        '..tt..hh.....',
        '.............',
        '.hh.....hh...',
        '.ss......stt.',
        '..........gs.',
        '.........tgt.',
        '..........gs.',
        '..........ss.',
        '.........ss..',
        '..........XhX',
        '..XgX.....XtX',
        '..XhX....XtX.',
        '...XtXXXXgX..',
        '....XgthtX...',
        '.....XXXX....',
      ], { X: ink, g: body, t: trim, h: glint, s: shade });
    }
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
  const portraitHair = ['#503033', '#252233', '#9c4831', '#49314a', '#d9ccb6', '#e8913f', '#563431'];
  const hairColors = Object.freeze({
    cafe: '#503033', cobre: '#9c4831', ameixa: '#49314a',
    preto: '#302c42',
    castanho: '#774337',
    loiro: '#e6a346',
    ruivo: '#c35530',
    vermelho: '#cc1e37',
    grisalho: '#a8a8b7',
    azul: '#305da1',
    violeta: '#8151ab',
    rosa: '#cc5875',
  });
  // Separate from the fixed portrait gallery. Tone 3 retains the original field palette.
  const skinTones = Object.freeze([
    '#ffe1ca', '#f7c7ab', '#ffc28c', '#dc935f', '#bb7149', '#99563c', '#743f32', '#512c29',
  ]);
  const styles = Object.freeze([
    'topete', 'tranca_lateral', 'cachos_laterais', 'liso_curto', 'liso_longo', 'cacheado_curto', 'cacheado_longo',
    'crespo_curto', 'crespo_longo', 'trancas', 'coques', 'sem_cabelo',
  ]);
  const skinOf = (tone) => Number.isInteger(tone) && tone >= 1 && tone <= skinTones.length ? tone : 3;
  const styleOf = (cut) => styles.includes(cut) ? cut : styles[0];
  // Changes to the outline at shoulder, sleeve and waist height, in logical pixels per side.
  // Centre line x=22 and soles y=52 are invariant. The classic cut is pixel-identical.
  const fits = {
    a: [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    b: [-1,-1,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2],
    c: [1,2,3,4,4,4,4,3,3,3,2,2,2,1,1,1,1,1],
    d: [0,0,0,0,0,0,0,1,1,2,2,3,3,4,4,4,4,4],
    e: [1,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,5],
  };
  const poses = {wide:[11,24], close:[13,23], lean:[11,22]};
  // Translate previous saves once at the boundary. These defaults never bind future choices.
  function appearance(c = {}) {
    const side = c.body === 'fem', curls = c.body === 'nb';
    const cut = styles.includes(c.hairstyle) ? c.hairstyle :
      side ? 'tranca_lateral' : curls ? 'cachos_laterais' : 'topete';
    const legacyPin = styles.includes(c.hairstyle) ? 'none' :
      side ? 'gold' : curls ? 'aqua' : 'none';
    return {
      shape: Object.hasOwn(fits,c.shape) ? c.shape : 'a',
      stance: Object.hasOwn(poses,c.stance) ? c.stance : side ? 'close' : curls ? 'lean' : 'wide',
      hairstyle: cut, skin: skinOf(c.skin),
      hair: Object.hasOwn(hairColors,c.hair) ? c.hair : side ? 'cobre' : curls ? 'ameixa' : 'cafe',
      brows: ['line','arch','bold'].includes(c.brows) ? c.brows : side ? 'arch' : curls ? 'line' : 'bold',
      lashes: typeof c.lashes === 'boolean' ? c.lashes : side,
      cuffs: typeof c.cuffs === 'boolean' ? c.cuffs : curls,
      stud: ['none','gold','aqua'].includes(c.stud) ? c.stud : legacyPin,
    };
  }
  // Centre details (zip, laces and scarf) and outer sleeves retain their own pixel widths.
  // Fit the two fabric panels between them, following the waist row by row.
  function dress(s,key,skin,fit) {
    const garment = outfit(key,skin);
    if (fit === fits.a) return s.layer(garment,9,28,true);
    const rows = garment.map((row,y) => {
      const d = fit[y], out = Array(36).fill(null);
      for(let side=0; side<2; side++) {
        const origin=12+side, sign=2*side-1;
        for(let j=0; j<13+d; j++) {
          const k = j<3 ? j : j>=8+d ? j-d : 3+Math.floor((j-2.5)*5/(5+d));
          out[origin+5+sign*j]=row[origin+sign*k];
        }
      }
      return out;
    });
    s.layer(rows,4,28,true);
  }
  function skinPalette(id) {
    const skin = skinTones[id - 1];
    return {
      skin,
      shade: id === 3 ? '#ce754e' : tint(skin, -0.24),
      glint: id === 3 ? '#ffe3ac' : tint(skin, 0.26),
      cheek: ['#f3a293', '#ed897c', '#e97c69', '#d46651', '#b55246', '#a64339', '#a14b42', '#88433c'][id - 1],
      mouth: id > 6 ? '#190f1a' : id > 4 ? '#51212a' : '#742f30',
    };
  }
  const openTop = (hat) => ['none', 'bandana', 'viseira'].includes(hat);

  // Shape the crown before placing opaque headwear. Keep hair below the band,
  // taper the sides below the brim, and leave the tops of visors open.
  function fitCrown(grid, hatKey) {
    if (openTop(hatKey)) return;
    const brim = ['chapeu', 'palha'].includes(hatKey);
    const edge = brim ? 14 : 12;
    for (let y = 0; y < edge; ++y) grid[y].fill(null);
    const margins = brim ? [6, 6, 5, 4, 3] : [9, 9, 8, 7, 6, 5, 4, 3];
    margins.forEach((margin, i) => {
      const row = grid[edge + i];
      for (let x = 0; x < margin; ++x) {
        row[x] = null;
        row[44 - x] = null;
      }
      for (const x of [margin, 44 - margin]) if (row[x]) row[x] = ink;
    });
  }
  function styledHair(s, cut, hair, headwear) {
    const { box, line, dot, oval, stamp } = s;
    const dark = tint(hair, -0.38), low = tint(hair, -0.2),
      light = tint(hair, 0.24), shine = tint(hair, 0.46);
    // Draw each lock in its own palette, with a narrow reflected edge on the left.
    const palette = { '#': ink, d: dark, m: low, h: hair, l: light, s: shine };
    const curl = (x, y, flip) => {
      const rows = [
        '..#####..', '.#llhhh#.', '#lshmmmh#', '#shmdlhm#', '#lhmhshd#',
        '#hhmdhmd#', '.#hhmmd#.', '..#mdd#..', '...###...',
      ];
      stamp(x - 4, y - 4, flip ? rows.map((row) => [...row].reverse().join('')) : rows, palette);
    };
    const tuft = (x, y, r, accent) => {
      oval(x, y, r, r, ink);
      oval(x, y, r - 1, r - 1, dark);
      oval(x, y - 1, r - 1, r - 2, hair);
      box(x - 1, y - r + 1, 2, 1, light);
      dot(x - 2, y - r + 2, accent ? shine : light);
      dot(x + 1, y - 1, low);
      dot(x, y, dark);
      dot(x - 1, y, light);
      if (r >= 4) {
        dot(x + 2, y, light);
        dot(x + 1, y + 1, hair);
        dot(x - 2, y + 1, low);
      }
    };
    function part() {
      // Mirrored parting. The narrow centre opens above the eyebrows.
      for (const sign of [-1, 1]) {
        const x = (n) => 22 + n * sign;
        line(x(1), 8, x(11), 15, dark, 3);
        line(x(1), 6, x(11), 12, hair, 3);
        line(x(2), 6, x(11), 11, light);
        line(x(4), 8, x(7), 9, shine);
        line(x(3), 10, x(9), 14, light);
        line(x(11), 14, x(12), 19, dark, 2);
      }
      line(22, 6, 22, 10, dark);
      dot(21, 7, light);
    }
    if (cut === 'liso_curto') {
      // Side sweep, short tapered temples and an angled fringe.
      box(10, 5, 25, 10, dark, 4);
      box(13, 3, 18, 9, ink, 3);
      box(13, 4, 17, 9, hair, 3);
      for (const x of [9, 32]) {
        box(x, 12, 4, 8, dark, 1);
        box(x + 1, 13, 2, 5, hair);
        dot(x + 1, 16, light);
      }
      line(26, 5, 10, 13, hair, 4);
      line(26, 7, 14, 16, dark, 2);
      line(25, 7, 15, 14, hair, 2);
      line(24, 5, 13, 10, light, 2);
      line(19, 7, 16, 8, shine);
      line(26, 10, 21, 14, light);
      line(29, 8, 33, 14, hair, 2);
      line(30, 8, 33, 11, light);
      return;
    }
    if (cut === 'liso_longo') {
      // Long panels split at the shoulders, then turn inward at the tips.
      for (const sign of [-1, 1]) {
        const x = (n) => 22 + sign * n;
        for (let y = 10; y <= 37; y++) {
          const outer = y < 15 ? y + 2 : y < 28 ? 17 : y < 34 ? 18 : 18 - (y - 33);
          const inner = y < 17 ? y - 6 : y < 26 ? 11 : y < 34 ? 10 : 11 + (y - 34);
          for (let j = inner; j <= outer; j++) {
            const edge = j === outer || j === inner;
            dot(x(j), y, edge ? ink : j === outer - 1 || j < inner + 2 ? dark : hair);
          }
          if (y > 14 && y < 34) dot(x(outer - 3), y, y < 18 || (y > 22 && y < 26) ? shine : light);
        }
        line(x(12), 28, x(12), 34, light);
        line(x(11), 34, x(12), 36, ink);
        dot(x(15), 37, ink);
      }
      part();
      return;
    }
    if (cut.startsWith('cacheado')) {
      // Large ringlets with alternating winding directions and loose ends.
      if (cut === 'cacheado_longo') {
        for (const side of [-1, 1]) {
          const x = (n) => 22 + n * side;
          for (const [n, y] of [[15, 18], [16, 24], [15, 30], [12, 34], [13, 27], [13, 21]])
            curl(x(n), y, (n + side + y) % 2);
          line(x(12), 36, x(13), 38, dark);
          dot(x(14), 38, light);
        }
      } else {
        box(8, 12, 5, 9, dark, 2);
        box(31, 12, 5, 9, dark, 2);
        for (const x of [9, 34]) line(x, 16, x, 19, hair, 2);
      }
      for (const [x, y] of [[10, 12], [13, 8], [18, 6], [24, 5], [30, 8], [34, 12],
        [28, 11], [16, 11], [22, 12], [10, 15], [34, 15]]) curl(x, y, x < 20);
      return;
    }
    if (cut.startsWith('crespo')) {
      // Fine, densely packed coils, with a continuous silhouette. Paint clusters
      // before adding texture so adjacent coils share the same shadow.
      const full = cut === 'crespo_longo';
      const clusters = full
        ? [[22, 7, 6], [16, 8, 6], [28, 8, 6], [11, 11, 6], [33, 11, 6],
           [8, 15, 6], [36, 15, 6], [10, 21, 5], [34, 21, 5], [21, 10, 5]]
        : [[22, 8, 5], [17, 9, 5], [27, 9, 5], [13, 11, 4], [31, 11, 4],
           [10, 14, 3], [34, 14, 3], [18, 11, 3], [25, 11, 3]];
      if (full) {
        for (const side of [-1, 1])
          for (const [n, y, r] of [[15, 20, 6], [15, 25, 6], [15, 30, 5], [13, 33, 4],
            [11, 31, 3], [12, 27, 4], [13, 22, 4], [13, 17, 4]])
            clusters.push([22 + side * n, y, r]);
      } else {
        for (const x of [9, 32]) {
          box(x, 12, 4, 9, dark, 1);
          box(x, 17, 4, 2, low, 1);
          for (let j = 0; j < 3; j++) dot(x + 1 + j % 2, 17 + j, light);
        }
      }
      for (const [x, y, r] of clusters) oval(x, y, r, r, ink);
      for (const [x, y, r] of clusters) oval(x, y, r - 1, r - 1, dark);
      for (const [x, y, r] of clusters) {
        oval(x, y - 1, r - 1, r - 2, low);
        oval(x - 1, y - 1, r - 2, r - 2, hair);
        for (let i = 0; i < r; i++) {
          const dx = (i * 3 + y) % (r + 1) - Math.floor(r / 2);
          const dy = (i * 5 + x) % (r - 1) - Math.floor(r / 2);
          dot(x + dx, y + dy, i % 2 ? dark : light);
        }
        line(x - 2, y - r + 2, x - 1, y - r + 1, light);
        dot(x, y - r + 1, y < 14 ? shine : hair);
        dot(x + 1, y + 1, hair);
      }
      return;
    }
    part();
    if (cut === 'trancas') {
      for (const sign of [-1, 1]) {
        const x = (n) => 22 + sign * n;
        line(x(12), 12, x(14), 19, dark, 3);
        for (let j = 0; j < 5; j++) {
          const y = 18 + 4 * j, a = x(14 - Math.floor(j / 2));
          box(a - 3, y - 2, 7, 7, ink, 2);
          box(a - 2, y - 1, 5, 5, dark, 1);
          line(a - 2, y, a, y + 2, hair, 2);
          line(a + 1, y - 1, a - 1, y + 1, light, 2);
          dot(a + 1, y, shine);
        }
        box(x(12) - 2, 35, 5, 5, ink, 1);
        box(x(12) - 1, 37, 3, 2, hair, 1);
        box(x(12) - 2, 35, 5, 1, gold);
        box(x(12) - 1, 35, 2, 1, white);
      }
    } else if (cut === 'coques') {
      // Move the two puffs down to the nape under a closed crown.
      const lowPuff = !openTop(headwear);
      for (const sign of [-1, 1]) {
        const x = 22 + sign * (lowPuff ? 16 : 15), y = lowPuff ? 22 : 8;
        oval(x, y, 6, 6, ink);
        oval(x, y, 5, 5, dark);
        for (const [dx, dy] of [[0, -3], [-3, 0], [3, 0], [0, 3], [0, 0]])
          tuft(x + dx, y + dy, 3, dy < 1);
        box(x - sign * 5 - 1, y + (lowPuff ? -3 : 3), 3, 2, gold, 1);
        dot(x - sign * 5, y + (lowPuff ? -3 : 3), white);
      }
    }
  }
  function fieldHair(s, cut, hair, headwear) {
    const { box, oval, line, dot } = s;
    const dark = tint(hair, -0.32),
      mid = tint(hair, 0.19),
      light = tint(hair, 0.4);
    if (cut === 'tranca_lateral') {
      // A side part with a curved fringe, and two locks in front of the ears.
      for (const [x, y, w, h] of [
        [7, 11, 8, 14], [8, 10, 10, 7], [13, 8, 9, 7], [18, 9, 8, 4],
        [25, 9, 8, 7], [30, 12, 7, 9], [31, 17, 5, 10],
      ]) box(x, y, w, h, dark, 2);
      line(24, 8, 14, 14, hair, 3);
      line(18, 9, 10, 15, hair, 4);
      line(10, 15, 9, 22, hair, 3);
      line(10, 19, 10, 23, mid);
      line(11, 24, 12, 26, dark);
      line(24, 7, 12, 14, mid, 2);
      line(15, 13, 11, 16, mid);
      line(17, 11, 20, 9, light);
      line(21, 7, 15, 9, mid);
      line(26, 9, 32, 15, hair, 3);
      line(32, 16, 33, 21, hair, 2);
      line(32, 24, 31, 26, dark);
      line(26, 7, 32, 13, mid, 2);
      line(29, 9, 31, 11, light);
      line(33, 15, 34, 19, mid);
      // Woven braid over the left shoulder, alternating highlights along its edge.
      for (const [x, y, side] of [[7, 21, 1], [6, 25, -1], [7, 29, 1], [9, 33, -1]]) {
        oval(x, y, 4, 4, ink);
        oval(x, y, 3, 3, dark);
        oval(x - 1, y - 1, 2, 2, hair);
        line(x - 2 * side, y - 2, x + side, y + 1, mid, 2);
        dot(x - 1, y - 2, light);
        dot(x, y - 1, light);
      }
      box(8, 34, 5, 6, ink, 2);
      box(9, 36, 3, 3, hair, 1);
      line(10, 37, 11, 38, mid);
      box(8, 34, 4, 2, amber);
      box(8, 34, 3, 1, gold);
      dot(9, 34, white);
    } else if (cut === 'cachos_laterais') {
      // Cropped curls with an asymmetric fringe and narrow shaved line.
      box(9, 11, 26, 4, dark, 1);
      box(31, 13, 4, 8, dark, 1);
      line(32, 17, 34, 16, mid);
      box(9, 14, 4, 6, hair, 1);
      for (const [x, y, r] of [
        [10, 14, 4], [12, 10, 5], [17, 7, 5], [22, 6, 5],
        [28, 7, 4], [32, 10, 4], [19, 11, 5], [25, 11, 5],
        [29, 13, 3], [11, 16, 3], [15, 13, 4], [21, 14, 3],
      ]) {
        oval(x, y, r, r, ink);
        oval(x, y, r - 1, r - 1, dark);
        oval(x - 1, y - 1, r - 2, r - 2, hair);
        box(x - 2, y - r + 2, r - 1, 1, mid);
        dot(x - 2, y - r + 3, light);
      }

    } else {
      // Short, brushed crown, clipped temples and staggered tips.
      box(10, 10, 25, 5, hair, 2);
      box(10, 14, 3, 7, dark, 1);
      box(32, 14, 3, 7, dark, 1);
      for (const [x, y] of [[11, 13], [16, 12], [22, 12], [27, 13]]) {
        line(x, y, x + 3, y + 2, dark, 2);
        line(x, y - 1, x + 3, y + 1, hair, 2);
      }
      if (['none', 'bandana', 'viseira'].includes(headwear)) {
        line(15, 6, 17, 2, ink, 3);
        line(16, 7, 17, 4, hair, 3);
        line(18, 5, 26, 2, ink, 3);
        line(19, 6, 25, 3, hair, 3);
      }
      line(12, 12, 17, 7, mid, 2);
      line(19, 10, 23, 7, mid, 2);
      line(24, 11, 29, 9, mid);
      line(14, 10, 16, 8, light);
      line(19, 10, 20, 9, light);
    }
  }
  function face(s, p) {
    const { box, dot, oval, line, layer } = s,
      skin = p.tone?.skin || skins[p.skin],
      shadow = tint(skin, -0.21),
      hi = tint(skin, 0.2);
    const hair = p.hairColor || portraitHair[p.hair],
      mid = tint(hair, 0.2),
      shine = tint(hair, 0.37);
    const long = ['tail', 'braid', 'wave'].includes(p.style);
    if (p.cut === 'tranca_lateral') {
      const dark = tint(hair, -0.34);
      for (const x of [11, 32]) {
        oval(x, 21, 6, 13, ink);
        oval(x, 21, 5, 12, dark);
        line(x + 1, 19, x + 2, 29, hair, 2);
        line(x + 3, 25, x + 3, 28, mid);
      }
    }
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
    const bare = p.cut === 'sem_cabelo';
    if (bare) {
      oval(22, 17, 12, 12, ink);
      oval(22, 17, 11, 11, shadow);
      oval(21, 17, 10, 10, skin);
    } else {
      oval(22, 16, 14, 12, ink);
      oval(22, 16, 13, 11, hair);
    }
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
    if (p.tone) {
      if (bare) {
        // Join the forehead to the dome. Keep the stored dye out of the skin and brows.
        box(11, 12, 23, 6, shadow, 1);
        box(12, 12, 20, 5, skin, 1);
        box(13, 11, 18, 4, skin);
        box(17, 9, 4, 1, hi);
        box(15, 10, 3, 1, hi);
        dot(15, 11, hi);
      } else if (['topete','tranca_lateral','cachos_laterais'].includes(p.cut)) fieldHair(s, p.cut, hair, p.hat);
      else styledHair(s, p.cut, hair, p.hat);
      if (p.stud === 'gold' || p.stud === 'aqua') {
        const x = p.cut === 'tranca_lateral' ? 31 : 34;
        box(x,24,2,2,p.stud === 'gold' ? gold : cyan);
        dot(x,24,white);
      }
    } else if (p.style !== 'bald') {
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
      const brow = bare || p.tone && skin === skinTones[7] ? '#221521' : p.tone ? tint(hair, -0.44) : hair;
      box(x - 1, 17, 4, 1, brow);
      if (p.brows === 'bold') box(x, 16, 3, 1, brow);
      if (p.brows === 'arch') dot(x + 1, 16, brow);
      box(x, 19, 3, 5, ink, 1);
      box(x, 20, 3, 3, p.tone && skin === skinTones[7] ? '#180f20' : ink);
      dot(x, 19, '#fffef5');
      dot(x + 1, 19, white);
      dot(x + 1, 23, '#734139');
      if (long || p.lashes) dot(x === 16 ? x - 1 : x + 3, 19, ink);
      box(x === 16 ? 13 : 29, 23, 3, 1, p.tone?.cheek || (p.skin === 3 ? '#c56d52' : '#e97c69'));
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
    box(21, 26, 4, 1, p.beard ? white : p.tone?.mouth || '#742f30');
    dot(20, 25, p.beard ? white : p.tone?.mouth || '#742f30');
    dot(25, 25, p.beard ? white : p.tone?.mouth || '#742f30');
    if (p.style === 'braid' || p.style === 'wave') {
      for (let y = 20; y < 36; y += 4) {
        const x = y % 8 === 4 ? 10 : 9;
        oval(x, y, 3, 3, ink);
        oval(x, y, 2, 3, hair);
        line(x - 1, y - 1, x + 1, y, mid);
      }
      box(8, 34, 4, 2, gold);
    }
    if (p.tone) fitCrown(s.grid, p.hat);
    if (p.hat !== 'none') layer(hat(p.hat, p.color), 5, 1, true);
    if (p.eyes !== 'none') layer(glasses(p.eyes), 11, 18);
  }
  // Coordinates place the handle or grip under the fingers. Draw the wrist
  // behind the object and the thumb in front, keeping its working end clear.
  const grips = {
    lupa: [34, 24, 'rod'],
    lanterna: [32, 28, 'rod'],
    rede: [33, 19, 'rod'],
    camera: [34, 31, 'side'],
    binoculo: [34, 32, 'side'],
    prancheta: [34, 30, 'side'],
    cantil: [34, 29, 'side'],
    bussola: [33, 26, 'palm'],
  };
  function hold(s, key, tone, camera, cuff) {
    // Keep tool and fingers as one rigid group. Bend only the forearm, never the handle.
    const toolGrid=tool(key,camera);
    const width=Math.max(...toolGrid.map(row=>row.findLastIndex(Boolean)))+1;
    const reach=Math.min(cuff, 47-grips[key][0]-width);
    const box=(x,...rest)=>s.box(x+reach,...rest);
    const dot=(x,...rest)=>s.dot(x+reach,...rest);
    const line=(x,y,x2,...rest)=>s.line(x+cuff,y,x2+reach,...rest);
    const [x, y, grip] = grips[key];
    const { skin, shade: shadow, glint: bright } = tone;
    line(32, 38, 35, 36, ink, 6);
    line(33, 39, 36, 37, shadow, 4);
    line(33, 39, 36, 37, skin, 3);
    s.layer(toolGrid, x+reach, y);
    if (grip === 'rod') {
      // A bent thumb at the top, curled fingers reaching around the shaft.
      box(34, 36, 6, 6, ink, 1);
      box(34, 37, 5, 4, shadow, 1);
      box(34, 37, 4, 3, skin);
      box(35, 36, 2, 1, bright);
      box(37, 37, 2, 1, shadow);
      box(37, 38, 2, 1, skin);
      dot(38, 40, skin);
    } else if (grip === 'palm') {
      box(33, 38, 10, 5, ink, 2);
      box(34, 39, 8, 3, shadow, 1);
      box(34, 39, 7, 2, skin);
      box(34, 36, 3, 4, ink, 1);
      box(34, 37, 2, 3, skin);
      dot(35, 37, bright);
    } else {
      box(33, 36, 5, 6, ink, 1);
      box(33, 37, 4, 4, shadow, 1);
      box(33, 37, 3, 3, skin);
      box(34, 37, 3, 1, bright);
      dot(36, 39, skin);
    }
  }
  function person(c = {}) {
    const look=appearance(c), fit=fits[look.shape];
    const arm = fit[10], waist = fit[13];
    const s = surface(), { box, tile, dot } = s;
    const tone = skinPalette(skinOf(c.skin)), { skin } = tone;
    tile(6-fit[4], 27, 13+fit[4], 13, '#aa5838', ink, 2);
    box(7-fit[4], 29, 3, 9, '#d5863d');
    tile(5-fit[4], 32, 6, 7, '#974832');
    box(6-fit[4], 33, 4, 2, gold);
    box(12-waist, 39, 20+2*waist, 6, ink);
    box(14-waist, 40, 16+2*waist, 4, '#203645');
    const stance = poses[look.stance];
    for (const x of stance) {
      const ease=Math.round(waist/2);
      const outer=x===stance[0] ? x-ease : x;
      tile(outer, 41, 10+ease, 9, '#38526a');
      box(x + 1, 43, 4, 4, '#54728c');
      box(x + 1, 45, 7, 1, '#233950');
      tile(x - 1, 47, 12, 6, '#724033', ink, 1);
      box(x, 50, 9, 1, '#b96537');
      box(x + 2, 48, 5, 1, gold);
      box(x + 6, 49, 3, 1, '#cc8650');
      box(x, 52, 10, 1, ink);
      if (look.cuffs) {
        box(outer, 45, 9+ease, 2, '#7a9eaa');
        box(x + 1, 45, 4, 1, '#c5d4c1');
      }
    }
    dress(s, Object.hasOwn(cloths, c.outfit) ? c.outfit : 'comum', skin, fit);
    if (c.outfit !== 'jaleco' && c.outfit !== 'pala') {
      box(13-waist, 41, 18+2*waist, 2, '#613b31');
      tile(19, 40, 6, 4, amber, gold);
      tile(26+waist, 39, 5, 5, '#ad5931');
      dot(28+waist, 41, gold);
    }
    const held = Object.hasOwn(grips, c.mao);
    for (const x of held ? [9-arm] : [9-arm, 31+arm]) {
      tile(x, 38, 6, 6, tone.shade, ink, 2);
      box(x + 1, 39, 4, 3, skin, 1);
    }
    face(s, {
      tone,
      cut: look.hairstyle, brows: look.brows, lashes: look.lashes, stud: look.stud,
      hairColor: hairColors[look.hair],
      hat: c.cabeca || 'none',
      eyes: c.olhos || 'none',
    });
    if (held) hold(s, c.mao, tone, c.camera, arm);
    return s.grid;
  }
  // Compact images only. The sandbox never receives a profile, inventory or account identifiers.
  function trailFrames(cfg = {}) {
    const v=appearance(cfg), tone=skinPalette(v.skin), bare=v.hairstyle==='sem_cabelo';
    const hair=hairColors[v.hair], glasses=cfg.olhos && cfg.olhos!=='none';
    const fit=fits[v.shape], width=fit[9], long=v.hairstyle.endsWith('_longo');
    const outfitKey=Object.hasOwn(cloths,cfg.outfit) ? cfg.outfit : 'comum';
    const fabric=cloths[outfitKey], shade=tint(fabric,-.32), dark=tint(hair,-.28);
    const front=person(cfg), base=person({...cfg,mao:'none'}), palette=[null];
    function turn(side) {
      const s=surface(), {box,dot,line,tile,oval,layer}=s;
      // The original outline, crown and shoulders are retained. Redraw the face in profile
      // or from behind. A side view has a narrower chest and a single visible sleeve.
      layer(base);
      const depth=Math.max(-1,Math.round(width/2)), left=12-depth, right=32+depth;
      if(side){
        for(let y=29;y<=44;y++)s.grid[y].fill(null);
        tile(left,29,right-left,15,fabric,ink,3);
        box(left+2,34,4,8,shade);box(right-4,33,2,7,tint(fabric,.26));
        box(left+1,41,right-left-2,2,'#613b31');
        tile(left-6,27,10,15,'#af5b35',ink,3);
        box(left-4,30,6,4,'#eaa245');dot(left-1,33,gold);
        tile(18,30,10,11,cfg.outfit==='regata'?tone.skin:fabric,ink,3);
        box(19,37,8,2,shade);
        if(Object.hasOwn(grips,cfg.mao)){
          line(22,39,34,37,ink,6);line(23,40,35,38,tone.skin,4);
          hold(s,cfg.mao,tone,cfg.camera,0);
        }else tile(20,38,6,6,tone.skin,ink,2);
      }else{
        const r=8+Math.round(width/2);
        tile(22-r,28,r*2,15,'#925232',ink,3);
        box(23-r,29,2*r-2,7,'#d88243',2);
        box(24-r,36,2*r-4,5,'#b76630',1);tile(20,34,4,4,gold);
      }
      if (bare) {
        // Match the uncovered crown, including the neck shadow, in both turns.
        box(10,14,25,16,ink,4);
        box(11,14,23,15,tone.shade,4);
        box(12,13,20,14,tone.skin,3);
        box(12,14,20,5,tone.skin);
        box(11,14,1,4,tone.shade);
        box(32,14,2,4,tone.shade);
        box(10,14,1,5,ink);
        box(34,14,1,5,ink);
        if (side) {
          for(let y=17;y<=26;y++)s.grid[y].fill(null,0,10);
        } else {
          box(34,24,2,2,tone.shade);
          if (v.stud!=='none') box(9,24,2,2,v.stud==='gold'?gold:cyan);
        }
      } else {
        oval(22,20,13,9,dark);oval(21,18,12,9,hair);
      }
      if(side){
        box(23,14,12,14,tone.skin,4);box(27,25,6,3,tone.shade,1);
        box(33,21,4,3,ink,1);box(33,21,3,2,tone.skin);
        box(30,18,3,5,ink,1);dot(31,19,white);box(31,24,3,1,tone.mouth);
        box(29,16,5,v.brows==='bold'?2:1,bare?'#221521':dark);
        oval(21,22,3,3,tone.shade);oval(22,22,2,2,tone.skin);
        if(v.stud!=='none')box(21,24,2,2,v.stud==='gold'?gold:cyan);
        if(glasses){
          box(21,19,13,1,ink);tile(28,18,7,5,cfg.olhos==='sol'?'#263a55':'#88dada');dot(30,19,white);
        }
      }
      const backX=side?14:22;
      if(long) {
        const w=side?6:11;
        box(backX-w,17,w*2,18,ink,3);box(backX-w+1,16,w*2-2,18,hair,3);
        for(let x=backX-w+3;x<backX+w;x+=4)line(x,20,x-1,31,dark);
      }
      if(v.hairstyle==='tranca_lateral'||v.hairstyle==='trancas') {
        const locks=v.hairstyle==='trancas'&&!side?[14,30]:[side?11:19];
        for(const x of locks)for(let i=0;i<5;i++){
          const px=x+(i%2),py=23+3*i;
          oval(px,py,3,3,ink);oval(px,py,2,2,hair);dot(px-1,py-1,tint(hair,.36));
          if(i===4)box(px-2,py,5,2,gold);
        }
      }
      // Match the fitted hat and the upper texture, without reintroducing the front eyes.
      for(let y=0;y<15;y++)s.grid[y]=base[y].slice();
      return s.grid;
    }
    function compact(grid) {
      const rows=[];
      for(let y=0;y<54;y+=2){
        const row=[];
        for(let x=0;x<48;x+=2){
          const sample=[grid[y][x],grid[y][x+1],grid[y+1][x],grid[y+1][x+1]];
          const solid=sample.filter(Boolean);
          const color=solid.length<2?null:solid.find(k=>solid.filter(t=>k===t).length>=2)||solid[0];
          if(!palette.includes(color))palette.push(color);
          row.push(palette.indexOf(color));
        }
        rows.push(row);
      }
      return rows;
    }
    const frames=[compact(front),compact(turn(true)),compact(turn(false))];
    // A one-pixel lash or arch is smaller than a 2×2 sample. Place the eye
    // details on the final grid, without drawing on top of glasses or hats.
    if (!glasses) {
      const mark=palette.indexOf(ink);
      const pixel=color=>{
        if (!palette.includes(color)) palette.push(color);
        return palette.indexOf(color);
      };
      // Keep the whites next to the outer lashes so they read as one feature.
      frames[0][9][8]=frames[0][9][14]=frames[1][9][15]=pixel(white);
      frames[1][10][15]=mark;
      if (v.lashes) {
        frames[0][9][7]=frames[0][9][15]=mark;
        frames[1][9][16]=mark;
      }
      const brow=pixel(front[17][16]);
      for (const [row,x,outer] of [[frames[0][8],8,7],[frames[0][8],13,15],[frames[1][8],15,14]]) {
        row[x]=brow;
        row[x+1]=v.brows==='arch' && outer<x ? pixel(tone.skin) : brow;
        if (v.brows==='arch' && outer>x) row[x]=pixel(tone.skin);
        row[outer]=v.brows==='bold' ? brow : pixel(tone.skin);
      }
    }
    return {frames,palette};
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
  function piece(slot, key, camera) {
    if (slot === 'gear') return crop(gear(key));
    if (slot === 'mao') return crop(tool(key, camera));
    const part = slot === 'outfit' ? outfit(key) : slot === 'cabeca' ? hat(key) : glasses(key);
    const s = surface();
    s.layer(part, 1, 1, slot !== 'olhos');
    return crop(s.grid);
  }
  // Cache only the fixed landscapes. Never store any player's appearance.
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
  function Item({ item, camera }) {
    return React.createElement(Pixel, {
      draw: () => piece(item.slot, item.key, camera),
      token: item.slot + ':' + item.key + (item.key === 'camera' ? ':' + camera : ''),
      className: 'fs-piece',
    });
  }
  function Portrait({ akey, size = 40, onClick, lang, frame, stage, still = false }) {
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
      frame && typeof FieldRewardArt !== 'undefined' && h(FieldRewardArt.Frame, { frame, stage, still }),
      special && h('span', { className: 'fs-medal', 'aria-hidden': true }, level ? akey.slice(3) : '✦'),
    );
  }
  return { person, appearance, trailFrames, portrait, piece, Character, Portrait, Item, Pixel, surface, hairColors, skinTones, skinOf, styles, styleOf };
})();

// Postcards behind the fitting room. Fixed seed keeps scenery still while changing pieces.
function fieldPostcard(variant = 0) {
  if (Number.isInteger(variant) && variant >= 3 && variant <= 8 && typeof fieldLandscape === 'function') return fieldLandscape(variant);
  if (![0, 1, 2].includes(variant)) variant = 0;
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
