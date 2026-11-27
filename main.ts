// news-image-20261127 — "The World in One Day"
// Draws one 1024x1024 PNG summing up Friday 27 November 2026:
// 50 verified stories, a UTC timeline, a world map with numbered pins,
// a DATE CHECK box and a source on every story.
// Node 22 standard library only. No network, no randomness, no time calls:
// two runs write byte-identical output.
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

export const W = 1024;
export const H = 1024;

// ---- palette (newsprint) ----
const PAPER: RGB = [247, 243, 232];
const INK: RGB = [20, 20, 20];
const RED: RGB = [176, 32, 32];
const NAVY: RGB = [27, 58, 92];
const OCEAN: RGB = [191, 217, 234];
const LAND: RGB = [214, 198, 158];
const LAND2: RGB = [198, 208, 170];
const GREY: RGB = [96, 96, 96];
const WHITE: RGB = [255, 255, 255];
const GREEN: RGB = [40, 102, 56];
const GOLD: RGB = [168, 124, 30];
const LIGHT: RGB = [232, 226, 210];
const ORANGE: RGB = [204, 102, 20];

type RGB = [number, number, number];

// ---- framebuffer ----
const fb = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  fb[i * 3] = PAPER[0];
  fb[i * 3 + 1] = PAPER[1];
  fb[i * 3 + 2] = PAPER[2];
}

function px(x: number, y: number, c: RGB): void {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
  const o = (yi * W + xi) * 3;
  fb[o] = c[0];
  fb[o + 1] = c[1];
  fb[o + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  const x0 = Math.max(0, Math.round(x));
  const y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(W, Math.round(x + w));
  const y1 = Math.min(H, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const o = (yy * W + xx) * 3;
      fb[o] = c[0];
      fb[o + 1] = c[1];
      fb[o + 2] = c[2];
    }
  }
}

function hline(x0: number, x1: number, y: number, c: RGB): void {
  rect(x0, y, x1 - x0, 1, c);
}
function vline(x: number, y0: number, y1: number, c: RGB): void {
  rect(x, y0, 1, y1 - y0, c);
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  let ax = Math.round(x0);
  let ay = Math.round(y0);
  const bx = Math.round(x1);
  const by = Math.round(y1);
  const dx = Math.abs(bx - ax);
  const dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1;
  const sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    px(ax, ay, c);
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ax += sx;
    }
    if (e2 <= dx) {
      err += dx;
      ay += sy;
    }
  }
}

function fillCircle(cx: number, cy: number, r: number, c: RGB): void {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) px(x, y, c);
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    px(cx + r * Math.cos(t), cy + r * Math.sin(t), c);
  }
}

// ---- 5x7 bitmap font (uppercase, digits, punctuation) ----
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "....#", "...#.", "...#.", "..#..", ".#...", "#...."],
  "%": ["#...#", "#..#.", "...#.", "..#..", ".#...", "#..#.", "#...#"],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "*": [".....", ".#.#.", "..#..", "#####", "..#..", ".#.#.", "....."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
  "[": [".###.", ".#...", ".#...", ".#...", ".#...", ".#...", ".###."],
  "]": [".###.", "...#.", "...#.", "...#.", "...#.", "...#.", ".###."],
  "<": ["...#.", "..#..", ".#...", "#....", ".#...", "..#..", "...#."],
  ">": [".#...", "..#..", "...#.", "....#", "...#.", "..#..", ".#..."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".###."],
  "|": ["..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "~": [".....", ".....", ".##.#", "#.#.#", ".#.##", ".....", "....."],
  "`": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  const up = s.toUpperCase();
  for (let i = 0; i < up.length; i++) {
    const g = FONT[up[i]] ?? FONT["?"];
    const gx = x + i * 6 * scale;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "#") {
          rect(gx + col * scale, y + r * scale, scale, scale, c);
        }
      }
    }
  }
}

function drawTextCentered(x: number, y: number, w: number, s: string, scale: number, c: RGB): void {
  const tw = textWidth(s, scale);
  drawText(x + Math.max(0, Math.floor((w - tw) / 2)), y, s, scale, c);
}

function drawTextRight(x: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(x - textWidth(s, scale), y, s, scale, c);
}

