import { useEffect, useRef, useState } from "react";

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";

import { LuPause, LuPlay } from "react-icons/lu";

import { skillGroups, type Skill } from "../data/skills";

import {
  getRowDirection,
  motionSettings,
} from "../config/motion";

import "../styles/skills.css";

const settings = motionSettings.skills;

const allSkills = skillGroups.flatMap(
  (group) => group.skills
);

const categories = [
  "All",
  ...skillGroups.map((group) => group.category),
];

const rowSize = Math.ceil(allSkills.length / 5);

const rows = Array.from({ length: 5 }, (_, i) =>
  allSkills.slice(i * rowSize, (i + 1) * rowSize)
).filter((row) => row.length > 0);

const colors: Record<string, string> = {
  C: "#86adff",
  "C++": "#619aff",
  Java: "#ff9658",
  Python: "#ffda62",
  JavaScript: "#f7df1e",
  HTML: "#ff714b",
  CSS: "#5198ff",
  React: "#61dafb",
  "Next.js": "#ffffff",
  "Node.js": "#85cc68",
  "Express.js": "#eeeeee",
  Flask: "#ffffff",
  FastAPI: "#34d2ba",
  Bootstrap: "#b68aff",
  "Tailwind CSS": "#38bdf8",
  Jinja2: "#ff6969",
  "scikit-learn": "#ffad50",
  PyTorch: "#ff6747",
  NumPy: "#67a6ff",
  pandas: "#b49cff",
  MongoDB: "#52ce75",
  MySQL: "#55b4e4",
  Git: "#ff704e",
  GitHub: "#ffffff",
  "VS Code": "#42afff",
  Jupyter: "#ff914f",
  pytest: "#54c6ed",
};

function SkillBox({ skill }: { skill: Skill }) {
  const Icon = skill.icon;

  return (
    <span className="skill-box">
      <Icon
        color={colors[skill.name]}
        aria-hidden="true"
      />

      {skill.name}
    </span>
  );
}

function SkillRow({
  skills,
  index,
}: {
  skills: Skill[];
  index: number;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLUListElement>(null);

  const [loop, setLoop] = useState({
    copies: 2,
    seconds: 36,
  });

  const direction = getRowDirection(index);

  const right = direction === "right";



  const delay =
    settings.firstRowDelay +
    index * settings.rowStagger;

  useEffect(() => {
    const frame = viewport.current;
    const list = group.current;

    if (!frame || !list) return;

    const measure = () => {
      const width = list.getBoundingClientRect().width;

      if (!width) return;

      const available =
        frame.getBoundingClientRect().width;

      const repeats = Math.max(
        1,
        Math.ceil(available / width)
      );

      setLoop({
        copies: repeats * 2,
        seconds:
          (width * repeats) / settings.pixelsPerSecond,
      });
    };

    const observer = new ResizeObserver(measure);

    observer.observe(frame);
    observer.observe(list);

    return () => observer.disconnect();
  }, []);

  const distance =
    window.innerWidth <= 768
      ? 32
      : settings.entryDistance;

  return (
    <motion.div
      className="skill-row"
      data-direction={direction}
      role="group"
      aria-label={`Skills row ${index + 1}`}
      tabIndex={settings.pauseOnFocus ? 0 : undefined}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
    >
      

      <div className="skill-window" ref={viewport}>
        <motion.div
          variants={{
            hidden: {
              x: right ? -distance : distance,
              opacity: 0,
            },

            visible: {
              x: 0,
              opacity: 1,
            },
          }}
          transition={{
            duration: settings.entryDuration,
            delay,
            ease: motionSettings.ease,
          }}
        >
          <div
            className="skill-track"
            style={{
              animationDuration: `${loop.seconds}s`,
            }}
          >
            {Array.from(
              { length: loop.copies },
              (_, copy) => (
                <ul
                  className="skill-group"
                  key={copy}
                  ref={copy === 0 ? group : undefined}
                  aria-hidden={copy > 0}
                >
                  {skills.map((skill, i) => {
                    const order = right
                      ? i
                      : skills.length - 1 - i;

                    const wait = Math.min(
                      order * settings.tileStagger,
                      settings.maxTileDelay
                    );

                    return (
                      <motion.li
                        key={skill.name}
                        variants={{
                          hidden: { opacity: 0 },
                          visible: { opacity: 1 },
                        }}
                        transition={{
                          delay: delay + wait,
                          duration: 0.35,
                        }}
                      >
                        <SkillBox skill={skill} />
                      </motion.li>
                    );
                  })}
                </ul>
              )
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function CounterflowSkills() {
  const section = useRef<HTMLElement>(null);

  const onScreen = useInView(section);
  const nearScreen = useInView(section, { once: true, margin: "600px 0px" });
  const reduced = useReducedMotion();

  const [category, setCategory] = useState("All");
  const [paused, setPaused] = useState(false);

  const selected = skillGroups.find(
    (group) => group.category === category
  );

  const skills = selected?.skills ?? allSkills;

  const moving =
    !selected &&
    settings.continuous &&
    !reduced;

  return (
    <section
      id="skills"
      ref={section}
      className="container skills-section"
      aria-labelledby="skills-title"
      style={{
        minHeight: "calc(100svh - var(--header-height))",
      }}
    >
      <motion.div
        className="skills-heading"
        initial={
          reduced
            ? false
            : { opacity: 0, y: 12 }
        }
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{ once: true }}
        transition={{
          duration: 0.45,
          ease: motionSettings.ease,
        }}
      >
        <p className="section-label skills-label">
          Skills
        </p>

        <h2
          id="skills-title"
          className="section-title"
        >
          Technical{" "}
          <span className="accent-text">
            toolkit.
          </span>
        </h2>

        {settings.continuous && !reduced && (
          <button
            type="button"
            className="skills-toggle"
            style={{
              visibility: selected
                ? "hidden"
                : "visible",
            }}
            onClick={() =>
              setPaused((value) => !value)
            }
          >
            {paused ? (
              <LuPlay aria-hidden="true" />
            ) : (
              <LuPause aria-hidden="true" />
            )}

            {paused
              ? "Resume motion"
              : "Pause motion"}
          </button>
        )}
      </motion.div>

      <div
        className="skills-filters"
        role="group"
        aria-label="Filter skills"
      >
        {categories.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={category}
          initial={
            reduced
              ? false
              : { opacity: 0, y: 8 }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: reduced ? 0 : -8,
          }}
          transition={{
            duration: reduced ? 0 : 0.18,
          }}
        >
          {moving ? (
            <div
              className="skills-rows"
              data-paused={paused || !onScreen}
            >
              {rows.map((row, index) => nearScreen ? (
                <SkillRow key={index} skills={row} index={index} />
              ) : (
                <div key={index} className="skill-row" aria-hidden="true" />
              ))}
            </div>
          ) : (
            <ul className="skills-grid">
              {skills.map((skill) => (
                <li key={skill.name}>
                  <SkillBox skill={skill} />
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>

      {moving && (
        <p className="skills-hint">
          Hover over a skill or focus a row to pause it.
        </p>
      )}
    </section>
  );
}
