import { AssessmentData } from './types';

// Types for ML Model Weights and Training Details
export interface ModelWeights {
  sleep: number;
  stress: number;
  exercise: number;
  energy: number;
  screenTime: number;
  water: number;
  bias: number;
}

export interface ClusterInfo {
  id: number;
  name: string;
  centroid: {
    sleep: number;
    stress: number;
    exercise: number;
    energy: number;
    screenTime: number;
    water: number;
  };
  description: string;
  archetype: string;
  futureLongevityImpact: number; // expected change in lifespan
}

export interface TrainingLogs {
  regressionLoss: number[];
  classificationLoss: number[];
  classificationAccuracy: number[];
  epochs: number;
  datasetSize: number;
}

export interface MLModelPayload {
  regressionWeights: ModelWeights;
  classificationWeights: ModelWeights;
  centroids: ClusterInfo[];
  featureImportance: { feature: string; weight: number; contribution: 'positive' | 'negative'; description: string }[];
  trainingLogs: TrainingLogs;
}

// Helper to convert AssessmentData to numeric array
// Inputs: sleep, stress (1-4), exercise (1-4), energy (1-3), screenTime (1-4), water (glasses)
export function dataToFeatures(data: AssessmentData): number[] {
  const stressMap = { low: 1, moderate: 2, high: 3, critical: 4 };
  const exerciseMap = { sedentary: 1, moderate: 2, active: 3, athletic: 4 };
  const energyMap = { sluggish: 1, balanced: 2, energized: 3 };
  const screenMap = { low: 1, medium: 2, high: 3, excessive: 4 };

  const stressVal = stressMap[data.stress] || 2;
  const exerciseVal = exerciseMap[data.exercise] || 2;
  const energyVal = energyMap[data.energy] || 2;
  const screenVal = screenMap[data.screenTime] || 2;

  return [
    data.sleep,
    stressVal,
    exerciseVal,
    energyVal,
    screenVal,
    data.water
  ];
}

export const featureNames = ['sleep', 'stress', 'exercise', 'energy', 'screenTime', 'water'];
export const humanFeatureLabels: Record<string, string> = {
  sleep: 'Rest Recovery (Sleep Hours)',
  stress: 'Cortical Stress Control',
  exercise: 'Vascular Movement Spikes',
  energy: 'Metabolic Energy Baseline',
  screenTime: 'Screen Boundary Habits',
  water: 'Water Intake & Hydration'
};

// Generates high-fidelity synthetic wellness datasets (e.g., 500 records)
export function generateSyntheticDataset(size = 500): { features: number[][], regressionTargets: number[], classificationTargets: number[] } {
  const dataset: number[][] = [];
  const regressionTargets: number[] = [];
  const classificationTargets: number[] = [];

  // Seed coordinates to ensure stability
  for (let i = 0; i < size; i++) {
    // Inject realistic variations
    const sleep = 4 + Math.random() * 6.5; // 4 to 10.5 hours
    const stress = Math.floor(Math.random() * 4) + 1; // 1 to 4
    const exercise = Math.floor(Math.random() * 4) + 1; // 1 to 4
    const energy = Math.floor(Math.random() * 3) + 1; // 1 to 3
    const screenTime = Math.floor(Math.random() * 4) + 1; // 1 to 4
    const water = 2 + Math.floor(Math.random() * 11); // 2 to 12 glasses

    const row = [sleep, stress, exercise, energy, screenTime, water];
    dataset.push(row);

    // Compute synthetic TRUE LifeScore (continuous target for regression)
    // Positive factors: sleep (optimum ~8), exercise, energy, water
    // Negative factors: stress, screenTime
    let trueScoreObj = 45;
    const sleepDeviation = Math.abs(sleep - 8);
    trueScoreObj += (12 - sleepDeviation * 6); // sleep premium
    trueScoreObj += (exercise * 7);
    trueScoreObj += (energy * 6);
    trueScoreObj += (water * 1.5);
    trueScoreObj -= (stress * 8);
    trueScoreObj -= (screenTime * 4);
    // Add minor Gaussian noise
    trueScoreObj += (Math.random() - 0.5) * 5;
    const boundedScore = Math.max(20, Math.min(99, Math.round(trueScoreObj)));
    regressionTargets.push(boundedScore);

    // Compute synthetic TRUE Burnout risk classification target (1 for high burnout, 0 for healthy)
    // Risk triggers: high stress, poor sleep, sluggish energy, heavy screen exposure, poor exercise
    let riskFactor = -2.0; // logit intercept
    riskFactor += (stress * 1.5);
    riskFactor += (screenTime * 0.8);
    riskFactor -= (sleep * 0.5);
    riskFactor -= (exercise * 0.6);
    riskFactor -= (energy * 0.7);
    if (water < 5) riskFactor += 0.5;

    const prob = 1 / (1 + Math.exp(-riskFactor));
    const isBurnout = prob > 0.5 ? 1 : 0;
    classificationTargets.push(isBurnout);
  }

  return { features: dataset, regressionTargets, classificationTargets };
}