// Word-wrap plain text to lines of at most maxChars characters.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---- PNG encoder (deterministic: fixed deflate level, no timestamps) ----
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(fb.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- world map: coarse land grid, 80 cols x 29 rows ----
// Each row lists inclusive [startCol, endCol] land intervals.
// Columns: lon -180..180 (4.5 deg each). Rows: lat 78..-55 (4.6 deg each).
const MAP_ROWS: number[][][] = [
  [[10, 16], [29, 33], [43, 44], [57, 59]],
  [[3, 8], [10, 20], [28, 34], [50, 74]],
  [[3, 9], [10, 27], [29, 35], [42, 44], [50, 74]],
  [[4, 9], [10, 28], [30, 32], [35, 35], [41, 45], [48, 75]],
  [[8, 10], [11, 29], [39, 39], [43, 47], [48, 76]],
  [[12, 29], [39, 40], [41, 52], [53, 68], [71, 72]],
  [[13, 26], [39, 52], [53, 66], [70, 70]],
  [[14, 26], [38, 50], [50, 54], [57, 68], [70, 70]],
  [[15, 26], [38, 49], [50, 56], [57, 68], [70, 70]],
  [[16, 26], [37, 49], [49, 56], [56, 68]],
  [[17, 26], [37, 50], [50, 54], [55, 59], [60, 67]],
  [[18, 21], [37, 51], [56, 59], [60, 64]],
  [[19, 22], [38, 51], [57, 57], [61, 64]],
  [[20, 23], [37, 42], [45, 51], [61, 64]],
  [[21, 23], [24, 28], [38, 48], [61, 63]],
  [[23, 30], [39, 48], [61, 66]],
  [[23, 31], [40, 48], [62, 70]],
  [[24, 32], [40, 48], [63, 71]],
  [[24, 32], [40, 47], [64, 71]],
  [[25, 32], [40, 47], [67, 70]],
  [[25, 32], [40, 46], [49, 49], [66, 72]],
  [[26, 31], [40, 46], [49, 49], [66, 73]],
  [[26, 31], [41, 46], [66, 73]],
  [[27, 30], [42, 45], [67, 72]],
  [[27, 29], [43, 44], [68, 71], [78, 78]],
  [[28, 28], [78, 78]],
  [[28, 28], [78, 78]],
  [[28, 29]],
  [[28, 28]],
];

const MAP_X = 10;
const MAP_Y = 532;
const MAP_W = 640;
const MAP_H = 194;
const CELL_W = MAP_W / 80;
const CELL_H = MAP_H / 29;

function drawMap(): void {
  rect(MAP_X - 2, MAP_Y - 2, MAP_W + 4, MAP_H + 4, NAVY);
  rect(MAP_X, MAP_Y, MAP_W, MAP_H, OCEAN);
  for (let r = 0; r < MAP_ROWS.length; r++) {
    for (const [a, b] of MAP_ROWS[r]) {
      for (let c = a; c <= b; c++) {
        const shade = (r + c) % 2 === 0 ? LAND : LAND2;
        rect(
          MAP_X + c * CELL_W,
          MAP_Y + r * CELL_H,
          Math.ceil(CELL_W),
          Math.ceil(CELL_H),
          shade,
        );
      }
    }
  }
  // graticule
  for (let gx = 1; gx < 8; gx++) {
    vline(MAP_X + Math.round((gx * MAP_W) / 8), MAP_Y, MAP_Y + MAP_H, [255, 255, 255]);
  }
  for (let gy = 1; gy < 4; gy++) {
    hline(MAP_X, MAP_X + MAP_W, MAP_Y + Math.round((gy * MAP_H) / 4), [255, 255, 255]);
  }
}

// Pins: [storyNo, col, row, dx, dy] — dx/dy nudge overlapping Europe pins apart.
const PINS: [number, number, number, number, number][] = [
  [1, 50, 10, 0, 0],
  [2, 23, 8, 0, 0],
  [3, 46, 6, 0, -12],
  [4, 42, 6, 13, 11],
  [5, 49, 13, 0, 0],
  [6, 41, 6, 10, -13],
  [7, 78, 25, 0, 0],
  [8, 40, 14, 0, 0],
  [9, 67, 10, 0, 0],
  [10, 60, 11, 0, 0],
  [11, 27, 24, 0, 0],
  [12, 40, 6, -1, -14],
  [13, 43, 18, 0, 0],
  [14, 40, 6, -3, 13],
  [15, 48, 9, 0, 0],
  [16, 45, 3, 0, 0],
];

function drawPins(): void {
  for (const [n, col, row, dx, dy] of PINS) {
    const cx = MAP_X + (col + 0.5) * CELL_W + dx;
    const cy = MAP_Y + (row + 0.5) * CELL_H + dy;
    fillCircle(cx, cy, 10, RED);
    circle(cx, cy, 10, WHITE);
    const s = String(n);
    drawText(cx - textWidth(s, 1) / 2, cy - 4, s, 1, WHITE);
  }
}

// ---- chips and badges ----
function chip(x: number, y: number, label: string, c: RGB): number {
  const w = textWidth(label, 1) + 10;
  rect(x, y, w, 13, c);
  drawText(x + 5, y + 3, label, 1, WHITE);
  return x + w;
}

function numBadge(x: number, y: number, n: number, c: RGB): void {
  fillCircle(x + 11, y + 11, 11, c);
  const s = String(n);
  drawText(x + 11 - textWidth(s, 1) / 2, y + 7, s, 1, WHITE);
}

// ---- big-story illustrations (241 x 86 boxes) ----
function illoDrone(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [214, 226, 238]);
  fillCircle(x + w - 34, y + 22, 12, [240, 214, 140]); // sun
  rect(x, y + h - 26, w, 26, [120, 110, 96]); // ground
  rect(x + 14, y + h - 58, 26, 32, [90, 86, 80]); // buildings
  rect(x + 46, y + h - 70, 20, 44, [74, 70, 64]);
  rect(x + 72, y + h - 50, 30, 24, [96, 92, 84]);
  // drone
  const dx = x + 150;
  const dy = y + 34;
  rect(dx - 14, dy - 4, 28, 8, INK);
  line(dx - 22, dy - 12, dx - 6, dy - 12, INK);
  line(dx + 6, dy - 12, dx + 22, dy - 12, INK);
  line(dx - 22, dy + 12, dx - 6, dy + 12, INK);
  line(dx + 6, dy + 12, dx + 22, dy + 12, INK);
  fillCircle(dx - 18, dy - 12, 3, INK);
  fillCircle(dx + 18, dy - 12, 3, INK);
  fillCircle(dx - 18, dy + 12, 3, INK);
  fillCircle(dx + 18, dy + 12, 3, INK);
  // blast starburst
  const bx = x + 196;
  const by = y + 58;
  for (let a = 0; a < 8; a++) {
    const t = (a * Math.PI) / 4;
    line(bx, by, bx + 16 * Math.cos(t), by + 16 * Math.sin(t), ORANGE);
  }
  fillCircle(bx, by, 5, RED);
}

