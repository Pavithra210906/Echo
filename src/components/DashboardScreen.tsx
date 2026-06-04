import { useState, useMemo, useEffect } from 'react';
import { 
  Activity, 
  Flame, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronRight, 
  Heart, 
  Zap, 
  RefreshCw, 
  LogOut, 
  LayoutDashboard, 
  FlaskConical, 
  CalendarDays, 
  Settings, 
  TrendingUp, 
  Sparkles, 
  Shield, 
  Dumbbell, 
  Droplet, 
  Brain, 
  Tv, 
  UtensilsCrossed, 
  Users, 
  User,
  Clock, 
  Download,
  AlertCircle,
  Plus,
  Trash,
  Cpu,
  Target,
  Loader2,
  Mail
} from 'lucide-react';
import { AssessmentData } from '../types';
import { 
  queryMLPredictions, 
  computeFutureYearlyProjections, 
  defaultTrainedModels, 
  MLModelPayload, 
  ClusterInfo, 
  featureNames, 
  humanFeatureLabels 
} from '../ml_engine';
import StabilityMatrixChart from './StabilityMatrixChart';
import TrajectoryChart from './TrajectoryChart';
import BiomakersVisualChart from './BiomakersVisualChart';
import InteractiveStressLab from './InteractiveStressLab';
import BiologicalAgeDiagnostic from './BiologicalAgeDiagnostic';
import EchoLogo from './EchoLogo';

