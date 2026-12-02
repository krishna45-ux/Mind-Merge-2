/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence } from 'motion/react';
import { AppContextProvider, useAppContext } from './context/AppContext';
import { Home, Upload, Eye, GraduationCap, AlertTriangle } from 'lucide-react';

// Error Boundary & Suspense loader
import ErrorBoundary from './components/ErrorBoundary';
import ScreenLoader from './components/ScreenLoader';

import LandingPage from './components/LandingPage';
const TeacherDashboard = lazy(() => import('./components/TeacherDashboard'));
const TeacherReview = lazy(() => import('./components/TeacherReview'));
const StudentHub = lazy(() => import('./components/StudentHub'));
const NotFoundPage = lazy(() => import('./components/NotFoundPage'));

type AppStage = 'landing' | 'teacher-upload' | 'teacher-review' | 'student-view' | '404';

function AppContent() {
  const { user, profile, loading, logout } = useAppContext();

  // Restore previous stage only for the active browser tab session
  const [currentStage, setCurrentStage] = useState<AppStage>(() => {
    try {
      const saved = sessionStorage.getItem('mindmerge_app_stage');
      if (saved && ['landing', 'teacher-upload', 'teacher-review', 'student-view', '404'].includes(saved)) {
        return saved as AppStage;
      }
    } catch {}
    return 'landing';
  });

  const [devStageOverride, setDevStageOverride] = useState(false);
  const [prevUserId, setPrevUserId] = useState<string | null>(() => (user && profile ? user.id : null));

  const setStageAndPersist = (stage: AppStage) => {
    setCurrentStage(stage);
    try {
      sessionStorage.setItem('mindmerge_app_stage', stage);
    } catch {}
  };

  useEffect(() => {
    if (loading) return;
    const currentId = user?.id || null;
    if (currentId && profile && currentId !== prevUserId) {
      setPrevUserId(currentId);
      setDevStageOverride(false);
      setStageAndPersist(profile.role === 'teacher' ? 'teacher-upload' : 'student-view');
    } else if (!currentId) {
      if (prevUserId !== null) {
        setPrevUserId(null);
      }
      if (!devStageOverride && currentStage !== 'landing' && currentStage !== '404') {
        setStageAndPersist('landing');
      }
    }
  }, [user, profile, loading, prevUserId, devStageOverride, currentStage]);

  const handleLogout = async () => {
    setDevStageOverride(false);
    await logout();
    setStageAndPersist('landing');
  };

  const stages: { key: AppStage; label: string; icon: React.ReactNode }[] = [
    { key: 'landing', label: 'Home', icon: <Home className="w-3.5 h-3.5" /> },
    { key: 'teacher-upload', label: 'Upload', icon: <Upload className="w-3.5 h-3.5" /> },
    { key: 'teacher-review', label: 'Review', icon: <Eye className="w-3.5 h-3.5" /> },
    { key: 'student-view', label: 'Student', icon: <GraduationCap className="w-3.5 h-3.5" /> },
    { key: '404', label: '404 Demo', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="page-shell min-h-screen">
      <Suspense fallback={<ScreenLoader message="Loading Workspace..." submessage="Preparing notes, models, and study aids" />}>
        <AnimatePresence mode="wait">
          {currentStage === 'landing' && (
            <ErrorBoundary key="landing">
              <LandingPage
                onSelectRole={(role) => setStageAndPersist(role === 'teacher' ? 'teacher-upload' : 'student-view')}
              />
            </ErrorBoundary>
          )}
          {currentStage === 'teacher-upload' && (
            <ErrorBoundary key="teacher-upload">
              <TeacherDashboard
                onGenerate={() => setStageAndPersist('teacher-review')}
                onPublishDirectly={() => setStageAndPersist('student-view')}
                onLogout={handleLogout}
              />
            </ErrorBoundary>
          )}
          {currentStage === 'teacher-review' && (
            <ErrorBoundary key="teacher-review">
              <TeacherReview
                onPublish={() => setStageAndPersist('student-view')}
                onBack={() => setStageAndPersist('teacher-upload')}
              />
            </ErrorBoundary>
          )}
          {currentStage === 'student-view' && (
            <ErrorBoundary key="student-view">
              <StudentHub
                onLogout={handleLogout}
              />
            </ErrorBoundary>
          )}
          {currentStage === '404' && (
            <ErrorBoundary key="404">
              <NotFoundPage
                onBackToHome={() => setStageAndPersist('landing')}
              />
            </ErrorBoundary>
          )}
        </AnimatePresence>
      </Suspense>

      {/* Development-only Navigation — hidden in production builds */}
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 right-4 flex gap-1 z-50 bg-white/90 backdrop-blur-md p-1.5 rounded-full shadow-xl border border-[#EDE4D8]">
          {stages.map((s) => (
            <button
              key={s.key}
              onClick={() => {
                setDevStageOverride(true);
                setStageAndPersist(s.key);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full transition-all duration-200 ${currentStage === s.key
                ? 'bg-[#684736] text-white shadow-md'
                : 'text-[#6D6056] hover:bg-[#F5EFE6] hover:text-[#2C1A12]'
                }`}
            >
              {s.icon}
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContextProvider>
        <AppContent />
      </AppContextProvider>
    </ErrorBoundary>
  );
}
