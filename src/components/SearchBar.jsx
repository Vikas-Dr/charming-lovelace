import { useState } from 'react';
import { validateUSN } from '../services/vtuApi';
import './SearchBar.css';

const SEMESTERS = [
  { value: '1', label: '1st Semester' },
  { value: '2', label: '2nd Semester' },
  { value: '3', label: '3rd Semester' },
  { value: '4', label: '4th Semester' },
  { value: '5', label: '5th Semester' },
  { value: '6', label: '6th Semester' },
  { value: '7', label: '7th Semester' },
  { value: '8', label: '8th Semester' },
];

export default function SearchBar({ onSearch, loading }) {
  const [usn, setUsn] = useState('');
  const [semester, setSemester] = useState('');
  const [usnError, setUsnError] = useState('');

  const handleUsnChange = (e) => {
    const val = e.target.value.toUpperCase();
    setUsn(val);
    if (usnError && val) setUsnError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate USN
    try {
      validateUSN(usn);
    } catch (err) {
      setUsnError(err.message);
      return;
    }

    if (!semester) return;

    onSearch({ usn: usn.trim().toUpperCase(), semester });
  };

  const isFormValid = usn.trim().length > 0 && semester && !usnError;

  return (
    <form
      className="search-bar card"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Result search form"
    >
      <div className="search-bar__fields">
        <div className="search-bar__field">
          <label htmlFor="usn-input" className="search-bar__label">
            University Seat Number (USN)
          </label>
          <input
            id="usn-input"
            type="text"
            className="input mono"
            placeholder="e.g. 1VT22CS001"
            value={usn}
            onChange={handleUsnChange}
            maxLength={10}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-required="true"
            aria-describedby={usnError ? 'usn-error' : 'usn-hint'}
            aria-invalid={!!usnError}
          />
          {usnError ? (
            <p id="usn-error" className="search-bar__error" role="alert">{usnError}</p>
          ) : (
            <p id="usn-hint" className="search-bar__hint">Format: 1VT22CS001</p>
          )}
        </div>

        <div className="search-bar__field">
          <label htmlFor="semester-select" className="search-bar__label">
            Semester
          </label>
          <select
            id="semester-select"
            className="input"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            aria-required="true"
          >
            <option value="" disabled>Select Semester</option>
            {SEMESTERS.map((sem) => (
              <option key={sem.value} value={sem.value}>
                {sem.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        id="get-result-btn"
        type="submit"
        className="btn btn-primary search-bar__submit"
        disabled={!isFormValid || loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" style={{ width: '1.2rem', height: '1.2rem', borderWidth: '2px' }} />
            Fetching...
          </>
        ) : (
          <>
            🔍 Get Result
          </>
        )}
      </button>
    </form>
  );
}
