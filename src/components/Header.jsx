import { Link } from 'react-router-dom';
import './Header.css';

export default function Header() {
  return (
    <header className="header glass" role="banner">
      <div className="container header__inner">
        <Link to="/" className="header__logo" aria-label="Result Dekho VTU Home">
          <div className="header__logo-icon" aria-hidden="true">📊</div>
          <div className="header__logo-text">
            <span className="header__title gradient-text">Result Dekho</span>
            <span className="header__subtitle">VTU</span>
          </div>
        </Link>
        <nav className="header__nav" aria-label="Main navigation">
          <Link to="/" className="header__nav-link">Home</Link>
          <a
            href="https://vtu.ac.in"
            target="_blank"
            rel="noopener noreferrer"
            className="header__nav-link"
          >
            VTU Official
          </a>
        </nav>
      </div>
    </header>
  );
}