// 1. Train Multiple Linear Regression via Gradient Descent
export function trainRegression(
  features: number[][],
  targets: number[],
  epochs = 100,
  lr = 0.005
): { weights: ModelWeights; lossHistory: number[] } {
  // Initialize weights
  const w = [0.5, -0.5, 0.5, 0.5, -0.5, 0.5]; // sleep, stress, exercise, energy, screenTime, water
  let b = 50.0;
  const lossHistory: number[] = [];

  const m = features.length;
  for (let step = 0; step < epochs; step++) {
    let mse = 0;
    const dw = [0, 0, 0, 0, 0, 0];
    let db = 0;

    for (let i = 0; i < m; i++) {
      const x = features[i];
      const y = targets[i];
      
      // prediction
      const yHat = w[0]*x[0] + w[1]*x[1] + w[2]*x[2] + w[3]*x[3] + w[4]*x[4] + w[5]*x[5] + b;
      const error = yHat - y;
      mse += error * error;

      // accumulate gradients
      for (let j = 0; j < 6; j++) {
        dw[j] += error * x[j];
      }
      db += error;
    }

    mse = mse / m;
    lossHistory.push(parseFloat(mse.toFixed(2)));

    // update weights
    for (let j = 0; j < 6; j++) {
      w[j] -= lr * (dw[j] / m);
    }
    b -= lr * (db / m);
  }

  return {
    weights: {
      sleep: w[0],
      stress: w[1],
      exercise: w[2],
      energy: w[3],
      screenTime: w[4],
      water: w[5],
      bias: b
    },
    lossHistory
  };
}

// 2. Train Logistic Regression for Burnout Risk Classification
export function trainClassification(
  features: number[][],
  targets: number[],
  epochs = 100,
  lr = 0.05
): { weights: ModelWeights; lossHistory: number[]; accuracyHistory: number[] } {
  // Init weights for binary classification
  const w = [0.1, 0.8, -0.2, -0.2, 0.4, -0.1]; // sleep, stress, exercise, energy, screenTime, water
  let b = -1.0;
  
  const lossHistory: number[] = [];
  const accuracyHistory: number[] = [];
  const m = features.length;

  for (let step = 0; step < epochs; step++) {
    let crossEntropy = 0;
    let correct = 0;
    const dw = [0, 0, 0, 0, 0, 0];
    let db = 0;

    for (let i = 0; i < m; i++) {
      const x = features[i];
      const y = targets[i]; // 0 or 1

      const z = w[0]*x[0] + w[1]*x[1] + w[2]*x[2] + w[3]*x[3] + w[4]*x[4] + w[5]*x[5] + b;
      const p = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));

      // Binary Cross Entropy Loss
      const term1 = y * Math.log(Math.max(1e-15, p));
      const term2 = (1 - y) * Math.log(Math.max(1e-15, 1 - p));
      crossEntropy -= (term1 + term2);

      // Prediction accuracy check
      const pred = p >= 0.5 ? 1 : 0;
      if (pred === y) correct++;

      // Gradient accumulate
      const err = p - y;
      for (let j = 0; j < 6; j++) {
        dw[j] += err * x[j];
      }
      db += err;
    }

    crossEntropy = crossEntropy / m;
    lossHistory.push(parseFloat(crossEntropy.toFixed(4)));
    accuracyHistory.push(parseFloat(((correct / m) * 100).toFixed(1)));

    // update weights
    for (let j = 0; j < 6; j++) {
      w[j] -= lr * (dw[j] / m);
    }
    b -= lr * (db / m);
  }

  return {
    weights: {
      sleep: w[0],
      stress: w[1],
      exercise: w[2],
      energy: w[3],
      screenTime: w[4],
      water: w[5],
      bias: b
    },
    lossHistory,
    accuracyHistory
  };
}

