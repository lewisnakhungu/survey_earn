import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authStore, surveys } from '../store';
import { BottomNav } from './Dashboard';
import PaymentModal from '../components/PaymentModal';

export default function SurveyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = authStore.getUser();
  const [showPayment, setShowPayment] = useState(false);
  const [currentStep, setCurrentStep] = useState('intro'); // intro, q1, q2... result, success
  const [answers, setAnswers] = useState({});
  const [puzzleState, setPuzzleState] = useState({ selected: null, matched: [] });
  const [earnedReward, setEarnedReward] = useState(0);
  
  const survey = surveys.find(s => s.id === parseInt(id));
  const isCompleted = user?.completedTasks?.includes(survey?.id);

  if (!survey) return <div style={{ padding: 20 }}>Survey not found. <button onClick={() => navigate('/dashboard')}>Go back</button></div>;

  const isUnlocked = user?.unlockedTasks?.includes(survey.id) || !survey.locked;
  const isLockedByAccount = survey.locked && !user?.activated;

  function handleComplete() {
    if (!user) return;
    if (isCompleted) {
      navigate('/dashboard');
      return;
    }
    
    // Randomize reward between 600-700
    const reward = Math.floor(Math.random() * (700 - 600 + 1)) + 600;
    const currentDaily = user.dailyEarnings || 0;
    
    if (currentDaily >= 5000) { 
      alert('Daily earning cap reached for today.');
      navigate('/dashboard');
      return;
    }

    const newDaily = Math.min(5000, currentDaily + reward);
    const updatedCompletedTasks = [...(user.completedTasks || []), survey.id];

    const updatedUser = { 
      ...user, 
      balance: (user.balance || 0) + reward,
      totalEarned: (user.totalEarned || 0) + reward,
      dailyEarnings: newDaily,
      completedTasks: updatedCompletedTasks
    };
    
    authStore.setUser(updatedUser);
    
    // Save to users DB
    try {
      const usersDb = {
        save: (users) => localStorage.setItem('pais_users_db', JSON.stringify(users)),
        getAll: () => JSON.parse(localStorage.getItem('pais_users_db') || '[]')
      };
      const allUsers = usersDb.getAll();
      const idx = allUsers.findIndex(u => u.email === user.email);
      if (idx !== -1) {
        allUsers[idx] = updatedUser;
        usersDb.save(allUsers);
      }
    } catch (e) {}
    
    setCurrentStep('success');
    setEarnedReward(reward);
  }

  // Question Flow Logic
  const questions = survey.questions || [];
  const qIndex = typeof currentStep === 'number' ? currentStep : -1;
  const currentQuestion = questions[qIndex];

  function handleAnswer(ans) {
    setAnswers({ ...answers, [qIndex]: ans });
    if (qIndex < questions.length - 1) {
      setCurrentStep(qIndex + 1);
    } else {
      handleComplete();
    }
  }

  // Puzzle Logic
  const shapes = ['🔺', '🟦', '🟡', '⭐', '💎', '🍀'];
  const [puzzleCards, setPuzzleCards] = useState(() => {
    const doubled = [...shapes, ...shapes].sort(() => Math.random() - 0.5);
    return doubled.map((s, i) => ({ id: i, shape: s, flipped: false }));
  });

  function handleCardClick(card) {
    if (card.flipped || puzzleState.matched.includes(card.shape) || currentStep !== 'puzzle') return;
    
    const newCards = puzzleCards.map(c => c.id === card.id ? { ...c, flipped: true } : c);
    setPuzzleCards(newCards);

    if (puzzleState.selected) {
      if (puzzleState.selected.shape === card.shape) {
        setPuzzleState({ selected: null, matched: [...puzzleState.matched, card.shape] });
        if (puzzleState.matched.length + 1 === shapes.length) {
          setTimeout(handleComplete, 1000);
        }
      } else {
        setTimeout(() => {
          setPuzzleCards(puzzleCards.map(c => 
            (c.id === card.id || c.id === puzzleState.selected.id) ? { ...c, flipped: false } : c
          ));
          setPuzzleState({ selected: null, matched: puzzleState.matched });
        }, 800);
      }
    } else {
      setPuzzleState({ ...puzzleState, selected: card });
    }
  }

  return (
    <div className="survey-detail-page">
      <div className="survey-detail-banner">
        <button className="btn-back-nav" onClick={() => navigate('/dashboard')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <h1>{survey.title}</h1>
      </div>

      <div className="page-content" style={{ padding: '0 16px 120px' }}>
        {currentStep === 'intro' && (
          <div className="survey-detail-card" style={{ marginTop: 20 }}>
            <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 16 }}>{survey.icon}</div>
            <div className="survey-detail-meta">
              <span className="survey-detail-badge">💰 600-700 KSh Reward</span>
              <span className="survey-detail-badge yellow">⏱ {survey.time}</span>
              <span className="survey-detail-badge">{survey.type === 'puzzle' ? '🧩 Logical' : '📄 Survey'}</span>
            </div>
            <p className="survey-detail-desc" style={{ marginTop: 16 }}>
              {survey.type === 'puzzle' 
                ? `Complete the ${survey.subCategory.toLowerCase()} puzzle to earn a randomized reward between 600-700 KSh. Test your skills!` 
                : `Answer ${questions.length} simple questions about ${survey.subCategory.toLowerCase()} to earn your reward.`}
            </p>
            
            {isCompleted ? (
              <div className="survey-detail-locked-msg" style={{ background: 'var(--blue-light)', color: 'var(--blue-primary)', borderColor: 'var(--brand-blue)' }}>
                ✅ You have already completed this task. You cannot repeat it.
              </div>
            ) : isLockedByAccount ? (
               <div className="survey-detail-locked-msg">🔒 Please activate your account first.</div>
            ) : !isUnlocked ? (
               <div className="survey-detail-locked-msg" style={{ background: '#fff7ed', color: '#c2410c', borderColor: '#fdba74' }}>
                 📑 This task is locked. Pay 110-140 KSh to unlock and start.
               </div>
            ) : null}

            <button 
              className="btn-premium-auth" 
              disabled={isLockedByAccount || !isUnlocked || isCompleted}
              onClick={() => setCurrentStep(survey.type === 'puzzle' ? 'puzzle' : 0)}
              style={{ marginTop: 24 }}
            >
              {isCompleted ? 'Task Already Done' : isLockedByAccount ? 'Activate to Start' : !isUnlocked ? 'Task Locked' : 'Start Task Now →'}
            </button>
          </div>
        )}

        {qIndex >= 0 && (
          <div className="survey-question-card" style={{ marginTop: 30, background: 'white', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow)' }}>
             <div style={{ color: 'var(--blue-primary)', fontWeight: 700, fontSize: 13, marginBottom: 8 }}>QUESTION {qIndex + 1} OF {questions.length}</div>
             <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 24, color: 'var(--gray-900)' }}>{currentQuestion}</h2>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button className="btn-option" onClick={() => handleAnswer('yes')} style={{ padding: 18, borderRadius: 12, border: '2px solid var(--gray-100)', fontWeight: 700, fontSize: 16, textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}>
                  YES <span style={{ color: 'var(--blue-primary)' }}>✔</span>
                </button>
                <button className="btn-option" onClick={() => handleAnswer('no')} style={{ padding: 18, borderRadius: 12, border: '2px solid var(--gray-100)', fontWeight: 700, fontSize: 16, textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}>
                  NO <span style={{ color: 'var(--red)' }}>✖</span>
                </button>
             </div>
          </div>
        )}

        {currentStep === 'puzzle' && (
          <div className="puzzle-container" style={{ marginTop: 20 }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
               <h3 style={{ fontWeight: 800 }}>Shape Matching Puzzle</h3>
               <p style={{ fontSize: 12, color: 'var(--gray-500)' }}>Match all the shapes to complete the task</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
               {puzzleCards.map(card => (
                 <div 
                   key={card.id} 
                   onClick={() => handleCardClick(card)}
                   style={{ 
                     height: 80, 
                     background: card.flipped || puzzleState.matched.includes(card.shape) ? 'white' : 'var(--blue-primary)',
                     borderRadius: 12,
                     display: 'flex',
                     alignItems: 'center',
                     justifyContent: 'center',
                     fontSize: 32,
                     cursor: 'pointer',
                     boxShadow: 'var(--shadow-sm)',
                     transition: 'all 0.3s'
                   }}
                 >
                    {(card.flipped || puzzleState.matched.includes(card.shape)) ? card.shape : ''}
                 </div>
               ))}
            </div>
          </div>
        )}

        {currentStep === 'success' && (
          <div className="reward-modal-overlay">
             <div className="reward-modal-card animate-fade-in">
               <div className="reward-confetti">🎉</div>
               <h2 className="reward-title">Task Completed!</h2>
               <div className="reward-amount-box">
                 <span className="reward-currency">KSh</span>
                 <span className="reward-value">+{earnedReward}</span>
               </div>
               <p className="reward-desc">Awesome job! Your reward has been securely added to your wallet balance.</p>
               <button className="btn-reward-collect" onClick={() => navigate('/dashboard')}>
                 Collect & Continue →
               </button>
             </div>
          </div>
        )}
      </div>
      <BottomNav active="home" />
    </div>
  );
}
