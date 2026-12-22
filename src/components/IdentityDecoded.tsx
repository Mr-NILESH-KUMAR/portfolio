import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { getAsciiGrid } from "../lib/ascii";
import { motionSettings } from "../config/motion";
import "../styles/home.css";

interface PortraitProps {
  src?: string;
  alt?: string;
  fontSize?: number;
}

const { revealDuration, restoreDuration } = motionSettings.portrait;
const portraitUrl = import.meta.env.BASE_URL + "images/portrait.webp";
const portraitSrcSet = [400, 672, 880]
  .map(width => `${import.meta.env.BASE_URL}images/portrait-${width}.webp ${width}w`)
  .concat(`${portraitUrl} 1254w`)
  .join(", ");

function preparePortrait(
  photo: HTMLImageElement,
  canvas: HTMLCanvasElement,
  fontSize?: number
) {
  const size = canvas.clientWidth;
  const font = fontSize ?? (size < 420 ? 4 : 6.5);

  const cells = getAsciiGrid(photo, size, font);

  const layer = document.createElement("canvas");
  const text = layer.getContext("2d");
  const ctx = canvas.getContext("2d");

  if (!text || !ctx || !cells.length) return null;

  const pixels = Math.round(
    size * Math.min(window.devicePixelRatio, 2)
  );

  canvas.width = canvas.height = pixels;
  layer.width = layer.height = pixels;

  for (const context of [text, ctx]) {
  context.scale(pixels / size, pixels / size);

  context.font = `600 ${font}px monospace`;
  context.textAlign = "center";
  context.textBaseline = "middle";

  context.fillStyle = "#FFFFFF";
}

  for (const cell of cells) {
    text.globalAlpha = cell.opacity;
    text.fillText(cell.character, cell.x, cell.y);
  }

  return { photo, ctx, layer, size, cells };
}

