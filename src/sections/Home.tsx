import { FaGithub, FaLinkedin } from "react-icons/fa";
import { LuArrowDown, LuArrowUpRight } from "react-icons/lu";
import IdentityDecoded from "../components/IdentityDecoded";
import { profile } from "../data/profile";
import "../styles/home.css";

interface HomeProps {
  workAvailable?: boolean;
}

export default function Home({ workAvailable = false }: HomeProps) {
  const {
    firstName,
    lastName,
    introduction,
    education,
    socials,
    codingStats,
  } = profile;

  const workLink = workAvailable
    ? "#work"
    : `${socials.github}?tab=repositories`;

  return (
    <section
      id="home"
      className="container"
      aria-labelledby="home-title"
    >
      <div className="home-content">
        <div className="home-intro">
          <p className="section-label home-label">
            {education.degree} CSE / {education.shortName} /{" "}
            {education.graduationYear}
          </p>

          <h1 id="home-title" className="home-name">
            {firstName}{" "}
            <span className="accent-text">{lastName}</span>
          </h1>

          <p className="home-description">
            {introduction}
          </p>

          <div className="home-actions">
            <a className="work-link" href={workLink}>
              Explore work

              {workAvailable ? (
                <LuArrowDown aria-hidden="true" />
              ) : (
                <LuArrowUpRight aria-hidden="true" />
              )}
            </a>

            <a
              className="social-link"
              href={socials.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              <FaGithub aria-hidden="true" />
            </a>

            <a
              className="social-link"
              href={socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              <FaLinkedin aria-hidden="true" />
            </a>
          </div>
        </div>

        <IdentityDecoded alt={`${firstName} ${lastName}`} />
      </div>

      <dl className="home-stats">
        <div>
          <dt>Problems solved</dt>
          <dd>{codingStats.problemsSolved}</dd>
        </div>

        <div>
          <dt>Codeforces peak</dt>
          <dd>{codingStats.peakRating}</dd>
        </div>

        <div>
          <dt>CGPA</dt>
          <dd>{education.cgpa}</dd>
        </div>
      </dl>
    </section>
  );
}