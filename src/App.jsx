import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { authStore } from './store';
import Layout from './components/Layout';
import FloatingFeed from './components/FloatingFeed';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import WelcomeSurvey from './pages/WelcomeSurvey';
import ActivationPage from './pages/ActivationPage';
import Dashboard from './pages/Dashboard';
import WalletPage from './pages/WalletPage';
import ReferPage from './pages/ReferPage';
import ProfilePage from './pages/ProfilePage';
import SurveyDetail from './pages/SurveyDetail';

// Redirect logged-out users to /login
function PrivateRoute({ children }) {
  const user = authStore.getUser();
  return user ? children : <Navigate to="/login" replace />;
}

// Guard for pages that also require activation
function ActivatedRoute({ children }) {
  const user = authStore.getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.surveyDone) return <Navigate to="/welcome-survey" replace />;
  if (!user.activated) return <Navigate to="/activate" replace />;
  return children;
}

// Redirect logged-in users to the right page
function PublicRoute({ children }) {
  const user = authStore.getUser();
  if (user) {
    if (!user.surveyDone) return <Navigate to="/welcome-survey" replace />;
    if (!user.activated) return <Navigate to="/activate" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <FloatingFeed />
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/welcome-survey" element={<PrivateRoute><WelcomeSurvey /></PrivateRoute>} />
          <Route path="/activate" element={<PrivateRoute><ActivationPage /></PrivateRoute>} />
          <Route path="/dashboard" element={<ActivatedRoute><Layout active="home"><Dashboard /></Layout></ActivatedRoute>} />
          <Route path="/tasks" element={<ActivatedRoute><Layout active="tasks"><Dashboard isTasksOnly={true} /></Layout></ActivatedRoute>} />
          <Route path="/wallet" element={<ActivatedRoute><Layout active="wallet"><WalletPage /></Layout></ActivatedRoute>} />
          <Route path="/refer" element={<ActivatedRoute><Layout active="refer"><ReferPage /></Layout></ActivatedRoute>} />
          <Route path="/profile" element={<ActivatedRoute><Layout active="profile"><ProfilePage /></Layout></ActivatedRoute>} />
          <Route path="/survey/:id" element={<ActivatedRoute><Layout active="home"><SurveyDetail /></Layout></ActivatedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