// 3. K-Means Clustering implementation
export function trainClustering(features: number[][], k = 4): ClusterInfo[] {
  // Define 4 static archetype descriptions
  const archetypes = [
    { name: "Optimal Vitality Expert", desc: "Balanced active physical output paired with sleep-restoration hygiene and controlled screen bounds.", impact: 8.5 },
    { name: "High-Pressure Academic/Worker", desc: "High stress, heavy digital exposure, and suppressed recovery metrics. High risk of burnout.", impact: -4.2 },
    { name: "Sedentary Quiet Companion", desc: "Low physical movement habits with medium water intake. Benefits from introductory training.", impact: 1.1 },
    { name: "Hydrated Wellness Devotee", desc: "Keeps athletic movement and hydration indices strong, but shows occasional stress patterns.", impact: 5.4 }
  ];

  // Initialize centroids near representative profiles
  // Centroid shape: sleep, stress, exercise, energy, screenTime, water
  const centroids: ClusterInfo[] = [
    {
      id: 0,
      name: archetypes[0].name,
      description: archetypes[0].desc,
      archetype: "Optimal Health",
      futureLongevityImpact: archetypes[0].impact,
      centroid: { sleep: 8.0, stress: 1.2, exercise: 3.5, energy: 2.8, screenTime: 1.5, water: 9.0 }
    },
    {
      id: 1,
      name: archetypes[1].name,
      description: archetypes[1].desc,
      archetype: "Burnout Strain",
      futureLongevityImpact: archetypes[1].impact,
      centroid: { sleep: 5.5, stress: 3.6, exercise: 1.5, energy: 1.3, screenTime: 3.8, water: 4.5 }
    },
    {
      id: 2,
      name: archetypes[2].name,
      description: archetypes[2].desc,
      archetype: "Passive Inactive",
      futureLongevityImpact: archetypes[2].impact,
      centroid: { sleep: 6.8, stress: 2.2, exercise: 1.2, energy: 1.9, screenTime: 2.8, water: 5.5 }
    },
    {
      id: 3,
      name: archetypes[3].name,
      description: archetypes[3].desc,
      archetype: "Vascular Active",
      futureLongevityImpact: archetypes[3].impact,
      centroid: { sleep: 7.2, stress: 2.5, exercise: 3.2, energy: 2.3, screenTime: 2.5, water: 8.5 }
    }
  ];

  // Run 10 iterations of K-Means assignment & update
  const m = features.length;
  for (let iter = 0; iter < 10; iter++) {
    const clusterSums = centroids.map(() => [0, 0, 0, 0, 0, 0]);
    const clusterCounts = centroids.map(() => 0);

    for (let i = 0; i < m; i++) {
      const x = features[i];
      
      // find closest centroid using Euclidean distance
      let minDistance = Infinity;
      let bestClusterId = 0;

      for (let c = 0; c < k; c++) {
        const cent = centroids[c].centroid;
        let dist = 0;
        dist += Math.pow(x[0] - cent.sleep, 2);
        dist += Math.pow(x[1] - cent.stress, 2);
        dist += Math.pow(x[2] - cent.exercise, 2);
        dist += Math.pow(x[3] - cent.energy, 2);
        dist += Math.pow(x[4] - cent.screenTime, 2);
        dist += Math.pow(x[5] - cent.water, 2);

        if (dist < minDistance) {
          minDistance = dist;
          bestClusterId = c;
        }
      }

      // accumulate
      for (let j = 0; j < 6; j++) {
        clusterSums[bestClusterId][j] += x[j];
      }
      clusterCounts[bestClusterId]++;
    }

    // Update centroids
    for (let c = 0; c < k; c++) {
      const cnt = clusterCounts[c];
      if (cnt > 0) {
        centroids[c].centroid = {
          sleep: parseFloat((clusterSums[c][0] / cnt).toFixed(2)),
          stress: parseFloat((clusterSums[c][1] / cnt).toFixed(2)),
          exercise: parseFloat((clusterSums[c][2] / cnt).toFixed(2)),
          energy: parseFloat((clusterSums[c][3] / cnt).toFixed(2)),
          screenTime: parseFloat((clusterSums[c][4] / cnt).toFixed(2)),
          water: parseFloat((clusterSums[c][5] / cnt).toFixed(2))
        };
      }
    }
  }

  return centroids;
}

