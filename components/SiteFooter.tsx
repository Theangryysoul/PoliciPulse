import { Coffee, Github, Instagram, Linkedin } from "lucide-react";
import styles from "./SiteFooter.module.css";

const links = [
  { label: "Instagram", href: "https://www.instagram.com/get.up.jerry/", icon: Instagram },
  { label: "GitHub", href: "https://github.com/theangryysoul", icon: Github },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/theangryysoul/", icon: Linkedin },
  { label: "Buy Me a Coffee", href: "https://buymeacoffee.com/theangryysoul", icon: Coffee },
];

type SiteFooterProps = {
  variant?: "public" | "workspace";
  className?: string;
};

export default function SiteFooter({ variant = "workspace", className = "" }: SiteFooterProps) {
  return (
    <footer className={`${styles.footer} ${styles[variant]} ${className}`} role="contentinfo" aria-label="Site footer">
      <span className={styles.copyright}>© 2026 PoliciPulse</span>
      <span className={styles.credit}>Made with <span role="img" aria-label="love">❤️</span> by <strong>Jerry</strong></span>
      <nav className={styles.links} aria-label="Social and support links">
        {links.map(({ label, href, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer">
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}
