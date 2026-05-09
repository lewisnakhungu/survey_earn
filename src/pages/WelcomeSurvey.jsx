import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authStore, usersDb, welcomeQuestions } from '../store';

export default function WelcomeSurvey() {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});

  const q = welcomeQuestions[step];
  const total = welcomeQuestions.length;
  const progress = ((step + 1) / total) * 100;

  function toggleAnswer(option) {
    if (q.type === 'single') {
      setAnswers(a => ({ ...a, [q.id]: [option] }));
    } else {
      const current = answers[q.id] || [];
      if (current.includes(option)) {
        setAnswers(a => ({ ...a, [q.id]: current.filter(x => x !== option) }));
      } else {
        setAnswers(a => ({ ...a, [q.id]: [...current, option] }));
      }
    }
  }

  function isSelected(option) {
    return (answers[q.id] || []).includes(option);
  }

  function canProceed() {
    return (answers[q.id] || []).length > 0;
  }

  async function handleNext() {
    if (step < total - 1) {
      setStep(s => s + 1);
    } else {
      // Complete survey
      const updated = { ...user, surveyDone: true };
      // Update in DB
      const users = usersDb.getAll();
      const idx = users.findIndex(u => u.email === user.email);
      if (idx !== -1) { users[idx] = updated; usersDb.save(users); }
      authStore.setUser(updated);
      navigate('/activate');
    }
  }

  const isLast = step === total - 1;

  return (
    <div className="welcome-survey-page">
      <div className="welcome-survey-header">
        <h1>Welcome Survey 👋</h1>
        <p>Help us personalize your survey experience</p>
        <div className="survey-stepper">
          {welcomeQuestions.map((_, i) => (
            <div 
              key={i} 
              className={`step-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
              onClick={() => { if (i < step) setStep(i); }}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
      <div className="welcome-survey-body">
        <div className="question-header">
          <span className="question-number">Question {step + 1} of {total}</span>
          <span className="question-type">{q.type === 'multiple' ? '(Select all that apply)' : '(Choose one)'}</span>
        </div>
        <p className="question-text">{q.question}</p>
        <div className="option-list">
          {q.options.map(opt => (
            <div
              key={opt}
              className={`option-item ${isSelected(opt) ? 'selected' : ''}`}
              onClick={() => toggleAnswer(opt)}
            >
              {q.type === 'single' ? (
                <div className="option-radio">
                  {isSelected(opt) && <div className="option-radio-inner" />}
                </div>
              ) : (
                <div className="option-check">
                  {isSelected(opt) && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
              )}
              <span className="option-text">{opt}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="welcome-survey-footer" style={{ paddingBottom: '100px' }}>
        {step > 0 && (
          <button className="btn-back" onClick={() => setStep(s => s - 1)}>← Back</button>
        )}
        <button
          className="btn-next"
          onClick={handleNext}
          disabled={!canProceed()}
        >
          {isLast ? '🎉 Claim 1,000 KSh Bonus ✓' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
