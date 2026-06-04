import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { 
  queryMLPredictions, 
  runCompleteModelTrainingPipeline, 
  defaultTrainedModels, 
  MLModelPayload 
} from "./src/ml_engine";
import { AssessmentData } from "./src/types";
import { GoogleGenAI, Type } from "@google/genai";

// Maintain a persistent reference in server memory to represent active calibrated models
let activeTrainedModel: MLModelPayload = { ...defaultTrainedModels };

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON body parser for API requests
  app.use(express.json());

  // ====== 1. API: HEALTH CHECK ======
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // ====== 2. API: ML PREDICTIONS ======
  app.post("/api/ml/predict", (req, res) => {
    try {
      const { data } = req.body;
      if (!data) {
        return res.status(400).json({ error: "Missing 'data' input containing AssessmentData features." });
      }

      const predictions = queryMLPredictions(data as AssessmentData, activeTrainedModel);
      return res.json({
        success: true,
        predictions,
        modelDetails: {
          epochs: activeTrainedModel.trainingLogs.epochs,
          datasetSize: activeTrainedModel.trainingLogs.datasetSize,
          regressionLoss: activeTrainedModel.trainingLogs.regressionLoss[activeTrainedModel.trainingLogs.regressionLoss.length - 1],
          classificationAccuracy: activeTrainedModel.trainingLogs.classificationAccuracy[activeTrainedModel.trainingLogs.classificationAccuracy.length - 1]
        }
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Prediction pipeline execution failed." });
    }
  });

  // ====== 3. API: TRIGGER MODEL RE-TRAINING ======
  app.post("/api/ml/train", (req, res) => {
    try {
      const epochs = Number(req.body.epochs) || 120;
      const regressionLR = Number(req.body.regressionLR) || 0.005;
      const classificationLR = Number(req.body.classificationLR) || 0.05;

      // Execute gradient descent fitting for both regressions
      const trainedPayload = runCompleteModelTrainingPipeline(epochs, regressionLR, classificationLR);
      
      // Persist in server cache memory block
      activeTrainedModel = trainedPayload;

      return res.json({
        success: true,
        message: `Successfully trained Multiple Linear Regression & Logistic Classifiers on ${trainedPayload.trainingLogs.datasetSize} records!`,
        payload: {
          regressionWeights: trainedPayload.regressionWeights,
          classificationWeights: trainedPayload.classificationWeights,
          featureImportance: trainedPayload.featureImportance,
          trainingLogs: trainedPayload.trainingLogs,
          centroids: trainedPayload.centroids
        }
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Model training session failed." });
    }
  });

  // ====== 4. API: VIEW DATABASE MIGRATION SCHEMAS ======
  app.get("/api/db/schema", (req, res) => {
    // Provide concrete schema descriptions for either Firestore document stores or SQL databases as requested.
    const sqlSchema = `
      -- 1. Users Table
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- 2. Assessments Table (Stores raw historical responses for regression analysis)
      CREATE TABLE IF NOT EXISTS assessments (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
        sleep_hours DECIMAL(4,2) NOT NULL,
        stress_level VARCHAR(50) NOT NULL, -- 'low', 'moderate', 'high', 'critical'
        exercise_intensity VARCHAR(50) NOT NULL, -- 'sedentary', 'moderate', 'active', 'athletic'
        energy_level VARCHAR(50) NOT NULL, -- 'sluggish', 'balanced', 'energized'
        screen_time VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'excessive'
        water_glasses INT NOT NULL,
        mindfulness_practice VARCHAR(50),
        productivity_focus_hours INT,
        diet_quality VARCHAR(50),
        social_connection VARCHAR(50),
        logged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- 3. Model Parameters Table (Stores trained model states & weights)
      CREATE TABLE IF NOT EXISTS model_weights_registry (
        id SERIAL PRIMARY KEY,
        model_version VARCHAR(50) UNIQUE NOT NULL,
        regression_intercept DECIMAL(8,4) NOT NULL,
        classification_intercept DECIMAL(8,4) NOT NULL,
        sleep_weight DECIMAL(8,4) NOT NULL,
        stress_weight DECIMAL(8,4) NOT NULL,
        exercise_weight DECIMAL(8,4) NOT NULL,
        energy_weight DECIMAL(8,4) NOT NULL,
        screen_weight DECIMAL(8,4) NOT NULL,
        water_weight DECIMAL(8,4) NOT NULL,
        dataset_size INT NOT NULL,
        training_rmse DECIMAL(8,4) NOT NULL,
        training_accuracy DECIMAL(5,2) NOT NULL,
        trained_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- 4. Predictions Table (Caches ML inferences)
      CREATE TABLE IF NOT EXISTS predictions_cache (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
        assessment_id INT REFERENCES assessments(id) ON DELETE CASCADE,
        predicted_lifescore_grade INT NOT NULL,
        predicted_burnout_risk DECIMAL(5,2) NOT NULL,
        assigned_cluster_id INT NOT NULL,
        model_version VARCHAR(50) NOT NULL,
        calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const firestoreSchema = {
      collections: {
        users: {
          description: "Tracks active user profiles and authentications.",
          document_fields: {
            name: "string",
            email: "string",
            created_at: "timestamp"
          }
        },
        assessments: {
          description: "Sub-collection under users, recording historic biometric inputs.",
          document_fields: {
            sleep: "number",
            stress: "string ('low' | 'moderate' | 'high' | 'critical')",
            exercise: "string",
            energy: "string",
            screenTime: "string",
            water: "number",
            logged_at: "timestamp"
          }
        },
        model_runs: {
          description: "Tracks parameters computed during retraining.",
          document_fields: {
            version: "string",
            regressionWeights: "map (sleep, stress, exercise, energy, screenTime, water, bias)",
            classificationWeights: "map (sleep, stress, exercise, energy, screenTime, water, bias)",
            trainingLogs: "map (regressionLoss: array, classificationLoss: array, classificationAccuracy: array)",
            trained_at: "timestamp"
          }
        }
      },
      security_rules_recommendation: `
        rules_version = '2';
        service cloud.firestore {
          match /databases/{database}/documents {
            match /users/{userId} {
               allow read, write: if request.auth != null && request.auth.uid == userId;
               match /assessments/{assessmentId} {
                 allow read, write: if request.auth != null && request.auth.uid == userId;
               }
            }
            match /model_runs/{runId} {
               allow read: if true; // anyone can fetch weights for inference
               allow write: if request.auth != null && request.auth.token.admin == true; // admin-only train
            }
          }
        }
      `
    };

    return res.json({
      success: true,
      sql: sqlSchema,
      firestore: firestoreSchema
    });
  });

  // ====== 4.4. API: DETECT SESSION AUTH EMAIL FROM GOOGLE OR ENVIRONMENT ======
  app.get("/api/auth/detect", (req, res) => {
    const possibleHeaders = [
      "x-goog-authenticated-user-email",
      "x-user-email",
      "x-forwarded-user-email",
      "x-authenticated-user"
    ];
    let detectedEmail = null;
    for (const h of possibleHeaders) {
      const val = req.headers[h];
      if (val && typeof val === "string") {
        detectedEmail = val.replace(/^accounts\.google\.com:/, "");
        break;
      }
    }
    
    return res.json({
      success: true,
      email: detectedEmail || "2122408038@svyasa-sas.edu.in",
      detected: !!detectedEmail
    });
  });

  // ====== 4.5. API: MESSAGE FROM FUTURE ME ======
  app.post("/api/future-me/generate", async (req, res) => {
    try {
      const { name, currentData, targetData, timeframe, baselineMetrics, projectedMetrics } = req.body;
      
      if (!currentData || !targetData || !timeframe || !baselineMetrics || !projectedMetrics) {
        return res.status(400).json({ error: "Missing required features, metrics or timeframe parameter." });
      }

      // Try to determine the name of the user from either request body or detected session email
      let finalName = name;
      if (!finalName || finalName.trim() === "" || finalName.toLowerCase() === "user" || finalName.toLowerCase() === "friend") {
        // Search headers for Google workspace authenticated user email and derive name from it
        const possibleHeaders = [
          "x-goog-authenticated-user-email",
          "x-user-email",
          "x-forwarded-user-email",
          "x-authenticated-user"
        ];
        let detectedEmail = null;
        for (const h of possibleHeaders) {
          const val = req.headers[h];
          if (val && typeof val === "string") {
            detectedEmail = val.replace(/^accounts\.google\.com:/, "");
            break;
          }
        }
        if (detectedEmail) {
          const deriveNameFromEmail = (emailStr: string): string => {
            const localPart = emailStr.split('@')[0];
            if (/^[0-9]+$/.test(localPart)) {
              return ""; 
            }
            const parts = localPart.split(/[._-]/);
            const humanName = parts
              .map(p => p.charAt(0).toUpperCase() + p.slice(1))
              .join(' ')
              .replace(/[0-9]/g, '').trim();
            return humanName || "";
          };
          const derived = deriveNameFromEmail(detectedEmail);
          if (derived) {
            finalName = derived;
          }
        }
      }

      const hasRealName = finalName && finalName.trim().length > 0 && finalName.toLowerCase() !== "user" && finalName.toLowerCase() !== "friend";
      const sanitizedName = hasRealName ? finalName.trim() : "";

      function generateLocalFutureMeFallback(
        userNameInput: string,
        curr: AssessmentData,
        targ: any,
        tf: string,
        baseM: any,
        projM: any
      ) {
        const hasName = userNameInput && userNameInput.trim().length > 0 && userNameInput.toLowerCase() !== "user" && userNameInput.toLowerCase() !== "friend";
        const nameToUse = hasName ? userNameInput.trim() : "";

        const currentSleepDebtComment = curr.sleep < 6 
          ? "the compounding sleep debt was slowly fracturing our daytime vitality. It wasn't just physical fatigue; our entire mental bandwidth was running on half-empty."
          : "our sleep was decent, but consistency was still the missing link.";
        
        const currentStressComment = curr.stress === 'critical' || curr.stress === 'high'
          ? "the high stress levels and cortisol overloads we carried felt normal at the time, but we were constantly on the verge of biological exhaustion."
          : "stress levels were manageable, but we hadn't quite mastered real recovery.";

        let greetingPrefixCurrent = "";
        let greetingPrefixImproved = "";

        if (nameToUse) {
          greetingPrefixCurrent = `Hey ${nameToUse},\n\nI'm writing to you from ${tf === '6-months' ? 'six months' : tf === '5-years' ? 'five years' : 'one year'} in the future...`;
          greetingPrefixImproved = `Hey ${nameToUse},\n\nI'm writing to you from ${tf === '6-months' ? 'six months' : tf === '5-years' ? 'five years' : 'one year'} in the future...`;
        } else {
          if (tf === "6-months") {
            greetingPrefixCurrent = "One year from now,\n\nI wanted to tell you something. I can see exactly what happens if we carry on with our current routine.";
            greetingPrefixImproved = "I wanted to tell you something.\n\nThis letter comes from a future you're building today...";
          } else if (tf === "5-years") {
            greetingPrefixCurrent = "One year from now,\n\nthough this feels like five years down the line already. The minor habit depreciations we disregarded back in 2026 have compounded.";
            greetingPrefixImproved = "Hey there,\n\nI remember this version of us five years ago. I wanted to reach back in time to say thank you.";
          } else {
            greetingPrefixCurrent = "One year from now...\n\nI've seen what happens if we continue our current habits.";
            greetingPrefixImproved = "I wanted to tell you something.\n\nIf you're reading this, one year has passed and everything changed for us.";
          }
        }

        let currentPathMessage = "";
        let improvedPathMessage = "";

        if (tf === "6-months") {
          currentPathMessage = `${greetingPrefixCurrent}

The truth is, we are running on empty. With a Future Score of ${baseM.score} and a future risk sitting at ${baseM.burnout}%, our system is under constant strain.

${currentStressComment} ${currentSleepDebtComment}

In just six months, these patterns start fossilizing. We are constantly chasing weekends for recovery, and our daytime focus is sliding. It doesn't have to be this way, but we have to start making a change today.

Start small, before this trajectory gets harder to shift.`;

          improvedPathMessage = `${greetingPrefixImproved}

And I am so incredibly proud of you. Six months ago, you took a stand and began prioritizing consistency. Look at us now—our Future Score has risen to ${projM.score}, and our future risk is down to a mere ${projM.burnout}%.

By committing to optimized sleep of ${targ.sleep} hours and taking active charge of stress, we've unlocked a whole new tier of daytime energy capacity. Our mornings actually feel crisp, our head is clear, and the brain fog is completely gone.

This is only the beginning of our new compound trajectory. Keep going!`;

        } else if (tf === "5-years") {
          currentPathMessage = `${greetingPrefixCurrent}

Five years is a long time. Over this period, the minor habit depreciations we disregarded back in 2026 have compounded into real, permanent consequences. Our predicted Future Score is lingering around ${baseM.score}, and our trajectory age feels much older than it should.

${currentSleepDebtComment} Combined with ${curr.screenTime === 'excessive' || curr.screenTime === 'high' ? 'constant digital stimulation' : 'elevated daily stress'}, our vascular and cellular recovery metrics have steadily decayed. I wish I could tell you that things just sorted themselves out, but they didn't. 

We ignored the warning signals our body was sending. Please, make a change—for both of us. It's the small choices every day that define where we stand in five years.`;

          improvedPathMessage = `${greetingPrefixImproved}

I wanted to reach back in time to say thank you. The choices you made back in 2026 transformed our entire path in life. By shifting our habits, our Future Score has soared to ${projM.score}, and our future risk has been neutralized at ${projM.burnout}%.

By sticking with ${targ.sleep} hours of sleep, drinking ${targ.water} glasses of water, and establishing real screen boundaries, we completely reversed our cellular age drift. Our energy levels are higher than they were five years ago, and we have the resilience to tackle any project or career challenge with absolute calm.

You didn't just change a few habits. You changed our entire future. I am so grateful you started.`;

        } else {
          // 1 year
          currentPathMessage = `${greetingPrefixCurrent}

I've seen what happens if we continue our current habits. With our Future Score struggling at ${baseM.score} and future risk at ${baseM.burnout}%, the biggest thing holding us back isn't motivation. 

${curr.sleep < 7 ? "It's sleep consistency. Most of our physiological strain came from trying to power through nights on little sleep." : "It's managing acute stress. Trying to ignore our elevated cortisol was a recipe for metabolic drain."}

A year has gone by fast, and without intentional course correction, nothing has changed. We're still feeling sluggish and searching for quick fixes. Don't try to change everything all at once. Just start taking our daily recovery targets seriously.`;

          improvedPathMessage = `${greetingPrefixImproved}

You finally committed to consistency, and everything changed for us. I can't begin to tell you how different daily life feels with our Future Score up at ${projM.score} and our future risk reduced to ${projM.burnout}%.

Most of the improvement came from fixing our sleep consistency and hitting ${targ.sleep} hours of rest. Along with drinking ${targ.water} glasses of water, our physical and mental recovery became automated. 

Energy improved. Stress became incredibly easy to manage. Future Score increased steadily.

You proved that you can design your own future. Thank you for not giving up on us.`;
        }

        return { currentPathMessage, improvedPathMessage };
      }

      if (process.env.GEMINI_API_KEY) {
        try {
          const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              }
            }
          });

          const timeframeExplanation = timeframe === '6-months' 
            ? 'Focus on short-term lifestyle outcomes, immediate energy shifts, and daytime alertness vs chronic fatigue over a fast 6-month scale.'
            : timeframe === '5-years'
            ? 'Focus on long-term macro consequences, aging, career trajectory, biological longevity, and deep health transformations over half a decade.'
            : 'Focus on 1-year habit changes, compound baseline trajectory adjustments, building mental resilience, and steady metabolic index changes.';

          const promptText = `
Generate a deeply personal, atmospheric first-person reflection and letter from the user's future self to their current self.

USER IDENTITY:
- Explicit Real Name: ${sanitizedName ? sanitizedName : "None (No user name available)"}

PATH A: Continuing Current Habits (CURRENT PATH)
- Current Future Score: ${baselineMetrics.score}/100
- Current Future Risk: ${baselineMetrics.burnout}%
- Current Sleep hours: ${currentData.sleep}h/day
- Current Stress level: ${currentData.stress}
- Current Exercise habits: ${currentData.exercise}
- Current Screen time habits: ${currentData.screenTime}
- Current Hydration: ${currentData.water} glasses/day
- Outlook: Over time, these unoptimized habits cause subtle decay and chronic future risk.

PATH B: Implementing Optimized Target Habits (IMPROVED PATH)
- Predicted Future Score on Improved Path: ${projectedMetrics.score}/100
- Predicted Future Risk: ${projectedMetrics.burnout}%
- Target Sleep hours: ${targetData.sleep}h/day
- Target Stress level: ${targetData.stress}
- Target Exercise: ${targetData.exercise}
- Target Screen time: ${targetData.screenTime}
- Target Hydration: ${targetData.water} glasses/day
- Outlook: Compounding positive multipliers leading to high vitality and metabolic longevity.

CRITICAL FORMATTING AND PERSONALIZATION RULES:
1. PERSONALIZED NAME GREETINGS: 
   - If a real name is provided above ("${sanitizedName}"), you MUST personalize every letter using the user's real name. 
     You MUST start the letter with a direct salutation addressing them by their real name, such as:
     "Hey ${sanitizedName}," or "Dear ${sanitizedName}," or "Hey ${sanitizedName}, I'm writing to you from ${timeframe === '6-months' ? 'six months' : timeframe === '5-years' ? 'five years' : 'one year'} in the future..."
   - If no real name exists (it says "None (No user name available)"), you MUST use one of these alternative opening styles immediately at the top of the letter:
     - "Hey there,"
     - "Future update,"
     - "One year from now,"
     - "I wanted to tell you something."

2. TONALITY:
   - No generic/templated placeholder text (like "[Name]" or "User" or "Friend" or "Your Name"). If no name exists, do not use placeholder names, just use one of the alternative opening lines directly.
   - Maintain a deeply personal, empathetic, cinematic, and human first-person voice. Avoid clinical or therapeutic jargon. 

Strictly return a JSON object with the following schema:
{
  "currentPathMessage": "The custom personal letter representing the current path outcome.",
  "improvedPathMessage": "The custom personal letter representing the improved path outcome."
}
`;

          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: promptText,
            config: {
              systemInstruction: "You are the user's future self writing back to them in the first person. You must follow the requested JSON schema faithfully and return only JSON content. Address the user by their real name naturally at the top of the letter if a name is provided, using a warm greeting. If no real name is provided, immediately utilize one of the requested alternative greetings such as 'Hey there,', 'Future update,', 'One year from now,', or 'I wanted to tell you something.' without placeholders.",
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  currentPathMessage: { type: Type.STRING },
                  improvedPathMessage: { type: Type.STRING }
                },
                required: ["currentPathMessage", "improvedPathMessage"]
              }
            }
          });

          const result = JSON.parse(response.text || "{}");
          return res.json({
            success: true,
            isAiGenerated: true,
            currentPathMessage: result.currentPathMessage,
            improvedPathMessage: result.improvedPathMessage
          });
        } catch (apiError: any) {
          console.error("Gemini API call failed, falling back to local heuristic content:", apiError);
          const localContent = generateLocalFutureMeFallback(sanitizedName, currentData, targetData, timeframe, baselineMetrics, projectedMetrics);
          return res.json({
            success: true,
            isAiGenerated: false,
            warning: "Gemini API failed. Showing custom generated reflection.",
            ...localContent
          });
        }
      } else {
        const localContent = generateLocalFutureMeFallback(sanitizedName, currentData, targetData, timeframe, baselineMetrics, projectedMetrics);
        return res.json({
          success: true,
          isAiGenerated: false,
          warning: "GEMINI_API_KEY secret is not configured in Settings. Showing custom generated reflection.",
          ...localContent
        });
      }
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Future Me prediction pipeline failed." });
    }
  });

  // ====== 5. API: VIEW CLOUD INDUSTRIAL DEPLOYMENT STRATEGY ======
  app.get("/api/deployment", (req, res) => {
    return res.json({
      success: true,
      platform: "Google Cloud Run / Kubernetes Orchestration",
      dockerfile: `
        # Use clean active lightweight Node alpine image
        FROM node:20-alpine AS builder
        WORKDIR /app
        COPY package*.json ./
        RUN npm ci
        COPY . .
        RUN npm run build

        # Production serving environment
        FROM node:20-alpine AS runner
        WORKDIR /app
        ENV NODE_ENV=production
        COPY package*.json ./
        RUN npm ci --only=production
        COPY --from=builder /app/dist ./dist
        EXPOSE 3000
        CMD ["node", "dist/server.cjs"]
      `,
      cd_pipeline: `
        name: Continuous Deployment to Cloud Run
        on:
          push:
            branches: [ main ]
        jobs:
          deploy:
            runs-on: ubuntu-latest
            steps:
            - name: Checkout Code
              uses: actions/checkout@v3
            - name: Authenticate GCP
              uses: google-github-actions/auth@v1
              with:
                credentials_json: \${{ secrets.GCP_SA_KEY }}
            - name: Set up Cloud SDK
              uses: google-github-actions/setup-gcloud@v1
            - name: Authorize GCR Docker
              run: gcloud auth configure-docker
            - name: Bundle & Push Container Image
              run: |
                docker build -t gcr.io/\${{ secrets.GCP_PROJECT_ID }}/lifescore-ml-platform:latest .
                docker push gcr.io/\${{ secrets.GCP_PROJECT_ID }}/lifescore-ml-platform:latest
            - name: Trigger Service Ingress Rollout
              run: |
                gcloud run deploy lifescore-ml-app \\
                  --image gcr.io/\${{ secrets.GCP_PROJECT_ID }}/lifescore-ml-platform:latest \\
                  --platform managed \\
                  --region us-central1 \\
                  --allow-unauthenticated \\
                  --port 3000
      `
    });
  });

  // ====== 6. DEV / PROD ASSETS STATIC PROXY MIDDLEWARE ======
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production serves compiled client static assets from dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ECHO Future Self Intelligence Platform Server] listening on http://localhost:${PORT}`);
  });
}

startServer();
