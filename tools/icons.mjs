// Bespoke 3x3 habit heatmap grid icon for Habit Grid.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function insideRoundedRect(x, y, rx, ry, rw, rh, rad) {
  const cx = Math.max(rx + rad, Math.min(rx + rw - rad, x));
  const cy = Math.max(ry + rad, Math.min(ry + rh - rad, y));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

const bg = 0xf5f3ec;
const palette = [
  0xe2e3d8, // empty cell
  0xb9d0c1, // level 1
  0x7ba38b, // level 2
  0x345747  // level 3 (accent forest)
];
const grid = [
  [1, 3, 2],
  [3, 3, 1],
  [0, 2, 3]
];

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const pad = n * 0.16;
  const gap = n * 0.055;
  const cell = (n - pad * 2 - gap * 2) / 3;
  const rad = cell * 0.22;
  for (let y = 0; y < n; y++) {
    const rowStart = y * (n * 3 + 1);
    data[rowStart] = 0;
    for (let x = 0; x < n; x++) {
      let color = bg;
      const px = x + 0.5;
      const py = y + 0.5;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const rx = pad + c * (cell + gap);
          const ry = pad + r * (cell + gap);
          if (px >= rx && px <= rx + cell && py >= ry && py <= ry + cell) {
            if (insideRoundedRect(px, py, rx, ry, cell, cell, rad)) {
              color = palette[grid[r][c]];
            }
          }
        }
      }
      data.writeUIntBE(color, rowStart + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
