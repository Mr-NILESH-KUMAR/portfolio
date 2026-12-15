import { useEffect, useRef, useState } from "react";
import { LuArrowUpRight, LuMenu, LuX } from "react-icons/lu";
import "../styles/layout.css";

const links = ["Home", "Work", "Skills", "Journey", "Contact"];

interface HeaderProps {
  resumeUrl?: string;
}

export default function Header({ resumeUrl }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [available, setAvailable] = useState<string[]>(["home"]);

  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > section[id]")
    );

    setAvailable(sections.map((section) => section.id));

    function updateActive() {
      const height = header.current?.offsetHeight ?? 0;

      const atBottom =
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 1;

      let current = "home";

      for (const section of sections) {
        if (
          atBottom ||
          section.getBoundingClientRect().top <= height + 2
        ) {
          current = section.id;
        }
      }

      setActive(current);
    }

    updateActive();

    window.addEventListener("scroll", updateActive);
    window.addEventListener("resize", updateActive);

    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document
        .querySelector<HTMLAnchorElement>("#main-nav a[href]")
        ?.focus();
    }
  }, [menuOpen]);

  return (
    <header
      ref={header}
      className="site-header"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setMenuOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="container navbar">

        <a
          className="logo"
          href="#home"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src={import.meta.env.BASE_URL + "images/n-logo.png"}
            alt="Nilesh Kumar home"
          />
        </a>

        <nav
          id="main-nav"
          aria-label="Main navigation"
          className={menuOpen ? "nav-links is-open" : "nav-links"}
        >
          {links.map((label) => {
            const id = label.toLowerCase();
            const enabled = available.includes(id);

            return (
              <a
                key={id}
                href={enabled ? "#" + id : undefined}
                aria-disabled={!enabled}
                aria-current={active === id ? "location" : undefined}
                onClick={enabled ? () => setMenuOpen(false) : undefined}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">

          {resumeUrl && (
            <a
              className="resume-link"
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Résumé
              <LuArrowUpRight aria-hidden="true" />
            </a>
          )}

          <button
            ref={menuButton}
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-controls="main-nav"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <LuX /> : <LuMenu />}
          </button>

        </div>
      </div>
    </header>
  );
}