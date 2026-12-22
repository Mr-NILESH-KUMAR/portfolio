import sharp from "sharp";

const images = "public/images";
await Promise.all([
  ...[400, 672, 880].map(width =>
    sharp(`${images}/portrait.png`)
      .resize({ width })
      .webp({ quality: 85 })
      .toFile(`${images}/portrait-${width}.webp`)
  ),
  sharp(`${images}/portrait.png`)
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(`${images}/portrait.webp`),
  sharp(`${images}/n-logo.png`)
    .resize({ width: 264, withoutEnlargement: true })
    .webp({ lossless: true })
    .toFile(`${images}/n-logo.webp`),
]);
