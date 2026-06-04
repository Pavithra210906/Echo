export interface AssessmentData {
  sleep: number; // hours
  stress: 'low' | 'moderate' | 'high' | 'critical';
  exercise: 'sedentary' | 'moderate' | 'active' | 'athletic';
  energy: 'sluggish' | 'balanced' | 'energized';
  screenTime: 'low' | 'medium' | 'high' | 'excessive';
  water: number; // glasses/liters
  mindfulness?: 'none' | 'occasional' | 'daily';
  focusHours?: number;
  dietQuality?: 'poor' | 'average' | 'excellent';
  socialConnection?: 'isolated' | 'moderate' | 'connected';
}

export interface UserProfile {
  name: string;
  email: string;
  isLoggedIn: boolean;
  isGuest: boolean;
  assessmentCompleted: boolean;
  data: AssessmentData;
}

export type ScreenId =
  | 'landing'
  | 'path-selection'
  | 'guest-assessment'
  | 'demo-results'
  | 'signup'
  | 'onboarding'
  | 'dashboard';

export interface HabitSimulatorState {
  sleepHours: number;
  exerciseDays: number;
  stressLevel: number; // 1-10
}
