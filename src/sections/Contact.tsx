import { FaGithub, FaLinkedin } from "react-icons/fa";
import { LuArrowUp, LuArrowUpRight, LuMail } from "react-icons/lu";
import { SiCodeforces } from "react-icons/si";
import PixelFlight from "../components/PixelFlight";
import { profile } from "../data/profile";
import "../styles/contact.css";

const { contact, socials } = profile;

const emails = [
  contact.primaryEmail,
  contact.secondaryEmail,
];

const links = [
  { name: "GitHub", url: socials.github, Icon: FaGithub },
  { name: "LinkedIn", url: socials.linkedin, Icon: FaLinkedin },
  { name: "Codeforces", url: socials.codeforces, Icon: SiCodeforces },
];

export default function Contact() {
  return (
    <section
      id="contact"
      className="container contact-section"
      aria-labelledby="contact-title"
    >
      <div className="contact-content">
        <div>
          <p className="section-label contact-label">
            Get in touch
          </p>

          <h2 id="contact-title" className="section-title">
            Let’s <span className="accent-text">connect.</span>
          </h2>

          <p className="contact-intro">
            Have a project in mind or a question about my work?
            Send me a message.
          </p>

          {emails.map((email) => (
            <a
              key={email}
              className="contact-email"
              href={`mailto:${email}`}
            >
              <LuMail aria-hidden="true" />
              <span>{email}</span>
              <LuArrowUpRight aria-hidden="true" />
            </a>
          ))}

          <nav
            className="contact-socials"
            aria-label="Social profiles"
          >
            {links.map(({ name, url, Icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon aria-hidden="true" />
                {name}
                <LuArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <PixelFlight />
      </div>

      <footer className="contact-footer">
        <span>
          © {new Date().getFullYear()} {profile.firstName} {profile.lastName}
        </span>

        <a href="#home">
          Back to top
          <LuArrowUp aria-hidden="true" />
        </a>
      </footer>
    </section>
  );
}