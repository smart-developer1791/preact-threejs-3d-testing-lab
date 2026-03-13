import { useState, useCallback, useRef } from "preact/hooks";
import { ThreeBackground } from "./components/ThreeBackground";
import { TestWizard } from "./components/TestWizard";
import { ResultsScreen } from "./components/ResultsScreen";
import { testConfig } from "./data/testData";

// API integration guide:
// - Loading test config from API: see README ("API Integration / Load questions from API")
// - Submitting results: use `handleTestComplete` as the submit integration point
export function App() {
  const [appState, setAppState] = useState("active");
  const [result, setResult] = useState(null);
  const backgroundRef = useRef(null);
  const totalSteps = testConfig.steps.length;

  const handleStepChange = useCallback(
    (step) => {
      if (backgroundRef.current && backgroundRef.current.setMood) {
        const progress = step / Math.max(totalSteps - 1, 1);
        backgroundRef.current.setMood(progress);
      }
    },
    [totalSteps],
  );

  const handleTestComplete = useCallback((finalResult) => {
    setResult(finalResult);
    setAppState("completed");
    if (backgroundRef.current && backgroundRef.current.celebrate) {
      backgroundRef.current.celebrate();
    }
  }, []);

  const handleRestart = useCallback(() => {
    setAppState("active");
    setResult(null);
    if (backgroundRef.current && backgroundRef.current.setMood) {
      backgroundRef.current.setMood(0);
    }
  }, []);

  return (
    <div class="relative w-full h-full overflow-hidden bg-survey-bg">
      <ThreeBackground ref={backgroundRef} />

      <div class="fixed inset-0 pointer-events-none z-[1]">
        <div class="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-survey-bg/60 to-transparent" />
        <div class="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-survey-bg/60 to-transparent" />
      </div>

      <div class="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden">
        <div class="min-h-full flex flex-col items-center justify-start px-4 py-6 sm:px-6 sm:py-8 md:py-12 safe-bottom">
          <div class="flex-1 min-h-[20px]" />

          <div class="w-full max-w-2xl">
            {appState === "active" ? (
              <TestWizard
                config={testConfig}
                onStepChange={handleStepChange}
                onComplete={handleTestComplete}
              />
            ) : (
              <ResultsScreen
                config={testConfig}
                result={result}
                onRestart={handleRestart}
              />
            )}
          </div>

          <div class="flex-1 min-h-[20px]" />
        </div>
      </div>
    </div>
  );
}
