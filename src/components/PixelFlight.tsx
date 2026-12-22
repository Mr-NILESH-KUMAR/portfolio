import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { motionSettings } from "../config/motion";
import { useTheme } from "../theme";
import "../styles/contact.css";

const { flightDuration, returnDuration, trailDuration } = motionSettings.contact;
const width = 720;
const height = 600;

function createPlane(light: boolean) {
  const plane = document.createElement("canvas");
  plane.width = width * 2;
  plane.height = height * 2;

  const ctx = plane.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.font = "bold 11px monospace";
  const rows = Array.from({ length: 59 }, () =>
    Array.from({ length: 110 }, () => Math.floor(Math.random() * 10)).join("")
  );

  // Clip the digits to each folded face of the plane.
  function fold(
    path: string,
    axis: [number, number, number, number],
    [start, end]: [string, string]
  ) {
    const shade = ctx.createLinearGradient(...axis);
    shade.addColorStop(0, start);
    shade.addColorStop(1, end);
    ctx.save();
    ctx.clip(new Path2D(path));
    ctx.fillStyle = shade;
    rows.forEach((text, i) => ctx.fillText(text, 0, i * 9));
    ctx.restore();
  }

  // Only the paper folds use the portfolio accent. The activity grid stays green.
  fold("M126 517 L307 370 L382 412 Z", [126, 517, 382, 412],
    light ? ["#b16005", "#f9b532"] : ["#9da4ab", "#17191e"]);
  fold("M126 517 L159 278 L704 46 Z", [136, 510, 316, 230],
    light ? ["#b96a08", "#eb9b0b"] : ["#9ea4aa", "#252932"]);
  fold("M6 207 L704 46 L159 278 Z", [140, 161, 177, 270],
    light ? ["#9a4e04", "#351a05"] : ["#adb6bf", "#ffffff"]);
  fold("M307 370 L704 46 L446 450 Z", [446, 450, 357, 311],
    light ? ["#351a05", "#bf7000"] : ["#ffffff", "#929ba8"]);
  return plane;
}

function createTrail() {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d",
    "M12 528 C155 335 205 600 365 410 C455 300 278 288 296 390 C318 478 486 349 532 176"
  );
  const length = path.getTotalLength();
  const count = Math.ceil(length / 3);
  return Array.from({ length: count + 1 }, (_, i) => path.getPointAtLength(length * i / count));
}

const darkGreens = ["#0e1d20", "#0b3226", "#0d4a31", "#126640", "#188853", "#37b76c"];
const lightGreens = ["#e6eee5", "#c6edbd", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
const clamp = (n: number) => Math.min(1, Math.max(0, n));

function tile(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - size / 2, y - size / 2, size, size, size * 0.16);
  ctx.fill();
}

function createGrid(canvas: HTMLCanvasElement, seeds: number[], trail: DOMPoint[], greens: string[]) {
  const box = canvas.getBoundingClientRect();
  const parent = canvas.parentElement!;
  const button = parent.getBoundingClientRect();
  const left = button.left - box.left;
  const top = button.top - box.top;
  const wide = left > 1;
  const textBottom = (parent.previousElementSibling?.getBoundingClientRect().bottom ?? 0) - box.top;
  const scale = button.width / width;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const columns = Math.round(box.width / (18 * scale));
  const step = box.width / columns;
  const size = step * 0.76;
  const start = top + 180 * scale;
  const bottom = wide ? box.height - 20 : top + 540 * scale;
  const rows = Math.floor((bottom - start) / step);
  const layer = document.createElement("canvas");
  layer.width = canvas.width = Math.round(box.width * ratio);
  layer.height = canvas.height = Math.round(box.height * ratio);
  const background = layer.getContext("2d")!;
  background.scale(ratio, ratio);

  // Keep the colours stable while the cursor and the plane move.
  const cells = Array.from({ length: columns * rows }, (_, i) => {
    const x = (i % columns + 0.5) * step;
    const y = start + (Math.floor(i / columns) + 0.5) * step;
    const seed = (seeds[i] ??= Math.random());
    const shade = Math.floor(seed ** 2.4 * greens.length);
    const across = wide ? clamp((x / left - 0.82) / 0.32) : 1;
    const below = clamp((y - textBottom) / 45);
    const opacity = 0.055 + 0.945 * Math.max(across, below);
    background.globalAlpha = opacity;
    tile(background, x, y, size, greens[shade]);
    return { x, y, seed, opacity, heat: 0 };
  });

  // Map the curve to the actual grid so the lit squares keep the same size and spacing.
  const route = new Map<number, { position: number; strength: number }>();
  trail.forEach((point, i) => {
    const x = (left + point.x * scale) / step - 0.5;
    const y = Math.max(0, (top + point.y * scale - start) / step - 0.5);

    for (let row = Math.floor(y); row <= Math.ceil(y); row++) {
      for (let col = Math.floor(x); col <= Math.ceil(x); col++) {
        if (row >= rows || col < 0 || col >= columns) continue;
        const index = row * columns + col;
        const strength = clamp((1 - Math.hypot(col - x, row - y)) * 1.65);
        if (strength > (route.get(index)?.strength ?? 0)) {
          route.set(index, { position: i / (trail.length - 1), strength });
        }
      }
    }
  });

  return { layer, cells, route, left, top, scale, ratio, step, size };
}

