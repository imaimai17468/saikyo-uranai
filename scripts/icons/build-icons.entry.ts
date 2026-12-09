/**
 * Draws every raster icon `public/` serves from `public/favicon.svg`, so the
 * seal is designed once and each size is a rendering of it. Run it after
 * editing the SVG: `bun scripts/icons/build-icons.entry.ts`.
 *
 * librsvg, which sharp renders SVG with, applies no media query, so every
 * raster takes the light tab's vermilion.
 */
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PUBLIC = new URL("../../public/", import.meta.url);
const svg = await readFile(new URL("favicon.svg", PUBLIC));

/** The washi tone the manifest names as `background_color`. */
const PAPER = "#f8f4ec";

/** The SVG's own grid, which `density` scales from 72dpi. */
const VIEWBOX = 32;

const renderSeal = async (size: number): Promise<Buffer> =>
  await sharp(svg, { density: (72 * size) / VIEWBOX })
    .resize(size, size)
    .png()
    .toBuffer();

/**
 * The seal stamped at the centre of a sheet of paper, `ratio` of its width.
 * A home screen crops this sheet to its own shape: iOS rounds the corners,
 * and a maskable icon may be cut to a circle of 80% of the width, inside
 * which a square of up to 0.56 of the width stays whole.
 */
const renderOnPaper = async (size: number, ratio: number): Promise<Buffer> => {
  const sealSize = Math.round(size * ratio);
  const offset = Math.round((size - sealSize) / 2);
  return await sharp({
    create: { background: PAPER, channels: 3, height: size, width: size },
  })
    .composite([
      { input: await renderSeal(sealSize), left: offset, top: offset },
    ])
    .removeAlpha()
    .png()
    .toBuffer();
};

/**
 * An ICO whose entries are PNGs, which every browser that still asks for
 * `/favicon.ico` reads. The directory gives each entry's size and offset.
 */
const packIco = (images: readonly { png: Buffer; size: number }[]): Buffer => {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const dataStart = header.length + 16 * images.length;
  const directory = images.map(({ png, size }, index) => {
    const offset = images
      .slice(0, index)
      .reduce((end, image) => end + image.png.length, dataStart);
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    return entry;
  });
  return Buffer.concat([header, ...directory, ...images.map(({ png }) => png)]);
};

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(
  icoSizes.map(async (size) => ({ png: await renderSeal(size), size }))
);

await Promise.all([
  writeFile(new URL("favicon.ico", PUBLIC), packIco(icoImages)),
  writeFile(new URL("icon-192.png", PUBLIC), await renderSeal(192)),
  writeFile(new URL("icon-512.png", PUBLIC), await renderSeal(512)),
  writeFile(
    new URL("icon-maskable-512.png", PUBLIC),
    await renderOnPaper(512, 0.5)
  ),
  writeFile(
    new URL("apple-touch-icon.png", PUBLIC),
    await renderOnPaper(180, 0.62)
  ),
]);
