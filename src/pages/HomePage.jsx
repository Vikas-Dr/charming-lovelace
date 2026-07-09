import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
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
  const { loading, fetchResult } = useResultData();

  const handleSearch = async ({ usn, semester }) => {
    // Navigate to result page with USN and semester as query params
    navigate(`/result?usn=${encodeURIComponent(usn)}&sem=${encodeURIComponent(semester)}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__bg-glow" aria-hidden="true" />
        <div className="container hero__content">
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
            subject-wise marks, SGPA, and CGPA — no CAPTCHA needed.
          </p>

          <div className="hero__search fade-in-up">
            <SearchBar onSearch={handleSearch} loading={loading} />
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
