import { AssessmentData } from './types';

export function calculateLifeScore(data: AssessmentData) {
  let score = 50; // base score

  // Sleep hours (optimal is 7-9 hours)
  if (data.sleep >= 7 && data.sleep <= 9) {
    score += 20;
  } else if (data.sleep === 6 || data.sleep === 10) {
    score += 10;
  } else if (data.sleep < 6) {
    score -= (6 - data.sleep) * 8; // penalty for low sleep
  } else if (data.sleep > 10) {
    score -= (data.sleep - 10) * 5;
  }

  // Stress level
  switch (data.stress) {
    case 'low':
      score += 15;
      break;
    case 'moderate':
      score += 10;
      break;
    case 'high':
      score -= 10;
      break;
    case 'critical':
      score -= 25;
      break;
  }

  // Exercise frequency
  switch (data.exercise) {
    case 'athletic':
      score += 15;
      break;
    case 'active':
      score += 12;
      break;
    case 'moderate':
      score += 8;
      break;
    case 'sedentary':
      score -= 10;
      break;
  }

  // Energy level
  switch (data.energy) {
    case 'energized':
      score += 15;
      break;
    case 'balanced':
      score += 10;
      break;
    case 'sluggish':
      score -= 8;
      break;
  }

  // Screen time
  switch (data.screenTime) {
    case 'low':
      score += 10;
      break;
    case 'medium':
      score += 5;
      break;
    case 'high':
      score -= 5;
      break;
    case 'excessive':
      score -= 12;
      break;
  }

  // Water intake (optimal: 8+ glasses or 2L+)
  if (data.water >= 8) {
    score += 10;
  } else if (data.water >= 5) {
    score += 5;
  } else {
    score -= 5;
  }

  // Mindfulness (onboarding optional questions)
  if (data.mindfulness) {
    switch (data.mindfulness) {
      case 'daily':
        score += 8;
        break;
      case 'occasional':
        score += 4;
        break;
    }
  }

  // Focus hours / Productivity (onboarding optional)
  if (data.focusHours !== undefined) {
    if (data.focusHours >= 4 && data.focusHours <= 6) {
      score += 7;
    } else if (data.focusHours > 6) {
      score += 3; // diminishing returns or over-work
    }
  }

  // Diet Quality (onboarding optional)
  if (data.dietQuality) {
    switch (data.dietQuality) {
      case 'excellent':
        score += 8;
        break;
      case 'average':
        score += 4;
        break;
      case 'poor':
        score -= 5;
        break;
    }
  }

  // Social Connection (onboarding optional)
  if (data.socialConnection) {
    switch (data.socialConnection) {
      case 'connected':
        score += 7;
        break;
      case 'moderate':
        score += 4;
        break;
      case 'isolated':
        score -= 8;
        break;
    }
  }

  // Bound score between 20 and 99
  const finalScore = Math.max(20, Math.min(99, Math.round(score)));

  // Calculate Burnout Risk
  let burnout = 30; // base burnout risk
  if (data.stress === 'critical') burnout += 40;
  if (data.stress === 'high') burnout += 25;
  if (data.stress === 'moderate') burnout += 10;
  if (data.stress === 'low') burnout -= 15;

  if (data.sleep < 6) burnout += 20;
  if (data.sleep === 6) burnout += 10;
  if (data.energy === 'sluggish') burnout += 15;
  if (data.screenTime === 'excessive') burnout += 15;
  if (data.exercise === 'sedentary') burnout += 10;

  const finalBurnout = Math.max(5, Math.min(95, Math.round(burnout)));

  // Future Trend prediction text
  let trajectory = 'Stable Trajectory';
  let trajectoryDescription = 'Your metrics indicate steady lifestyle parameters with moderate adaptability.';
  let trajectoryColor = 'text-blue-600 bg-blue-50 border-blue-100';

  if (finalScore >= 80 && finalBurnout < 30) {
    trajectory = 'Optimal Trajectory';
    trajectoryDescription = 'Exceptional compounding wellness and low physiological depreciation over standard timelines.';
    trajectoryColor = 'text-emerald-600 bg-emerald-50 border-emerald-100';
  } else if (finalScore >= 65 && finalBurnout <= 50) {
    trajectory = 'Rising Trajectory';
    trajectoryDescription = 'Gradual upwards momentum. Incremental habit compounding is leading to high lifestyle resilience.';
    trajectoryColor = 'text-teal-600 bg-teal-50 border-teal-100';
  } else if (finalBurnout >= 70 || finalScore < 50) {
    trajectory = 'High Exhaustion Risk';
    trajectoryDescription = 'Accelerated burnout metrics suggest vital energy decay unless acute physical stressors are mitigated.';
    trajectoryColor = 'text-amber-600 bg-amber-50 border-amber-100';
  } else if (finalScore < 60) {
    trajectory = 'Downward Drift';
    trajectoryDescription = 'Passive habit depreciation indicates a slow down-turning index on longevity and attention metrics.';
    trajectoryColor = 'text-rose-600 bg-rose-50 border-rose-100';
  }

  // Estimated Wellness Age (relative to peer benchmark 30)
  const wellnessAgeOffset = Math.round((65 - finalScore) * 0.15);
  const estimatedAge = 30 + wellnessAgeOffset;

  // Generate actionable improvement suggestions
  const opportunities = [];

  if (data.sleep < 7) {
    opportunities.push({
      id: 'sleep-opt',
      title: 'Optimize Rest Recovery',
      action: 'Increase average rest to 7.5 hours',
      impact: '+12 Future Score Points',
      category: 'Rest',
      color: 'bg-indigo-50 border border-indigo-100 text-indigo-700',
    });
  }

  if (data.stress === 'critical' || data.stress === 'high') {
    opportunities.push({
      id: 'stress-opt',
      title: 'Cortical Stress Deflator',
      action: 'Introduce 10 mins of daily structured decompression',
      impact: '-18% Future Risk',
      category: 'Mind',
      color: 'bg-emerald-50 border border-emerald-100 text-emerald-700',
    });
  }

  if (data.exercise === 'sedentary') {
    opportunities.push({
      id: 'exercise-opt',
      title: 'Low-Intensity Movement Spikes',
      action: 'Target 3 moderate 20-minute sessions per week',
      impact: '+8 Future Score Points',
      category: 'Physio',
      color: 'bg-teal-50 border border-teal-100 text-teal-700',
    });
  }

  if (data.water < 6) {
    opportunities.push({
      id: 'water-opt',
      title: 'Rehydration Target',
      action: 'Integrate 8 glasses (2L) of pure water intake daily',
      impact: '+5 Future Score Points',
      category: 'Hydration',
      color: 'bg-sky-50 border border-sky-100 text-sky-700',
    });
  }

  if (data.screenTime === 'excessive' || data.screenTime === 'high') {
    opportunities.push({
      id: 'screen-opt',
      title: 'Dopaminergic Reset Boundaries',
      action: 'Limit digital screen hours to less than 4h/day',
      impact: '-10% Mental Fatigue',
      category: 'Habits',
      color: 'bg-amber-50 border border-amber-100 text-amber-700',
    });
  }

  // Backup if there are few recommendations
  if (opportunities.length === 0) {
    opportunities.push({
      id: 'general-opt',
      title: 'Aerobic Threshold Elevate',
      action: 'Advance work break movement intervals to 45 mins',
      impact: '+4 Future Score Points',
      category: 'Fitness',
      color: 'bg-sky-50 border border-sky-100 text-sky-700',
    });
  }

  return {
    score: finalScore,
    burnout: finalBurnout,
    trajectory,
    trajectoryDescription,
    trajectoryColor,
    estimatedAge,
    opportunities,
  };
}

export const defaultGuestData: AssessmentData = {
  sleep: 6,
  stress: 'high',
  exercise: 'sedentary',
  energy: 'sluggish',
  screenTime: 'high',
  water: 4,
};

export const defaultOnboardedData: AssessmentData = {
  sleep: 7.5,
  stress: 'moderate',
  exercise: 'active',
  energy: 'balanced',
  screenTime: 'medium',
  water: 7,
  mindfulness: 'occasional',
  focusHours: 5,
  dietQuality: 'average',
  socialConnection: 'connected',
};