export default function PixelFlight() {
  const { light } = useTheme();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -100, y: -100 });
  const progress = useRef(0);
  const seeds = useRef<number[]>([]);
  const planeCache = useRef<{ light: boolean; image: HTMLCanvasElement } | null>(null);
  const trailCache = useRef<ReturnType<typeof createTrail> | null>(null);
  const [active, setActive] = useState(false);
  const visible = useInView(canvas, { margin: "200px 0px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    const surface = canvas.current;
    if (!visible || !surface) return;

    // Rasterize the plane once, shortly before the contact section enters view.
    if (planeCache.current?.light !== light) {
      planeCache.current = { light, image: createPlane(light) };
    }
    const plane = planeCache.current.image;
    const trail = trailCache.current ??= createTrail();
    const ctx = surface.getContext("2d")!;
    const dashedLine = new Path2D(
      "M126 517 Q70 555 15 570 M90 584 C583 584 722 357 590 379 C521 391 520 470 550 485"
    );
    let grid: ReturnType<typeof createGrid>;
    let frame = 0;
    let last = performance.now();

    function shine(time: number, dt: number, opacity: number) {
      const { step, size, cells } = grid;
      const mouse = pointer.current;
      ctx.shadowColor = light ? "#30a14e" : "#57ffaf";

      for (const cell of cells) {
        const dx = Math.abs(cell.x - mouse.x) / step;
        const dy = Math.abs(cell.y - mouse.y) / step;
        const distance = dx + dy;
        if (distance > 6 && cell.heat <= 0) continue;

        const core = Math.max(dx, dy) <= 0.5;
        const twinkle = 0.75 + 0.25 * Math.sin(time / 210 + cell.seed * 30);
        const heat = core ? 1 : clamp((1 - distance / 6) * (0.3 + cell.seed) * twinkle);
        cell.heat = Math.max(heat, cell.heat - dt * 1.55);
        if (cell.heat < 0.04) continue;

        ctx.globalAlpha = opacity * cell.heat * cell.opacity;
        ctx.shadowBlur = cell.heat > 0.45 ? 18 * cell.heat : 0;
        const color = light
          ? (cell.heat > 0.88 ? "#064624" : "#13964e")
          : (cell.heat > 0.88 ? "#e2fff1" : "#72ffc0");
        tile(ctx, cell.x, cell.y, size * (1 + cell.heat * 0.13), color);
      }
      ctx.shadowBlur = 0;
    }

    function drawTrail(time: number, progress: number) {
      const wave = (time / (trailDuration * 1000)) % 1;
      const { cells, route, size } = grid;
      ctx.shadowColor = light ? "#30a14e" : "#24ff75";
      for (const [index, { position, strength }] of route) {
        if (position > progress) continue;
        const { x, y } = cells[index];
        const pulse = reduced ? 0 : Math.max(0, 1 - Math.abs(position - wave) * 9) ** 2;
        ctx.globalAlpha = progress * strength;
        ctx.shadowBlur = size * (0.52 + 1.1 * pulse) * strength;
        const color = light
          ? `hsl(141 84% ${22 + 21 * pulse}%)`
          : `hsl(141 100% ${59 + 32 * pulse}%)`;
        tile(ctx, x, y, size, color);
      }
      ctx.shadowBlur = 0;
    }

    function draw(time: number) {
      const dt = Math.min(0.05, Math.max(0, time - last) / 1000);
      last = time;
      const step = active ? dt / flightDuration : -dt / returnDuration;
      progress.current = reduced ? Number(active) : clamp(progress.current + step);
      const t = progress.current;
      const p = t * t * (3 - 2 * t);
      const { layer, left, top, scale, ratio } = grid;

      ctx.resetTransform();
      ctx.clearRect(0, 0, layer.width, layer.height);
      if (p > 0) {
        ctx.globalAlpha = p;
        ctx.drawImage(layer, 0, 0);
      }

      ctx.scale(ratio, ratio);
      if (p > 0 && !reduced) shine(time, dt, p);
      if (p > 0) drawTrail(time, p);

      // The plane and its route stay in the original right-hand column.
      ctx.translate(left, top);
      ctx.scale(scale, scale);
      if (p < 1) {
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = light ? "#914704" : "#e1edf5";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([8, 7]);
        ctx.stroke(dashedLine);
        ctx.setLineDash([]);
      }

      ctx.globalAlpha = 1;
      const zoom = 1 - 0.68 * p;
      const lift = 12 * p - 22 * Math.sin(p * Math.PI);
      ctx.drawImage(plane, 490 * p, lift, width * zoom, height * zoom);

      if (!reduced && (active || t > 0)) frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      grid = createGrid(surface, seeds.current, trail, light ? lightGreens : darkGreens);
      draw(performance.now());
    });

    observer.observe(surface);
    observer.observe(surface.parentElement!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active, visible, reduced, light]);

  return (
    <button
      type="button"
      className="pixel-flight"
      aria-label="Animate paper plane"
      aria-pressed={active}
      onPointerEnter={e => {
        if (e.pointerType === "mouse") setActive(true);
      }}
      onPointerLeave={e => {
        pointer.current = { x: -100, y: -100 };
        if (e.pointerType === "mouse") setActive(false);
      }}
      onPointerMove={e => {
        const box = canvas.current!.getBoundingClientRect();
        pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top };
      }}
      onClick={() => setActive(value => !value)}
      onBlur={() => setActive(false)}
    >
      <canvas ref={canvas} aria-hidden="true" />
    </button>
  );
}