// Full Model Training Pipeline Executor
export function runCompleteModelTrainingPipeline(
  epochs = 120,
  regressionLR = 0.005,
  classificationLR = 0.05
): MLModelPayload {
  const { features, regressionTargets, classificationTargets } = generateSyntheticDataset(500);

  const regResult = trainRegression(features, regressionTargets, epochs, regressionLR);
  const classResult = trainClassification(features, classificationTargets, epochs, classificationLR);
  const centroids = trainClustering(features, 4);

  // Compute feature importance from Regression Coefficients
  // Larger coefficient (positive or negative) signifies higher importance
  const w = regResult.weights;
  const rawParams = [
    { key: 'sleep', val: w.sleep, desc: 'Rest length directly rebuilds cellular integrity.' },
    { key: 'stress', val: w.stress, desc: 'Chronic stress triggers physiological strain.' },
    { key: 'exercise', val: w.exercise, desc: 'Exercise increases cardio resistance.' },
    { key: 'energy', val: w.energy, desc: 'Energy levels index chemical baseline performance.' },
    { key: 'screenTime', val: w.screenTime, desc: 'Late screen blue light disrupts recovery.' },
    { key: 'water', val: w.water, desc: 'Hydration supports enzymatic cellular reactions.' }
  ];

  // Absolute sum for percentage distribution
  const sumAbs = rawParams.reduce((sum, item) => sum + Math.abs(item.val), 0);
  const featureImportance = rawParams.map(item => ({
    feature: item.key,
    weight: parseFloat(((Math.abs(item.val) / sumAbs) * 100).toFixed(1)),
    contribution: item.val >= 0 ? 'positive' as const : 'negative' as const,
    description: item.desc
  })).sort((a, b) => b.weight - a.weight);

  return {
    regressionWeights: regResult.weights,
    classificationWeights: classResult.weights,
    centroids,
    featureImportance,
    trainingLogs: {
      regressionLoss: regResult.lossHistory,
      classificationLoss: classResult.lossHistory,
      classificationAccuracy: classResult.accuracyHistory,
      epochs,
      datasetSize: features.length
    }
  };
}

// Generate fully trained default models on module load
export const defaultTrainedModels: MLModelPayload = runCompleteModelTrainingPipeline(100);

