export interface AsciiCell {
  x: number;
  y: number;
  character: string;
  opacity: number;
}

const levels = [
  ".",
  ":-",
  "=+1",
  "117XY",
  "123FZ",
  "04AC0",
  "056DE",
  "89B%",
  "#@",
];

const background = 11;

// Sample the light theme's halo as a faint pattern behind the cutout.
// Drawing the photo last keeps the circle out of the hair and shirt.
function sampleHalo(context: CanvasRenderingContext2D, columns: number, rows: number) {
  context.save();
  context.scale(columns, rows);
  const glow = context.createRadialGradient(0.5, 0.49, 0, 0.5, 0.49, 0.5);
  glow.addColorStop(0, "#292929");
  glow.addColorStop(0.76, "#202020");
  glow.addColorStop(1, "#080808");
  context.fillStyle = glow;
  context.fillRect(0, 0, 1, 1);
  context.strokeStyle = "#999";
  context.lineWidth = 0.005;
  context.beginPath();
  context.arc(0.5, 0.49, 0.38, 0, Math.PI * 2);
  context.stroke();
  context.restore();
}

const cache = new WeakMap<
  HTMLImageElement,
  { key: string; cells: AsciiCell[] }
>();

export function getAsciiGrid(
  image: HTMLImageElement,
  width: number,
  fontSize = 5,
  light = false
): AsciiCell[] {
  if (
    !image.complete ||
    !image.naturalWidth ||
    width <= 0 ||
    fontSize <= 0
  ) {
    return [];
  }

  const key = [image.currentSrc, width, fontSize, light].join("|");
  const saved = cache.get(image);

  if (saved?.key === key) {
    return saved.cells;
  }

  const height = width * image.naturalHeight / image.naturalWidth;

  const columns = Math.max(
    1,
    Math.round(width / (fontSize * 0.6))
  );

  const rows = Math.max(
    1,
    Math.round(height / fontSize)
  );

  const canvas = document.createElement("canvas");

  canvas.width = columns;
  canvas.height = rows;

  const context = canvas.getContext("2d");

  if (!context) return [];

  let pixels: Uint8ClampedArray;

  try {
    context.imageSmoothingQuality = "high";

    if (light) sampleHalo(context, columns, rows);
    context.drawImage(image, 0, 0, columns, rows);

    pixels = context.getImageData(
      0,
      0,
      columns,
      rows
    ).data;
  } catch {
    return [];
  }

  const cells: AsciiCell[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {

      const index = (row * columns + col) * 4;

      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const alpha = pixels[index + 3] / 255;

      const brightness =
        0.2126 * red +
        0.7152 * green +
        0.0722 * blue;

      if (alpha === 0 || brightness <= background) {
        continue;
      }

      const contrast =
        (brightness - background) / (255 - background);

      const tone = contrast ** 0.7;

      const group = levels[
        Math.round(tone * (levels.length - 1))
      ];

      cells.push({
        x: (col + 0.5) * width / columns,

        y: (row + 0.5) * height / rows,

        character: group[
          (col + row + red + blue) % group.length
        ],

        opacity: Math.min(1, tone * 1.15) * alpha,
      });
    }
  }

  cache.set(image, { key, cells });

  return cells;
}
