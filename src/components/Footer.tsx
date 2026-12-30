import '../styles/footer.css';
import { EMAIL, LINKEDIN } from '../lib/siteFacts';

export function Footer({ dark = true }: { dark?: boolean }) {
  return (
    <footer
      className={`footer ${dark ? 'theme-dark' : 'theme-paper'}`}
      id="reach-me"
      aria-label="contact"
      tabIndex={-1}
    >
      <p className="footer__note">i am available for work</p>
      <nav className="footer__links" aria-label="reach me">
        <a className="footer__link" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <a className="footer__link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">
          linkedin
        </a>
      </nav>
    </footer>
  );
}
