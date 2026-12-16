import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { motionSettings } from "../config/motion";
import "../styles/contact.css";

const { flightDuration, returnDuration, trailDuration } =
  motionSettings.contact;

const width = 720;
const height = 600;

function createPlane() {
  const plane = document.createElement("canvas");

  plane.width = width * 2;
  plane.height = height * 2;

  const ctx = plane.getContext("2d")!;

  ctx.scale(2, 2);
  ctx.font = "bold 11px monospace";

  const rows = Array.from({ length: 59 }, () =>
    Array.from(
      { length: 110 },
      () => Math.floor(Math.random() * 10)
    ).join("")
  );

  function fold(
    path: string,
    axis: [number, number, number, number],
    start: string,
    end: string
  ) {
    const shade = ctx.createLinearGradient(...axis);

    shade.addColorStop(0, start);
    shade.addColorStop(1, end);

    ctx.save();
    ctx.clip(new Path2D(path));
    ctx.fillStyle = shade;

    rows.forEach((text, i) => {
      ctx.fillText(text, 0, i * 9);
    });

    ctx.restore();
  }

  fold(
    "M126 517 L307 370 L382 412 Z",
    [126, 517, 382, 412],
    "#9da4ab",
    "#17191e"
  );

  fold(
    "M126 517 L159 278 L704 46 Z",
    [136, 510, 316, 230],
    "#9ea4aa",
    "#252932"
  );

  fold(
    "M6 207 L704 46 L159 278 Z",
    [140, 161, 177, 270],
    "#adb6bf",
    "#ffffff"
  );

  fold(
    "M307 370 L704 46 L446 450 Z",
    [446, 450, 357, 311],
    "#ffffff",
    "#929ba8"
  );

  return plane;
}

function createTrail() {
  const path = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path"
  );

  path.setAttribute(
    "d",
    "M12 528 C155 335 205 600 365 410 C455 300 278 288 296 390 C318 478 486 349 532 176"
  );

  const length = path.getTotalLength();

  return Array.from({ length: 43 }, (_, i) =>
    path.getPointAtLength((length * i) / 42)
  );
}

export default function PixelFlight() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: -100, y: -100 });
  const progress = useRef(0);

  const [plane] = useState(createPlane);
  const [trail] = useState(createTrail);
  const [active, setActive] = useState(false);

  const visible = useInView(canvas);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!visible) return;

    const ctx = canvas.current!.getContext("2d")!;

    ctx.setTransform(2, 0, 0, 2, 0, 0);

    const route = new Path2D(
      "M126 517 Q70 555 15 570 M90 584 C583 584 722 357 590 379 C521 391 520 470 550 485"
    );

    let frame = 0;
    let last = performance.now();

    function tile(
      x: number,
      y: number,
      size: number,
      color: string
    ) {
      ctx.fillStyle = color;
      ctx.beginPath();

      ctx.roundRect(
        x - size / 2,
        y - size / 2,
        size,
        size,
        3
      );

      ctx.fill();
    }

    function draw(time: number) {
      const dt = Math.min(
        0.05,
        Math.max(0, time - last) / 1000
      );

      last = time;

      const step = active
        ? dt / flightDuration
        : -dt / returnDuration;

      progress.current = reduced
        ? Number(active)
        : Math.min(1, Math.max(0, progress.current + step));

      const t = progress.current;
      const p = t * t * (3 - 2 * t);

      ctx.clearRect(0, 0, width, height);

      if (p < 1) {
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = "#a5e4ff";
        ctx.font = "20px monospace";

        const marks = [
          [78, 62],
          [687, 20],
          [50, 452],
          [698, 473],
        ];

        for (const [x, y] of marks) {
          ctx.fillText("+", x, y);
        }

        ctx.strokeStyle = "#e1edf5";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([8, 7]);
        ctx.stroke(route);
        ctx.setLineDash([]);
      }

      if (p > 0) {
        ctx.globalAlpha = p;

        for (let row = 0; row < 15; row++) {
          for (let col = 0; col < 30; col++) {
            const x = 12 + col * 24;
            const y = 192 + row * 24;

            const distance = Math.hypot(
              x - pointer.current.x,
              y - pointer.current.y
            );

            const glow = reduced
              ? 0
              : Math.max(0, 1 - distance / 90);

            const shade =
              5 + (row * 31 + col * 17 + row * col) % 11;

            tile(
              x,
              y,
              19,
              `hsl(207 54% ${shade + 50 * glow}%)`
            );
          }
        }

        const wave = reduced
          ? 1
          : (time / (trailDuration * 1000)) % 1;

        ctx.shadowColor = "#55caff";

        trail.forEach(({ x, y }, i) => {
          const position = i / (trail.length - 1);

          if (position > p) return;

          const bright = Math.max(
            0,
            1 - Math.abs(position - wave) * 8
          );

          ctx.shadowBlur = 20 * bright;

          const size =
            12 + 6 * Math.abs(Math.cos(position * Math.PI));

          tile(
            x,
            y,
            size + bright * 2,
            `hsl(198 95% ${70 + bright * 28}%)`
          );
        });

        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;

      const scale = 1 - 0.68 * p;
      const lift = 12 * p - 22 * Math.sin(p * Math.PI);

      ctx.drawImage(
        plane,
        490 * p,
        lift,
        width * scale,
        height * scale
      );

      if (!reduced && (active || t > 0)) {
        frame = requestAnimationFrame(draw);
      }
    }

    draw(last);

    return () => cancelAnimationFrame(frame);
  }, [active, visible, reduced, plane, trail]);

  return (
    <button
      type="button"
      className="pixel-flight"
      aria-label="Animate paper plane"
      aria-pressed={active}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") {
          setActive(true);
        }
      }}
      onPointerLeave={(e) => {
        pointer.current = { x: -100, y: -100 };

        if (e.pointerType === "mouse") {
          setActive(false);
        }
      }}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();

        pointer.current = {
          x: ((e.clientX - box.left) * width) / box.width,
          y: ((e.clientY - box.top) * height) / box.height,
        };
      }}
      onClick={() => setActive((value) => !value)}
      onBlur={() => setActive(false)}
    >
      <canvas
        ref={canvas}
        width={width * 2}
        height={height * 2}
        aria-hidden="true"
      />
    </button>
  );
}