// Use trained ML weights to generate direct predictions
export function queryMLPredictions(
  data: AssessmentData,
  models: MLModelPayload = defaultTrainedModels
): {
  score: number;
  burnout: number;
  clusterId: number;
  cluster: ClusterInfo;
  recommendations: { id: string; title: string; action: string; impact: string; category: string; color: string }[];
  opportunities?: { id: string; title: string; action: string; impact: string; category: string; color: string }[];
} {
  const x = dataToFeatures(data);

  // 1. LifeScore Continuous Regression Estimation
  const rw = models.regressionWeights;
  let rawScore = rw.sleep*x[0] + rw.stress*x[1] + rw.exercise*x[2] + rw.energy*x[3] + rw.screenTime*x[4] + rw.water*x[5] + rw.bias;
  
  // Extra smart caps: let's bound sleep deviations to reward a sweet spot around 7.5 - 9.0 hours
  const sleepDiff = Math.abs(data.sleep - 8.0);
  if (sleepDiff > 2.0) {
    rawScore -= (sleepDiff - 2.0) * 5; // extra biological penalty
  }
  const score = Math.max(20, Math.min(99, Math.round(rawScore)));

  // 2. Logistic Burnout Risk Classification Probability
  const cw = models.classificationWeights;
  const z = cw.sleep*x[0] + cw.stress*x[1] + cw.exercise*x[2] + cw.energy*x[3] + cw.screenTime*x[4] + cw.water*x[5] + cw.bias;
  const prob = 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
  const burnout = Math.max(5, Math.min(95, Math.round(prob * 100)));

  // 3. User Clustering Centroid Search
  let minDistance = Infinity;
  let assignedClusterId = 0;
  for (let c = 0; c < models.centroids.length; c++) {
    const cent = models.centroids[c].centroid;
    let dist = 0;
    dist += Math.pow(x[0] - cent.sleep, 2);
    dist += Math.pow(x[1] - cent.stress, 2);
    dist += Math.pow(x[2] - cent.exercise, 2);
    dist += Math.pow(x[3] - cent.energy, 2);
    dist += Math.pow(x[4] - cent.screenTime, 2);
    dist += Math.pow(x[5] - cent.water, 2);

    if (dist < minDistance) {
      minDistance = dist;
      assignedClusterId = c;
    }
  }
  const cluster = models.centroids[assignedClusterId];

  // 4. Custom Model Recommendation Builder
  // Rank opportunities by actual model-derived Feature Importance!
  const recommendations: { id: string; title: string; action: string; impact: string; category: string; color: string }[] = [];

  // Match gaps and offer recommendations backed by feature weights
  const orderedImportance = [...models.featureImportance];
  for (const feat of orderedImportance) {
    if (feat.feature === 'sleep' && data.sleep < 7.2) {
      recommendations.push({
        id: 'sleep-opt',
        title: 'Sleep Window Restoration (Rank 1)',
        action: `Increase rest to 7.8 hours. Boosted by ${feat.weight}% model coefficient relevance.`,
        impact: `+${Math.round(feat.weight * 0.4)} LifeScore Points`,
        category: 'Rest Recovery',
        color: 'bg-indigo-50 border border-indigo-100 text-indigo-700'
      });
    } else if (feat.feature === 'stress' && (data.stress === 'high' || data.stress === 'critical')) {
      recommendations.push({
        id: 'stress-opt',
        title: 'Nervous System Rhythm Decompress (Rank 2)',
        action: `Active paced breathing and focus training. Decreased by ${feat.weight}% model stress impact coefficient.`,
        impact: `-${Math.round(feat.weight * 0.5)}% Burnout Risk`,
        category: 'Mind Resilience',
        color: 'bg-emerald-50 border border-emerald-100 text-emerald-700'
      });
    } else if (feat.feature === 'exercise' && data.exercise === 'sedentary') {
      recommendations.push({
        id: 'exercise-opt',
        title: 'Metabolic Threshold Movement Catalyst',
        action: `Target 3 key 20-minute moderately active aerobic sessions per week. Linked to ${feat.weight}% model motion factor.`,
        impact: `+${Math.round(feat.weight * 0.35)} LifeScore Points`,
        category: 'Cardio Fitness',
        color: 'bg-teal-50 border border-teal-100 text-teal-700'
      });
    } else if (feat.feature === 'water' && data.water < 7) {
      recommendations.push({
        id: 'water-opt',
        title: 'Fluid Balance Reset Optimization',
        action: `Integrate 8 glasses daily. Hydration commands ${feat.weight}% model biological multiplier impact.`,
        impact: `+${Math.round(feat.weight * 0.25)} LifeScore Points`,
        category: 'Hydration',
        color: 'bg-sky-50 border border-sky-100 text-sky-700'
      });
    } else if (feat.feature === 'screenTime' && (data.screenTime === 'high' || data.screenTime === 'excessive')) {
      recommendations.push({
        id: 'screen-opt',
        title: 'Digital Fatigue Barrier Reset',
        action: `Commit to closing technical devices 45m before bed. Highly weighted by ${feat.weight}% coefficient fatigue correlation.`,
        impact: `-${Math.round(feat.weight * 0.3)}% Fatigue Index`,
        category: 'Digital Habits',
        color: 'bg-amber-50 border border-amber-100 text-amber-700'
      });
    }
  }

  // Backup option
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'general-opt',
      title: 'Aerobic Movement Accelerator',
      action: 'Increase current task pacing. Optimizes baseline system coefficients.',
      impact: '+4 LifeScore Points',
      category: 'Fitness',
      color: 'bg-sky-50 border border-sky-100 text-sky-700'
    });
  }

  return {
    score,
    burnout,
    clusterId: assignedClusterId,
    cluster,
    recommendations,
    opportunities: recommendations
  };
}

