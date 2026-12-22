// Ema'ẽ • original 176 × 110 pixel postcards. Keep the landmarks in the
// side strips of the square portrait, leaving room for the face and boots.
function fieldLandscape(variant) {
  const { grid, dot, box, line, oval, stamp } = FieldSprites.surface(176, 110);
  let seed = 413 * variant;
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  const round = Math.round;
  function path(points, color, width = 1) {
    for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], color, width);
  }
  function sky(colors) {
    colors.forEach((color, i) => {
      const y = i * 9;
      box(0, y, 176, 9, color);
      for (let j = 0; j < 14; j++) box(rand(176), y - rand(3), 3 + rand(12), 1, color);
    });
  }
  function horizon(points, color, roughness = 0) {
    // Fill a continuous ridge. Points are [x,y] pairs, ordered left to right.
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1], [x1, y1] = points[i];
      for (let x = x0; x < x1; x++) {
        const y = round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)) - rand(roughness + 1);
        box(x, y, 1, 110 - y, color);
      }
    }
  }
  function streaks(y, height, n, colors, width = 8) {
    for (let i = 0; i < n; i++)
      box(rand(176), y + rand(height), 1 + rand(width), 1, colors[rand(colors.length)]);
  }
  function flock(x, y, color) {
    for (const [dx, dy, span] of [[0, 0, 4], [10, -6, 3], [13, 3, 2], [-8, -4, 2]]) {
      const a = x + dx, b = y + dy;
      path([[a - span, b - 1], [a - 1, b], [a, b + 1], [a + 1, b], [a + span, b - 1]], color);
    }
  }
  function water(y, base, colors, reflection) {
    box(0, y, 176, 110 - y, base);
    streaks(y, 34, 185, colors);
    if (reflection)
      for (let j = 0; j < 38; j++) {
        const x = 119 + rand(11 + round(j / 5)) - round(j / 10) - 6;
        if (j % 3) box(x - 4, j + y, 4 + rand(13), 1, reflection[j % 2]);
      }
  }
  function bank(edge, center, flecks) {
    oval(88, 111, 80, 25, edge);
    oval(88, 110, 72, 21, center);
    for (let i = 0; i < 80; i++) {
      const x = 27 + rand(116);
      box(x, 91 + rand(19) + round((x - 88) ** 2 / 480), rand(6) + 1, 1, flecks[i % 2]);
    }
  }
  function tufts(colors, height, extent = 57) {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 62; i++) {
        const x = (d === 1 ? 0 : 175) + d * rand(extent), y = 96 + rand(18);
        const c = colors[rand(colors.length)], h = 3 + rand(height);
        line(x, y, x + d * 2, y - h, c);
        line(x, y, x + d * 6, y - round(h * 0.65), c);
        line(x, y, x - d * 4, y - round(h * 0.8), c);
      }
    }
  }
  function grove(y, color, h) {
    for (let x = 0; x < 180; x += 4) {
      const top = y - rand(h);
      box(x - 2, top, 6, y - top + 6, color);
      oval(x, top, 3 + rand(5), 2 + rand(4), color);
    }
  }
  function sparkle(x, y, glow, light) {
    line(x, y - 2, x, y + 2, glow);
    line(x - 1, y, x + 1, y, glow);
    dot(x, y, light);
  }

  function amazon() {
    sky(['#5a919f', '#72a7b0', '#8dc2bc', '#acd7c6', '#cde5c9', '#d8ecd4']);
    grove(55, '#6ab1ab', 17);
    grove(59, '#3c9191', 11);
    // Blue-green trunks under the canopy, with a channel of light upstream.
    for (let i = 0; i < 47; i++) {
      const x = rand(176), y = 16 + rand(12) + round((88 - Math.abs(x - 88)) / 4);
      line(x, 64, x + 1, y, '#2b7479', 2);
      oval(x, y, 9, 5, '#368182');
      oval(x + 4, y - 4, 7, 3, '#4e9890');
    }
    grove(63, '#185866', 8);
    water(64, '#367f89', ['#75bdb3', '#25586b', '#499a9a', '#69adb2']);
    streaks(65, 4, 16, ['#a2dace']);
    for (const d of [-1, 1]) {
      const x = d < 0 ? 144 : 27;
      path([[x - d * 13, 71], [x, 55], [x - 2 * d, 21], [x + 7 * d, -8]], '#103746', 8);
      path([[x, 39], [x + 18 * d, 23], [x + 22 * d, -5]], '#124353', 4);
      for (let i = 0; i < 9; i++) {
        const a = x + d * rand(33), b = 14 + rand(32);
        line(a, 0, a, b, '#1b5960');
        for (let j = 9; j < b; j += 5) line(a, j, a + (j % 2 ? -2 : 2), j + 2, '#2e756d', 2);
      }
      for (let i = 0; i < 42; i++) {
        const a = rand(86), b = rand(23) - round(a / 5);
        oval(d < 0 ? 175 - a : a, b, 8 + rand(6), 5 + rand(6), i < 12 ? '#236362' : '#133d4c');
      }
      for (let i = 0; i < 21; i++) {
        const a = x + rand(37) - 17, b = 65 + rand(7);
        oval(a, b, 9, 4, '#104251');
        line(a, b, a - 5, b - 7, '#266c60', 2);
        line(a, b, a + 5, b - 5, '#47906b', 2);
      }
    }
    for (let i = 0; i < 84; i++) {
      const x = rand(176), y = rand(69);
      line(x, y, x - 2, y + 4 + rand(4), i % 3 ? '#85c7c5' : '#d2f5eb');
    }
    for (const [x, y] of [
      [49, 36], [128, 21], [135, 42], [45, 51], [27, 14], [37, 24], [117, 48], [80, 16], [103, 2],
      [122, 30],
    ]) {
      line(x, y, x - 2, y + 8, '#bef3ef');
      dot(x - 2, y + 9, '#ecfff8');
    }
    for (const [x, y] of [[75, 77], [126, 84], [37, 71], [140, 80], [79, 73], [119, 67], [20, 88]]) {
      oval(x, y, 5, 1, '#8bdad8');
      box(x - 4, y, 9, 1, '#367f89');
      dot(x, y - 2, '#d9ffff');
    }
    for (const [x, y, r] of [
      [69, 69, 7], [104, 68, 6], [138, 72, 9], [125, 77, 10], [29, 83, 11], [51, 80, 13],
      [143, 91, 14], [64, 87, 8],
    ]) {
      oval(x, y + 2, r + 1, 4, '#174453');
      oval(x, y + 1, r, 4, '#925853');
      oval(x, y, r, 4, '#bcd95e');
      oval(x, y, r - 1, 3, '#58994e');
      line(x - r + 2, y, x, y + 1, '#8ec859');
      line(x, y + 1, x + r - 4, y - 2, '#8ec859');
      if (x === 51 || x === 125)
        stamp(x - 5, y - 8, [
          '.....p.....', '..p..w..p..', '..wwwwwww..', 'p.wgwwwgw.p', '.wwgggggww.', '..ppwwwpp..', '....ppp....'],
          { p: '#ff9fa7', w: '#fff9df', g: '#fbc25e' });
    }
    bank('#729b51', '#305956', ['#427268', '#6e9054']);
    tufts(['#103847', '#246453', '#4b9865'], 16);
    for (const x of [19, 42, 134, 157]) {
      for (const d of [-1, 1]) {
        for (let j = 0; j < 16; j++) {
          const a = x + d * j, b = 106 - round(j * 0.8), r = round(Math.sin(j / 5) * 3);
          box(a, b - r, 1, 2 * r + 1, '#135454');
          box(a, b + 1, 1, r, '#258663');
          dot(a, b, '#76a957');
        }
      }
      line(x, 105, x + 2, 89, '#83b853', 2);
      for (let i = 0; i < 5; i++)
        line(x + 2, 95 - i * 2, x + (i % 2 ? 5 : -1), 92 - i * 2, i > 2 ? '#ffb53e' : '#fc6943', 2);
    }
  }

  function caatinga() {
    sky(['#3694c1', '#58b4cd', '#82cfd5', '#afe1d7', '#f4e6bb', '#fbd89b', '#feb66e']);
    for (const [x, y] of [[15, 20], [76, 13], [159, 37], [90, 38]]) {
      for (let i = 0; i < 8; i++) oval(x + rand(29) - 15, y, 4 + rand(6), 2 + rand(7), '#fff5d6');
      box(x - 22, y + 1, 47, 4, '#ffe4b3', 2);
      box(x - 28, y + 5, 59, 1, '#fff5d6');
    }
    flock(118, 17, '#326171');
    horizon([[0, 46], [15, 39], [51, 62], [77, 50], [98, 52], [139, 34], [154, 33], [176, 52]], '#c78f89', 1);
    horizon([
      [0, 35], [16, 29], [30, 37], [47, 62], [71, 65], [96, 53], [106, 43], [117, 42], [130, 54],
      [145, 57], [175, 46], [176, 46],
    ], '#dc7954');
    horizon([
      [0, 40], [16, 32], [26, 44], [30, 54], [49, 65], [85, 69], [101, 51], [111, 44], [119, 61],
      [143, 64], [176, 53],
    ], '#ae5350', 1);
    for (const x of [18, 23, 103, 109, 116, 121, 148]) line(x, 58, x - 4, 68, '#ca6651', 2);
    grove(71, '#966043', 7);
    horizon([[0, 72], [24, 70], [66, 78], [94, 77], [131, 69], [176, 70]], '#ed9958', 2);
    streaks(78, 25, 146, ['#ffd585', '#dc7149', '#ba5740']);
    // Sandstone slabs with a peach-coloured sunlit edge.
    for (const [x, y, w] of [
      [12, 72, 31], [119, 78, 41], [57, 84, 44], [0, 95, 72], [100, 99, 65], [17, 106, 87],
    ]) {
      box(x, y, w, 10, '#98444b', 3);
      box(x + 1, y, w - 2, 7, '#d96242', 2);
      box(x + 1, y, w - 2, 4, '#ffb069', 2);
      box(x + 3, y, w - 8, 1, '#ffe29a');
      line(x + 6, y + 4, x + 9, y + 7, '#98444b');
    }
    function mandacaru(x, y, h, reverse) {
      const top = y - h;
      function stem(a, b, length) {
        box(a - 3, b, 7, length, '#164740', 2);
        box(a - 2, b + 1, 4, length - 3, '#31805a', 1);
        box(a - 2, b + 2, 1, length - 4, '#84b659');
        for (let j = 4; j < length - 1; j += 5) dot(a + 1, b + j, '#ddc96e');
      }
      for (const d of [-1, 1]) {
        const a = x + 10 * d, b = top + (reverse === d ? 13 : 21);
        if (b + 21 > y) continue;
        path([[a - 3, b + 7], [a - 3, b + 12], [a - 3 - 4 * d, b + 16], [x - 3, b + 16]], '#164740', 7);
        path([[a - 2, b + 7], [a - 2, b + 12], [a - 2 - 5 * d, b + 16], [x - 2, b + 16]], '#31805a', 4);
        path([[a - 2, b + 10], [a - 2, b + 13], [a - 2 - 4 * d, b + 17], [x, b + 17]], '#86b34a');
        stem(a, b, 14);
        if (d === reverse) {
          oval(a - 1, b - 1, 2, 2, '#d8435e');
          dot(a - 2, b - 2, '#ffb471');
        }
      }
      stem(x, top, h);
      stamp(x - 4, top - 6, ['....w....', '.w.www.w.', '.wwwwwww.', 'pwwgggwwp', '.pwwgwwp.', '..dpppd..'],
        { w: '#fffce4', p: '#ff91a0', d: '#b33355', g: '#ffba32' });
      box(x - 6, y - 1, 16, 1, '#96353a');
      box(x + 5, y, 8, 1, '#bd5136');
      for (const d of [-1, 1]) {
        line(x + 3 * d, y - 1, x + 5 * d, y - 5, '#ab6234');
        line(x + 4 * d, y - 1, x + 9 * d, y - 4, '#dda631');
      }
    }
    mandacaru(156, 72, 47, 1);
    mandacaru(123, 86, 47, -1);
    mandacaru(17, 79, 44, -1);
    mandacaru(50, 87, 57, 1);
    bank('#a04a3f', '#e98c56', ['#e06f47', '#ffb567']);
    tufts(['#723841', '#a25236', '#fbb74b'], 13);
    for (const x of [19, 35, 58, 119, 145, 164]) {
      const y = 104 + rand(6);
      for (let i = -2; i <= 2; i++) line(x, y, x + i * 4, y + Math.abs(i) * 2 - 13, '#345343', 3);
      for (let i = -2; i <= 2; i++) line(x, y, x + i * 4, y + Math.abs(i) * 2 - 12, '#8dad4e');
      for (let i = 0; i < 3; i++) oval(x + i * 3 - 3, y - 13 + rand(4), 2, 2, '#df344c');
      box(x, y - 14, 2, 2, '#fff290');
    }
  }

  function cerrado() {
    sky(['#b55665', '#e7705b', '#f69358', '#ffb85b', '#ffce6f', '#ffe395', '#fff1b0']);
    oval(121, 29, 14, 14, '#ffd671');
    oval(121, 29, 12, 12, '#fff2ac');
    streaks(10, 29, 26, ['#ffd17a', '#ffe89c'], 22);
    flock(82, 17, '#883e48');
    horizon([
      [0, 36], [27, 36], [30, 48], [42, 52], [61, 37], [99, 36], [101, 46], [120, 56], [136, 49],
      [138, 41], [176, 43],
    ], '#cc6450');
    horizon([
      [0, 42], [22, 42], [46, 57], [70, 54], [98, 54], [116, 63], [124, 57], [126, 48], [149, 49],
      [151, 55], [176, 54],
    ], '#94404b');
    horizon([[0, 63], [32, 60], [92, 68], [135, 57], [176, 67]], '#d97644', 2);
    streaks(67, 26, 208, ['#f79b3d', '#fdd25c', '#a14a38']);
    const bark = '#4b2b41';
    function crooked(x, y, d) {
      path([[x, y], [x + 2 * d, y - 7], [x - 3 * d, y - 11], [x - d, y - 17]], bark, 3);
      path([[x, y - 8], [x + 7 * d, y - 11], [x + 7 * d, y - 16], [x + 11 * d, y - 17]], bark, 2);
      path([[x, y - 13], [x - 6 * d, y - 14], [x - 10 * d, y - 18]], bark, 2);
      for (const a of [-10, -2, 10]) {
        oval(x + a, y - 17, 8, 3, '#713444');
        oval(x + a - 2, y - 19, 5, 2, '#713444');
      }
    }
    crooked(136, 76, 1);
    crooked(153, 80, -1);
    crooked(76, 72, -1);
    // A gnarled ipê. Separate bloom clusters catch the evening light.
    path([[37, 87], [46, 68], [37, 55], [43, 37], [34, 26]], bark, 7);
    path([[42, 68], [50, 64], [47, 56], [43, 54], [47, 39]], '#8d4240', 2);
    path([[43, 63], [59, 52], [55, 44], [61, 31]], bark, 4);
    path([[43, 47], [28, 44], [24, 30], [13, 24]], bark, 4);
    path([[47, 42], [55, 35], [52, 28]], bark, 3);
    path([[57, 48], [67, 42], [71, 32]], bark, 2);
    for (const [x, y] of [[15, 29], [33, 26], [43, 19], [57, 23], [68, 32], [43, 32], [20, 20]]) {
      for (let j = 0; j < 25; j++) {
        const a = x + rand(24) - 12, b = y + rand(9) - 3;
        oval(a, b, 3 + rand(4), 2 + rand(4), j < 8 ? '#aa4e26' : '#ef8d14');
      }
      for (let j = 0; j < 83; j++) {
        const a = x + rand(24) - 12, b = y + rand(10) - 6;
        box(a, b, 1 + rand(4), 1 + rand(3), b > y ? '#ffc21b' : j % 3 ? '#ffdc27' : '#fff58a');
      }
    }
    for (let j = 0; j < 38; j++) box(26 + rand(55), 35 + rand(48), 2, 1, '#ffda38');
    horizon([[0, 78], [43, 84], [86, 87], [140, 73], [176, 79]], '#783d3a', 2);
    bank('#f3a53e', '#b96043', ['#e68239', '#f8be55']);
    tufts([bark, '#a84830', '#f7a82c', '#7b3435'], 20, 60);
    for (let i = 0; i < 48; i++) box(37 + rand(84), 87 + rand(23), 2, 1, i % 4 ? '#febd26' : '#fff796');
  }

  function pampa() {
    sky(['#697bb0', '#849ad0', '#a6bbdc', '#d2cedf', '#ffcaba', '#ffe7b4', '#fff7d6']);
    oval(55, 39, 14, 14, '#ffdfac');
    oval(55, 39, 11, 11, '#fff6d2');
    streaks(22, 19, 21, ['#ffd1c8', '#ffe4d0'], 19);
    flock(116, 26, '#4c5275');
    horizon([[0, 46], [18, 48], [46, 55], [91, 43], [119, 46], [151, 52], [176, 46]], '#aea5c4');
    horizon([[0, 53], [32, 52], [86, 65], [114, 56], [150, 49], [176, 50]], '#898cae');
    streaks(55, 7, 32, ['#eed1cd', '#e2c9d0'], 29);
    horizon([[0, 70], [23, 60], [44, 58], [86, 64], [146, 71], [176, 62]], '#c6cfdb');
    horizon([[0, 71], [35, 65], [54, 67], [91, 72], [142, 63], [176, 59]], '#839eb3');
    for (const [x, y] of [[120, 66], [129, 65], [143, 62], [106, 69], [18, 68]]) {
      box(x, y - 5, 1, 6, '#545e80');
      oval(x, y - 5, 5, 2, '#626c90');
      oval(x - 1, y - 7, 3, 1, '#626c90');
    }
    horizon([[0, 81], [62, 73], [99, 75], [149, 70], [176, 67]], '#cae4e9');
    streaks(78, 24, 134, ['#96bfd1', '#fff6db', '#ddefeb']);
    // A fence receding into the morning mist.
    const posts = [
      [-1, 50], [22, 57], [44, 65], [64, 69], [82, 72], [100, 73], [113, 71], [134, 65], [157, 56],
      [176, 50],
    ];
    for (const shift of [2, 8]) {
      for (let i = 1; i < posts.length; i++) {
        const [a, b] = posts[i - 1], [x, y] = posts[i];
        path([[a, b + shift], [round((x + a) / 2), round((b + y) / 2) + shift + 1], [x, y + shift]], '#586380');
      }
    }
    for (const [x, y] of posts) {
      const w = y > 68 ? 3 : 5;
      line(x, y, x - 1, y + 18, '#49516f', w);
      box(x + 1, y, 1, 10, '#977982');
      box(x - 1, y - 1, w + 1, 2, '#f3fff2');
      for (const offset of [3, 9]) dot(x + 1, y + offset, '#c6ccd9');
    }
    horizon([[0, 83], [36, 76], [63, 83], [95, 89], [142, 77], [176, 70]], '#6592a3', 2);
    streaks(88, 22, 153, ['#89bcce', '#c1dfdf', '#508193']);
    bank('#96c2cf', '#a5bbcd', ['#c2dae4', '#e6e8e5']);
    tufts(['#365a79', '#bddfe4', '#6498ae', '#364d66'], 19, 57);
    // Frost-tipped plumes of capim-dos-pampas.
    for (const [x, y, d] of [
      [8, 53, 1], [31, 41, 1], [41, 65, -1], [57, 54, -1], [25, 62, -1], [144, 32, -1],
      [160, 38, 1], [132, 48, -1], [125, 62, 1], [148, 54, 1],
    ]) {
      const base = x - 5 * d;
      path([[base, 108], [x + 2 * d, y + 24], [x, y]], '#795f6d', 2);
      line(base + 1, 102, x + 2 * d, y + 24, '#edcdaf');
      for (let j = 0; j < 20; j++) {
        const a = x + round(Math.sin(j / 9) * 4 * d), w = round(Math.sin(j / 6) * 3);
        box(a - w, y + j, w * 2 + 1, 1, '#ab8891');
        box(a - w, y + j, w + 1, 1, '#ffddbe');
        if (j % 3) line(a - w, y + j, a - w - 1, y + j + 2, '#fff9df');
        if (j % 4 === 1) line(a + w, y + j, a + w + 1, y + j + 2, '#d8b0a0');
      }
      line(x, y, x - 2 * d, y - 2, '#ffeed6');
    }
    for (const [x, y] of [[42, 84], [63, 98], [113, 91], [141, 92], [27, 76], [72, 83], [124, 80], [158, 74]])
      sparkle(x, y, '#e5f3ed', '#ffffff');
  }

  function serra() {
    sky(['#528dba', '#6db0cc', '#9dccd7', '#c7dfd8', '#fff1c5', '#fff5be']);
    streaks(12, 22, 32, ['#d6e5dc', '#fff1d4'], 21);
    horizon([
      [0, 19], [27, 11], [53, 38], [73, 24], [84, 30], [106, 12], [132, 34], [157, 17], [176, 37],
    ], '#7d9cac', 1);
    horizon([[0, 28], [24, 23], [59, 50], [76, 43], [103, 23], [120, 45], [139, 25], [176, 43]], '#477c8a', 2);
    streaks(35, 7, 35, ['#a3c6be', '#d2ddd0'], 27);
    horizon([[0, 45], [29, 42], [71, 60], [107, 42], [123, 43], [151, 31], [176, 38]], '#417576', 2);
    for (let i = 0; i < 40; i++) {
      const x = 96 + rand(78), y = 42 + rand(25);
      box(x, y, 4 + rand(7), 4 + rand(10), i % 3 ? '#1f4d5a' : '#47766b', 2);
      box(x + 1, y, 4, 1, '#709558');
    }
    water(74, '#308897', ['#76c9ba', '#287081', '#a5ded1']);
    // Two leaps over the basalt ledges.
    function cascade(x, y, width, height) {
      box(x - 1, y, width + 2, height, '#5fbfc7');
      for (let j = 0; j < width; j++) {
        box(x + j, y, 1, height, j % 4 ? '#d2f1db' : '#95d9dc');
        box(x + j, y + rand(6), 1, rand(height - 5), '#fffde2');
      }
      for (let i = 0; i < 17; i++) {
        const a = x + rand(width + 9) - 4;
        oval(a, y + height - rand(3), 2 + rand(3), 2, i % 2 ? '#bbe8df' : '#effce4');
      }
    }
    cascade(118, 41, 9, 20);
    box(107, 61, 28, 4, '#255564', 1);
    box(107, 61, 24, 1, '#82d3c4');
    cascade(114, 62, 13, 15);
    streaks(78, 4, 18, ['#beddd1'], 12);
    function araucaria(x, y, h, diameter, color, tip) {
      const top = y - h, w = diameter > 25 ? 3 : 1;
      box(x, top, w, h, color);
      if (w > 1) box(x + 2, top, 1, h, '#5c7366');
      for (let tier = 1; tier >= 0; tier--) {
        for (let j = -2; j <= 2; j++) {
          const a = x + round(j * diameter / 4), b = top + tier * round(h / 7) + Math.abs(j) * 2 + rand(3) - 1;
          const stem = top + round(h * (tier + 1) / 5) + 6;
          path([[x, stem], [round((x + a) / 2), stem - 3], [a, b + 6], [a, b]], color, w === 1 ? 1 : 2);
          oval(a, b, round(diameter / 6), 1 + round(diameter / 15), color);
          for (let k = 0; k < 12; k++) {
            const px = a + rand(round(diameter / 3)) - round(diameter / 6), py = b - rand(4) - 1;
            line(px, py, px, b, color);
            if (k % 2) box(px, py, 2, 1, tip);
          }
        }
      }
    }
    for (const x of [6, 18, 47, 65, 78, 94, 102, 138, 159, 166])
      araucaria(x, 74, 24 + rand(15), 14, '#1b5259', '#51856b');
    for (let i = 0; i < 69; i++) {
      const x = rand(176), y = 64 + rand(9);
      if (x > 105 && x < 134) continue;
      oval(x, y, 5, 4, '#215654');
      oval(x, y - 2, 4, 2, '#357360');
    }
    araucaria(144, 80, 57, 31, '#153443', '#54834a');
    araucaria(51, 81, 62, 33, '#113547', '#438247');
    araucaria(24, 83, 75, 45, '#0e2e3f', '#468353');
    grove(88, '#28675a', 4);
    bank('#79a34f', '#978a61', ['#b6b56b', '#ceb983']);
    tufts(['#245445', '#5e9b45', '#c9cc68', '#24623e'], 19, 60);
    for (let i = 0; i < 30; i++) {
      const x = i % 2 ? rand(62) : 116 + rand(60), y = 84 + rand(25);
      line(x, y, x - 1, y + 4, '#16473c');
      box(x - 2, y, 5, 2, '#c34972');
      box(x - 1, y - 1, 3, 3, '#ff8a92');
      dot(x, y, '#fff475');
    }
  }

  function mangrove() {
    sky(['#141636', '#202458', '#29377a', '#365599', '#4c73b4', '#749bc2', '#a0c6c1']);
    for (let i = 0; i < 113; i++) dot(rand(176), rand(45), i % 4 ? '#7598c8' : '#d6f7ff');
    for (const [x, y] of [[57, 20], [77, 13], [88, 26], [101, 8], [141, 23]]) sparkle(x, y, '#9ebfe9', '#ffffff');
    oval(119, 24, 17, 17, '#3e5da1');
    oval(119, 24, 14, 14, '#6893c9');
    oval(119, 24, 12, 12, '#dcfaff');
    oval(121, 22, 10, 10, '#fffbd8');
    for (const [x, y, r] of [[114, 19, 2], [121, 29, 3], [126, 21, 1], [118, 16, 1], [117, 26, 1]])
      oval(x, y, r, r, '#d9ebde');
    streaks(33, 10, 17, ['#86afd2', '#648bbc'], 19);
    grove(56, '#466199', 8);
    grove(60, '#243c6b', 6);
    water(61, '#22538b', ['#5098ae', '#2c729a', '#1c366b'], ['#b0f2ee', '#649ed3']);
    for (const d of [1, -1]) {
      const x = d > 0 ? 40 : 157, y = d > 0 ? 43 : 51, bark = '#101938', rim = '#34748a';
      // Rhizophora prop roots arch over the tide. Reflections break at the tips.
      for (const [dx, dy] of [[-27, 34], [-8, 43], [11, 38], [21, 32], [29, 24], [6, 29]]) {
        const a = x + d * dx, b = y + dy;
        const roots = [
          [x, y - 8], [x + round(dx * d / 3), y + 6], [a - 4 * d, y + 12], [a, y + 20],
          [a - d * 2, b - 5], [a + 2 * d, b],
        ];
        path(roots, bark, 4);
        path(roots.slice(1).map(([u, v]) => [u + (d === 1 ? 3 : 0), v]), rim);
        box(a - 4, b + 2, 11, 1, '#57abbb');
        box(a - 5, b + 4, 7, 1, '#153761');
      }
      path([[x - 2, y + 3], [x - 8 * d, 25], [x - 12 * d, 22], [x - 10 * d, -7]], bark, 9);
      path([[x + 2, y], [x + 4, 21], [x + 18 * d, -1]], bark, 5);
      path([[x, y - 6], [x - 27 * d, 26], [x - 30 * d, 6]], bark, 5);
      path([[x + 4, y], [x + 5, 21], [x + 17 * d, 1]], rim);
      for (let i = 0; i < 65; i++) {
        const n = rand(d > 0 ? 83 : 34), a = d === 1 ? n : 175 - n, b = rand(25) - round(n / 4);
        oval(a, b, 7 + rand(5), 4 + rand(5), i < 17 ? '#20556b' : '#0d243d');
      }
    }
    for (const [x, y] of [[37, 18], [50, 13], [67, 12], [60, 19], [144, 23], [152, 29], [137, 12]]) {
      line(x, y - 8, x, y + 3, '#0d243d');
      for (let j = 0; j < 6; j++) {
        const d = j % 2 ? -1 : 1;
        line(x, y + j - 4, x + 3 * d, y + j - 2, '#18526a', 2);
        dot(x + 3 * d, y + j, '#35817e');
      }
    }
    bank('#367582', '#223557', ['#396084', '#537591']);
    tufts(['#122546', '#205869', '#326c77'], 15);
    for (let i = 0; i < 39; i++) {
      const x = i % 2 ? rand(70) : 105 + rand(68), y = 38 + rand(55);
      if (i % 4 === 0) {
        oval(x, y, 2, 2, '#508b73');
        sparkle(x, y, '#cce969', '#fff897');
      } else dot(x, y, '#f3ff86');
    }
    for (const [x, y] of [[54, 45], [45, 56], [62, 52], [43, 73], [122, 59]]) {
      oval(x, y, 2, 2, '#3b7772');
      sparkle(x, y, '#dbe862', '#feffb0');
    }
    stamp(45, 93, ['p.p......p.p', 'rrr.w..w.rrr', '.rdrrrrrrdr.', '..rrpppprr..', '..ddrrrrdd..', '.d.d....d.d.'],
      { p: '#ffbc74', r: '#e06249', d: '#6d344c', w: '#ffffdf' });
  }

  const painter = [amazon, caatinga, cerrado, pampa, serra, mangrove][variant - 3];
  if (!Number.isInteger(variant) || !painter) throw new RangeError('Unknown profile landscape');
  painter();
  return grid;
}
