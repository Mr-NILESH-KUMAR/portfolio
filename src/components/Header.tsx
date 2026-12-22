import { useEffect, useRef, useState } from "react";
import { LuArrowUpRight, LuMenu, LuMoon, LuSun, LuX } from "react-icons/lu";
import EmailDock from "./EmailDock";
import { useTheme } from "../theme";
import "../styles/layout.css";

const links = ["Home", "Work", "Skills", "Journey", "Contact"];

function ThemeToggle() {
  const { light, toggle } = useTheme();
  const label = light ? "Switch to dark mode" : "Switch to light mode";

  return (
    <button type="button" className="theme-toggle" onClick={toggle}
      aria-label={label} title={label}>
      {light ? <LuMoon aria-hidden="true" /> : <LuSun aria-hidden="true" />}
    </button>
  );
}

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
  const nav = document.getElementById("main-nav")!;
  const anchors = nav.querySelectorAll("a");

  const items = links.flatMap((label, index) => {
    const section = document.getElementById(label.toLowerCase());

    return section ? [{ section, link: anchors[index] }] : [];
  });

  setAvailable(items.map(({ section }) => section.id));

  let stops: { id: string; x: number; y: number }[] = [];

  function updateActive() {
    if (!stops.length) return;

    const y = window.scrollY;
    let i = 0;

    while (i + 1 < stops.length && stops[i + 1].y <= y + 1) {
      i++;
    }

    const from = stops[i];
    const to = stops[i + 1] ?? from;

    const distance = Math.max(1, to.y - from.y);
    const progress = Math.min(1, Math.max(0, (y - from.y) / distance));

    const x = from.x + (to.x - from.x) * progress;

    nav.style.setProperty("--dot-x", x + "px");
    setActive(from.id);
  }

  function measure() {
    const height = header.current?.offsetHeight ?? 0;
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const left = nav.getBoundingClientRect().left;

    stops = items.map(({ section, link }) => {
      const rect = link.getBoundingClientRect();
      const top = section.getBoundingClientRect().top + window.scrollY;

      return {
        id: section.id,
        x: rect.left + rect.width / 2 - left,
        y: Math.min(top - height, maxY),
      };
    });

    updateActive();
  }

  measure();

  const observer = new ResizeObserver(measure);
  observer.observe(nav);

  items.forEach(({ section }) => observer.observe(section));

  window.addEventListener("scroll", updateActive, { passive: true });
  window.addEventListener("resize", measure);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", updateActive);
    window.removeEventListener("resize", measure);
  };
}, []);

  useEffect(() => {
    if (!menuOpen) return;

    document.querySelector<HTMLAnchorElement>("#main-nav a[href]")?.focus();
    const mobile = window.matchMedia("(max-width: 768px)");
    const closeMenu = () => setMenuOpen(false);
    mobile.addEventListener("change", closeMenu);
    return () => mobile.removeEventListener("change", closeMenu);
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
            src={import.meta.env.BASE_URL + "images/n-logo.webp"}
            width={264}
            height={132}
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

        <div className="header-actions" data-compact={active !== "home" && active !== "contact"}>
          <EmailDock />
          <ThemeToggle />

          {resumeUrl && (
            <a
              className="resume-link"
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume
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
