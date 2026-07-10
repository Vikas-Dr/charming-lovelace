import { Link } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import './Header.css';

export default function Header() {
  const { theme, toggleTheme } = useTheme();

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
        <div className="header__right">
          <nav className="header__nav" aria-label="Main navigation">
            <Link to="/" className="header__nav-link">Home</Link>
            <Link to="/compare" className="header__nav-link">⚔️ Compare</Link>
            <Link to="/auth" className="header__nav-link">Sign In</Link>
            <a
              href="https://vtu.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="header__nav-link"
            >
              VTU Official
            </a>
          </nav>
          <button
            type="button"
            className="header__theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>
  );
}
