import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { FaGithub } from "react-icons/fa";

import {
  LuArrowUpRight,
  LuChartColumnIncreasing,
  LuCodeXml,
  LuNewspaper,
  LuWallet,
} from "react-icons/lu";

import { motionSettings } from "../config/motion";
import { projects } from "../data/projects";
import "../styles/projects.css";

type Project = (typeof projects)[number];

const settings = motionSettings.projects;
const mobileQuery = "(width < 900px)";
const { delays } = settings;

const icons: Record<string, typeof LuCodeXml> = {
  "WorkLens AI": LuChartColumnIncreasing,
  "Fake News Detector": LuNewspaper,
  Spendly: LuWallet,
};

function ProjectImage({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);

  const Icon = icons[project.title] ?? LuCodeXml;

  if (!project.image || failed) {
    return (
      <div className="project-fallback" aria-hidden="true">
        <Icon strokeWidth={1.5} />
      </div>
    );
  }

  const worklens = project.id === "worklens-ai";
  const image = (
    <img
      src={import.meta.env.BASE_URL + project.image}
      alt={project.imageAlt}
      width={worklens ? 2048 : 720}
      height={worklens ? 1279 : 405}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );

  return worklens ? <div className="worklens-preview">{image}</div> : image;
}

function ProjectDetails({ project }: { project: Project }) {
  return (
    <details style={{ marginTop: 12 }}>
      <summary
        style={{
          cursor: "pointer",
          color: "var(--color-accent)",
        }}
      >
        Project details
      </summary>

      <div
        style={{
          display: "grid",
          gap: 12,
          marginTop: 12,
        }}
      >
        <p>
          <strong>Problem</strong>
          <br />
          {project.problem}
        </p>

        <p>
          <strong>Solution</strong>
          <br />
          {project.solution}
        </p>

        <p>
          <strong>Implementation</strong>
          <br />
          {project.implementation}
        </p>

        <div>
          <strong>Features</strong>

          <ul style={{ paddingLeft: 20 }}>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

interface ProjectRowProps {
  project: Project;
  index: number;
  mobile: boolean;
}

function ProjectRow({
  project,
  index,
  mobile,
}: ProjectRowProps) {
  const row = useRef<HTMLElement>(null);

  const inView = useInView(row, settings.viewport);
  const reduced = useReducedMotion();

  const [focusRevealed, setFocusRevealed] = useState(false);

  const instant = reduced || focusRevealed;
  const visible = inView || instant;

  const imageY = mobile
    ? -settings.mobileOffset
    : settings.imageStartY;

  const textY = mobile
    ? settings.mobileOffset
    : settings.textStartY;

  function reveal(
    delay: number,
    y: number = textY,
    duration: number = settings.textDuration,
    scale = 1
  ) {
    return {
      initial: false as const,

      animate: {
        opacity: visible ? 1 : 0,
        y: visible ? 0 : y,
        scale: visible ? 1 : scale,
      },

      transition: {
        ease: motionSettings.ease,
        duration: instant ? 0 : duration,
        delay: instant ? 0 : delay,
      },
    };
  }

  return (
    <article
      ref={row}
      className="project-row"
      aria-labelledby={project.id}
      onFocusCapture={() => setFocusRevealed(true)}
    >
      <div className="project-visual">
        <motion.div
          className="project-media"
          {...reveal(
            0,
            imageY,
            settings.imageDuration,
            settings.imageStartScale
          )}
        >
          <ProjectImage
            key={project.image}
            project={project}
          />
        </motion.div>
      </div>

      <div className="project-content">
        <motion.p
          className="section-label project-category"
          {...reveal(delays.category)}
        >
          {String(index + 1).padStart(2, "0")} /{" "}
          {project.category}
        </motion.p>

        <motion.h3
          id={project.id}
          className="project-title"
          {...reveal(delays.title)}
        >
          {project.title}
        </motion.h3>

        <motion.div {...reveal(delays.description)}>
          <p className="project-description">
            {project.description}
          </p>

          <ProjectDetails project={project} />
        </motion.div>

        <ul
          className="project-tech"
          aria-label="Technologies"
        >
          {project.technologies.map((tech, i) => (
            <motion.li
              key={tech}
              {...reveal(
                delays.technologies + i * 0.05,
                textY,
                0.45
              )}
            >
              {tech}
            </motion.li>
          ))}
        </ul>

        <motion.div
          className="project-links"
          {...reveal(delays.links)}
        >
          {project.demo && (
            <a
              className="project-demo"
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Live demo of ${project.title}`}
            >
              Live demo
              <LuArrowUpRight aria-hidden="true" />
            </a>
          )}

          {project.github && (
            <a
              className="project-source"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.title}`}
            >
              <FaGithub aria-hidden="true" />
              Source code
              <LuArrowUpRight aria-hidden="true" />
            </a>
          )}
        </motion.div>
      </div>
    </article>
  );
}

export default function CounterflowProjects() {
  const [mobile, setMobile] = useState(
    () => window.matchMedia(mobileQuery).matches
  );

  useEffect(() => {
    const query = window.matchMedia(mobileQuery);

    const update = () => setMobile(query.matches);

    query.addEventListener("change", update);

    return () => {
      query.removeEventListener("change", update);
    };
  }, []);

  return (
    <section
      id="work"
      className="container section"
      aria-labelledby="work-title"
      style={{
        marginTop: "var(--section-spacing)",
        paddingTop: 24,
      }}
    >
      <div className="projects-heading">
        <h2
          id="work-title"
          className="section-title"
        >
          Selected{" "}
          <span className="accent-text">work.</span>
        </h2>

        <span className="section-label projects-count">
          {String(projects.length).padStart(2, "0")} projects
        </span>
      </div>

      <div className="projects-list">
        {projects.map((project, index) => (
          <ProjectRow
            key={project.id}
            project={project}
            index={index}
            mobile={mobile}
          />
        ))}
      </div>
    </section>
  );
}