export default function IdentityDecoded({
  src = portraitUrl,
  alt = "Nilesh Kumar",
  fontSize,
}: PortraitProps) {
  const button = useRef<HTMLButtonElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const origin = useRef({ x: 0.5, y: 0.5 });
  const progress = useRef(0);

  const [active, setActive] = useState(false);

  const [portrait, setPortrait] = useState<
    ReturnType<typeof preparePortrait>
  >(null);

  const visible = useInView(button);
  const reduced = useReducedMotion();
  const showHint = !active && window.matchMedia("(hover: none)").matches;
  // Keep the prepared layer for the return animation and subsequent interactions.
  const needsCanvas = active || portrait !== null;

  useEffect(() => {
    if (!needsCanvas) return;
    const photo = image.current;
    const surface = canvas.current;

    if (!photo || !surface) return;

    const prepare = () => {
      const result = preparePortrait(photo, surface, fontSize);

      if (!result) {
        photo.style.visibility = "visible";
      }

      setPortrait(result);
    };

    const observer = new ResizeObserver(prepare);

    observer.observe(surface);
    photo.addEventListener("load", prepare);

    return () => {
      observer.disconnect();
      photo.removeEventListener("load", prepare);
    };
  }, [src, fontSize, needsCanvas]);

const pattern = useRef<number[]>([]);

useEffect(() => {
  const control = button.current;
  if (!control || !portrait || !visible) return;

  const { photo, ctx, layer, cells, size } = portrait;

  const target = Number(active);
  const speed = active
    ? 1 / revealDuration
    : -1 / restoreDuration;

  const mask = document.createElement("canvas");

  const cols = Math.ceil(size / 7);
  const rows = Math.ceil(size / 6);

  mask.width = cols;
  mask.height = rows;

  const brush = mask.getContext("2d");
  if (!brush) return;

  const pixels = brush.createImageData(cols, rows);
  const order = pattern.current;

  // Generate a new random decoding pattern.

  if (
    order.length !== cols * rows ||
    (active && progress.current === 0)
  ) {
    order.length = cols * rows;

    for (let i = 0; i < order.length; i++) {
      const join = i % cols !== 0 && Math.random() < 0.3;

      order[i] = join
        ? order[i - 1]
        : Math.random() * 0.8;
    }
  }

  const lights = new Map<number, number>();

  const star = new Path2D(
    "M0 -8 Q0 -1 6 0 Q0 1 0 8 Q0 1 -6 0 Q0 -1 0 -8"
  );

  let frame = 0;
  let previous = performance.now();
  let lastLight = -Infinity;

  let x = origin.current.x * size;
  let y = origin.current.y * size;

  // Select random characters near the cursor.

  function shine(now: number) {
    if (now - lastLight < 32) return;

    lastLight = now;

    for (let i = 0; i < cells.length; i++) {
      const dx = cells[i].x - x;
      const dy = cells[i].y - y;

      const distance = dx * dx + dy * dy;

      if (
        distance < 2500 &&
        Math.random() < 0.06 * (1 - distance / 2500)
      ) {
        lights.set(i, now);
      }
    }
  }

  const draw = (now: number) => {
    frame = 0;

    const elapsed = Math.max(0, now - previous) / 1000;

    previous = now;

    const before = progress.current;
    const next = before + elapsed * speed;

    const value = reduced
      ? target
      : Math.max(0, Math.min(1, next));

    progress.current = value;

    ctx.clearRect(0, 0, size, size);

    photo.style.visibility =
      value === 0 ? "visible" : "hidden";

    // Reveal scattered fragments of the portrait.

    if (value > 0 && value < 1) {
      ctx.drawImage(photo, 0, 0, size, size);

      for (let i = 0; i < order.length; i++) {
        const fade = (value - order[i]) / 0.2;

        pixels.data[i * 4 + 3] = 255 * fade;
      }

      brush.putImageData(pixels, 0, 0);

      ctx.save();

      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = "destination-out";

      ctx.drawImage(mask, 0, 0, size, size);

      ctx.restore();
    }

    // Draw the ASCII portrait.

    if (value > 0) {
      ctx.save();

      ctx.globalCompositeOperation = "destination-over";

      ctx.drawImage(layer, 0, 0, size, size);

      ctx.restore();
    }

    // Display temporary binary characters.

    if (value > 0 && value < 1) {
      ctx.save();

      for (let i = 0; i < order.length; i += 3) {
        const fade = pixels.data[i * 4 + 3] / 255;

        if (fade === 0 || fade === 1) continue;

        const px = ((i % cols) + 0.5) * size / cols;

        const py =
          (Math.floor(i / cols) + 0.5) * size / rows;

        ctx.globalAlpha = 0.75 * Math.sin(fade * Math.PI);

        ctx.fillText(fade < 0.5 ? "0" : "1", px, py);
      }

      ctx.restore();
    }

    // Add the first highlights after decoding.

    if (!reduced && value === 1 && before < 1) {
      shine(now);
    }

    // Animate glowing characters and sparkles.

    if (lights.size) {
      ctx.save();

      ctx.shadowColor = "white";
      ctx.shadowBlur = 4 * layer.width / size;

      ctx.font = `700 ${size < 420 ? 7 : 9}px monospace`;

      for (const [index, start] of lights) {
        const age = (now - start) / 580;

        if (age >= 1) {
          lights.delete(index);
          continue;
        }

        const cell = cells[index];

        const power = Math.sin(
          Math.PI * Math.sqrt(Math.max(0, age))
        );

        ctx.globalAlpha = power;

        ctx.fillText(cell.character, cell.x, cell.y);

        if (index % 19 === 0) {
          ctx.save();

          ctx.translate(cell.x, cell.y);
          ctx.scale(power, power);

          ctx.fill(star);

          ctx.restore();
        }
      }

      ctx.restore();
    }

    if (value !== target || lights.size) {
      frame = requestAnimationFrame(draw);
    }
  };

  function move(event: PointerEvent) {
    if (!active || reduced || event.pointerType !== "mouse") {
      return;
    }

    x = event.offsetX;
    y = event.offsetY;

    if (progress.current === 1) {
      shine(performance.now());

      if (!frame) {
        frame = requestAnimationFrame(draw);
      }
    }
  }

  frame = requestAnimationFrame(draw);

  control.addEventListener("pointermove", move);

  return () => {
    cancelAnimationFrame(frame);

    control.removeEventListener("pointermove", move);
  };
}, [active, portrait, visible, reduced]);

  function toggle(
    next: boolean,
    clientX?: number,
    clientY?: number
  ) {
    const rect = button.current?.getBoundingClientRect();

    if (next && rect && progress.current === 0) {
      origin.current = {
        x: clientX === undefined
          ? 0.5
          : (clientX - rect.left) / rect.width,

        y: clientY === undefined
          ? 0.5
          : (clientY - rect.top) / rect.height,
      };
    }

    setActive(next);
  }

  return (
    <button
      ref={button}
      type="button"
      className="portrait"
      aria-label={`${showHint ? "Tap to decode " : ""}ASCII portrait of ${alt}`}
      aria-pressed={active}

      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          toggle(true, event.clientX, event.clientY);
        }
      }}

      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") {
          toggle(false);
        }
      }}

      onClick={(event) => {
        if (event.detail === 0) {
          toggle(!active);
        } else {
          toggle(!active, event.clientX, event.clientY);
        }
      }}
    >
      <img
        ref={image}
        fetchPriority="high"
        src={src}
        srcSet={src === portraitUrl ? portraitSrcSet : undefined}
        sizes="(max-width: 768px) min(100vw - 40px, 440px), min(46.8vw, 674px, max(400px, 100svh - 192px))"
        width={1254}
        height={1254}
        alt={alt}
      />

      <canvas
        ref={canvas}
        aria-hidden="true"
      />

      {showHint && (
        <span className="portrait-hint">Tap to decode</span>
      )}
    </button>
  );
}
