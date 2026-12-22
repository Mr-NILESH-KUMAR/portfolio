import sharp from "sharp";

const images = "public/images";
await Promise.all([
  sharp(`${images}/portrait.png`)
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(`${images}/portrait.webp`),
  sharp(`${images}/n-logo.png`)
    .resize({ width: 264, withoutEnlargement: true })
    .webp({ lossless: true })
    .toFile(`${images}/n-logo.webp`),
]);
