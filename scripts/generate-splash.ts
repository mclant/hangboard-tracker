import { readFileSync } from 'node:fs';
import path from 'node:path';

import { parse } from 'opentype.js';
import sharp from 'sharp';

import { launchSplash } from '../src/config/launch-splash';
import { theme } from '../src/theme';

async function generateSplash() {
  const outputDirectory = path.resolve(__dirname, '../assets/images');
  const animationDirectory = path.resolve(__dirname, '../assets/launch-animation');

  const fontBytes = readFileSync(
    path.resolve(
      __dirname,
      '../node_modules/@expo-google-fonts/bai-jamjuree/600SemiBold/BaiJamjuree_600SemiBold.ttf',
    ),
  );
  const font = parse(Uint8Array.from(fontBytes).buffer);
  const rasterScale = 2;
  const textPath = font.getPath('Hangboard Tracker', 0, 0, theme.typography.size.title * rasterScale);
  const bounds = textPath.getBoundingBox();
  const padding = theme.spacing.sm * rasterScale;
  const width = Math.ceil(bounds.x2 - bounds.x1 + padding * 2);
  const height = Math.ceil(bounds.y2 - bounds.y1 + padding * 2);

  // The Rive title uses glyph outlines from the same font as the app.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${bounds.x1 - padding} ${bounds.y1 - padding} ${width} ${height}"><path fill="${theme.artwork.fill}" d="${textPath.toPathData(3)}"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(animationDirectory, 'title.png'));
  if (process.argv.includes('--title-only')) return;

  const openingFrame = sharp(path.join(outputDirectory, 'splash-opening.png'));
  const { width: openingWidth, height: openingHeight } = await openingFrame.metadata();
  if (openingWidth * launchSplash.artboardHeight !== openingHeight * launchSplash.artboardWidth) {
    throw new Error('The saved opening frame must match the Rive artboard aspect ratio.');
  }

  // Android centers a square image inside its system splash icon mask.
  await openingFrame
    .resize(launchSplash.artboardWidth * rasterScale, launchSplash.artboardWidth * rasterScale, {
      fit: 'cover',
      position: 'centre',
    })
    .png()
    .toFile(path.join(outputDirectory, 'splash.png'));
}

generateSplash().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