// Calculate the 5-Year Trajectory prediction coordinates
// Comparing unoptimized base drift vs optimized longevity-enabled path.
export interface FutureProjectionRecord {
  year: number;
  unoptimizedScore: number;
  optimizedScore: number;
  unoptimizedBurnout: number;
  optimizedBurnout: number;
  unoptimizedAge: number;
  optimizedAge: number;
}

export function computeFutureYearlyProjections(
  currentScore: number,
  currentBurnout: number,
  currentAge: number,
  optimizedScore: number,
  optimizedBurnout: number
): FutureProjectionRecord[] {
  const records: FutureProjectionRecord[] = [];

  for (let year = 0; year <= 5; year++) {
    // Unoptimized path is gradual decay over time (e.g. -1.2 score points per year, +2.5 burnout, and age increases by 1 each year)
    const driftS = currentScore - (year * 1.5);
    const driftB = currentBurnout + (year * 3.0);
    const driftAge = currentAge + year;

    // Optimized path combines fast initial progress then compounding stability
    const optS = currentScore + ((optimizedScore - currentScore) * (1 - Math.exp(-year * 1.2)));
    const optB = currentBurnout - ((currentBurnout - optimizedBurnout) * (1 - Math.exp(-year * 1.2)));
    // Real biological rate decelerates with optimized score!
    const biologicalSpeed = Math.max(0.4, 1.0 - (optS / 100) * 0.4); // ages only 0.6 years per calendar year!
    const optAge = currentAge + (year * biologicalSpeed);

    records.push({
      year,
      unoptimizedScore: Math.round(Math.max(20, Math.min(99, driftS))),
      optimizedScore: Math.round(Math.max(20, Math.min(99, optS))),
      unoptimizedBurnout: Math.round(Math.max(5, Math.min(95, driftB))),
      optimizedBurnout: Math.round(Math.max(5, Math.min(95, optB))),
      unoptimizedAge: parseFloat(driftAge.toFixed(1)),
      optimizedAge: parseFloat(optAge.toFixed(1))
    });
  }

  return records;
}