interface DashboardScreenProps {
  userName: string;
  userEmail?: string;
  isGuest?: boolean;
  data: AssessmentData;
  onLogout: () => void;
  onUpdateData: (newData: AssessmentData) => void;
  onUpdateProfile?: (updatedFields: { name?: string; email?: string; data?: AssessmentData }) => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

interface CustomHabit {
  id: string;
  name: string;
  description?: string;
  completed: boolean;
  streak: number;
}

export default function DashboardScreen({ userName, userEmail, isGuest, data, onLogout, onUpdateData, onUpdateProfile, theme, toggleTheme }: DashboardScreenProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'simulations' | 'labs' | 'habits' | 'profile' | 'settings' | 'future'>('dashboard');

  const isDark = theme === 'dark';

  // Interactive local checklist states (Dashboard and Habit Builder views)
  const [completedOpportunities, setCompletedOpportunities] = useState<Record<string, boolean>>({});
  const [habitCompletions, setHabitCompletions] = useState<Record<string, boolean>>({
    sleep_routine: false,
    movement_spike: false,
    hydration_glasses: false,
    silent_meditation: false,
    screen_boundary: false
  });
  const [habitStreaks, setHabitStreaks] = useState<Record<string, number>>({
    sleep_routine: 0,
    movement_spike: 0,
    hydration_glasses: 0,
    silent_meditation: 0,
    screen_boundary: 0
  });

  const [customHabits, setCustomHabits] = useState<CustomHabit[]>([
    { id: 'custom_1', name: 'Take longevity supplements', description: 'CoQ10, NMN, Vitamin D3/K2 softgels', completed: false, streak: 0 },
    { id: 'custom_2', name: 'Post-lunch brisk walk', description: '10 minute level walk slows glucose peaks', completed: false, streak: 0 }
  ]);

  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('');

  // Monday to Sunday habit record checks (Day 1 starting fresh)
  const [weeklyRecord, setWeeklyRecord] = useState<boolean[]>([false, false, false, false, false, false, false]);

  // Synchronize first day (Monday / Day 1) checkmark status based on daily habits being checked off
  useEffect(() => {
    const hasActiveCompletions = Object.values(habitCompletions).some(Boolean) || customHabits.some(h => h.completed);
    setWeeklyRecord(prev => {
      const next = [...prev];
      next[0] = hasActiveCompletions;
      return next;
    });
  }, [habitCompletions, customHabits]);

  // Compute master streak dynamically from the weekly checkmarks record
  const masterStreak = useMemo(() => {
    let maxStreak = 0;
    let currentStreak = 0;
    for (const checked of weeklyRecord) {
      if (checked) {
        currentStreak++;
        if (currentStreak > maxStreak) {
          maxStreak = currentStreak;
        }
      } else {
        currentStreak = 0;
      }
    }
    return maxStreak;
  }, [weeklyRecord]);

  // Active ML Model weights, centroids, logs, and importance scales
  const [activeModel, setActiveModel] = useState<MLModelPayload>(defaultTrainedModels);
  const [isRetraining, setIsRetraining] = useState<boolean>(false);
  const [trainingEpochs, setTrainingEpochs] = useState<number>(120);
  const [regressionLR, setRegressionLR] = useState<number>(0.005);
  const [classificationLR, setClassificationLR] = useState<number>(0.05);

  // Future Self Projected habit target configurations
  const [targetSleep, setTargetSleep] = useState<number>(Math.max(8, data.sleep));
  const [targetExercise, setTargetExercise] = useState<AssessmentData['exercise']>(data.exercise === 'sedentary' ? 'active' : data.exercise);
  const [targetStress, setTargetStress] = useState<AssessmentData['stress']>('low');
  const [targetWater, setTargetWater] = useState<number>(Math.max(8, data.water));
  const [targetScreenTime, setTargetScreenTime] = useState<AssessmentData['screenTime']>('low');

  // Message From Future Me states
  const [futureTimeframe, setFutureTimeframe] = useState<'6-months' | '1-year' | '5-years'>('1-year');
  const [isGeneratingFutureMessage, setIsGeneratingFutureMessage] = useState<boolean>(false);
  const [futureMessages, setFutureMessages] = useState<Record<string, { currentPathMessage: string; improvedPathMessage: string; isAiGenerated?: boolean }>>({});
  const [futureError, setFutureError] = useState<string | null>(null);

  // Future Self Mirror Premium Modal popup states
  const [showFutureSelfModal, setShowFutureSelfModal] = useState<boolean>(false);
  const [modalMessage, setModalMessage] = useState<{ currentPathMessage: string; improvedPathMessage: string; isAiGenerated?: boolean } | null>(null);

  // Profile configuration states
  const [editName, setEditName] = useState<string>(userName);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    setEditName(userName);
  }, [userName]);

  useEffect(() => {
    // Attempt to silently synchronize trained models from our Express backend API
    fetch('/api/ml/train', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ epochs: 120 })
    })
    .then(res => res.json())
    .then(resJson => {
      if (resJson && resJson.success) {
        setActiveModel({
          regressionWeights: resJson.payload.regressionWeights,
          classificationWeights: resJson.payload.classificationWeights,
          centroids: resJson.payload.centroids,
          featureImportance: resJson.payload.featureImportance,
          trainingLogs: resJson.payload.trainingLogs
        });
      }
    })
    .catch(err => {
      console.warn("Express backend prediction APIs offline or warming up. Reverting to local built-in model weights safely:", err);
    });
  }, []);

  const handleRetrainModel = async (customEpochs: number, rLR: number, cLR: number) => {
    setIsRetraining(true);
    try {
      const res = await fetch('/api/ml/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ epochs: customEpochs, regressionLR: rLR, classificationLR: cLR })
      });
      const resJson = await res.json();
      if (resJson && resJson.success) {
        // Enforce a small artificial timeout block to render the mathematical loss convergence graphs gracefully!
        await new Promise(resolve => setTimeout(resolve, 1200));
        setActiveModel({
          regressionWeights: resJson.payload.regressionWeights,
          classificationWeights: resJson.payload.classificationWeights,
          centroids: resJson.payload.centroids,
          featureImportance: resJson.payload.featureImportance,
          trainingLogs: resJson.payload.trainingLogs
        });
      }
    } catch (err) {
      console.error("Retraining error:", err);
    } finally {
      setIsRetraining(false);
    }
  };

  // Simulator local states - initialized with actual user profile data
  const [simSleep, setSimSleep] = useState<number>(data.sleep);
  const [simExercise, setSimExercise] = useState<AssessmentData['exercise']>(data.exercise);
  const [simStress, setSimStress] = useState<AssessmentData['stress']>(data.stress);
  const [simWater, setSimWater] = useState<number>(data.water);
  const [simScreenTime, setSimScreenTime] = useState<AssessmentData['screenTime']>(data.screenTime);

  // Compute baseline stats using the profile data via active ML trained systems
  const baseline = useMemo(() => queryMLPredictions(data, activeModel), [data, activeModel]);

  // Compute live simulated stats directly from simulator controls using active ML modeling
  const simulated = useMemo(() => {
    const simulatedData: AssessmentData = {
      ...data,
      sleep: simSleep,
      exercise: simExercise,
      stress: simStress,
      water: simWater,
      screenTime: simScreenTime,
    };
    return queryMLPredictions(simulatedData, activeModel);
  }, [simSleep, simExercise, simStress, simWater, simScreenTime, data, activeModel]);

  // Future Self Projected parameter metrics mapped to ML Engine
  const projectedStats = useMemo(() => {
    const targetData: AssessmentData = {
      ...data,
      sleep: targetSleep,
      exercise: targetExercise,
      stress: targetStress,
      water: targetWater,
      screenTime: targetScreenTime,
    };
    return queryMLPredictions(targetData, activeModel);
  }, [targetSleep, targetExercise, targetStress, targetWater, targetScreenTime, data, activeModel]);

  const yearlyFutureRecords = useMemo(() => {
    return computeFutureYearlyProjections(
      baseline.score,
      baseline.burnout,
      baseline.estimatedAge,
      projectedStats.score,
      projectedStats.burnout
    );
  }, [baseline.score, baseline.burnout, baseline.estimatedAge, projectedStats.score, projectedStats.burnout]);

  const targetData: AssessmentData = useMemo(() => {
    return {
      ...data,
      sleep: targetSleep,
      exercise: targetExercise,
      stress: targetStress,
      water: targetWater,
      screenTime: targetScreenTime,
      energy: 'energized' as const
    };
  }, [targetSleep, targetExercise, targetStress, targetWater, targetScreenTime, data]);

  const currentCap = useMemo(() => {
    const d = data;
    let stressOffset = d.stress === 'low' ? 20 : d.stress === 'moderate' ? 10 : d.stress === 'high' ? -10 : -20;
    let exerciseOffset = d.exercise === 'athletic' ? 20 : d.exercise === 'active' ? 10 : d.exercise === 'moderate' ? 5 : -10;
    let energyOffset = d.energy === 'energized' ? 15 : d.energy === 'balanced' ? 5 : -10;
    let sleepOffset = d.sleep >= 7 && d.sleep <= 9 ? 15 : d.sleep < 6 ? -15 : 0;
    const energyCapacity = Math.max(10, Math.min(98, 45 + stressOffset + exerciseOffset + energyOffset + sleepOffset));

    let sleepRecovery = d.sleep * 5.5; 
    let stressRecovery = d.stress === 'low' ? 15 : d.stress === 'moderate' ? 5 : d.stress === 'high' ? -10 : -25;
    let waterRecovery = d.water * 2.5; 
    let screenRecovery = d.screenTime === 'low' ? 15 : d.screenTime === 'medium' ? 5 : d.screenTime === 'high' ? -10 : -20;
    const recoveryCapacity = Math.max(10, Math.min(98, 15 + sleepRecovery + stressRecovery + waterRecovery + screenRecovery));

    return { energyCapacity, recoveryCapacity };
  }, [data]);

  const targetCap = useMemo(() => {
    const d = targetData;
    let stressOffset = d.stress === 'low' ? 20 : d.stress === 'moderate' ? 10 : d.stress === 'high' ? -10 : -20;
    let exerciseOffset = d.exercise === 'athletic' ? 20 : d.exercise === 'active' ? 10 : d.exercise === 'moderate' ? 5 : -10;
    let energyOffset = d.energy === 'energized' ? 15 : d.energy === 'balanced' ? 5 : -10;
    let sleepOffset = d.sleep >= 7 && d.sleep <= 9 ? 15 : d.sleep < 6 ? -15 : 0;
    const energyCapacity = Math.max(10, Math.min(98, 45 + stressOffset + exerciseOffset + energyOffset + sleepOffset));

    let sleepRecovery = d.sleep * 5.5; 
    let stressRecovery = d.stress === 'low' ? 15 : d.stress === 'moderate' ? 5 : d.stress === 'high' ? -10 : -25;
    let waterRecovery = d.water * 2.5; 
    let screenRecovery = d.screenTime === 'low' ? 15 : d.screenTime === 'medium' ? 5 : d.screenTime === 'high' ? -10 : -20;
    const recoveryCapacity = Math.max(10, Math.min(98, 15 + sleepRecovery + stressRecovery + waterRecovery + screenRecovery));

    return { energyCapacity, recoveryCapacity };
  }, [targetData]);

  const timeframeMetrics = useMemo(() => {
    const currentVal = {
      score: baseline.score,
      burnout: baseline.burnout,
      estimatedAge: baseline.estimatedAge,
      energy: currentCap.energyCapacity,
      recovery: currentCap.recoveryCapacity
    };

    let unoptimizedVal = { ...currentVal };
    let optimizedVal = { ...currentVal };

    if (futureTimeframe === '6-months') {
      const y0 = yearlyFutureRecords[0];
      const y1 = yearlyFutureRecords[1];
      
      unoptimizedVal = {
        score: Math.round((y0.unoptimizedScore + y1.unoptimizedScore) / 2),
        burnout: Math.round((y0.unoptimizedBurnout + y1.unoptimizedBurnout) / 2),
        estimatedAge: Math.round(((y0.unoptimizedAge + y1.unoptimizedAge) / 2) * 10) / 10,
        energy: Math.max(5, Math.round(currentCap.energyCapacity - 1)),
        recovery: Math.max(5, Math.round(currentCap.recoveryCapacity - 1))
      };

      optimizedVal = {
        score: Math.round((y0.optimizedScore + y1.optimizedScore) / 2),
        burnout: Math.round((y0.optimizedBurnout + y1.optimizedBurnout) / 2),
        estimatedAge: Math.round(((y0.optimizedAge + y1.optimizedAge) / 2) * 10) / 10,
        energy: Math.min(99, Math.round(currentCap.energyCapacity + (targetCap.energyCapacity - currentCap.energyCapacity) * 0.5)),
        recovery: Math.min(99, Math.round(currentCap.recoveryCapacity + (targetCap.recoveryCapacity - currentCap.recoveryCapacity) * 0.5))
      };
    } else if (futureTimeframe === '1-year') {
      const y1 = yearlyFutureRecords[1];
      
      unoptimizedVal = {
        score: y1.unoptimizedScore,
        burnout: y1.unoptimizedBurnout,
        estimatedAge: y1.unoptimizedAge,
        energy: Math.max(5, Math.round(currentCap.energyCapacity - 3)),
        recovery: Math.max(5, Math.round(currentCap.recoveryCapacity - 3))
      };

      optimizedVal = {
        score: y1.optimizedScore,
        burnout: y1.optimizedBurnout,
        estimatedAge: y1.optimizedAge,
        energy: Math.min(99, Math.round(currentCap.energyCapacity + (targetCap.energyCapacity - currentCap.energyCapacity) * 1.0)),
        recovery: Math.min(99, Math.round(currentCap.recoveryCapacity + (targetCap.recoveryCapacity - currentCap.recoveryCapacity) * 1.0))
      };
    } else {
      // 5-years
      const y5 = yearlyFutureRecords[5];
      
      unoptimizedVal = {
        score: y5.unoptimizedScore,
        burnout: y5.unoptimizedBurnout,
        estimatedAge: y5.unoptimizedAge,
        energy: Math.max(5, Math.round(currentCap.energyCapacity - 12)),
        recovery: Math.max(5, Math.round(currentCap.recoveryCapacity - 15))
      };

      optimizedVal = {
        score: y5.optimizedScore,
        burnout: y5.optimizedBurnout,
        estimatedAge: y5.optimizedAge,
        energy: Math.min(99, Math.round(currentCap.energyCapacity + (targetCap.energyCapacity - currentCap.energyCapacity) * 1.25)),
        recovery: Math.min(99, Math.round(currentCap.recoveryCapacity + (targetCap.recoveryCapacity - currentCap.recoveryCapacity) * 1.25))
      };
    }

    return {
      current: currentVal,
      unoptimized: unoptimizedVal,
      optimized: optimizedVal
    };
  }, [futureTimeframe, yearlyFutureRecords, currentCap, targetCap, baseline]);

  // Check or generate a Future Self message to display every single time the user logs in or loads the dashboard
  useEffect(() => {
    const checkFutureSelfTrigger = async () => {
      // Small delay of 2.2s after mount to let the dashboard render elegantly
      const timer = setTimeout(async () => {
        const currentScore = baseline.score;

        // Read cached future messages
        let cachedMsgs: Record<string, { currentPathMessage: string; improvedPathMessage: string; isAiGenerated?: boolean }> = {};
        try {
          const cachedStr = localStorage.getItem('lifescore_future_messages_cached');
          if (cachedStr) {
            cachedMsgs = JSON.parse(cachedStr);
            setFutureMessages(prev => ({ ...prev, ...cachedMsgs }));
          }
        } catch (e) {
          console.warn("Could not parse cached future messages:", e);
        }

        let targetMsg = cachedMsgs && cachedMsgs['1-year'];

        if (!targetMsg) {
          // Silently dispatch background content model generation for the cornerstone 1-year timeline letter
          try {
            const response = await fetch('/api/future-me/generate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: userName,
                currentData: data,
                targetData: {
                  sleep: targetSleep,
                  exercise: targetExercise,
                  stress: targetStress,
                  water: targetWater,
                  screenTime: targetScreenTime,
                  energy: 'energized'
                },
                timeframe: '1-year',
                baselineMetrics: {
                  score: currentScore,
                  burnout: baseline.burnout,
                  estimatedAge: baseline.estimatedAge
                },
                projectedMetrics: {
                  score: projectedStats.score,
                  burnout: projectedStats.burnout,
                  estimatedAge: projectedStats.estimatedAge
                }
              })
            });

            if (response.ok) {
              const result = await response.json();
              if (result && result.success) {
                targetMsg = {
                  currentPathMessage: result.currentPathMessage,
                  improvedPathMessage: result.improvedPathMessage,
                  isAiGenerated: result.isAiGenerated
                };
                setFutureMessages(prev => {
                  const next = { ...prev, ['1-year']: targetMsg };
                  localStorage.setItem('lifescore_future_messages_cached', JSON.stringify(next));
                  return next;
                });
              }
            }
          } catch (err) {
            console.warn("Silent background future-self retrieval failed on load:", err);
          }
        }

        // If for any reason the API is still offline or slow, provide an immediate personalized high-quality fallback
        if (!targetMsg) {
          const hasName = userName && userName.trim().length > 0 && userName.toLowerCase() !== 'user' && userName.toLowerCase() !== 'friend';
          const nameToUse = hasName ? userName.trim() : '';

          const fallbackCurrent = nameToUse 
            ? `Hey ${nameToUse},\n\nI'm writing to you from one year in the future. I've seen what happens if you continue your current habits. With our Future Score struggling near ${currentScore.toFixed(0)} and burnout risk climbing, the biggest issue holding us back is prioritizing restorative sleep and managing stress. Let's redirect this version of us today.`
            : `One year from now...\n\nI've seen what happens if we continue our current habits. With our Future Score struggling near ${currentScore.toFixed(0)} and burnout risk climbing, the biggest issue holding us back is prioritizing restorative sleep and managing stress. Let's redirect this version of us today.`;

          const fallbackImproved = nameToUse
            ? `Hey ${nameToUse},\n\nI'm writing to you from one year in the future. You finally committed to consistency, and everything changed for us. Because you made the commitment to prioritize deep hydration, consistent movement, and critical restorative sleep-depth, our entire physical vitality returned and our Future Score soared past ${(currentScore + 12).toFixed(0)}. You are ready to start this path today.`
            : `This letter comes from a future you're building today...\n\nBecause you made the commitment to prioritize deep hydration, consistent movement, and critical restorative sleep-depth, our entire physical vitality returned and our Future Score soared past ${(currentScore + 12).toFixed(0)}. You are ready to start this path today.`;

          targetMsg = {
            currentPathMessage: fallbackCurrent,
            improvedPathMessage: fallbackImproved,
            isAiGenerated: false
          };
          setFutureMessages(prev => ({ ...prev, ['1-year']: targetMsg }));
        }

        setModalMessage(targetMsg);
        setFutureTimeframe('1-year');
        setShowFutureSelfModal(true);
      }, 2200);

      return () => clearTimeout(timer);
    };

    checkFutureSelfTrigger();
  }, []);

  const generateFutureMessage = async (timeframeVal = futureTimeframe) => {
    setIsGeneratingFutureMessage(true);
    setFutureError(null);

    try {
      const response = await fetch('/api/future-me/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userName,
          currentData: data,
          targetData: {
            sleep: targetSleep,
            exercise: targetExercise,
            stress: targetStress,
            water: targetWater,
            screenTime: targetScreenTime,
            energy: 'energized'
          },
          timeframe: timeframeVal,
          baselineMetrics: {
            score: baseline.score,
            burnout: baseline.burnout,
            estimatedAge: baseline.estimatedAge
          },
          projectedMetrics: {
            score: projectedStats.score,
            burnout: projectedStats.burnout,
            estimatedAge: projectedStats.estimatedAge
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status code ${response.status}`);
      }

      const result = await response.json();
      if (result && result.success) {
        setFutureMessages(prev => {
          const next = {
            ...prev,
            [timeframeVal]: {
              currentPathMessage: result.currentPathMessage,
              improvedPathMessage: result.improvedPathMessage,
              isAiGenerated: result.isAiGenerated
            }
          };
          localStorage.setItem('lifescore_future_messages_cached', JSON.stringify(next));
          return next;
        });
      } else {
        throw new Error(result.error || "Failed to parse future self projection response");
      }
    } catch (err: any) {
      console.error("Failed to generate Message from Future Me:", err);
      setFutureError(err.message || "An unexpected error occurred while communicating with the model.");
    } finally {
      setIsGeneratingFutureMessage(false);
    }
  };

  // SVG Trajectory generation coordinates for standard vs simulated
  const trendPoints = useMemo(() => {
    const points: { x: number; y: number }[] = [];
    const steps = 8;
    const startY = 110 - baseline.score; // coordinate translation
    const endY = 110 - simulated.score;

    for (let i = 0; i <= steps; i++) {
      const x = (400 / steps) * i;
      const ratio = i / steps;
      const t = ratio * ratio; // ease-in compounding curve
      const y = startY + (endY - startY) * t;
      points.push({ x, y });
    }
    return points;
  }, [baseline.score, simulated.score]);

  const trendLinePath = useMemo(() => {
    if (trendPoints.length === 0) return '';
    let d = `M ${trendPoints[0].x} ${trendPoints[0].y}`;
    for (let i = 1; i < trendPoints.length; i++) {
      d += ` L ${trendPoints[i].x} ${trendPoints[i].y}`;
    }
    return d;
  }, [trendPoints]);

  const trendAreaPath = useMemo(() => {
    if (trendPoints.length === 0) return '';
    return `${trendLinePath} L 400 130 L 0 130 Z`;
  }, [trendPoints, trendLinePath]);

  // Check if simulated state differs from active profile state
  const isSimulating = useMemo(() => {
    return (
      simSleep !== data.sleep ||
      simExercise !== data.exercise ||
      simStress !== data.stress ||
      simWater !== data.water ||
      simScreenTime !== data.screenTime
    );
  }, [simSleep, simExercise, simStress, simWater, simScreenTime, data]);

  const resetSimulator = () => {
    setSimSleep(data.sleep);
    setSimExercise(data.exercise);
    setSimStress(data.stress);
    setSimWater(data.water);
    setSimScreenTime(data.screenTime);
  };

  const applySimulatedHabits = () => {
    const updated: AssessmentData = {
      ...data,
      sleep: simSleep,
      exercise: simExercise,
      stress: simStress,
      water: simWater,
      screenTime: simScreenTime,
    };
    onUpdateData(updated);
    // Auto switch to main dashboard to see changes locked-in
    setActiveTab('dashboard');
  };

  // Opportunities check-off calculations
  const totalOppsChecked = Object.values(completedOpportunities).filter(Boolean).length;
  const currentLifeScoreBoosted = baseline.score + (totalOppsChecked * 2);

  // Dynamic values based on active category levels
  const formattedCategoryText = (key: string, val: string | number) => {
    if (key === 'exercise') {
      if (val === 'sedentary') return 'Minimal movement rate';
      if (val === 'moderate') return 'Periodic walking cycles';
      if (val === 'active') return 'Structured cardio interval training';
      return 'Athletic conditioning';
    }
    if (key === 'stress') {
      if (val === 'low') return 'Sub-threshold cortisol baseline';
      if (val === 'moderate') return 'Fine functional rest-response balance';
      if (val === 'high') return 'Elevated persistent neurological stress';
      return 'Critical cognitive fatigue levels';
    }
    if (key === 'screenTime') {
      if (val === 'low') return 'Under 2h mindful daily consumption';
      if (val === 'medium') return '2-4h mild visual consumption';
      if (val === 'high') return '4-7h taxing screen pacing';
      return '8h+ excessive metabolic exposure';
    }
    return `${val}`;
  };

  // Estimated metabolic performance indicator
  const heartAgeOffset = Math.round((50 - data.water * 2) + (data.stress === 'critical' ? 8 : -2));
  const heartAge = Math.max(26, Math.min(48, Math.round(30 + heartAgeOffset / 4)));

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-800 relative" id="dashboard-system-root">
      
      {/* Blurred background wrapper for premium modal focus */}
      <div className={`w-full flex min-h-screen transition-all duration-500 ${showFutureSelfModal ? 'filter blur-[5px] pointer-events-none saturate-[0.80] opacity-80' : ''}`}>
        
        {/* 1. NAVIGATION LEFT SIDEBAR */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 hidden md:flex sticky top-0 h-screen">
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-slate-100 flex items-center space-x-2.5">
            <EchoLogo size={32} showText={false} />
            <div>
              <h1 className="font-sans font-extrabold text-base text-slate-900 tracking-tight leading-none">ECHO</h1>
              <span className="text-[9px] text-[#007AFF] uppercase tracking-wider font-bold">Future Self Intelligence</span>
            </div>
          </div>

          {/* Sidebar Menu Items */}
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5" />
              <span>Current Trajectory</span>
            </button>

            <button
              onClick={() => setActiveTab('simulations')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'simulations' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5" />
              <span>Future Simulator</span>
            </button>

            <button
              onClick={() => setActiveTab('labs')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'labs' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <FlaskConical className="w-4.5 h-4.5" />
              <span>Future Signals</span>
            </button>

            <button
              onClick={() => setActiveTab('habits')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'habits' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <CalendarDays className="w-4.5 h-4.5" />
              <span>Trajectory Builder</span>
            </button>

            <button
              onClick={() => setActiveTab('future')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'future' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Sparkles className="w-4.5 h-4.5 text-indigo-500 font-bold" />
              <span>Future Self Mirror</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <User className="w-4.5 h-4.5" />
              <span>Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'settings' 
                  ? 'bg-blue-50/70 text-[#007AFF] border border-blue-100/50' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Settings className="w-4.5 h-4.5" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* User profile details bottom block */}
        <div className={`p-4 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'} space-y-3`}>
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold ${
                isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              } border ${isDark ? 'border-slate-700' : 'border-slate-200'} transition cursor-pointer`}
            >
              <div className="flex items-center space-x-2">
                {isDark ? (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 text-[#007AFF]" />
                    <span>Dark Mode</span>
                  </>
                )}
              </div>
              <span className="text-[10px] opacity-70 font-mono uppercase font-black">{isDark ? 'LGT' : 'DRK'}</span>
            </button>
          )}

          <div className="flex items-center space-x-3 px-2 py-1">
            <div className={`w-9 h-9 rounded-full ${isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'} flex items-center justify-center font-bold text-xs uppercase shadow-inner`}>
              {userName ? userName[0] : 'U'}
            </div>
            <div className="overflow-hidden">
              <span className={`block text-xs font-black ${isDark ? 'text-white' : 'text-slate-900'} truncate leading-tight`}>{userName || 'Active User'}</span>
              <span className="block text-[9px] font-bold text-emerald-600 uppercase tracking-widest leading-none mt-0.5">Premium Plan</span>
            </div>
          </div>

          <button
            onClick={onLogout}
            className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-lg text-xs font-bold ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'} transition cursor-pointer`}
          >
            <LogOut className="w-4 h-4 text-slate-300" />
            <span>Sign Out Profile</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN HUB WORKSPACE CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Mobile Header navbar */}
        <header className="md:hidden bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center space-x-2">
            <EchoLogo size={24} showText={false} />
            <span className="font-sans font-extrabold text-base text-slate-900">ECHO</span>
          </div>
          <button 
            type="button"
            onClick={onLogout}
            className="text-slate-400 hover:text-slate-600"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </header>

        {/* Mobile Submenu Navigation Rail */}
        <div className="md:hidden bg-white border-b border-slate-150 p-2 overflow-x-auto flex space-x-2 scrollbar-none sticky top-14 z-30">
          {(['dashboard', 'simulations', 'labs', 'habits', 'future', 'profile', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider whitespace-nowrap cursor-pointer ${
                activeTab === tab ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              {tab === 'profile' ? 'Bio Profile' : tab === 'labs' ? 'XAI Labs' : tab === 'future' ? 'Future Self' : tab}
            </button>
          ))}
        </div>

        {/* Core Main View Renderer */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 max-w-7xl w-full mx-auto space-y-8">
          
          {/* Active Tab View: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Header Greetings widget */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Health Report</h2>
                  <p className="text-xs text-slate-400 font-semibold">Your metrics indicate steady biological longevity. Double check simulated scenarios.</p>
                </div>
                <div className="flex items-center space-x-2 shrink-0">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 bg-white border border-slate-200 rounded-xl px-3.5 py-2 shadow-sm">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>System State: Calibrated Balance</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="flex items-center space-x-1.5 text-xs font-extrabold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-3.5 py-2 transition shadow-sm cursor-pointer"
                    title="Sign Out of ECHO"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Score index visual telemetry bars */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Score Circular dial card */}
                <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Future Score Index</span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100 font-bold px-2 py-0.5 rounded-full uppercase">
                      Baseline
                    </span>
                  </div>

                  <div className="my-6 flex items-center justify-around">
                    <div className="relative flex items-center justify-center">
                      {/* SVG Gauge */}
                      <svg className="w-28 h-28 transform -rotate-90">
                        <circle cx="56" cy="56" r="48" stroke="#F1F5F9" strokeWidth="10" fill="none" />
                        <circle cx="56" cy="56" r="48" stroke="#007AFF" strokeWidth="10" fill="none"
                          strokeDasharray={301.6}
                          strokeDashoffset={301.6 - (301.6 * currentLifeScoreBoosted) / 100}
                          className="transition-all duration-500 ease-out"
                        />
                      </svg>
                      <span className="absolute text-3xl font-black text-slate-900">{currentLifeScoreBoosted}</span>
                    </div>

                    <div className="space-y-1 text-center lg:text-left">
                      <span className="block text-[8px] font-black text-slate-400 tracking-wider">PEER OFFSET</span>
                      <span className="block text-lg font-black text-emerald-600">+{Math.max(4, currentLifeScoreBoosted - 60)} Points</span>
                      <span className="block text-[9px] text-[#007AFF] font-bold">Top 6% in age peer</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-normal font-semibold">
                    Calculated across Sleep depth ({data.sleep}h), stress baseline, metabolic water, and mental decompression. Completing micro-opportunities boosts this score!
                  </p>
                </div>

                {/* Burnout Risk Card */}
                <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Future Risk Spectrum</span>
                    <Flame className="w-4 h-4 text-orange-500" />
                  </div>

                  <div className="my-8 text-center space-y-2">
                    <div className="text-5xl font-black text-slate-900 tracking-tight">{baseline.burnout}%</div>
                    <span className={`inline-block text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full border ${
                      baseline.burnout > 70 ? 'bg-red-50 text-red-700 border-red-100' :
                      baseline.burnout > 40 ? 'bg-amber-50 text-amber-700 border-amber-100' :
                      'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {baseline.burnout > 70 ? 'Critical fatigue' : baseline.burnout > 40 ? 'Elevated state risk' : 'Optimal Rest Balance'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 transition-all duration-300" style={{ width: `${baseline.burnout}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-400 font-bold">
                      <span>Low Risk</span>
                      <span>Moderate</span>
                      <span>High Exhaustion</span>
                    </div>
                  </div>
                </div>

                {/* Biological age offset ticker */}
                <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Trajectory Age</span>
                    <Heart className="w-4 h-4 text-[#007AFF]" />
                  </div>

                  <div className="my-8 text-center space-y-1">
                    <div className="text-6xl font-black text-[#007AFF] tracking-tight">{baseline.estimatedAge}</div>
                    <div className="text-xs font-bold text-slate-400">Target Clock Benchmark: 32</div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-[11px] text-slate-400 font-bold">
                    <span>Trajectory Age Delta:</span>
                    <span className="text-emerald-600">-{Math.max(0, 32 - baseline.estimatedAge)} years saved</span>
                  </div>
                </div>

              </div>

              {/* Interactive Biological DNA Longevity Clock */}
              <BiologicalAgeDiagnostic data={data} theme={theme} />

              {/* Dynamic trajectory banner feedback */}
              <div className={`p-5 rounded-[24px] border flex items-start space-x-3.5 shadow-sm ${baseline.trajectoryColor}`}>
                <Shield className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">{baseline.trajectory}</h4>
                  <p className="text-[11px] font-semibold opacity-90 mt-0.5 leading-relaxed">{baseline.trajectoryDescription}</p>
                </div>
              </div>

              {/* Opportunities check-off List and 7-day stable drift charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Check-off Opportunities Suggested */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Take Action: Micro-Habit Adjustments Recommended</span>
                    </h3>
                    <p className="text-xs text-slate-450 font-semibold">
                      Check items off below as they accumulate to dynamically elevate your baseline Future Score ratings.
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-3">
                    {baseline.opportunities.map((opp) => {
                      const isChecked = !completedOpportunities[opp.id];
                      return (
                        <div 
                          key={opp.id} 
                          onClick={() => setCompletedOpportunities(prev => ({ ...prev, [opp.id]: !prev[opp.id] }))}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                            completedOpportunities[opp.id] 
                              ? 'border-slate-200 bg-slate-50 text-slate-400 opacity-60' 
                              : 'border-slate-100 bg-white hover:border-slate-250 hover:bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-start space-x-3 overflow-hidden pr-2">
                            <input
                              type="checkbox"
                              checked={!!completedOpportunities[opp.id]}
                              onChange={() => {}} // handled by click of row
                              className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer mt-0.5 shrink-0"
                            />
                            <div className="overflow-hidden">
                              <span className="text-[9px] uppercase font-mono tracking-wider font-extrabold text-slate-400 leading-none">{opp.category} Path</span>
                              <h4 className={`text-xs font-bold leading-tight ${completedOpportunities[opp.id] ? 'line-through text-slate-400' : 'text-slate-900'}`}>{opp.title}</h4>
                              <p className="text-[10px] text-slate-400/90 font-medium truncate mt-0.5">{opp.action}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-black shrink-0 ${completedOpportunities[opp.id] ? 'text-slate-400' : 'text-emerald-600'}`}>
                            {completedOpportunities[opp.id] ? 'Completed!' : opp.impact}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 7-Day Stable Drift Weekly Line Grid Chart */}
                <div className="lg:col-span-5">
                  <StabilityMatrixChart data={data} theme={theme} />
                </div>

              </div>
            </div>
          )}

          {/* Active Tab View: SIMULATIONS */}
          {activeTab === 'simulations' && (
            <div className="space-y-8 animate-fade-in">
              {/* Header Titles */}
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1 bg-blue-50 text-blue-600 border border-blue-100/50 rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase">
                  <Sparkles className="w-3" />
                  <span>Compound Longevity Lab</span>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Interactive Habits Simulator</h2>
                <p className="text-xs text-slate-400 font-semibold">Drag lifestyle variables below to observe expected metabolic trajectory models adapt in real time.</p>
              </div>

              {/* Main Workspace split columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Sliders Input Panel */}
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Simulation Modifiers</h3>

                  <div className="space-y-5">
                    
                    {/* Sleephours slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                        <span>Sleep Duration</span>
                        <span className="text-[#007AFF] text-sm font-black">{simSleep} hours / day</span>
                      </div>
                      <input
                        type="range"
                        min="4"
                        max="10"
                        step="0.5"
                        value={simSleep}
                        onChange={(e) => setSimSleep(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#007AFF]"
                      />
                      <div className="flex justify-between text-[8px] font-mono text-slate-400">
                        <span>4h (Critical)</span>
                        <span>7.5h - 8.5h (Optimal Zone)</span>
                        <span>10h</span>
                      </div>
                    </div>

                    {/* Water intake slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                        <span>Daily Hydration (Water)</span>
                        <span className="text-[#007AFF] text-sm font-black">{simWater} glasses (per day)</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="12"
                        step="1"
                        value={simWater}
                        onChange={(e) => setSimWater(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#007AFF]"
                      />
                      <div className="flex justify-between text-[8px] font-mono text-slate-400">
                        <span>2 glasses (Dehydrated)</span>
                        <span>8 glasses (Target recovery)</span>
                        <span>12 glasses</span>
                      </div>
                    </div>

                    {/* Exercise activity Selector button matrix */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 block">Weekly Movement Pacing</span>
                      <div className="grid grid-cols-4 gap-2">
                        {(['sedentary', 'moderate', 'active', 'athletic'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setSimExercise(lvl)}
                            className={`py-3 text-center text-[10px] font-black rounded-xl border uppercase transition-all cursor-pointer ${
                              simExercise === lvl
                                ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm'
                                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Stress baseline Selector */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 block">Baseline Stress Mitigation Threshold</span>
                      <div className="grid grid-cols-4 gap-2">
                        {(['low', 'moderate', 'high', 'critical'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setSimStress(lvl)}
                            className={`py-3 text-center text-[10px] font-black rounded-xl border uppercase transition-all cursor-pointer ${
                              simStress === lvl
                                ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm'
                                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Screen boundaries */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-500 block">Digital Exposure & Screen Pace</span>
                      <div className="grid grid-cols-4 gap-2">
                        {(['low', 'medium', 'high', 'excessive'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => setSimScreenTime(lvl)}
                            className={`py-3 text-center text-[10px] font-black rounded-xl border uppercase transition-all cursor-pointer ${
                              simScreenTime === lvl
                                ? 'bg-[#007AFF] text-white border-[#007AFF] shadow-sm'
                                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {lvl === 'low' ? '< 2h' : lvl === 'medium' ? '2-4h' : lvl === 'high' ? '4-7h' : '8h+'}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {isSimulating && (
                    <div className="pt-4 flex items-center space-x-3">
                      <button
                        onClick={resetSimulator}
                        className="flex-1 border border-slate-250 py-3 rounded-xl text-xs font-bold font-sans text-slate-600 hover:bg-slate-50 transition cursor-pointer flex items-center justify-center space-x-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Discard Changes</span>
                      </button>
                      <button
                        onClick={applySimulatedHabits}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-3 rounded-xl text-xs font-bold font-sans text-white shadow-sm transition cursor-pointer flex items-center justify-center space-x-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Lock Habits to Profile</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Simulated Telemetry charts results panel */}
                <div className="lg:col-span-6 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Simulated Trajectory (Next 5 Years)</h3>

                  {/* Simulated scoreboard indexes */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center bg-slate-50 border border-slate-100 p-3.5 rounded-2xl relative overflow-hidden">
                      <span className="block text-[8px] font-mono font-bold text-slate-400">FUTURE SCORE INDEX</span>
                      <strong className={`block text-2xl font-black mt-1 ${simulated.score >= baseline.score ? 'text-indigo-600' : 'text-rose-500'}`}>
                        {simulated.score}
                      </strong>
                      <span className="block text-[8px] font-semibold text-slate-400/90 tracking-wide mt-0.5">
                        ({simulated.score - baseline.score >= 0 ? `+${simulated.score - baseline.score}` : `${simulated.score - baseline.score}`} pts shift)
                      </span>
                    </div>

                    <div className="text-center bg-slate-50 border border-slate-150 p-3.5 rounded-2xl relative overflow-hidden">
                      <span className="block text-[8px] font-mono font-bold text-slate-400">FUTURE RISK SPECTRUM</span>
                      <strong className="block text-2xl font-black mt-1 text-orange-500">
                        {simulated.burnout}%
                      </strong>
                      <span className="block text-[8px] font-semibold text-slate-400/90 tracking-wide mt-0.5">
                        ({simulated.burnout - baseline.burnout >= 0 ? `+${simulated.burnout - baseline.burnout}` : `${simulated.burnout - baseline.burnout}`}% delta)
                      </span>
                    </div>

                    <div className="text-center bg-slate-50 border border-slate-150 p-3.5 rounded-2xl relative overflow-hidden">
                      <span className="block text-[8px] font-mono font-bold text-slate-400">TRAJECTORY AGE</span>
                      <strong className="block text-2xl font-black mt-1 text-emerald-600">
                        {simulated.estimatedAge}
                      </strong>
                      <span className="block text-[8px] font-semibold text-slate-400/90 tracking-wide mt-0.5">
                        ({simulated.estimatedAge - baseline.estimatedAge >= 0 ? `+${simulated.estimatedAge - baseline.estimatedAge}` : `${simulated.estimatedAge - baseline.estimatedAge}`} yrs offset)
                      </span>
                    </div>
                  </div>

                  {/* Breathtaking custom Trajectory Chart */}
                  <TrajectoryChart
                    baselineScore={baseline.score}
                    simulatedScore={simulated.score}
                    baselineBurnout={baseline.burnout}
                    simulatedBurnout={simulated.burnout}
                    baselineAge={baseline.estimatedAge}
                    simulatedAge={simulated.estimatedAge}
                    theme={theme}
                  />

                  {/* Summary commentary paragraph based on values dialled */}
                  <div className="bg-slate-50 border border-slate-150 p-4.5 rounded-2xl space-y-1">
                    <span className="text-[9px] font-black uppercase text-slate-450 tracking-widest font-mono">Simulated Outlook Assessment</span>
                    <p className="text-xs text-slate-500 leading-normal leading-relaxed">
                      {simSleep < 6.5 ? (
                        "⚠️ Insufficient rest parameters (< 6.5h) trigger elevated vascular cortisol levels. Your biological system registers heightened cognitive friction even if movement training is high."
                      ) : simStress === 'critical' || simStress === 'high' ? (
                        "⚡ Sustained elevated cortisol baseline is registered. This degrades optimal deep sleep wave cycles and induces gradual cellular depreciation over a 5-year track."
                      ) : (
                        "🌟 Your parameters indicate an optimal biological trajectory, enhancing cellular repair mechanisms and strengthening systemic mental/metabolic resilience parameters safely."
                      )}
                    </p>
                  </div>

                </div>

              </div>
            </div>
          )}
               {/* Active Tab View: EXPLAINABLE AI LONGEVITY LABS */}
          {activeTab === 'labs' && (
            <div className="space-y-8 animate-fade-in text-slate-800">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-[#007AFF]">
                  <Cpu className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider">Explainable AI Core</span>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Longevity Labs & XAI</h2>
                <p className="text-xs text-slate-400 font-semibold">
                  Interact with real-time ML retraining pipelines. Every score on our platform is dynamically inferred from customized regression and classifier model weights.
                </p>
              </div>

              {/* SECTION A: THE ML RETRAINING PIPELINE WIDGET */}
              <div className="bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <h3 className="font-sans font-extrabold text-base text-slate-950 flex items-center space-x-2">
                      <Settings className="w-4.5 h-4.5 text-blue-500 animate-spin" style={{ animationDuration: '6s' }} />
                      <span>On-Device SGD Model Retraining Control</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Optimize Regression weights & Logistic classification hyper-parameters over local gradient descent iterations.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-3 py-1 rounded-full uppercase">
                      Dataset: {activeModel.trainingLogs.datasetSize} Records
                    </span>
                  </div>
                </div>

                {/* Training Controls form */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end leading-relaxed text-xs">
                  <div className="space-y-1.5Col">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Fitting Epochs (SGD Steps)</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="range" 
                        min="50" 
                        max="300" 
                        step="10"
                        value={trainingEpochs} 
                        onChange={(e) => setTrainingEpochs(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-650"
                      />
                      <span className="text-xs font-extrabold w-8 text-right font-mono">{trainingEpochs}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Regression Learning Rate (α)</label>
                    <select 
                      value={regressionLR} 
                      onChange={(e) => setRegressionLR(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-mono text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="0.001">0.001 (Slow / Guarded)</option>
                      <option value="0.005">0.005 (Optimal Baseline)</option>
                      <option value="0.01">0.01 (Aggressive)</option>
                      <option value="0.05">0.05 (High Over-correct)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Classifier Learning Rate (α)</label>
                    <select 
                      value={classificationLR} 
                      onChange={(e) => setClassificationLR(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-mono text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="0.01">0.01 (Stable)</option>
                      <option value="0.05">0.05 (Optimal Baseline)</option>
                      <option value="0.1">0.1 (Experimental)</option>
                    </select>
                  </div>

                  <div>
                    <button
                      type="button"
                      disabled={isRetraining}
                      onClick={() => handleRetrainModel(trainingEpochs, regressionLR, classificationLR)}
                      className="w-full bg-[#007AFF] hover:bg-blue-600 disabled:bg-slate-400 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl shadow-md cursor-pointer transition flex items-center justify-center space-x-2"
                    >
                      {isRetraining ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Optimizing Loss...</span>
                        </>
                      ) : (
                        <>
                          <Activity className="w-4 h-4" />
                          <span>Retrain Models</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Retraining Progress Bar */}
                {isRetraining && (
                  <div className="space-y-2 animate-pulse pt-2 text-center">
                    <div className="w-full bg-indigo-50 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#007AFF] h-full rounded-full animate-infinite-loading width-[prog]" style={{ width: '60%', minWidth: '20%' }}></div>
                    </div>
                    <span className="text-[10px] font-mono text-indigo-650 font-bold block">
                      Re-calibrating Multiple Linear & Logistic Regression gradients on {activeModel.trainingLogs.datasetSize} records...
                    </span>
                  </div>
                )}

                {/* MATH VISUALIZER: LOSS CONVERGENCE GRAPH OVER EPOCHS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  {/* Regression Loss graph */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-widest font-mono">Regression SGD Loss (Mean Squared Error)</span>
                      <span className="text-xs font-mono font-extrabold text-indigo-600">
                        Final MSE: {activeModel.trainingLogs.regressionLoss[activeModel.trainingLogs.regressionLoss.length - 1]}
                      </span>
                    </div>

                    {/* Draw Loss Line SVG */}
                    <div className="h-32 w-full relative">
                      <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
                        {/* Render grid lines */}
                        <line x1="0" y1="20" x2="400" y2="20" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="50" x2="400" y2="50" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="80" x2="400" y2="80" stroke="#E2E8F0" strokeDasharray="3" />
                        
                        {/* Compile coordinates */}
                        {(() => {
                          const loss = activeModel.trainingLogs.regressionLoss;
                          const maxL = Math.max(...loss);
                          const minL = Math.min(...loss);
                          const range = maxL - minL || 1;
                          
                          let pathPoints = "";
                          const pathStep = 400 / (loss.length - 1 || 1);
                          loss.forEach((val, idx) => {
                            const x = idx * pathStep;
                            const y = 90 - ((val - minL) / range) * 80;
                            pathPoints += `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                          });

                          return (
                            <>
                              <path d={pathPoints} fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              {/* Highlight start & end nodes */}
                              <circle cx="0" cy={90 - ((loss[0] - minL) / range) * 80} r="3.5" fill="#6366F1" />
                              <circle cx="400" cy={90 - ((loss[loss.length - 1] - minL) / range) * 80} r="4" fill="#10B981" />
                            </>
                          );
                        })()}
                      </svg>
                      <div className="absolute inset-0 flex justify-between items-end text-[7px] text-slate-400 font-mono pointer-events-none p-1">
                        <span>Step 1</span>
                        <span>Epoch {activeModel.trainingLogs.epochs}</span>
                      </div>
                    </div>
                    <span className="block text-[10px] text-slate-400 font-semibold leading-relaxed">
                      Gradually minimizing weights adjustments based on target differences. Lower values mean higher accuracy.
                    </span>
                  </div>

                  {/* Classification Accuracy graphs */}
                  <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase text-slate-450 tracking-widest font-mono">Classifier Accuracy Progression</span>
                      <span className="text-xs font-mono font-extrabold text-emerald-600">
                        Final Accuracy: {activeModel.trainingLogs.classificationAccuracy[activeModel.trainingLogs.classificationAccuracy.length - 1]}%
                      </span>
                    </div>

                    {/* Draw Accuracy Line SVG */}
                    <div className="h-32 w-full relative">
                      <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
                        {/* Render grids */}
                        <line x1="0" y1="20" x2="400" y2="20" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="50" x2="400" y2="50" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="80" x2="400" y2="80" stroke="#E2E8F0" strokeDasharray="3" />
                        
                        {/* Compile coordinates */}
                        {(() => {
                          const acc = activeModel.trainingLogs.classificationAccuracy;
                          const maxA = Math.max(...acc);
                          const minA = Math.min(...acc);
                          const range = maxA - minA || 1;
                          
                          let pathPoints = "";
                          const pathStep = 400 / (acc.length - 1 || 1);
                          acc.forEach((val, idx) => {
                            const x = idx * pathStep;
                            const y = 90 - ((val - minA) / range) * 80;
                            pathPoints += `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
                          });

                          return (
                            <>
                              <path d={pathPoints} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              <circle cx="0" cy={90 - ((acc[0] - minA) / range) * 80} r="3.5" fill="#10B981" />
                              <circle cx="400" cy={90 - ((acc[acc.length - 1] - minA) / range) * 80} r="4" fill="#10B981" />
                            </>
                          );
                        })()}
                      </svg>
                      <div className="absolute inset-0 flex justify-between items-end text-[7px] text-slate-400 font-mono pointer-events-none p-1">
                        <span>Low Acc</span>
                        <span>Compounded Fit</span>
                      </div>
                    </div>
                    <span className="block text-[10px] text-slate-400 font-semibold leading-relaxed">
                      Tracks binary cross entropy accuracy on prediction of burnout risk outcomes. Values closer to 100% indicate correct predictions.
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION B: EXPLAINABLE WORKINGS - FEATURE IMPORTANCE ANALYSIS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* 1. Bar weights explanation (8 cols) */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                  <div>
                    <h3 className="font-sans font-extrabold text-base text-slate-950">Mathematical Feature Importance Vector</h3>
                    <p className="text-xs text-slate-400">
                      Standardized weights determined during gradient descent. Positive coefficients reward scores, while negative ones penalize them.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {activeModel.featureImportance.map((feat, idx) => (
                      <div key={idx} className="space-y-1.5 leading-normal text-xs">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className={`${isDark ? 'text-slate-200' : 'text-slate-900'} capitalize flex items-center space-x-1.5`}>
                            {feat.feature === 'sleep' && <Clock className="w-3.5 h-3.5 text-indigo-500" />}
                            {feat.feature === 'stress' && <Activity className="w-3.5 h-3.5 text-rose-500" />}
                            {feat.feature === 'exercise' && <Dumbbell className="w-3.5 h-3.5 text-emerald-500" />}
                            {feat.feature === 'energy' && <Brain className="w-3.5 h-3.5 text-amber-500" />}
                            {feat.feature === 'screenTime' && <Tv className="w-3.5 h-3.5 text-purple-500" />}
                            {feat.feature === 'water' && <Droplet className="w-3.5 h-3.5 text-[#007AFF]" />}
                            <span>{humanFeatureLabels[feat.feature] || feat.feature}</span>
                          </span>
                          <span className={feat.contribution === 'positive' ? 'text-emerald-600' : 'text-rose-500'}>
                            {feat.contribution === 'positive' ? '+' : '-'}{feat.weight}% model weight
                          </span>
                        </div>

                        {/* Progress Bar background and fill */}
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${
                              feat.contribution === 'positive' ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${feat.weight}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 font-semibold block leading-relaxed">{feat.description}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Right side info cards (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                  {/* BiomakersVisualChart rendered here */}
                  <BiomakersVisualChart data={data} theme={theme} />

                  {/* K-Means Cluster Archetype Identification block */}
                  <div className={`border rounded-[32px] p-6 shadow-sm space-y-4 ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="font-sans font-extrabold text-base text-slate-950 flex items-center space-x-2">
                      <Users className="text-[#007AFF] w-4.5 h-4.5" />
                      <span>K-Means Cohort Cluster</span>
                    </h3>

                    <div className={`p-4 rounded-2xl border text-center ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
                      <span className="text-[8px] uppercase font-mono font-bold text-slate-400 tracking-wider block">Assigned Archetype Cluster</span>
                      <strong className={`block text-md font-bold text-indigo-600 mt-1`}>
                        {baseline.cluster.name}
                      </strong>
                      <span className="text-[10px] text-slate-500 font-semibold mt-1 block">
                        Quadrant: {baseline.cluster.archetype}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-normal leading-relaxed">
                      The K-Means clustering model assigns you here by calculating your nearest Euclidean distance centroid on 6 lifestyle feature coordinates. Your cluster carries a **{baseline.cluster.futureLongevityImpact > 0 ? `+${baseline.cluster.futureLongevityImpact}` : baseline.cluster.futureLongevityImpact} year** expected trajectory offset on default age lifespans.
                    </p>
                  </div>

                  {/* General Disclaimer */}
                  <div className="bg-indigo-50 border border-indigo-150 rounded-[24px] p-5 space-y-3">
                    <div className="flex items-center space-x-2 text-indigo-800 text-xs font-black uppercase">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>General Disclaimer</span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
                      Predictions represent mathematical, multi-variable statistical estimations derived by our trained model matrices. They do not constitute certified medical diagnosis or guidelines.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Tab View: HABIT BUILDER */}
          {activeTab === 'habits' && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-1">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Daily Habit Builder</h2>
                <p className="text-xs text-slate-400 font-semibold">Deconstruct your high-level longevity parameters into satisfying daily action routines.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Checklists matrix */}
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                  
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-950">Daily Action checklists</h3>
                      <p className="text-xs text-slate-400">Complete items daily to advance active week streaks.</p>
                    </div>
                    
                    {/* Today Completion circular graph */}
                    <div className="text-right text-xs font-bold font-mono text-[#007AFF]">
                      {(Object.values(habitCompletions).filter(Boolean).length + customHabits.filter(h => h.completed).length)} / {(5 + customHabits.length)} Finished today
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    
                    {/* Habit item 1 */}
                    <div 
                      onClick={() => setHabitCompletions(prev => {
                        const nextVal = !prev.sleep_routine;
                        setHabitStreaks(st => ({ ...st, sleep_routine: nextVal ? st.sleep_routine + 1 : Math.max(0, st.sleep_routine - 1) }));
                        return { ...prev, sleep_routine: nextVal };
                      })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        habitCompletions.sleep_routine 
                          ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={habitCompletions.sleep_routine}
                          onChange={() => {}} // handled by row click
                          className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                        />
                        <div>
                          <h4 className={`text-xs font-bold ${habitCompletions.sleep_routine ? 'line-through text-slate-400' : 'text-slate-900'}`}>Maintain 8-hour sleeping cycle</h4>
                          <span className="text-[9px] text-[#007AFF] font-bold uppercase mt-0.5 block flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> Set wake-up alarm for 10.30pm bed routine
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habitStreaks.sleep_routine}d Streak</span>
                      </div>
                    </div>

                    {/* Habit item 2 */}
                    <div 
                      onClick={() => setHabitCompletions(prev => {
                        const nextVal = !prev.movement_spike;
                        setHabitStreaks(st => ({ ...st, movement_spike: nextVal ? st.movement_spike + 1 : Math.max(0, st.movement_spike - 1) }));
                        return { ...prev, movement_spike: nextVal };
                      })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        habitCompletions.movement_spike 
                          ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={habitCompletions.movement_spike}
                          onChange={() => {}} // handled by row click
                          className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                        />
                        <div>
                          <h4 className={`text-xs font-bold ${habitCompletions.movement_spike ? 'line-through text-slate-400' : 'text-slate-900'}`}>Daily movement spike (HIIT)</h4>
                          <span className="text-[9px] text-teal-600 font-bold uppercase mt-0.5 block flex items-center">
                            <Dumbbell className="w-3 h-3 mr-1" /> 20 minute vascular conditioning drills
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habitStreaks.movement_spike}d Streak</span>
                      </div>
                    </div>

                    {/* Habit item 3 */}
                    <div 
                      onClick={() => setHabitCompletions(prev => {
                        const nextVal = !prev.hydration_glasses;
                        setHabitStreaks(st => ({ ...st, hydration_glasses: nextVal ? st.hydration_glasses + 1 : Math.max(0, st.hydration_glasses - 1) }));
                        return { ...prev, hydration_glasses: nextVal };
                      })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        habitCompletions.hydration_glasses 
                          ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={habitCompletions.hydration_glasses}
                          onChange={() => {}} // handled by row click
                          className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                        />
                        <div>
                          <h4 className={`text-xs font-bold ${habitCompletions.hydration_glasses ? 'line-through text-slate-400' : 'text-slate-900'}`}>Hydrate cleanly: 8 glasses</h4>
                          <span className="text-[9px] text-blue-500 font-bold uppercase mt-0.5 block flex items-center">
                            <Droplet className="w-3 h-3 mr-1" /> 2.0L of pure drinking water
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habitStreaks.hydration_glasses}d Streak</span>
                      </div>
                    </div>

                    {/* Habit item 4 */}
                    <div 
                      onClick={() => setHabitCompletions(prev => {
                        const nextVal = !prev.silent_meditation;
                        setHabitStreaks(st => ({ ...st, silent_meditation: nextVal ? st.silent_meditation + 1 : Math.max(0, st.silent_meditation - 1) }));
                        return { ...prev, silent_meditation: nextVal };
                      })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        habitCompletions.silent_meditation 
                          ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={habitCompletions.silent_meditation}
                          onChange={() => {}} // handled by row click
                          className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                        />
                        <div>
                          <h4 className={`text-xs font-bold ${habitCompletions.silent_meditation ? 'line-through text-slate-400' : 'text-slate-900'}`}>Silent meditation decompression</h4>
                          <span className="text-[9px] text-indigo-500 font-bold uppercase mt-0.5 block flex items-center">
                            <Brain className="w-3 h-3 mr-1" /> 10-minutes of diaphragmatic respiration focus
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habitStreaks.silent_meditation}d Streak</span>
                      </div>
                    </div>

                    {/* Habit item 5 */}
                    <div 
                      onClick={() => setHabitCompletions(prev => {
                        const nextVal = !prev.screen_boundary;
                        setHabitStreaks(st => ({ ...st, screen_boundary: nextVal ? st.screen_boundary + 1 : Math.max(0, st.screen_boundary - 1) }));
                        return { ...prev, screen_boundary: nextVal };
                      })}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        habitCompletions.screen_boundary 
                          ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                          : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={habitCompletions.screen_boundary}
                          onChange={() => {}} // handled by row click
                          className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                        />
                        <div>
                          <h4 className={`text-xs font-bold ${habitCompletions.screen_boundary ? 'line-through text-slate-400' : 'text-slate-900'}`}>Evening screen limitation</h4>
                          <span className="text-[9px] text-amber-600 font-bold uppercase mt-0.5 block flex items-center">
                            <Tv className="w-3 h-3 mr-1" /> Screen boundaries 45m before rest
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habitStreaks.screen_boundary}d Streak</span>
                      </div>
                    </div>

                    {/* Custom User-Added Habits */}
                    {customHabits.map((habit) => (
                      <div 
                        key={habit.id}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          habit.completed 
                            ? 'border-slate-150 bg-slate-50/55 text-slate-400 opacity-70' 
                            : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/30'
                        }`}
                        onClick={() => setCustomHabits(prev => prev.map(h => {
                          if (h.id === habit.id) {
                            const nextCompleted = !h.completed;
                            return {
                              ...h,
                              completed: nextCompleted,
                              streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1)
                            };
                          }
                          return h;
                        }))}
                      >
                        <div className="flex items-center space-x-4 min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={habit.completed}
                            onChange={() => {}} // handled by row click
                            className="w-4.5 h-4.5 accent-blue-600 rounded-lg cursor-pointer shrink-0"
                          />
                          <div className="min-w-0 flex-1 pr-4">
                            <h4 className={`text-xs font-bold truncate ${habit.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>{habit.name}</h4>
                            {habit.description && (
                              <p className="text-[10px] text-slate-450 truncate mt-0.5 font-semibold flex items-center">
                                <Sparkles className="w-3 h-3 mr-1 text-[#007AFF] shrink-0" />
                                <span>{habit.description}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <span className="block text-xs font-black text-orange-500 font-mono">🔥 {habit.streak}d Streak</span>
                          <button 
                            onClick={() => setCustomHabits(prev => prev.filter(h => h.id !== habit.id))}
                            className="p-1.5 text-slate-400 hover:text-red-505 hover:text-red-650 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Remove habit"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                  </div>

                  {/* Customize & Add Habits Form */}
                  <div className="mt-6 pt-5 border-t border-slate-100 space-y-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-blue-500 animate-pulse" />
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Quick-Add Recommended Habits</h4>
                    </div>

                    <div className="flex flex-wrap gap-2 py-1">
                      {[
                        { name: "Morning Hydration First", desc: "Drink 1 glass of water before morning coffee to boot metabolic energy" },
                        { name: "Post-Lunch Walk", desc: "10-minute walk after eating to balance glucose triggers" },
                        { name: "Evening Screen Limit", desc: "Activate amber filter and close work apps at 9 PM" },
                        { name: "Gratitude Reflection", desc: "Write 3 goals or positive highlights before bed" },
                        { name: "Calm Mind Pause", desc: "Take ten slow, deliberate diaphragmatic breaths mid-afternoon" }
                      ].map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => {
                            const newHabit: CustomHabit = {
                              id: `custom_preset_${Date.now()}_${pIdx}`,
                              name: preset.name,
                              description: preset.desc,
                              completed: false,
                              streak: 0
                            };
                            setCustomHabits(prev => [...prev, newHabit]);
                          }}
                          className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-[#007AFF] font-bold px-3 py-1.5 rounded-full border border-indigo-100/50 transition cursor-pointer flex items-center space-x-1"
                        >
                          <Plus className="w-3 h-3 text-[#007AFF] stroke-[3px]" />
                          <span>{preset.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-slate-50">
                      <Plus className="w-4 h-4 text-slate-400" />
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Or Define Your Own Custom Habit</h4>
                    </div>
                    
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      if (!newHabitName.trim()) return;
                      const newHabit: CustomHabit = {
                        id: `custom_${Date.now()}`,
                        name: newHabitName.trim(),
                        description: newHabitDesc.trim() || undefined,
                        completed: false,
                        streak: 0
                      };
                      setCustomHabits(prev => [...prev, newHabit]);
                      setNewHabitName('');
                      setNewHabitDesc('');
                    }} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                      <div className="md:col-span-5 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Habit Name</label>
                        <input
                          type="text"
                          required
                          value={newHabitName}
                          onChange={(e) => setNewHabitName(e.target.value)}
                          placeholder="e.g., Run 1.5 miles, cold shower..."
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                        />
                      </div>
                      <div className="md:col-span-5 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Context (Optional)</label>
                        <input
                          type="text"
                          value={newHabitDesc}
                          onChange={(e) => setNewHabitDesc(e.target.value)}
                          placeholder="e.g., 10 min stretch directly in morning"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <button
                          type="submit"
                          className="w-full flex items-center justify-center space-x-1 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl cursor-pointer transition shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Habit</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Streaks visual progress list */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm space-y-6">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Compounding Streaks</h3>

                  {/* Streak widget block */}
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center font-bold">
                        <Flame className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="block text-xs font-extrabold text-slate-900 leading-tight">Master Streak</span>
                        <span className="block text-[10px] text-slate-400 font-bold">Your compounding week pacing</span>
                      </div>
                    </div>
                    <span className="text-xl font-black text-orange-600 font-mono">
                      {masterStreak} {masterStreak === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>

                  {/* Streaks daily grid layout (Mon to Sun checkbox ticks) */}
                  <div className="space-y-4">
                    <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-450 block">This Week's Record</span>
                    
                    <div className="grid grid-cols-7 gap-1 bg-slate-50 border border-slate-100 p-3 rounded-2xl text-center">
                      {[
                        { day: 'M', checked: weeklyRecord[0] },
                        { day: 'T', checked: weeklyRecord[1] },
                        { day: 'W', checked: weeklyRecord[2] },
                        { day: 'T', checked: weeklyRecord[3] },
                        { day: 'F', checked: weeklyRecord[4] },
                        { day: 'S', checked: weeklyRecord[5] },
                        { day: 'S', checked: weeklyRecord[6] }
                      ].map((item, idx) => (
                        <button 
                          key={idx} 
                          title={`Toggle ${item.day}`}
                          onClick={() => {
                            setWeeklyRecord(prev => {
                              const next = [...prev];
                              next[idx] = !next[idx];
                              return next;
                            });
                          }}
                          className="space-y-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400 rounded p-0.5 cursor-pointer"
                        >
                          <span className="block text-[8px] font-bold text-slate-400">{item.day}</span>
                          <div className={`mx-auto w-5 h-5 rounded-full flex items-center justify-center border font-mono text-[9px] font-black transition-colors ${
                            item.checked 
                              ? 'bg-blue-600 border-blue-600 text-white' 
                              : 'bg-white border-slate-200 text-slate-300'
                          }`}>
                            {item.checked ? '✓' : ''}
                          </div>
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400 text-center block leading-normal">
                      Compounding streaks for 3 more days boosts cellular vascular response estimations automatically.
                    </span>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Active Tab View: FUTURE SELF COMPARISON PORTAL */}
          {activeTab === 'future' && (
            <div className="space-y-8 animate-fade-in text-slate-800">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-indigo-600">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-[10px] font-mono font-black uppercase tracking-wider">Predictive Longevity Forecaster</span>
                </div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Future Self Projection</h2>
                <p className="text-xs text-slate-400 font-semibold">
                  Compare your current lifestyle trajectory drift against an optimized future path modeled by our trained predictive systems.
                </p>
              </div>

              {/* 1. SIDE-BY-SIDE INTERACTIVE BENCHMARK WORKBENCH */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Section: Target Parameter Tuning Sliders (5 of 12 cols) */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm space-y-6">
                  <div>
                    <h3 className="font-sans font-extrabold text-base text-slate-950 flex items-center space-x-2">
                      <Target className="w-4 h-4 text-indigo-500" />
                      <span>Optimized Target Habits</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Adjust your future habits to calculate how your trajectories compound over 5 years.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {/* Sleep Duration target */}
                    <div className="space-y-2 leading-relaxed text-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Target Daily Sleep</span>
                        <span className="text-indigo-600 text-[11px] font-mono font-black">{targetSleep} Hours / Day</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" 
                        max="10" 
                        step="0.5"
                        value={targetSleep} 
                        onChange={(e) => setTargetSleep(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-[9px] text-slate-400">
                        <span>Min (5h)</span>
                        <span>Max (10h)</span>
                      </div>
                    </div>

                    {/* Water Intake target */}
                    <div className="space-y-2 leading-relaxed text-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Target Daily Water</span>
                        <span className="text-[#007AFF] text-[11px] font-mono font-black">{targetWater} Glasses / Day</span>
                      </div>
                      <input 
                        type="range" 
                        min="4" 
                        max="12" 
                        step="1"
                        value={targetWater} 
                        onChange={(e) => setTargetWater(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <div className="flex justify-between text-[9px] text-slate-400">
                        <span>4 Glasses</span>
                        <span>12 Glasses</span>
                      </div>
                    </div>

                    {/* Exercise Goal buttons */}
                    <div className="space-y-2 leading-relaxed text-xs">
                      <label className="block text-xs font-bold text-slate-700">Optimized Exercise Output</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['none', 'occasional', 'active', 'athletic'] as const).map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setTargetExercise(ex)}
                            className={`p-2.5 rounded-xl text-[10px] font-bold capitalize transition border text-center ${
                              targetExercise === ex
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                : 'bg-slate-50 hover:bg-slate-100 border-transparent text-slate-500'
                            }`}
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Stress target option buttons */}
                    <div className="space-y-2 leading-relaxed text-xs">
                      <label className="block text-xs font-bold text-slate-700">Optimized Stress Management</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['low', 'moderate', 'high', 'critical'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setTargetStress(st)}
                            className={`p-2.5 rounded-xl text-[10px] font-bold capitalize transition border text-center ${
                              targetStress === st
                                ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                                : 'bg-slate-50 hover:bg-slate-100 border-transparent text-slate-500'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Digital Screen margins */}
                    <div className="space-y-2 leading-relaxed text-xs">
                      <label className="block text-xs font-bold text-slate-700">Digital Margin Restraints</label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['low', 'medium', 'high', 'excessive'] as const).map((scr) => (
                          <button
                            key={scr}
                            type="button"
                            onClick={() => setTargetScreenTime(scr)}
                            className={`p-2.5 rounded-xl text-[10px] font-bold capitalize transition border text-center ${
                              targetScreenTime === scr
                                ? 'bg-teal-50 border-teal-200 text-teal-700'
                                : 'bg-slate-50 hover:bg-slate-100 border-transparent text-slate-500'
                            }`}
                          >
                            {scr === 'low' ? 'Screen-Free prebed' : scr === 'medium' ? 'Standard Restraint' : scr}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section: Side-by-Side Current vs Future Forecast Comparer (7 of 12 cols) */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-[32px] p-6 md:p-8 shadow-sm space-y-6">
                  <div>
                    <h3 className="font-sans font-extrabold text-base text-slate-950">5-Year Longevity Forecast</h3>
                    <p className="text-xs text-[#007AFF] font-bold">
                      Interactive predictions generated by standard multiple linear regression and logistic estimators.
                    </p>
                  </div>

                  {/* Comparisons Row Cards metrics */}
                  <div className="grid grid-cols-3 gap-3 leading-tight">
                    {/* LifeScore metric */}
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                      <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">Year 5 Future Score</span>
                      <div className="flex items-baseline justify-center space-x-1.5 mt-1">
                        <strong className="text-lg font-black text-slate-900">{yearlyFutureRecords[5].optimizedScore}</strong>
                        <span className="text-[10px] text-slate-400 font-semibold">vs {yearlyFutureRecords[5].unoptimizedScore}</span>
                      </div>
                      <span className="block text-[9px] font-extrabold text-[#007AFF] mt-1 bg-blue-50 py-0.5 rounded-md">
                        +{yearlyFutureRecords[5].optimizedScore - yearlyFutureRecords[5].unoptimizedScore} pts shift
                      </span>
                    </div>

                    {/* Stress metric */}
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                      <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">Year 5 Future Risk</span>
                      <div className="flex items-baseline justify-center space-x-1.5 mt-1">
                        <strong className="text-lg font-black text-orange-600">{yearlyFutureRecords[5].optimizedBurnout}%</strong>
                        <span className="text-[10px] text-slate-400 font-semibold">vs {yearlyFutureRecords[5].unoptimizedBurnout}%</span>
                      </div>
                      <span className="block text-[9px] font-extrabold text-emerald-600 mt-1 bg-emerald-50 py-0.5 rounded-md">
                        -{yearlyFutureRecords[5].unoptimizedBurnout - yearlyFutureRecords[5].optimizedBurnout}% risk
                      </span>
                    </div>

                    {/* Age offset metric */}
                    <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-center">
                      <span className="block text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider">Year 5 Trajectory Age</span>
                      <div className="flex items-baseline justify-center space-x-1 mt-1">
                        <strong className="text-lg font-black text-indigo-600">{yearlyFutureRecords[5].optimizedAge} Yrs</strong>
                      </div>
                      <span className="block text-[9px] font-extrabold text-indigo-700 mt-1 bg-indigo-50 py-0.5 rounded-md">
                        Younger by {Math.round((yearlyFutureRecords[5].unoptimizedAge - yearlyFutureRecords[5].optimizedAge) * 10) / 10} Years
                      </span>
                    </div>
                  </div>

                  {/* CUSTOM PREMIUM TRAJECTORY INLINE GRAPH SVG */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono">
                      <span>Baseline Year 0 (Score: {baseline.score})</span>
                      <span>Projection Year 5 (High-Energy Path: {projectedStats.score})</span>
                    </div>

                    {/* Raw responsive SVG dual curve */}
                    <div className="h-44 w-full relative border border-slate-100/60 rounded-2xl p-2 bg-slate-50/50">
                      <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
                        {/* Grids */}
                        <line x1="0" y1="20" x2="500" y2="20" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="60" x2="500" y2="60" stroke="#E2E8F0" strokeDasharray="3" />
                        <line x1="0" y1="100" x2="500" y2="100" stroke="#E2E8F0" strokeDasharray="3" />

                        {(() => {
                          const records = yearlyFutureRecords;
                          // Standardize limits from 20 to 100 for graph representation
                          const mapY = (val: number) => 110 - ((val - 20) / 80) * 100;
                          const pathStep = 500 / 5;

                          let unoptPath = "";
                          let optPath = "";

                          records.forEach((record, idx) => {
                            const x = idx * pathStep;
                            const yUnopt = mapY(record.unoptimizedScore);
                            const yOpt = mapY(record.optimizedScore);

                            unoptPath += `${idx === 0 ? 'M' : 'L'} ${x} ${yUnopt}`;
                            optPath += `${idx === 0 ? 'M' : 'L'} ${x} ${yOpt}`;
                          });

                          return (
                            <>
                              {/* Unoptimized Path lines (Red drift decay) */}
                              <path d={unoptPath} fill="none" stroke="#FDA4AF" strokeWidth="2.5" strokeDasharray="5" strokeLinecap="round" />
                              {/* Optimized Path lines (Glowing Indigo/Blue) */}
                              <path d={optPath} fill="none" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />

                              {/* Nodes on paths */}
                              {records.map((record, idx) => {
                                const x = idx * pathStep;
                                return (
                                  <g key={idx}>
                                    <circle cx={x} cy={mapY(record.unoptimizedScore)} r="3" fill="#F43F5E" />
                                    <circle cx={x} cy={mapY(record.optimizedScore)} r="3.5" fill="#4F46E5" />
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>
                      <div className="absolute inset-x-2 bottom-1 flex justify-between text-[8px] font-mono text-slate-450 pointer-events-none p-1">
                        <span>Year 0</span>
                        <span>Year 1</span>
                        <span>Year 2</span>
                        <span>Year 3</span>
                        <span>Year 4</span>
                        <span>Year 5 (Projected Outlook)</span>
                      </div>
                    </div>

                    {/* Chart Legend */}
                    <div className="flex items-center justify-center space-x-6 text-[10px] font-bold">
                      <span className="flex items-center space-x-1 text-slate-400">
                        <span className="w-3.5 h-0.5 border-t-2 border-dashed border-rose-300 block"></span>
                        <span>Downward Drift (Current Path)</span>
                      </span>
                      <span className="flex items-center space-x-1 text-indigo-700">
                        <span className="w-3.5 h-0.5 bg-indigo-600 block"></span>
                        <span>Optimized Longevity Path</span>
                      </span>
                    </div>

                  </div>
                </div>

              </div>

              {/* SECTION 2: THE FUTURE SELF BIOLOGICAL MIRROR */}
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <span className="text-[10px] font-bold font-mono text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">Future Self Mirror</span>
                  <h3 className="text-xl font-bold text-slate-900">Compare Timeline Trajectories</h3>
                  <p className="text-sm text-slate-500 max-w-xl mx-auto">
                    Select a timeline to overlay your current baseline indices with unoptimized drift and optimized habits compound gains.
                  </p>

                  <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center justify-between max-w-md mx-auto mt-4">
                    <button 
                      type="button"
                      onClick={() => setFutureTimeframe('6-months')} 
                      className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${futureTimeframe === '6-months' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      6 Months
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFutureTimeframe('1-year')} 
                      className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${futureTimeframe === '1-year' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      1 Year
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFutureTimeframe('5-years')} 
                      className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${futureTimeframe === '5-years' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      5 Years
                    </button>
                  </div>
                </div>

                {/* 3-Way Metrics Comparison Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  
                  {/* Current You (Baseline) */}
                  <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[9px] font-bold font-mono text-slate-400 uppercase tracking-widest block">PILLAR 1</span>
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mt-1">
                        <strong className="text-slate-900 text-sm font-black">Current You</strong>
                        <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-md">Status Quo</span>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
                        <span className="text-slate-500 font-bold">Future Score</span>
                        <strong className="text-slate-950 font-black text-sm">{timeframeMetrics.current.score} / 100</strong>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
                        <span className="text-slate-500 font-bold">Future Risk</span>
                        <strong className="text-amber-600 font-black text-sm">{timeframeMetrics.current.burnout}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
                        <span className="text-slate-500 font-bold">Energy Capacity</span>
                        <strong className="text-slate-800 font-black text-sm">{timeframeMetrics.current.energy}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
                        <span className="text-slate-500 font-bold">Recovery Capacity</span>
                        <strong className="text-slate-800 font-black text-sm">{timeframeMetrics.current.recovery}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
                        <span className="text-slate-500 font-bold">Trajectory Age</span>
                        <strong className="text-slate-900 font-black text-sm">{heartAge} Years</strong>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 font-medium text-center italic mt-1">
                      Based on current average baseline.
                    </div>
                  </div>

                  {/* Future You (Continuing Unoptimized track) */}
                  <div className="bg-[#FFF4F4] border border-rose-100 rounded-[32px] p-6 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[9px] font-bold font-mono text-rose-500 uppercase tracking-widest block">PILLAR 2 • {futureTimeframe === '6-months' ? '6-M' : futureTimeframe === '1-year' ? '1-Yr' : '5-Yr'} Outlook</span>
                      <div className="flex items-center justify-between border-b border-rose-100 pb-2.5 mt-1">
                        <strong className="text-slate-950 text-sm font-black">Future You (Current Path)</strong>
                        <span className="text-[9px] bg-red-150 text-red-700 font-bold px-2 py-0.5 rounded-md">The Drift</span>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-xs text-rose-955">
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-rose-600 font-bold">Predicted Future Score</span>
                        <strong className="text-rose-955 font-black text-sm">{timeframeMetrics.unoptimized.score} / 100</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-rose-600 font-bold">Future Risk</span>
                        <strong className="text-rose-900 font-black text-sm">{timeframeMetrics.unoptimized.burnout}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-rose-600 font-bold">Energy Capacity</span>
                        <strong className="text-rose-900 font-black text-sm">{timeframeMetrics.unoptimized.energy}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-rose-600 font-bold">Recovery Capacity</span>
                        <strong className="text-rose-900 font-black text-sm">{timeframeMetrics.unoptimized.recovery}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-rose-600 font-bold">Trajectory Age</span>
                        <strong className="text-rose-955 font-black text-sm">{timeframeMetrics.unoptimized.estimatedAge} Years</strong>
                      </div>
                    </div>

                    <div className="text-[10px] text-red-500 font-bold text-center mt-1">
                      {timeframeMetrics.unoptimized.score < timeframeMetrics.current.score 
                        ? `Drift of -${timeframeMetrics.current.score - timeframeMetrics.unoptimized.score} Future Score points.`
                        : "Steady metrics or mild drift."}
                    </div>
                  </div>

                  {/* Improved Future You (Commit to optimized habits) */}
                  <div className="bg-[#F0FDF4] border border-emerald-100 rounded-[32px] p-6 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[9px] font-bold font-mono text-emerald-600 uppercase tracking-widest block">PILLAR 3 • {futureTimeframe === '6-months' ? '6-M' : futureTimeframe === '1-year' ? '1-Yr' : '5-Yr'} Outlook</span>
                      <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5 mt-1">
                        <strong className="text-emerald-950 text-sm font-black">Improved Future You</strong>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">The Evolution</span>
                      </div>
                    </div>

                    <div className="space-y-3.5 text-xs text-emerald-950">
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-emerald-700 font-bold">Projected Future Score</span>
                        <strong className="text-emerald-900 font-black text-sm">{timeframeMetrics.optimized.score} / 100</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-emerald-700 font-bold">Future Risk</span>
                        <strong className="text-[#007AFF] font-black text-sm">{timeframeMetrics.optimized.burnout}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-emerald-700 font-bold">Energy Capacity</span>
                        <strong className="text-emerald-900 font-black text-sm">{timeframeMetrics.optimized.energy}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-emerald-700 font-bold">Recovery Capacity</span>
                        <strong className="text-emerald-900 font-black text-sm">{timeframeMetrics.optimized.recovery}%</strong>
                      </div>
                      <div className="flex justify-between items-center bg-white/70 p-2.5 rounded-xl">
                        <span className="text-emerald-700 font-bold">Trajectory Age</span>
                        <strong className="text-indigo-650 font-black text-sm">{timeframeMetrics.optimized.estimatedAge} Years</strong>
                      </div>
                    </div>

                    <div className="text-[10px] text-emerald-600 font-bold text-center mt-1">
                      Biological offset of -{Math.round((timeframeMetrics.unoptimized.estimatedAge - timeframeMetrics.optimized.estimatedAge) * 10) / 10} Age Years.
                    </div>
                  </div>

                </div>

                {/* EMOTIONAL CENTERPIECE: MESSAGE FROM FUTURE ME CARD */}
                <div className="border border-slate-200 rounded-[36px] bg-slate-50 shadow-sm p-6 md:p-8 space-y-6">
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-5 gap-3">
                    <div className="space-y-1">
                      <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                        <Mail className="w-5 h-5 text-indigo-500" />
                        <span>📩 Custom Message From Future Self Mirror</span>
                      </h4>
                      <p className="text-xs text-slate-500 font-semibold">
                        A personalized timeline letter reflecting your wellness patterns.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[10px] font-mono text-slate-400 font-bold">Timeline Track:</span>
                      <span className="bg-slate-200 hover:bg-slate-300 font-black rounded-lg px-3 py-1 capitalize">
                        {futureTimeframe === '6-months' ? '6 Months Down the Line' : futureTimeframe === '1-year' ? '1 Year Down the Line' : '5 Years Down the Line'}
                      </span>
                    </div>
                  </div>

                  {/* Future Messages Output Stage */}
                  {!futureMessages[futureTimeframe] && !isGeneratingFutureMessage && (
                    /* Initial Lock state */
                    <div className="flex flex-col items-center justify-center py-12 px-6 bg-white border border-slate-200 rounded-2xl text-center space-y-4 max-w-xl mx-auto">
                      <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Sparkles className="w-7 h-7 animate-pulse" />
                      </div>
                      
                      <div className="space-y-1.5">
                        <h5 className="font-extrabold text-slate-900 text-sm">Temporal Connection Ready to Connect</h5>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium leading-relaxed">
                          Your standard baseline and optimized target matrices are complete. Click to unlock your future tracks and project custom reflective letters.
                        </p>
                      </div>

                      {futureError && (
                        <div className="text-rose-600 bg-rose-50 text-[11px] font-bold p-3 rounded-xl border border-rose-100 max-w-md">
                          {futureError}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => generateFutureMessage(futureTimeframe)}
                        className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs py-3 px-8 rounded-xl shadow-lg hover:shadow-indigo-500/10 transition flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Timeline Message</span>
                      </button>
                    </div>
                  )}

                  {isGeneratingFutureMessage && (
                    /* Transition / Generation Loading screen */
                    <div className="flex flex-col items-center justify-center py-12 px-6 bg-white border border-slate-200 rounded-2xl text-center space-y-4 max-w-xl mx-auto animate-pulse">
                      <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
                      
                      <div className="space-y-1.5">
                        <h5 className="font-extrabold text-slate-900 text-sm">Synchronizing Timeline Pathways...</h5>
                        <div className="space-y-1 text-[11px] font-mono text-slate-400">
                          <p>✓ Calibrating standard multivariate predictive weights</p>
                          <p>✓ Compounding burnout indexes and metabolic coefficients</p>
                          <p className="text-indigo-600 font-bold animate-pulse">✎ Drafting tailored first-person timeline reflections...</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {futureMessages[futureTimeframe] && !isGeneratingFutureMessage && (
                    /* Double side-by-side premium letter results */
                    <div className="space-y-6">
                      
                      {futureMessages[futureTimeframe].isAiGenerated === false && (
                        /* Warning banner with helper instructions to set secrets key */
                        <div className="bg-amber-50/70 border border-amber-150 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-amber-900">
                          <div className="flex items-start md:items-center gap-2.5">
                            <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5 md:mt-0" />
                            <div>
                              <strong className="block font-bold">Standard Analytical Mode Active</strong>
                              <span className="text-[11px] text-amber-800/95">
                                Letters generated using standard mathematical regression heuristics. For advanced, dynamically tailored AI reflections, configure your <strong>GEMINI_API_KEY</strong> secret value.
                              </span>
                            </div>
                          </div>
                          
                          <button 
                            type="button"
                            onClick={() => setActiveTab('settings')} 
                            className="text-[10px] font-bold text-amber-800 hover:text-amber-950 underline shrink-0 cursor-pointer text-left md:text-right"
                          >
                            Configure Secrets Key →
                          </button>
                        </div>
                      )}

                      {/* Letters Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch font-sans">
                        
                        {/* Letter A: Continuing Current Path */}
                        <div className="bg-[#FCFBF9] border border-rose-200 rounded-3xl p-6 md:p-8 flex flex-col justify-between space-y-6 shadow-sm relative overflow-hidden">
                          {/* Top wax seal watermark indicator */}
                          <div className="absolute right-4 top-4 opacity-5 pointer-events-none">
                            <AlertCircle className="w-24 h-24 text-rose-500" />
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-rose-100 pb-3">
                              <span className="text-[10px] font-mono font-bold uppercase text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-md">Path A • Continuing Drift</span>
                              <span className="text-[10px] font-mono text-slate-400 font-bold">Timeline Track A</span>
                            </div>

                            <div className="text-[13px] text-slate-700 leading-relaxed font-sans whitespace-pre-wrap italic">
                              {futureMessages[futureTimeframe].currentPathMessage}
                            </div>
                          </div>

                          <div className="border-t border-rose-150 pt-4 flex items-center justify-between text-[11px] text-rose-600/90 font-semibold font-mono">
                            <span>Status: Status Quo Continued</span>
                            <span>Aged Balance • Year {futureTimeframe === '6-months' ? '0.5' : futureTimeframe === '1-year' ? '1.0' : '5.0'}</span>
                          </div>
                        </div>

                        {/* Letter B: Selecting Optimized Evolution */}
                        <div className="bg-[#FAFBF9] border-2 border-emerald-300 rounded-3xl p-6 md:p-8 flex flex-col justify-between space-y-6 shadow-md relative overflow-hidden">
                          {/* Sparkle emblem seal watermark */}
                          <div className="absolute right-4 top-4 opacity-[0.06] pointer-events-none">
                            <Sparkles className="w-24 h-24 text-emerald-500 animate-pulse" />
                          </div>

                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
                              <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md">Path B • Optimized Evolution</span>
                              <span className="text-[10px] font-mono text-emerald-500 font-bold flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-emerald-400" />
                                <span>Timeline Track B</span>
                              </span>
                            </div>

                            <div className="text-[13px] text-slate-800 leading-relaxed font-sans whitespace-pre-wrap font-medium shadow-inner p-3 rounded-2xl bg-white/40">
                              {futureMessages[futureTimeframe].improvedPathMessage}
                            </div>
                          </div>

                          <div className="border-t border-emerald-150 pt-4 flex items-center justify-between text-[11px] text-emerald-600 font-semibold font-mono">
                            <span>Status: Optimized Goal Compound</span>
                            <span className="text-[#007AFF]">Future Score Index • {timeframeMetrics.optimized.score}</span>
                          </div>
                        </div>

                      </div>

                      {/* Recalibrate & Action section at bottom */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-400">
                        <p className="font-semibold text-center sm:text-left">
                          Adjust your target habits in the sliders above to recalculate these predictive timeline outputs.
                        </p>

                        <button
                          type="button"
                          onClick={() => generateFutureMessage(futureTimeframe)}
                          className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-sm cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Regenerate Correspondence</span>
                        </button>
                      </div>

                    </div>
                  )}

                  {/* Grounded Disclaimer Notice */}
                  <div className="text-center text-[10px] text-slate-400 font-medium font-sans leading-relaxed max-w-xl mx-auto pt-2 border-t border-slate-200">
                    * Temporal Communication Disclaimer: These trajectories represent customized, model-derived statistical calculations backed by current lifestyle indices. This interface does not issue medical claims, diagnoses, or therapeutic claims. It is designed to act as an emotional and neurological motivator.
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* Active Tab View: BIO PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-8 animate-fade-in text-slate-800">
              <div className="space-y-1">
                <h2 className={`text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Prediction Profile Card</h2>
                <p className="text-xs text-slate-400 font-semibold">Comprehensive personal profile status and account overview.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Profile Identity Details Card */}
                <div className={`lg:col-span-2 ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-6 md:p-8 shadow-sm space-y-6`}>
                  
                  {/* Header with avatar */}
                  <div className={`flex items-center space-x-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} pb-6`}>
                    <div className="w-16 h-16 rounded-2xl bg-[#007AFF] flex items-center justify-center text-white text-2xl font-black uppercase shadow-md">
                      {userName ? userName[0] : 'U'}
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{userName || 'User'}</h3>
                      <p className="text-xs text-slate-400 font-semibold">{userEmail || 'guest@echo.ai'}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {isGuest ? (
                          <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-100 font-extrabold px-2 py-0.5 rounded-lg uppercase">
                            Guest Trajectory Mode
                          </span>
                        ) : (
                          <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 font-extrabold px-2 py-0.5 rounded-lg uppercase">
                            Registered ECHO ID
                          </span>
                        )}
                        <span className="text-[9px] bg-indigo-50 text-indigo-600 border border-indigo-100 font-extrabold px-2 py-0.5 rounded-lg uppercase">
                          VIP Premium
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Diagnostic Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 pt-2">
                    <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'}`}>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Estimated Trajectory Age</span>
                      <strong className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'} block mt-1`}>{heartAge} Years</strong>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold">Derived from water pacing, activity, and dynamic neuro-stress biomarkers.</p>
                    </div>

                    <div className={`p-4 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-150'}`}>
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono tracking-wider">Device Status Sync</span>
                      <strong className={`text-2xl font-black ${isDark ? 'text-emerald-400' : 'text-emerald-600'} block mt-1`}>Active Sync</strong>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold">Biological metrics stored offline and secured on this browser environment.</p>
                    </div>
                  </div>

                  {/* Registered Credentials & Settings */}
                  <div className="space-y-4 pt-2">
                    <h4 className={`text-xs font-black uppercase text-slate-400 tracking-wider font-mono border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} pb-1.5`}>Registered Profile Criteria</h4>
                    <div className="grid grid-cols-3 gap-3">
                      <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50/50 border-slate-100'}`}>
                        <span className="text-[9px] text-slate-400 font-bold block uppercase">Hydrate Goal</span>
                        <strong className={`text-xs font-extrabold block mt-0.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>{data.water} Liters</strong>
                      </div>
                      <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50/50 border-slate-100'}`}>
                        <span className="text-[9px] text-slate-400 font-bold block uppercase">Exercise Target</span>
                        <strong className={`text-xs font-extrabold block mt-0.5 capitalize ${isDark ? 'text-white' : 'text-slate-800'}`}>{data.exercise}</strong>
                      </div>
                      <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50/50 border-slate-100'}`}>
                        <span className="text-[9px] text-slate-400 font-bold block uppercase">Circadian Rest</span>
                        <strong className={`text-xs font-extrabold block mt-0.5 ${isDark ? 'text-white' : 'text-slate-800'}`}>{data.sleep} Hours</strong>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Account Operations Panel */}
                <div className="space-y-6">
                  {/* Quick Profile Operations */}
                  <div className={`border rounded-[32px] p-6 shadow-sm space-y-4 ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <h3 className="font-sans font-extrabold text-base flex items-center space-x-2">
                      <Shield className="text-[#007AFF] w-4.5 h-4.5" />
                      <span className={isDark ? 'text-white' : 'text-slate-950'}>Security & Session</span>
                    </h3>
                    
                    <p className="text-xs text-slate-405 text-slate-450 font-semibold leading-normal">
                      Managing your secure sandbox sessions. Signing out will clear active memory caching safely.
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={onLogout}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-100 font-extrabold text-xs text-red-600 transition-all cursor-pointer shadow-sm"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out of Profile</span>
                      </button>
                    </div>
                  </div>

                  {/* Profile Diagnostic Summary Card */}
                  <div className={`border rounded-[32px] p-6 shadow-sm space-y-3 ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'}`}>
                    <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest font-mono">Data Compliance</span>
                    <h4 className={`text-xs font-extrabold leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Privacy & Security Rules</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                      All projections and lifestyle markers are executed client-side inside this secure space. No personal details leave your local browser session.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Active Tab View: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-1">
                <h2 className={`text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>Account Profile Settings</h2>
                <p className="text-xs text-slate-400 font-semibold">Under the hood metadata and client side profile states.</p>
              </div>

              {/* Settings parameters */}
              <div className={`max-w-2xl ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-slate-200'} border rounded-[32px] p-6 md:p-8 shadow-sm space-y-6`}>
                
                {/* Display Preference Section */}
                {toggleTheme && (
                  <div className="space-y-4">
                    <h3 className={`text-xs font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-400'} tracking-wider font-mono border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} pb-1.5`}>Display Preference</h3>
                    <div className={`flex items-center justify-between p-4.5 ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'} border rounded-2xl`}>
                      <div className="space-y-0.5 pr-4">
                        <strong className={`block text-xs font-extrabold ${isDark ? 'text-white' : 'text-slate-900'} leading-tight`}>Interface Design Theme</strong>
                        <p className="text-[10px] text-slate-400 leading-normal font-medium">
                          Toggle between premium light and high contrast dark modes for optimized future self monitoring.
                        </p>
                      </div>
                      <button
                        onClick={toggleTheme}
                        className={`text-[10px] ${isDark ? 'bg-slate-800 hover:bg-slate-700 text-amber-400 border-slate-700' : 'bg-[#007AFF] hover:bg-blue-600 text-white border-blue-500'} font-bold py-2.5 px-4 rounded-xl border transition-all cursor-pointer shadow-sm flex items-center space-x-1.5 shrink-0`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{isDark ? 'Activate Light Mode' : 'Activate Dark Mode'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Section Profile */}
                <div className="space-y-4 pt-2">
                  <h3 className={`text-xs font-black uppercase ${isDark ? 'text-slate-400' : 'text-slate-400'} tracking-wider font-mono border-b ${isDark ? 'border-slate-800' : 'border-slate-100'} pb-1.5`}>Owner Metadata</h3>
                  
                  {profileSaveSuccess && (
                    <div className="p-3 mb-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-[11px] font-bold text-emerald-700 dark:text-emerald-400 text-center animate-pulse">
                      ✓ Registered profile name synchronized securely to storage persistence.
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-450 block">Registered Name</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="e.g. Your Name"
                          className={`flex-grow border ${isDark ? 'border-slate-800 bg-slate-900 text-white focus:border-indigo-500' : 'border-slate-200 bg-white text-slate-800 focus:border-blue-500'} p-3 rounded-xl text-xs font-semibold`}
                        />
                        {editName !== userName && editName.trim().length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (onUpdateProfile) {
                                onUpdateProfile({ name: editName.trim() });
                                setProfileSaveSuccess(true);
                                setTimeout(() => setProfileSaveSuccess(false), 4000);
                              }
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] uppercase px-4 rounded-xl transition-all cursor-pointer shadow-sm min-h-[42px]"
                          >
                            Save
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-450 block">Identifier Hash</label>
                      <input
                        type="text"
                        disabled
                        value={userEmail || "SECURE-BIO-9384-ECHO"}
                        className="w-full bg-slate-50 border border-slate-150 p-3 rounded-xl text-xs font-mono font-semibold text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Profile configurations */}
                <div className="space-y-4 pt-2">
                  <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider font-mono border-b border-slate-100 pb-1.5">Profile Parameters</h3>
                  
                  <div className="flex items-center justify-between p-4.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="space-y-0.5">
                      <strong className="block text-xs font-extrabold text-indigo-600 leading-tight">Offline Persistence Engine</strong>
                      <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-sm">
                        Synchronizes profile state criteria directly with local secure offline memories safely.
                      </p>
                    </div>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded font-black uppercase font-mono">
                      ENABLED
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-4.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="space-y-0.5">
                      <strong className="block text-xs font-extrabold text-slate-900 leading-tight">Secure Profile Export</strong>
                      <p className="text-[10px] text-slate-400 leading-normal font-medium max-w-sm">
                        Extract complete criteria to external standard JSON files cleanly.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const jsonStr = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ userName, currentData: data, baselineMetrics: baseline, heartAge }, null, 2))}`;
                        const dlAnchor = document.createElement('a');
                        dlAnchor.setAttribute('href', jsonStr);
                        dlAnchor.setAttribute('download', 'echo_active_habits.json');
                        document.body.appendChild(dlAnchor);
                        dlAnchor.click();
                        dlAnchor.remove();
                      }}
                      className="text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-3 rounded-xl transition-all shadow-sm flex items-center space-x-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Profile</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Integrated copyright / human designed stamp standard footer */}
          <footer className="pt-8 border-t border-slate-150 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-400 font-semibold gap-3">
            <span>ECHO © 2026. Handcrafted for Future Self Intelligence.</span>
            <span className="inline-flex items-center text-[9px] uppercase tracking-widest font-bold text-indigo-600">
              <Shield className="w-3 h-3 mr-1" /> Verified Sandbox Environment
            </span>
          </footer>

        </div>
      </div>

      </div>

      {/* Premium Future Self Modal Popup */}
      {showFutureSelfModal && modalMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-md transition-all duration-300">
          <div 
            className="bg-[#FCFAF5] dark:bg-slate-950 border border-amber-300/60 dark:border-indigo-500/50 rounded-[32px] max-w-lg w-full shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] relative overflow-hidden flex flex-col p-6 md:p-8 animate-fade-in border-t-[8px] border-t-amber-500 dark:border-t-indigo-500"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {/* Wax Seal / Star Watermark */}
            <div className="absolute -right-8 -top-8 text-amber-500/5 pointer-events-none w-32 h-32">
              <Mail className="w-full h-full" />
            </div>

            {/* Header */}
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-indigo-500/40 flex items-center justify-center text-amber-600 dark:text-indigo-400 shadow-inner">
                <Mail className="w-6 h-6 animate-pulse" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono font-bold uppercase text-amber-600 dark:text-indigo-400 tracking-widest block">Temporal Correspondence</span>
                <h3 className="font-sans font-extrabold text-base text-slate-900 dark:text-white tracking-tight">
                  Letter from Your Future Self
                </h3>
              </div>
            </div>

            {/* Body Preview */}
            <div className="border border-amber-100 dark:border-indigo-500/30 rounded-2xl p-5 mb-6 text-slate-800 dark:text-slate-200 relative bg-amber-50/10 dark:bg-indigo-950/20 shadow-inner">
              <span className="text-[10px] font-bold font-mono text-amber-600 dark:text-indigo-400 block uppercase tracking-wide mb-1.5 text-left">TIMELINE: 1 YEAR OUTLOOK</span>
              
              <div className="font-serif italic text-sm text-slate-700 dark:text-slate-200 leading-relaxed text-left relative max-h-40 overflow-hidden select-none">
                {/* Visual fading vignette over the text preview */}
                <p className="whitespace-pre-wrap">
                  {modalMessage.improvedPathMessage 
                    ? modalMessage.improvedPathMessage.substring(0, 240) + "..." 
                    : "This letter comes from a future you're building today. You chose consistency over drift, and everything changed for us..."}
                </p>
                <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#FCFAF5] dark:from-[#020617] to-transparent pointer-events-none"></div>
              </div>
            </div>

            {/* Explanatory Prompt */}
            <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mb-6 text-center leading-normal">
              A private message has been generated by the Future Self Mirror based on your active wellness vectors.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('future');
                  setFutureTimeframe('1-year');
                  setShowFutureSelfModal(false);
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Read Full Letter</span>
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setActiveTab('future');
                  setShowFutureSelfModal(false);
                }}
                className="flex-1 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/65 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs py-3 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <TrendingUp className="w-3.5 h-3.5 text-slate-400 dark:text-indigo-400" />
                <span>Compare Futures</span>
              </button>

              <button
                type="button"
                onClick={() => setShowFutureSelfModal(false)}
                className="sm:px-4 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 font-bold text-xs py-3 rounded-xl transition-all cursor-pointer text-center"
              >
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
