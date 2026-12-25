import { DONATE_LABEL, DONATE_URL } from "@/lib/support";

export function LandingFooter() {
  return (
    <footer>
      <div className="wrap">
        <a className="logo" href="#top">formlq</a>
        <div className="links">
          <a href="#tests">Тести</a>
          <a href="#board">Дошка</a>
          <a href="#teachers">Викладачам</a>
          <a href="#faq">Питання</a>
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer">
            {DONATE_LABEL}
          </a>
        </div>
        <span>© 2026 formlq</span>
      </div>
    </footer>
  );
}