function illoStorm(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [70, 84, 102]);
  fillCircle(x + 60, y + 26, 20, [40, 48, 62]);
  fillCircle(x + 92, y + 20, 24, [52, 62, 78]);
  fillCircle(x + 124, y + 28, 18, [40, 48, 62]);
  rect(x + 44, y + 34, 96, 14, [52, 62, 78]);
  for (let i = 0; i < 9; i++) {
    const rx = x + 30 + i * 20;
    line(rx, y + 52, rx - 6, y + 66, [180, 200, 220]);
  }
  // leaning power pole + sagging wire
  line(x + 180, y + 40, x + 196, y + h - 8, INK);
  line(x + 172, y + 48, x + 204, y + 48, INK);
  line(x + 120, y + 30, x + 180, y + 44, INK);
  // lightning bolt
  const lx = x + 150;
  line(lx, y + 8, lx - 8, y + 26, GOLD);
  line(lx - 8, y + 26, lx + 2, y + 26, GOLD);
  line(lx + 2, y + 26, lx - 6, y + 44, GOLD);
  rect(x, y + h - 12, w, 12, [30, 38, 50]);
}

function illoKyiv(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [226, 214, 188]);
  fillCircle(x + w - 36, y + 20, 11, [240, 220, 160]);
  // skyline
  rect(x + 10, y + h - 46, 24, 46, [70, 66, 60]);
  rect(x + 38, y + h - 62, 18, 62, [84, 78, 70]);
  rect(x + 60, y + h - 38, 30, 38, [70, 66, 60]);
  rect(x + 94, y + h - 54, 16, 54, [84, 78, 70]);
  // missile trail
  line(x + 150, y + 70, x + 216, y + 12, [120, 120, 120]);
  for (let i = 0; i < 5; i++) {
    fillCircle(x + 158 + i * 12, y + 64 - i * 11, 3, [150, 150, 150]);
  }
  // missile
  line(x + 208, y + 20, x + 222, y + 8, RED);
  fillCircle(x + 222, y + 8, 3, RED);
  // warning triangle
  const tx = x + 130;
  const ty = y + 52;
  line(tx, ty - 14, tx - 14, ty + 10, RED);
  line(tx, ty - 14, tx + 14, ty + 10, RED);
  line(tx - 14, ty + 10, tx + 14, ty + 10, RED);
  drawText(tx - 3, ty - 6, "!", 1, RED);
  rect(x, y + h - 10, w, 10, [60, 56, 50]);
}

