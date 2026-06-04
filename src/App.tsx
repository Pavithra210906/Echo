import { useState, useEffect } from 'react';
import { AssessmentData, UserProfile, ScreenId, HabitSimulatorState } from './types';
import { defaultGuestData, defaultOnboardedData } from './utils';

// Import our modular subcomponents
import LandingPage from './components/LandingPage';
import PathSelection from './components/PathSelection';
import GuestAssessment from './components/GuestAssessment';
import DemoResults from './components/DemoResults';
import SignupScreen from './components/SignupScreen';
import OnboardingScreen from './components/OnboardingScreen';
import DashboardScreen from './components/DashboardScreen';

export default function App() {
  // Navigation / Display State
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('landing');

  // Theme State ('light' | 'dark')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('lifescore_theme');
      if (saved) return saved as 'light' | 'dark';
    } catch (e) {
      console.error('Error reading theme preference:', e);
    }
    return 'light';
  });

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    try {
      localStorage.setItem('lifescore_theme', theme);
    } catch (e) {
      console.error('Error saving theme preference:', e);
    }
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // User Profile State (initialized safely from localStorage or fallback)
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('lifescore_user_profile');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error reading index user profile:', e);
    }
    return {
      name: '',
      email: '',
      isLoggedIn: false,
      isGuest: false,
      assessmentCompleted: false,
      data: defaultGuestData, // standard default
    };
  });

  // Track profile changes and sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('lifescore_user_profile', JSON.stringify(profile));
    } catch (e) {
      console.error('Error writing index user profile:', e);
    }

    // Auto routing on state change if already logged in / completed
    if (profile.isLoggedIn) {
      if (profile.assessmentCompleted) {
        if (currentScreen === 'landing' || currentScreen === 'path-selection' || currentScreen === 'signup' || currentScreen === 'onboarding') {
          setCurrentScreen('dashboard');
        }
      } else {
        if (currentScreen === 'landing' || currentScreen === 'path-selection' || currentScreen === 'signup') {
          setCurrentScreen('onboarding');
        }
      }
    }
  }, [profile]);

  // Handle back to home or previous screen
  const navigateTo = (screen: ScreenId) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Screen actions
  const handleGetStarted = () => {
    if (profile.isLoggedIn) {
      if (profile.assessmentCompleted) {
        navigateTo('dashboard');
      } else {
        navigateTo('onboarding');
      }
    } else if (profile.isGuest && JSON.stringify(profile.data) !== JSON.stringify(defaultGuestData)) {
      navigateTo('demo-results');
    } else {
      navigateTo('path-selection');
    }
  };

  const handleSelectPath = (path: 'guest' | 'signup') => {
    if (path === 'guest') {
      if (profile.isGuest && JSON.stringify(profile.data) !== JSON.stringify(defaultGuestData)) {
        navigateTo('demo-results');
      } else {
        setProfile((prev) => ({
          ...prev,
          isGuest: true,
          isLoggedIn: false,
        }));
        navigateTo('guest-assessment');
      }
    } else {
      navigateTo('signup');
    }
  };

  const handleGuestAssessmentSubmit = (data: AssessmentData) => {
    setProfile((prev) => ({
      ...prev,
      data,
    }));
    navigateTo('demo-results');
  };

  const handleSignupSuccess = (name: string, email: string) => {
    const hasGuestAssessment = profile.isGuest && JSON.stringify(profile.data) !== JSON.stringify(defaultGuestData);
    setProfile((prev) => ({
      ...prev,
      name,
      email,
      isLoggedIn: true,
      isGuest: false,
      assessmentCompleted: hasGuestAssessment ? true : prev.assessmentCompleted,
    }));
    if (hasGuestAssessment) {
      navigateTo('dashboard');
    } else {
      navigateTo('onboarding');
    }
  };

  const handleOnboardingSubmit = (data: AssessmentData) => {
    setProfile((prev) => ({
      ...prev,
      data,
      assessmentCompleted: true,
    }));
    navigateTo('dashboard');
  };

  const handleUpdateDashboardData = (newData: AssessmentData) => {
    setProfile((prev) => ({
      ...prev,
      data: newData,
    }));
  };

  const handleUpdateProfile = (updatedFields: { name?: string; email?: string; data?: AssessmentData }) => {
    setProfile((prev) => ({
      ...prev,
      ...updatedFields,
    }));
  };

  const handleLogout = () => {
    setProfile({
      name: '',
      email: '',
      isLoggedIn: false,
      isGuest: false,
      assessmentCompleted: false,
      data: defaultGuestData,
    });
    navigateTo('landing');
  };

  return (
    <div className={`w-full ${theme === 'dark' ? 'bg-[#0B0F19] text-slate-100' : 'bg-[#F8FAFC] text-slate-850'} min-h-screen relative antialiased font-sans transition-colors duration-300`} id="application-body">
      {currentScreen === 'landing' && (
        <LandingPage
          onGetStarted={handleGetStarted}
          onNavigateToDashboard={() => navigateTo('dashboard')}
          isLoggedIn={profile.isLoggedIn}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'path-selection' && (
        <PathSelection
          onBack={() => navigateTo('landing')}
          onSelectPath={handleSelectPath}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'guest-assessment' && (
        <GuestAssessment
          onBack={() => navigateTo('path-selection')}
          onSubmit={handleGuestAssessmentSubmit}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'demo-results' && (
        <DemoResults
          data={profile.data}
          onUnlockFullReport={() => navigateTo('signup')}
          onBack={() => navigateTo('landing')}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'signup' && (
        <SignupScreen
          onBack={() => navigateTo('path-selection')}
          onSignupSuccess={handleSignupSuccess}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'onboarding' && (
        <OnboardingScreen
          userName={profile.name}
          onSubmit={handleOnboardingSubmit}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {currentScreen === 'dashboard' && (
        <DashboardScreen
          userName={profile.name}
          userEmail={profile.email}
          isGuest={profile.isGuest}
          data={profile.data}
          onLogout={handleLogout}
          onUpdateData={handleUpdateDashboardData}
          onUpdateProfile={handleUpdateProfile}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
