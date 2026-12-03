// news-image-20261203 entry: the poster is entry.png beside this file;
// the program copies it to the output directory as entry.png.

import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const src = new URL('./entry.png', import.meta.url);
copyFileSync(src, join(outDir, 'entry.png'));

// Gate-limit self-check: warn (but still copy) when entry.png is past the
// gate's limits, so a local run shows the problem before submission.
const MAX_BYTES = 1048576;
const MAX_DIM = 1024;
const size = statSync(src).size;
if (size > MAX_BYTES) {
  console.error(`entry.png is ${size} bytes, over the ${MAX_BYTES}-byte gate limit`);
}

// The PNG IHDR chunk holds width and height as big-endian uint32s at byte
// offsets 16 and 20 (after the 8-byte signature and the IHDR header).
const head = Buffer.alloc(24);
const fd = openSync(src, 'r');
try {
  readSync(fd, head, 0, 24, 0);
} finally {
  closeSync(fd);
}
const isPng = head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
if (!isPng) {
  console.error('entry.png is not a PNG (bad signature)');
} else {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > MAX_DIM || height > MAX_DIM) {
    console.error(`entry.png is ${width}x${height}, over the ${MAX_DIM}x${MAX_DIM} gate limit`);
  }
}