function illoECB(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [210, 220, 232]);
  // bank pediment + columns
  line(x + 30, y + 14, x + 120, y + 14, NAVY);
  line(x + 30, y + 14, x + 75, y + 34, NAVY);
  line(x + 120, y + 14, x + 75, y + 34, NAVY);
  rect(x + 30, y + 34, 90, 4, NAVY);
  for (let i = 0; i < 4; i++) {
    rect(x + 34 + i * 22, y + 38, 8, 34, NAVY);
  }
  rect(x + 26, y + 72, 98, 4, NAVY);
  rect(x + 20, y + 76, 110, 4, NAVY);
  // euro coin
  fillCircle(x + 196, y + 34, 24, GOLD);
  circle(x + 196, y + 34, 24, NAVY);
  drawText(x + 196 - 7, y + 24, "E", 2, NAVY);
  drawText(x + 176, y + 64, "ECB", 1, NAVY);
}

// ---- medium-story mini icons (26 x 26) ----
function miniIcon(kind: string, x: number, y: number): void {
  rect(x, y, 26, 26, LIGHT);
  rect(x, y, 26, 26, NAVY); // placeholder border overwritten below
  rect(x + 1, y + 1, 24, 24, LIGHT);
  if (kind === "flame") {
    // refinery flame
    rect(x + 8, y + 14, 4, 8, INK);
    rect(x + 15, y + 10, 4, 12, INK);
    fillCircle(x + 13, y + 8, 4, ORANGE);
    fillCircle(x + 13, y + 8, 2, RED);
  } else if (kind === "flag") {
    // EU circle of stars
    for (let a = 0; a < 12; a++) {
      const t = (a * Math.PI) / 6;
      px(x + 13 + 8 * Math.cos(t), y + 13 + 8 * Math.sin(t), GOLD);
    }
    fillCircle(x + 13, y + 13, 3, NAVY);
  } else if (kind === "ballot") {
    rect(x + 6, y + 8, 14, 12, INK);
    rect(x + 6, y + 5, 14, 3, INK);
    line(x + 9, y + 3, x + 17, y + 12, RED);
  } else if (kind === "burst") {
    for (let a = 0; a < 8; a++) {
      const t = (a * Math.PI) / 4;
      line(x + 13, y + 13, x + 13 + 10 * Math.cos(t), y + 13 + 10 * Math.sin(t), RED);
    }
    fillCircle(x + 13, y + 13, 3, INK);
  } else if (kind === "chart") {
    line(x + 5, y + 20, x + 10, y + 14, GREEN);
    line(x + 10, y + 14, x + 15, y + 16, GREEN);
    line(x + 15, y + 16, x + 21, y + 6, GREEN);
    line(x + 21, y + 6, x + 17, y + 6, GREEN);
    line(x + 21, y + 6, x + 21, y + 10, GREEN);
  } else if (kind === "plane") {
    line(x + 4, y + 16, x + 20, y + 10, INK);
    line(x + 12, y + 6, x + 15, y + 14, INK);
    line(x + 8, y + 18, x + 12, y + 12, INK);
  } else if (kind === "bank") {
    rect(x + 6, y + 16, 14, 3, INK);
    rect(x + 8, y + 8, 3, 8, INK);
    rect(x + 15, y + 8, 3, 8, INK);
    line(x + 5, y + 8, x + 13, y + 4, INK);
    line(x + 21, y + 8, x + 13, y + 4, INK);
  } else if (kind === "helmet") {
    fillCircle(x + 13, y + 12, 7, NAVY);
    rect(x + 5, y + 18, 16, 3, NAVY);
  } else if (kind === "virus") {
    fillCircle(x + 13, y + 13, 5, RED);
    for (let a = 0; a < 6; a++) {
      const t = (a * Math.PI) / 3;
      line(x + 13, y + 13, x + 13 + 10 * Math.cos(t), y + 13 + 10 * Math.sin(t), RED);
    }
  } else if (kind === "keys") {
    rect(x + 5, y + 8, 10, 7, INK);
    rect(x + 7, y + 10, 2, 3, WHITE);
    rect(x + 11, y + 10, 2, 3, WHITE);
    rect(x + 16, y + 12, 5, 2, INK);
  } else if (kind === "bulldozer") {
    rect(x + 5, y + 10, 10, 8, INK);
    rect(x + 15, y + 14, 6, 6, INK);
    fillCircle(x + 9, y + 20, 3, INK);
    fillCircle(x + 16, y + 20, 3, INK);
  } else if (kind === "fence") {
    for (let i = 0; i < 4; i++) vline(x + 6 + i * 5, y + 6, y + 20, INK);
    hline(x + 4, x + 22, y + 9, INK);
    hline(x + 4, x + 22, y + 16, INK);
  }
}

