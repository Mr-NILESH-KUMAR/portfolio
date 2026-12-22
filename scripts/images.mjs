import sharp from "sharp";

const images = "public/images";
await Promise.all([
  ...["portrait", "portrait-light"].flatMap(name => [
    ...[400, 672, 880].map(width =>
      sharp(`${images}/${name}.png`)
        .resize({ width })
        .webp({ quality: 85 })
        .toFile(`${images}/${name}-${width}.webp`)
    ),
    sharp(`${images}/${name}.png`)
      .webp({ quality: 90, alphaQuality: 100 })
      .toFile(`${images}/${name}.webp`),
  ]),
  sharp(`${images}/n-logo.png`)
    .resize({ width: 264, withoutEnlargement: true })
    .webp({ lossless: true })
    .toFile(`${images}/n-logo.webp`),
]);
