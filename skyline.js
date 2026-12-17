// A Melbourne evening. Draw the architecture once and animate the street at 12 fps.
(() => {
  const canvas = document.querySelector('#skyline');
  const screen = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let ctx, w, h, colors, seed, stars;

  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  }

  function box(x, y, width, height, shade) {
    ctx.fillStyle = colors[shade];
    ctx.fillRect(x, y, width, height);
  }

  function dot(x, y, shade) {
    box(x, y, 1, 1, shade);
  }

  function line(x, y, endX, endY, shade) {
    const dx = endX - x, dy = endY - y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    for (let i = 0; i <= steps; i++) {
      dot(x + Math.round(i * dx / steps), y + Math.round(i * dy / steps), shade);
    }
  }

  function disc(x, y, r, shade) {
    for (let i = -r; i <= r; i++) {
      const half = Math.round(Math.sqrt(r * r - i * i));
      box(x - half, y + i, 2 * half + 1, 1, shade);
    }
  }

  function sky() {
    const mx = Math.round(w * .81), my = Math.round(h * .2);
    const radius = Math.round(h * .135);
    stars = [];
    for (let i = 0; i < w / 3; i++) {
      const x = random(w), y = random(h - 32);
      if (Math.hypot(x - mx, y - my) < radius + 4) continue;
      const shade = 3 + random(7);
      if (random(7) === 0 && y < h / 3) stars.push({x, y});
      else dot(x, y, shade);
    }
    // The terminator and craters use an ordered dither.
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let x = -radius; x <= radius; x++) {
      for (let y = -radius; y <= radius; y++) {
        const u = x / radius, v = y / radius, z = Math.sqrt(1 - u*u - v*v);
        if (!z) continue;
        const light = .5 - u * .65 - v * .25 + z * .35;
        const crater = Math.hypot(u + .22, v + .35) < .21 ||
          Math.hypot(u + .46, v + .16) < .13 || Math.hypot(u, v - .62) < .19;
        const d = bayer[(x & 3) + 4 * (y & 3)] / 16;
        dot(mx + x, my + y, light > d ? (crater ? 7 : 10) : 1);
      }
    }
  }

  function tower(x, top, width, shade) {
    box(x, top, width, h - top, 0);
    box(x, top, width, 1, shade);
    box(x, top, 1, h - top, shade);
    box(x + width - 2, top, 2, h - top, 1);
    for (let i = x + 2; i < x + width - 2; i += 3) {
      for (let j = top + 2; j < h; j += 3) {
        box(i, j, 2, 1, random(4) ? random(shade) : shade + random(3));
      }
    }
  }

  function city() {
    for (let x = -3; x < w; x += 8 + random(8)) {
      tower(x, h - 33 - random(21), 9 + random(12), 2);
    }
    const e = Math.round(w * .12), t = Math.round(h * .25);
    tower(e - 16, t + 15, 14, 3);
    tower(e, t, 13, 3);
    box(e + 9, t, 4, h - t, 1);
    box(e + 11, t, 1, h - t, 4);
    box(e, t - 2, 9, 9, 6);
    box(e + 2, t - 4, 7, 9, 4);
    for (let j = t - 2; j < t + 8; j += 2) box(e, j, 9, 1, 2);
    box(e + 1, t + 5, 1, 12, 7);
    if (w > 290) {
      tower(e + 10, t + 18, 15, 3);
      tower(e - 32, t + 31, 20, 3);
      tower(w - 49, t + 22, 17, 4);
      tower(w - 36, t + 6, 15, 3);
      box(w - 30, t - 3, 1, 9, 5);
      dot(w - 30, t - 4, 9);
      for (let i = 0; i < 4; i++) box(w - 35 + 3 * i, t + 7, 1, 15, 5);
      tower(w - 29, t + 24, 19, 3);
    }

    // Arts Centre lattice spire.
    const x = Math.round(w * .26), y = t + 1;
    box(x, y, 1, 33, 5);
    dot(x, y - 2, 9);
    for (const side of [-1, 1]) {
      line(x, y + 5, x + side * 4, y + 24, 5);
      line(x + side * 4, y + 24, x + side * 12, y + 39, 6);
      for (let i = 0; i < 5; i++) {
        line(x + side * (i + 1), y + 17 + 4 * i, x - side * (i + 3), y + 22 + 4 * i, 4);
      }
    }
    tower(x - 14, y + 38, 29, 3);
    for (let i = 0; i < 3; i++) box(x - 11, y + 35 + i, 23, 1, 5 - i);
  }

  function clock(x, y, r) {
    disc(x, y, r + 1, 1);
    disc(x, y, r, 8);
    box(x, y - r + 1, 1, r, 0);
    box(x, y, r, 1, 0);
  }

  function station() {
    const x = Math.round(w * .48), y = h - 45;
    const left = x - Math.round(w * .16), right = x + Math.round(w * .21);
    box(left, y, right - left, 32, 2);
    box(left - 1, y, right - left + 2, 1, 5);
    for (let i = left; i < right; i += 7) {
      box(i, y - 3, 2, 4, 4);
      box(i, y + 2, 1, 23, 5);
      for (let j = y + 3; j < y + 24; j += 8) {
        box(i + 2, j, 4, 6, 0);
        box(i + 3, j + 1, 2, 4, 3 + random(5));
        box(i + 2, j + 2, 4, 1, 1);
      }
    }
    for (let j = y + 1; j < y + 25; j += 8) box(left, j, right - left, 1, 5);
    // Flinders Street dome, lantern and central arch.
    const dome = y - 3;
    disc(x, dome, 10, 2);
    box(x - 2, dome - 15, 5, 6, 4);
    box(x - 1, dome - 14, 3, 3, 0);
    box(x, dome - 20, 1, 10, 6);
    for (const s of [-1, 1]) {
      for (let i = 1; i <= 3; i++) {
        line(x + s * (i - 1), dome - 10, x + s * i * 3, dome - 5, s < 0 ? 7 : 4);
        box(x + s * i * 3, dome - 5, 1, 7, s < 0 ? 7 : 4);
      }
      box(x + s * 12 - 2, y - 4, 5, 29, 3);
      box(x + s * 12, y - 7, 1, 23, 6);
      box(x + s * 12 - 1, y - 5, 3, 2, 5);
    }
    box(x - 10, y - 2, 21, 24, 5);
    box(x - 11, y, 23, 1, 1);
    disc(x, y + 13, 8, 0);
    disc(x, y + 13, 7, 7);
    box(x - 8, y + 13, 17, 15, 0);
    for (let i = -6; i <= 6; i += 3) line(x, y + 13, x + i, y + (Math.abs(i) === 6 ? 9 : 6), 1);
    clock(x, y + 3, 2);
    for (let i = -9; i <= 9; i += 3) box(x + i, y + 14, 2, 2, 8);

    // Elizabeth Street clock tower.
    box(right - 6, y - 11, 13, 36, 3);
    for (let i = 0; i <= 6; i++) box(right - i, y - 18 + i, 2 * i + 1, 1, 5);
    box(right, y - 23, 1, 6, 7);
    clock(right, y - 6, 4);
    box(right - 7, y, 15, 1, 6);
    for (let i = -4; i <= 4; i += 4) box(right + i, y + 3, 2, 9, 1);
  }

  function street() {
    box(0, h - 19, w, 19, 0);
    for (let i = -2; i < w; i += 12) {
      if (i < w * .33 || i > w * .72) {
        const y = h - 22 - random(8);
        box(i, y, 2, 16, 0);
        for (let j = 0; j < 9; j++) {
          const a = i + random(11) - 5, b = y + random(8) - 4;
          disc(a, b, 4, 1);
          disc(a + 1, b + 1, 4, 0);
          dot(a - 2, b - 3, 4);
        }
      }
    }
    for (let x = 0; x < w; x += 55) {
      box(x, h - 27, 1, 16, 5);
      box(x - 2, h - 26, 5, 1, 5);
      box(x - 1, h - 25, 3, 3, 10);
      box(x, h - 22, 1, 1, 8);
    }
    const span = Math.round(w / Math.round(w / 108));
    for (let i = -16; i < w; i += span) {
      box(i, h - 46, 2, 35, 1);
      box(i, h - 46, 1, 35, 4);
      box(i - 3, h - 43, 7, 1, 5);
      for (let j = 0; j < span; j++) {
        const t = j / span;
        dot(i + j, h - 42 + Math.round(24*t*(1-t)), 3);
      }
    }
    box(0, h - 34, w, 1, 3);
    box(0, h - 10, w, 1, 3);
    box(0, h - 5, w, 1, 6);
    box(0, h - 3, w, 1, 3);
    for (let x = 0; x < w; x += 7) box(x, h - 2, 3, 1, 3);
  }

  function tram(x) {
    const y = h - 25;
    line(x + 32, y - 3, x + 24, y - 9, 8);
    box(x + 21, y - 9, 7, 1, 8);
    for (const offset of [10, 16, 47, 53]) {
      disc(x + offset, y + 17, 2, 5);
      dot(x + offset, y + 17, 0);
    }
    box(x + 2, y, 60, 18, 0);
    box(x + 5, y - 2, 54, 2, 8);
    box(x + 13, y - 3, 38, 1, 6);
    box(x + 2, y - 1, 60, 1, 10);
    box(x, y, 64, 15, 9);
    box(x + 1, y + 1, 62, 8, 1);
    for (let i = 0; i < 12; i++) {
      const a = x + 2 + i * 5;
      box(a, y + 2, 4, 6, 8);
      box(a, y + 2, 4, 1, 6);
      if ([0, 2, 4, 9, 11].includes(i)) {
        box(a + 1, y + 5, 2, 3, 1);
        box(a, y + 7, 3, 1, 1);
      }
    }
    box(x + 1, y + 10, 62, 4, 2);
    box(x + 27, y + 1, 10, 15, 1);
    for (let i = 28; i <= 33; i += 5) {
      box(x + i, y + 2, 3, 12, 6);
      box(x + i + 1, y + 3, 1, 6, 1);
    }
    box(x + 1, y + 15, 62, 1, 5);
    box(x + 60, y + 11, 5, 2, 10);
    box(x + 1, y + 11, 2, 2, 7);
  }

  let elapsed = 0, last = 0, frame, visible = false;
  function paint() {
    screen.drawImage(backdrop, 0, 0);
    ctx = screen;
    stars.forEach(({x, y}, i) => {
      const glow = 6 + Math.round(3 * Math.sin(elapsed / 650 + i * 7));
      box(x - 1, y, 3, 1, glow - 2);
      box(x, y - 1, 1, 3, glow - 2);
      dot(x, y, glow + 1);
    });
    tram(Math.floor((elapsed / 62 + w * .18 + 40) % (w + 64)) - 64);
  }

  function tick(now) {
    if (now - last >= 1000 / 12) {
      elapsed += now - last;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(tick);
  }

  function animate() {
    cancelAnimationFrame(frame);
    if (visible && !still.matches && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function draw() {
    const pixel = Math.min(2.5, canvas.clientHeight / 94);
    w = canvas.width = backdrop.width = Math.round(canvas.clientWidth / pixel);
    h = canvas.height = backdrop.height = Math.round(canvas.clientHeight / pixel);
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    const rgb = ink.slice(1).match(/../g).map(c => parseInt(c, 16));
    colors = Array.from({ length: 11 }, (_, i) =>
      'rgb(' + rgb.map(c => Math.round(c * i / 10)).join(',') + ')');
    ctx = backdrop.getContext('2d');
    seed = 987;
    box(0, 0, w, h, 0);
    sky();
    city();
    station();
    street();
    paint();
  }

  new ResizeObserver(draw).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    animate();
  }).observe(canvas);
  still.addEventListener('change', animate);
  document.addEventListener('visibilitychange', animate);
  document.addEventListener('themechange', draw);
})();