// ---- content (verified 27 Nov 2026; see stories-20261127.md) ----
type Big = {
  n: number;
  illo: (x: number, y: number, w: number, h: number) => void;
  headline: string;
  body: string;
  tags: string[];
  source: string;
};

const BIG: Big[] = [
  {
    n: 1,
    illo: illoDrone,
    headline: "DRONES KILL TWO ITALIANS IN KUWAIT",
    body: "DRONE ATTACKS HIT KUWAIT, KILLING TWO ITALIANS. SYRIA AND SAUDI ARABIA BLAME IRAN; TEHRAN DENIES ANY ROLE. TRUMP SAYS THE US HAS VICTORY AT HAND.",
    tags: ["CONFIRMED", "CLAIM"],
    source: "REUTERS / AP",
  },
  {
    n: 2,
    illo: illoStorm,
    headline: "STORM CUTS POWER TO NEARLY 1M",
    body: "A NOR'EASTER BATTERED THE US EAST COAST ON THANKSGIVING, LEAVING NEARLY A MILLION DARK, DELAYING 2,000+ FLIGHTS AND POSTPONING THE MACY'S PARADE.",
    tags: ["CONFIRMED"],
    source: "DAILY SUMMARY / AP",
  },
  {
    n: 3,
    illo: illoKyiv,
    headline: "ZELENSKYY WARNS OF NEW MASS STRIKE",
    body: "UKRAINE SAYS RUSSIA IS READYING A NEW MASS STRIKE AFTER MISSILES WOUNDED SEVEN IN KYIV. TRUMP SAID HE PRESSED PUTIN TO PULL BACK.",
    tags: ["CONFIRMED", "CLAIM"],
    source: "REUTERS",
  },
  {
    n: 4,
    illo: illoECB,
    headline: "DE COS PICKED TO LEAD THE ECB",
    body: "EU LEADERS AGREED SPAIN'S PABLO HERNANDEZ DE COS WILL SUCCEED CHRISTINE LAGARDE AS EUROPEAN CENTRAL BANK PRESIDENT.",
    tags: ["CONFIRMED"],
    source: "REUTERS / EU",
  },
];

