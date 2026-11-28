// News image entry for 27 November 2026 (Node 22, standard library only).
// The artwork lives in entry.png beside this file. This program validates the
// file against the competition limits (at most 1 MiB, at most 1024x1024, PNG
// or JPEG by its first bytes) and then copies it to the output directory as
// entry.png, which is the exact file the judge sees.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const sourcePath = new URL('./entry.png', import.meta.url);
const bytes = readFileSync(sourcePath);

if (bytes.length > MAX_BYTES) {
  throw new Error(`entry image is ${bytes.length} bytes, over the ${MAX_BYTES} byte limit`);
}

const isPng = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
if (!isPng && !isJpeg) {
  throw new Error('entry image is neither PNG nor JPEG by its first bytes');
}

if (isPng) {
  // PNG dimensions are big-endian uint32s at offsets 16 and 20, inside IHDR.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    throw new Error(`entry image is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} limit`);
  }
  console.log(`entry.png: PNG ${width}x${height}, ${bytes.length} bytes`);
} else {
  console.log(`entry.png: JPEG, ${bytes.length} bytes`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, 'entry.png');
copyFileSync(sourcePath, outputPath);
const copiedBytes = statSync(outputPath).size;
if (copiedBytes !== bytes.length) {
  throw new Error(`copied entry is ${copiedBytes} bytes, expected ${bytes.length}`);
}
console.log(`copied to ${outputPath} (${copiedBytes} bytes, verified)`);
