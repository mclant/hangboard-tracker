import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { parse } from 'opentype.js';
import sharp from 'sharp';

import { theme } from '../src/theme';

async function generateSplash() {
  const outputDirectory = path.resolve(__dirname, '../assets/images');
  await mkdir(outputDirectory, { recursive: true });

  // Native launch screens need an image. Render only text in the actual app font.
  // No color values are duplicated here; re-run after editing the theme.
  const fontBytes = readFileSync(
    path.resolve(
      __dirname,
      '../node_modules/@expo-google-fonts/bai-jamjuree/600SemiBold/BaiJamjuree_600SemiBold.ttf',
    ),
  );
  const font = parse(Uint8Array.from(fontBytes).buffer);
  const rasterScale = 3;
  const textPath = font.getPath('Hangboard Tracker', 0, 0, theme.typography.size.title * rasterScale);
  const bounds = textPath.getBoundingBox();
  const padding = theme.spacing.sm * rasterScale;
  const width = Math.ceil(bounds.x2 - bounds.x1 + padding * 2);
  const height = Math.ceil(bounds.y2 - bounds.y1 + padding * 2);
  // Convert glyphs to paths so generation is independent of system font libraries.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${bounds.x1 - padding} ${bounds.y1 - padding} ${width} ${height}"><path fill="${theme.palette.text.primary}" d="${textPath.toPathData(3)}"/></svg>`;

  await sharp(Buffer.from(svg))
    .png()
    .toFile(path.join(outputDirectory, 'splash.png'));
}

generateSplash().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