type Med = { n: number; headline: string; detail: string; icon: string };
const MEDIUM: Med[] = [
  { n: 5, headline: "ARAMCO REFINERY HIT, 1 KILLED", detail: "JAZAN PLANT PARTLY HALTED; COALITION BLAMES HOUTHIS - CLAIM - REUTERS", icon: "flame" },
  { n: 6, headline: "EU BLOCKS 45BN UKRAINE LOAN", detail: "LEADERS FAIL TO AGREE; BUDGET TALKS RESUME IN DECEMBER - EU SUMMIT", icon: "flag" },
  { n: 7, headline: "NEW ZEALAND HUNG PARLIAMENT", detail: "COALITION 65 OF 130 SEATS, ONE SHORT; LUXON MUST DEAL - RESULTS", icon: "ballot" },
  { n: 8, headline: "NIGER: 13 SOLDIERS KILLED", detail: "SANAM COMPOUND ATTACKED NEAR MALI BORDER; 20 WOUNDED - DEFENCE MIN.", icon: "burst" },
  { n: 9, headline: "CHINA SHARES JUMP ON SUPPORT VOW", detail: "SHANGHAI +3.7%, STAR 50 +15% AS 'NATIONAL TEAM' STEPS IN - REUTERS", icon: "chart" },
  { n: 10, headline: "HASINA SETS 16 DEC RETURN", detail: "DEATH-SENTENCED EX-PM TO FLY BACK FROM DELHI; DHAKA VOWS ARREST - AP", icon: "plane" },
  { n: 11, headline: "ARGENTINA BARS MONEY PRINTING", detail: "CONGRESS CURBS CENTRAL BANK FUNDING OF GOVERNMENT SPENDING - AP", icon: "bank" },
  { n: 12, headline: "UK CALLS UP 100,000 VETERANS", detail: "RETIRED TROOPS CONTACTED OVER READINESS, FIRST SINCE COLD WAR - UK", icon: "helmet" },
  { n: 13, headline: "CONGO EBOLA CASES PASS 12,000", detail: "FIGHTING DISRUPTS AID AS OUTBREAK SPREADS - 10THINGS.NEWS", icon: "virus" },
  { n: 14, headline: "AFP FORUM OFFLINE AFTER HACK", detail: "CYBERATTACK BEGAN 00:30 GMT; INTRUDER UNKNOWN - AFP", icon: "keys" },
  { n: 15, headline: "ISRAEL RAZES SAMRA COMMUNITY", detail: "ABOUT 50 STRUCTURES DEMOLISHED IN WEST BANK; NO NOTICE GIVEN - AP", icon: "bulldozer" },
  { n: 16, headline: "FINLAND SHUTS RUSSIA BORDER", detail: "BORDER ACT EXTENDED TO END-2028; CROSSINGS STAY CLOSED - XINHUA", icon: "fence" },
];

const TIMELINE: [string, string, string][] = [
  ["00:00", "KUWAIT DRONE", "ATTACK"],
  ["00:11", "ARGENTINA CURBS", "CENTRAL BANK"],
  ["01:07", "AFP FORUM", "OFFLINE"],
  ["02:14", "ZELENSKYY WARNS", "OF MASS STRIKE"],
  ["04:34", "STORM TOLL", "NEARS 1M"],
  ["~07:00", "CHINA SHARES", "JUMP 3.7%"],
  ["18:00", "US MARKETS CLOSE", "EARLY"],
];

