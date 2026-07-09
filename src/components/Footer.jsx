import './Footer.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <span className="footer__logo gradient-text">Result Dekho VTU</span>
            <p className="footer__tagline">
              Fast, clean results for VTU students across Karnataka.
            </p>
          </div>

          <div className="footer__links">
            <div className="footer__links-group">
              <h3 className="footer__links-heading">VTU</h3>
              <ul>
                <li><a href="https://vtu.ac.in" target="_blank" rel="noopener noreferrer">Official Website</a></li>
                <li><a href="https://results.vtu.ac.in" target="_blank" rel="noopener noreferrer">Official Results</a></li>
                <li><a href="https://vtu.ac.in/en/academics/" target="_blank" rel="noopener noreferrer">Academics</a></li>
              </ul>
            </div>
            <div className="footer__links-group">
              <h3 className="footer__links-heading">Project</h3>
              <ul>
                <li><a href="https://github.com/your-username/result-dekho-vtu" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                <li><a href="https://github.com/your-username/result-dekho-vtu/issues" target="_blank" rel="noopener noreferrer">Report Issue</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {year} Result Dekho VTU. Open-source, made for students.
          </p>
          <p className="footer__disclaimer">
            ⚠️ This is an unofficial portal. Always verify results on{' '}
            <a href="https://results.vtu.ac.in" target="_blank" rel="noopener noreferrer">
              results.vtu.ac.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
