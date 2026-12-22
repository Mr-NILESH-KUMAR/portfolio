import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  LuArrowUpRight,
  LuBriefcaseBusiness,
  LuGraduationCap,
} from "react-icons/lu";

import { motionSettings } from "../config/motion";
import {
  educationTimeline,
  experienceTimeline,
  type JourneyItem,
} from "../data/journey";

import { profile } from "../data/profile";
import "../styles/journey.css";

const settings = motionSettings.journey;

function InfinityRibbon() {
  const reduced = useReducedMotion();

  return (
    <svg
      className="journey-art"
      viewBox="0 0 600 216"
      fill="none"
      aria-hidden="true"
    >
      <motion.g
  strokeWidth="2.2"
  strokeLinecap="round"
  strokeDasharray="0.1 7.9"
  style={{ filter: "drop-shadow(0 0 3px var(--ribbon-glow, #58caff99))" }}
  initial={{ strokeDashoffset: 0, opacity: 1 }}
  whileInView={reduced ? undefined : {
    strokeDashoffset: [0, -240],
    opacity: [1, 0.75, 1],
    transition: {
      duration: 4,
      ease: "linear",
      repeat: Infinity,
    },
  }}
>
        {Array.from({ length: 21 }, (_, index) => {
          const i = index - 10;
          const right = 550 + 3.6 * i;
          const left = 600 - right;
          const offset = 2.2 * i;

          return (
            <path
              key={i}
              pathLength={1440}
              stroke={i > 0 ? "currentColor" : "var(--color-text)"}
              opacity={0.9 - Math.abs(i) * 0.04}
              d={`M 300 ${100 + offset}
                  C 420 ${offset} ${right} ${-4 - 4 * i} ${right} ${90 - i}
                  S 420 ${200 - offset} 300 ${100 - offset}
                  C 180 ${-offset} ${left} ${16 - 2 * i} ${left} ${110 + i}
                  S 180 ${200 + offset} 300 ${100 + offset} Z`}
            />
          );
        })}
      </motion.g>
    </svg>
  );
}

function Milestone({
  item,
  index,
}: {
  item: JourneyItem;
  index: number;
}) {
  const ref = useRef<HTMLLIElement>(null);

  const inView = useInView(ref, {
    ...settings.viewport,
    margin: "0px 0px -80px 0px",
  });

  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);

  const instant = reduced || focused;
  const visible = inView || instant;

  const isCoding = item.subtitle.startsWith("Codeforces");

  const category = item.title.includes("Hackathon")
    ? "Hackathon"
    : "";

  const label = isCoding
    ? item.title
    : item.period ?? category;

  return (
    <motion.li
      ref={ref}
      className="timeline-item"
      onFocusCapture={() => setFocused(true)}
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : settings.startY,
      }}
      transition={{
        duration: instant ? 0 : settings.duration,
        delay: instant ? 0 : index * settings.stagger,
        ease: motionSettings.ease,
      }}
    >
      {label && (
        <p className="timeline-period">
          {label}
        </p>
      )}

      <h4 className="timeline-title">
        {isCoding ? (
          <a
            href={profile.socials.codeforces}
            target="_blank"
            rel="noopener noreferrer"
          >
            {item.subtitle}
            {" "}
            <LuArrowUpRight aria-hidden="true" />
          </a>
        ) : (
          item.title
        )}
      </h4>

      <p>
        {!isCoding && (
          <span className="timeline-subtitle">
            {item.subtitle}
          </span>
        )}

        {item.description && (
          <span className="timeline-description">
            {item.description}
          </span>
        )}
      </p>
    </motion.li>
  );
}

const columns = [
  {
    title: "Education",
    Icon: LuGraduationCap,
    items: educationTimeline,
  },
  {
    title: "Experience",
    Icon: LuBriefcaseBusiness,
    items: experienceTimeline,
  },
];

export default function Journey({
  resumeUrl,
}: {
  resumeUrl?: string;
}) {
  return (
    <section
      id="journey"
      className="container journey-section"
      aria-labelledby="journey-title"
      style={{
        minHeight: "calc(100svh - var(--header-height))",
      }}
    >
      <div className="journey-heading">
        <div>
          <p className="section-label journey-label">
            Background
          </p>

          <h2 id="journey-title" className="section-title">
            My <span className="accent-text">journey.</span>
          </h2>
        </div>

        <InfinityRibbon />
      </div>

      <div className="journey-columns">
        {columns.map(({ title, Icon, items }) => (
          <div key={title} className="journey-column">
            <h3 className="journey-column-title">
              <Icon aria-hidden="true" />
              {title}
            </h3>

            <ol className="journey-timeline">
              {items.map((item, index) => (
                <Milestone
                  key={item.title}
                  item={item}
                  index={index}
                />
              ))}
            </ol>
          </div>
        ))}
      </div>

      {resumeUrl && (
        <div className="journey-footer">
          <a href={resumeUrl} download>
            Download Resume
            <LuArrowUpRight aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