const LIST: string[] = [
  "17. US PARTNERS REJECT NEW TARIFF JUSTIFICATION - 10THINGS",
  "18. HAMAS WEIGHS REPLY TO ISRAELI STRIKES - 10THINGS",
  "19. N. KOREA 'HALTS' ARMS AID TO RUSSIA - 10THINGS",
  "20. UN: ZERO GROWTH IN SEA TRADE IN 2026 - 10THINGS",
  "21. RUSSIA, UKRAINE SWAP FALLEN SOLDIERS' BODIES - XINHUA",
  "22. MEXICO BACKS CUBA, OPPOSES BLOCKADE - XINHUA",
  "23. GUINEA-BISSAU: CIVILIAN RULE DELAYED TO 2028 - BBC",
  "24. KENYA: EX-GOVERNOR JAILED 25 YEARS FOR MURDER - THE STAR",
  "25. EGYPT TANKER FIRE KILLS 31 IN AL-WARRAQ - AL-QUDS",
  "26. MOROCCO, SENEGAL INTO U-17 KNOCKOUTS - AFRICANEWS",
  "27. EU BUDGET TALKS STALL TO DECEMBER - ECLI",
  "28. COSTA RICA BARS UN RAPPORTEUR ALBANESE - UN",
  "29. SERBIA SETS PRESIDENTIAL VOTE FOR 27 DEC - ECLI",
  "30. TAIWAN HOLDS LOCAL ELECTIONS - ECLI",
  "31. EUROPA LEAGUE: BOURNEMOUTH, MILAN, JUVE RALLY - UEFA",
  "32. UK PUTS JETS IN FORTIFIED SHELTERS - UK GOVT",
  "33. UK SHIFTS CASH FROM STORM SHADOW TO CHEAP ARMS - UK GOVT",
  "34. BANGLADESH POLICE TEAR-GAS GARMENT WORKERS - REPORTS",
  "35. MYANMAR REJECTS PARTS OF ICJ ROHINGYA RULING - REPORTS",
  "36. KUSHNER BLAMES 'PUTIN HOME STRIKE' CLAIM; US INTEL DENIES IT - AP",
  "37. IRAQ SHUTS 2 KURDISTAN BORDER CROSSINGS - REPORTS",
  "38. RUSSIAN MISSILES HIT KYIV, 7 HURT - KYIV MAYOR",
  "39. IRAN SAYS US TALKS VIA QATAR, PAKISTAN GO ON - IRAN",
  "40. IDF BLOWS UP MINEFIELD IN QUNEITRA, SYRIA - IDF",
  "41. POLAND TO CURB EASTERN AIRSPACE BY END-JAN - POLAND",
  "42. PUTIN CALLS FOR BROAD AI ADOPTION IN RUSSIA - KREMLIN",
  "43. CHINA: INDIA BORDER STABLE, CONTACT KEPT - CHINA",
  "44. PUTIN TO MEET TAKAICHI AT APEC - KREMLIN",
  "45. IG METALL DEAL AVERTS GERMAN STRIKES - DPA",
  "46. US MARKETS CLOSE EARLY FOR BLACK FRIDAY - MARKETWATCH",
  "47. LATHAM BREAKS RECORD IN IND V NZ TEST - NEWS24",
  "48. JAISWAL EQUALS RECORD, PASSES TENDULKAR - NEWS24",
  "49. ROCKSTAR UK STAFF VOTE 75% AGAINST UNION DEAL - IWGB",
  "50. SWIGGY INSTAMART CUTS 340 JOBS IN AI RESET - BUS. TODAY",
];

const PIN_NAMES: string[] = [
  "1 KUWAIT", "2 US EAST COAST", "3 KYIV", "4 FRANKFURT",
  "5 JAZAN", "6 BRUSSELS", "7 WELLINGTON", "8 SANAM, NIGER",
  "9 SHANGHAI", "10 DHAKA", "11 BUENOS AIRES", "12 LONDON",
  "13 KINSHASA", "14 PARIS", "15 WEST BANK", "16 HELSINKI",
];

// ---- layout ----
function drawHeader(): void {
  drawText(10, 10, "THE WORLD IN ONE DAY", 4, INK);
  drawTextRight(1014, 16, "FRI 27 NOV 2026", 2, RED);
  drawText(
    10,
    44,
    "FRIDAY 27 NOVEMBER 2026 | 50 STORIES | 7 REGIONS | 12 FIELDS | SOURCES NAMED",
    2,
    NAVY,
  );
  rect(10, 62, 1004, 2, RED);
}

function drawTimeline(): void {
  const bw = 140;
  const gap = 4;
  for (let i = 0; i < TIMELINE.length; i++) {
    const x = 10 + i * (bw + gap);
    rect(x, 68, bw, 36, LIGHT);
    rect(x, 68, bw, 3, RED);
    drawText(x + 6, 75, TIMELINE[i][0], 2, RED);
    drawText(x + 6, 90, TIMELINE[i][1], 1, INK);
    drawText(x + 6, 98, TIMELINE[i][2], 1, INK);
  }
  drawText(10, 106, "ALL TIMES UTC", 1, GREY);
}

