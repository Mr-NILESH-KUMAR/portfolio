import { useEffect, useRef, useState } from "react";
import { LuCheck, LuCopy, LuMail } from "react-icons/lu";
import { profile } from "../data/profile";
import "../styles/layout.css";

const email = profile.contact.primaryEmail;

export default function EmailDock() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);

      setCopied(true);
      window.clearTimeout(timer.current);

      timer.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
      window.prompt("Copy the email address below", email);
    }
  }

  return (
    <aside className="email-dock" aria-label="Email contact">

      <a
        className="email-link"
        href={`mailto:${email}`}
        aria-label={`Email ${email}`}
      >
        <LuMail aria-hidden="true" />
        <span className="email-address">{email}</span>
      </a>

      <button
        type="button"
        className="copy-button"
        aria-label="Copy email address"
        onClick={copyEmail}
      >
        {copied ? <LuCheck /> : <LuCopy />}
      </button>

      <span className="copy-status" role="status">
        {copied ? "Email copied" : ""}
      </span>

    </aside>
  );
}