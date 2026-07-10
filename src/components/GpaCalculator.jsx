import React, { useState } from 'react';
import './GpaCalculator.css';

export default function GpaCalculator() {
  const [activeTab, setActiveTab] = useState('converter');

  // Tab 1: SGPA to CGPA State
  const [semesters, setSemesters] = useState(
    Array.from({ length: 8 }, (_, i) => ({ sem: i + 1, sgpa: '', credits: 20 }))
  );

  // Tab 2: CGPA Planner State
  const [currentCgpa, setCurrentCgpa] = useState('');
  const [completedCredits, setCompletedCredits] = useState('');
  const [targetCgpa, setTargetCgpa] = useState('');
  const [remainingCredits, setRemainingCredits] = useState('');
  const [plannerResult, setPlannerResult] = useState(null);

  // Handlers for Tab 1
  const handleSemChange = (index, field, value) => {
    const updated = [...semesters];
    updated[index][field] = value === '' ? '' : parseFloat(value);
    setSemesters(updated);
  };

  const calculateCgpa = () => {
    let totalWeighted = 0;
    let totalCredits = 0;

    for (const sem of semesters) {
      if (sem.sgpa !== '' && sem.sgpa > 0) {
        const credits = parseFloat(sem.credits) || 0;
        const sgpa = parseFloat(sem.sgpa) || 0;
        totalWeighted += sgpa * credits;
        totalCredits += credits;
      }
    }

    if (totalCredits === 0) return '0.00';
    return (totalWeighted / totalCredits).toFixed(2);
  };

  const resetConverter = () => {
    setSemesters(Array.from({ length: 8 }, (_, i) => ({ sem: i + 1, sgpa: '', credits: 20 })));
  };

  // Handlers for Tab 2
  const handlePlannerSubmit = (e) => {
    e.preventDefault();
    const currCgpa = parseFloat(currentCgpa);
    const currCreds = parseFloat(completedCredits);
    const tarCgpa = parseFloat(targetCgpa);
    const remCreds = parseFloat(remainingCredits);

    if (isNaN(currCgpa) || isNaN(currCreds) || isNaN(tarCgpa) || isNaN(remCreds)) {
      setPlannerResult({ error: 'Please enter valid numerical values.' });
      return;
    }

    if (currCreds < 0 || remCreds <= 0 || currCgpa < 0 || currCgpa > 10 || tarCgpa < 0 || tarCgpa > 10) {
      setPlannerResult({ error: 'Please enter realistic credit and GPA ranges.' });
      return;
    }

    const totalCredits = currCreds + remCreds;
    const totalTargetGradePoints = tarCgpa * totalCredits;
    const currentGradePoints = currCgpa * currCreds;
    const requiredGradePoints = totalTargetGradePoints - currentGradePoints;
    const requiredSgpa = requiredGradePoints / remCreds;

    if (requiredSgpa > 10.0) {
      setPlannerResult({
        error: `Impossible Target! You would need an average SGPA of ${requiredSgpa.toFixed(2)} in your remaining semesters.`,
        value: requiredSgpa,
        isImpossible: true
      });
    } else if (requiredSgpa < 0) {
      setPlannerResult({
        message: 'Goal already achieved! You can maintain a 0.00 SGPA and still meet your target.',
        value: 0,
        isImpossible: false
      });
    } else {
      setPlannerResult({
        message: `Success Plan: You need to maintain an average SGPA of ${requiredSgpa.toFixed(2)} in the remaining semesters.`,
        value: requiredSgpa,
        isImpossible: false
      });
    }
  };

  const resetPlanner = () => {
    setCurrentCgpa('');
    setCompletedCredits('');
    setTargetCgpa('');
    setRemainingCredits('');
    setPlannerResult(null);
  };

  return (
    <article className="gpa-calculator card fade-in-up" aria-label="SGPA and CGPA Calculator Hub">
      <h2 className="gpa-calculator__title">GPA Calculation Suite</h2>
      <p className="gpa-calculator__subtitle">Calculate your cumulative CGPA or plan target SGPAs for remaining VTU semesters.</p>

      {/* Tabs */}
      <div className="gpa-calculator__tabs" role="tablist">
        <button
          className={`gpa-calculator__tab ${activeTab === 'converter' ? 'gpa-calculator__tab--active' : ''}`}
          role="tab"
          aria-selected={activeTab === 'converter'}
          onClick={() => setActiveTab('converter')}
        >
          SGPA to CGPA
        </button>
        <button
          className={`gpa-calculator__tab ${activeTab === 'planner' ? 'gpa-calculator__tab--active' : ''}`}
          role="tab"
          aria-selected={activeTab === 'planner'}
          onClick={() => setActiveTab('planner')}
        >
          CGPA Planner
        </button>
      </div>

      {/* Tab 1: Converter */}
      {activeTab === 'converter' && (
        <div className="gpa-calculator__content">
          <div className="gpa-calculator__grid">
            {semesters.map((sem, idx) => (
              <div key={sem.sem} className="gpa-calculator__field-row">
                <label htmlFor={`sgpa-sem-${sem.sem}`} className="gpa-calculator__field-label">
                  Sem {sem.sem}
                </label>
                <div className="gpa-calculator__inputs-group">
                  <input
                    id={`sgpa-sem-${sem.sem}`}
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    placeholder="SGPA"
                    className="gpa-calculator__input gpa-calculator__input--sgpa"
                    value={sem.sgpa}
                    onChange={(e) => handleSemChange(idx, 'sgpa', e.target.value)}
                  />
                  <input
                    type="number"
                    min="1"
                    max="30"
                    placeholder="Credits"
                    className="gpa-calculator__input gpa-calculator__input--credits"
                    value={sem.credits}
                    onChange={(e) => handleSemChange(idx, 'credits', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="gpa-calculator__footer">
            <button className="btn btn--outline" onClick={resetConverter}>Reset</button>
            <div className="gpa-calculator__result">
              <span className="gpa-calculator__result-label">Calculated CGPA</span>
              <span className="gpa-calculator__result-value">{calculateCgpa()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Planner */}
      {activeTab === 'planner' && (
        <div className="gpa-calculator__content">
          <form className="gpa-calculator__form" onSubmit={handlePlannerSubmit}>
            <div className="gpa-calculator__form-grid">
              <div className="gpa-calculator__form-field">
                <label htmlFor="current-cgpa">Current CGPA</label>
                <input
                  id="current-cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  placeholder="e.g. 7.50"
                  className="gpa-calculator__input"
                  value={currentCgpa}
                  onChange={(e) => setCurrentCgpa(e.target.value)}
                />
              </div>
              <div className="gpa-calculator__form-field">
                <label htmlFor="completed-credits">Completed Credits</label>
                <input
                  id="completed-credits"
                  type="number"
                  required
                  placeholder="e.g. 80"
                  className="gpa-calculator__input"
                  value={completedCredits}
                  onChange={(e) => setCompletedCredits(e.target.value)}
                />
              </div>
              <div className="gpa-calculator__form-field">
                <label htmlFor="target-cgpa">Target CGPA</label>
                <input
                  id="target-cgpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  required
                  placeholder="e.g. 8.00"
                  className="gpa-calculator__input"
                  value={targetCgpa}
                  onChange={(e) => setTargetCgpa(e.target.value)}
                />
              </div>
              <div className="gpa-calculator__form-field">
                <label htmlFor="remaining-credits">Remaining Credits</label>
                <input
                  id="remaining-credits"
                  type="number"
                  required
                  placeholder="e.g. 40"
                  className="gpa-calculator__input"
                  value={remainingCredits}
                  onChange={(e) => setRemainingCredits(e.target.value)}
                />
              </div>
            </div>

            <div className="gpa-calculator__form-actions">
              <button type="button" className="btn btn--outline" onClick={resetPlanner}>Reset</button>
              <button type="submit" className="btn btn--primary">Plan Target</button>
            </div>
          </form>

          {plannerResult && (
            <div className={`gpa-calculator__planner-output ${plannerResult.error ? 'gpa-calculator__planner-output--error' : 'gpa-calculator__planner-output--success'}`}>
              <p>{plannerResult.error || plannerResult.message}</p>
              {plannerResult.value !== undefined && !plannerResult.error && (
                <div className="gpa-calculator__target-badge">
                  Target SGPA: <strong>{plannerResult.value.toFixed(2)}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