function drawBig(): void {
  for (let i = 0; i < BIG.length; i++) {
    const b = BIG[i];
    const x = 10 + i * 251;
    b.illo(x, 116, 241, 86);
    // thin frame around the illustration, then the number badge
    rect(x, 116, 241, 1, NAVY);
    rect(x, 200, 241, 1, NAVY);
    rect(x, 116, 1, 86, NAVY);
    rect(x + 240, 116, 1, 86, NAVY);
    // number badge over the illustration corner
    fillCircle(x + 14, 130, 11, RED);
    drawText(x + 14 - textWidth(String(b.n), 1) / 2, 126, String(b.n), 1, WHITE);
    const lines = wrap(b.headline, 20);
    let y = 208;
    for (const ln of lines) {
      drawText(x, y, ln, 2, INK);
      y += 16;
    }
    const body = wrap(b.body, 40);
    y += 2;
    for (const ln of body) {
      drawText(x, y, ln, 1, [50, 50, 50]);
      y += 9;
    }
    // chips + source at the bottom of the column
    let cx = x;
    for (const t of b.tags) {
      cx = chip(cx, 282, t, t === "CLAIM" ? RED : GREEN) + 4;
    }
    drawTextRight(x + 241, 285, "SRC: " + b.source, 1, GREY);
  }
}

function drawMedium(): void {
  for (let i = 0; i < MEDIUM.length; i++) {
    const m = MEDIUM[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 10 + col * 512;
    const y = 312 + row * 32;
    numBadge(x, y, m.n, NAVY);
    drawText(x + 30, y + 1, m.headline, 2, INK);
    drawText(x + 30, y + 18, m.detail, 1, [60, 60, 60]);
    miniIcon(m.icon, x + 512 - 30, y + 1);
    if (row < 5) hline(x, x + 492, y + 29, LIGHT);
  }
}

function drawMapBand(): void {
  drawText(10, 512, "WHERE IT HAPPENED - 16 PLACES, 16 PIN NUMBERS", 2, NAVY);
  drawMap();
  drawPins();
  drawText(660, 532, "PIN INDEX", 1, RED);
  for (let i = 0; i < PIN_NAMES.length; i++) {
    const col = i < 8 ? 0 : 1;
    const row = i % 8;
    drawText(660 + col * 180, 550 + row * 19, PIN_NAMES[i], 1, INK);
  }
  const note = wrap("PIN NUMBERS MATCH THE STORY NUMBERS 1-16. EUROPE PINS ARE SPREAD FOR LEGIBILITY.", 58);
  let y = 712;
  for (const ln of note) {
    drawText(660, y, ln, 1, GREY);
    y += 9;
  }
}

function drawList(): void {
  drawText(10, 736, "THE REST OF THE DAY - 17 TO 50", 2, NAVY);
  for (let i = 0; i < LIST.length; i++) {
    const col = i < 17 ? 0 : 1;
    const row = i % 17;
    const x = 10 + col * 512;
    const y = 758 + row * 11;
    drawText(x, y, LIST[i], 1, INK);
  }
}

function drawDateCheck(): void {
  rect(10, 952, 1004, 38, NAVY);
  const s =
    "DATE CHECK - LEFT OUT ON PURPOSE: THANKSGIVING DAY ITSELF WAS THU 26 NOV, ONLY THE STORM TOLL WAS FIRST REPORTED FRI 27 NOV - U-17 GROUP GAMES OF THU 26 NOV (BELGIUM 6-0 NZ) - SWITZERLAND AI-AGENT ATTACKS FIRST REPORTED THU 26 NOV - NOT YET: SERBIA VOTES 27 DEC, HASINA RETURNS 16 DEC";
  const lines = wrap(s, 158);
  let y = 958;
  for (const ln of lines) {
    drawText(18, y, ln, 1, WHITE);
    y += 9;
  }
}

function drawFooter(): void {
  drawText(10, 996, "ALL 50 STORIES HAPPENED OR WERE FIRST REPORTED ON FRIDAY 27 NOVEMBER 2026", 1, INK);
  drawTextRight(1014, 996, "NEWS-IMAGE-20261127", 1, RED);
  drawText(
    10,
    1008,
    "SOURCES: AP - REUTERS - AFP - XINHUA - BBC - DAILY SUMMARY - 10THINGS.NEWS - ECLI - NCIRCULAR - MARKETWATCH - THE STAR - AFRICANEWS",
    1,
    GREY,
  );
}

function main(): void {
  drawHeader();
  drawTimeline();
  drawBig();
  drawMedium();
  drawMapBand();
  drawList();
  drawDateCheck();
  drawFooter();
  const out = process.env["MAKEFUN_OUTPUT_DIR"] ?? ".";
  writeFileSync(`${out}/entry.png`, encodePNG());
}

main();
