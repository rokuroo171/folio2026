import '../styles/footer.css';

const EMAIL = 'mrakkakhairilzwar@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/m-rakka/';

export function Footer() {
  return (
    <footer className="footer" id="reach-me" aria-label="contact" tabIndex={-1}>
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
