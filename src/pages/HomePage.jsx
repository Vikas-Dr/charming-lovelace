import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import ResultHistoryTracker from '../components/ResultHistoryTracker';
import ResultComparer from '../components/ResultComparer';
import GpaCalculator from '../components/GpaCalculator';
import { useResultData } from '../hooks/useResultData';
import './HomePage.css';

const INFO_CARDS = [
  {
    icon: '⚡',
    title: 'Instant Results',
    description: 'Get your VTU results in seconds. No waiting, no CAPTCHA, no frustration.',
  },
  {
    icon: '📱',
    title: 'Mobile Friendly',
    description: 'Works perfectly on your phone. Check results anytime, anywhere.',
  },
  {
    icon: '🎓',
    title: 'All Semesters',
    description: 'View results for all 8 semesters. Supports all VTU branches and schemes.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { loading, cycles, cyclesLoading, cyclesError } = useResultData();

  const handleSearch = ({ usn, semester, cycle }) => {
    // Navigate to result page with USN, semester, and cycle as query params
    window.location.href = `/result?usn=${encodeURIComponent(usn)}&sem=${encodeURIComponent(semester)}&cycle=${encodeURIComponent(cycle)}`;
  };

  return (
    <div className="home-page">
      {/* Background ambient glows */}
      <div className="home-page__glow home-page__glow--1" aria-hidden="true" />
      <div className="home-page__glow home-page__glow--2" aria-hidden="true" />

      {/* Hero Section */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="container hero__grid">
          {/* Left Column: Form and titles */}
          <div className="hero__left">
            <div className="hero__badge fade-in">
              <span className="hero__badge-dot" />
              VTU — Visvesvaraya Technological University
            </div>

            <h1 id="hero-heading" className="hero__title fade-in-up">
              Check Your <span className="gradient-text">VTU Results</span>
              <br />Instantly
            </h1>

            <p className="hero__subtitle fade-in-up">
              Fast, clean, and mobile-friendly. Enter your USN to get
              subject-wise marks, SGPA, and CGPA calculations with interactive graphs.
            </p>

            <div className="hero__search fade-in-up">
              <SearchBar
                onSearch={handleSearch}
                loading={loading}
                cycles={cycles}
                cyclesLoading={cyclesLoading}
                cyclesError={cyclesError}
              />
            </div>
          </div>

          {/* Right Column: Signature Interactive Preview Widget */}
          <div className="hero__right">
            <div className="hero__preview-widget fade-in-up card">
              <div className="preview-widget__header">
                <div className="preview-widget__avatar">RK</div>
                <div className="preview-widget__meta">
                  <h3 className="preview-widget__name">RAHUL KUMAR</h3>
                  <span className="preview-widget__usn mono">1MS22CS001</span>
                </div>
                <span className="preview-widget__status badge badge-pass">PASS</span>
              </div>
              
              <div className="preview-widget__stats">
                <div className="preview-widget__stat-box">
                  <span className="preview-widget__stat-label">SGPA</span>
                  <strong className="preview-widget__stat-val text-accent">8.64</strong>
                </div>
                <div className="preview-widget__stat-box">
                  <span className="preview-widget__stat-label">PERCENTAGE</span>
                  <strong className="preview-widget__stat-val text-primary">78.9%</strong>
                </div>
                <div className="preview-widget__stat-box">
                  <span className="preview-widget__stat-label">DIVISION</span>
                  <strong className="preview-widget__stat-val text-gold">FCD</strong>
                </div>
              </div>

              <div className="preview-widget__subjects">
                <div className="preview-widget__subject">
                  <div className="preview-widget__subject-row">
                    <div className="preview-widget__subject-info">
                      <span className="preview-widget__sub-code mono">18CS53</span>
                      <span className="preview-widget__sub-name">Database Systems</span>
                    </div>
                    <div className="preview-widget__sub-grade">
                      <span className="grade-pill grade-pill--o">O</span>
                      <span className="preview-widget__sub-marks">91/100</span>
                    </div>
                  </div>
                  <div className="preview-widget__progress-bar">
                    <div className="preview-widget__progress-fill preview-widget__progress-fill--o" style={{ width: '91%' }} />
                  </div>
                </div>
                <div className="preview-widget__subject">
                  <div className="preview-widget__subject-row">
                    <div className="preview-widget__subject-info">
                      <span className="preview-widget__sub-code mono">18CS52</span>
                      <span className="preview-widget__sub-name">Computer Networks</span>
                    </div>
                    <div className="preview-widget__sub-grade">
                      <span className="grade-pill grade-pill--ap">A+</span>
                      <span className="preview-widget__sub-marks">88/100</span>
                    </div>
                  </div>
                  <div className="preview-widget__progress-bar">
                    <div className="preview-widget__progress-fill preview-widget__progress-fill--ap" style={{ width: '88%' }} />
                  </div>
                </div>
              </div>

              {/* Indicator/eyebrow tag */}
              <div className="preview-widget__tag">
                <span className="preview-widget__tag-dot" />
                Live Result Visualizer Demo
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Analytics & History Section */}
      <section className="analytics-section" aria-label="Lookup history and student comparisons">
        <div className="container">
          <div className="analytics-section__grid">
            <ResultHistoryTracker />
            <ResultComparer />
          </div>
          <div className="analytics-section__calculator" style={{ marginTop: '2rem' }}>
            <GpaCalculator />
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="info-cards" aria-label="Features">
        <div className="container">
          <div className="info-cards__grid">
            {INFO_CARDS.map((card) => (
              <article key={card.title} className="info-card card fade-in-up">
                <div className="info-card__icon" aria-hidden="true">{card.icon}</div>
                <h3 className="info-card__title">{card.title}</h3>
                <p className="info-card__description">{card.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* VTU Info Section */}
      <section className="vtu-info" aria-labelledby="vtu-info-heading">
        <div className="container">
          <div className="vtu-info__content card">
            <div className="vtu-info__text">
              <h2 id="vtu-info-heading" className="vtu-info__title">
                About VTU Results
              </h2>
              <p>
                Visvesvaraya Technological University (VTU) is one of India's largest technical universities,
                affiliated with over 200 engineering colleges across Karnataka. Results are published
                at <a href="https://results.vtu.ac.in" target="_blank" rel="noopener noreferrer">results.vtu.ac.in</a>{' '}
                after semester-end examinations.
              </p>
              <div className="vtu-info__stats">
                <div className="vtu-info__stat">
                  <strong>200+</strong>
                  <span>Affiliated Colleges</span>
                </div>
                <div className="vtu-info__stat">
                  <strong>40+</strong>
                  <span>Engineering Branches</span>
                </div>
                <div className="vtu-info__stat">
                  <strong>8</strong>
                  <span>Semesters</span>
                </div>
              </div>
            </div>
            <div className="vtu-info__disclaimer">
              <p>
                <strong>⚠️ Disclaimer:</strong> This is an unofficial tool. Data is sourced through
                the VTU results portal. Always cross-verify with the official portal at{' '}
                <a href="https://results.vtu.ac.in" target="_blank" rel="noopener noreferrer">
                  results.vtu.ac.in
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
