import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import Landing from './pages/Landing';
import Projects from './pages/Projects';
import Chat from './pages/Chat';
import Settings from './pages/Settings';
import Auth from './pages/Auth';
import EmailVerification from './pages/EmailVerification';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white">
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/email-verification" element={<EmailVerification />} />
            <Route path="/" element={
              <>
                <Navigation />
                <main>
                  <Landing />
                </main>
              </>
            } />
            <Route path="/projects" element={
              <ProtectedRoute>
                <Navigation />
                <main>
                  <Projects />
                </main>
              </ProtectedRoute>
            } />
            <Route path="/chat" element={
              <>
                <Navigation />
                <main>
                  <Chat />
                </main>
              </>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Navigation />
                <main>
                  <Settings />
                </main>
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
