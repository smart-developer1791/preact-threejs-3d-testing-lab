/**
 * =====================================================================
 * TEST CONFIGURATION (DATA CONTRACT)
 * =====================================================================
 *
 * This file defines the whole test.
 * Frontend expects the same object shape in local mode and API mode.
 *
 * ---------------------------------------------------------------------
 * HOW TO LOAD QUESTIONS FROM API
 * ---------------------------------------------------------------------
 *
 * In App.jsx, keep local fallback and load remote config if URL is set:
 *
 *   const TEST_CONFIG_URL = import.meta.env.VITE_TEST_CONFIG_URL;
 *   const [config, setConfig] = useState(testConfig);
 *
 *   useEffect(() => {
 *     if (!TEST_CONFIG_URL) return;
 *     fetch(TEST_CONFIG_URL)
 *       .then((res) => res.json())
 *       .then((remoteConfig) => setConfig(remoteConfig));
 *   }, []);
 *
 * API response must be a valid `testConfig` object (same keys as below).
 *
 * ---------------------------------------------------------------------
 * HOW TO SUBMIT RESULTS TO API
 * ---------------------------------------------------------------------
 *
 * `TestWizard` calls `onComplete(finalResult)` with:
 *
 *   {
 *     answers: { [fieldId]: value },
 *     timedOut: boolean,
 *     elapsedSec: number,
 *     secondsLeft: number | null
 *   }
 *
 * Example submit in App.jsx:
 *
 *   const RESULT_URL = import.meta.env.VITE_TEST_RESULT_URL;
 *
 *   const handleTestComplete = async (finalResult) => {
 *     await fetch(RESULT_URL, {
 *       method: "POST",
 *       headers: { "Content-Type": "application/json" },
 *       body: JSON.stringify({
 *         testId: config.id,
 *         completedAt: new Date().toISOString(),
 *         ...finalResult
 *       })
 *     });
 *   };
 *
 * ---------------------------------------------------------------------
 * SCHEMA NOTES
 * ---------------------------------------------------------------------
 *
 * Top level:
 * - id, title, subtitle, version
 * - branding.logoText, branding.completionEmoji
 * - settings.passThreshold (number, percent)
 * - settings.timeLimitSec (number | null; null disables timer)
 * - steps: array of step objects
 *
 * Field-level scoring:
 * - correctAnswer: answer used for scoring
 * - explanation: shown on result review
 *
 * Question UI type is controlled by `type`.
 * Supported types are rendered in `QuestionRenderer.jsx`.
 * =====================================================================
 */
export const testConfig = {
  id: "frontend-essentials-test",
  title: "Frontend Essentials Test",
  subtitle: "8 quick questions to check JS, React, and web platform basics",
  version: "1.0.0",

  branding: {
    logoText: "✦ TestLab 3D",
    completionEmoji: "🏁",
  },

  settings: {
    showProgressBar: true,
    showStepIndicators: true,
    showStepCount: true,
    submitButtonText: "Finish Test",
    nextButtonText: "Next",
    prevButtonText: "Back",
    passThreshold: 70,
    timeLimitSec: 360,
  },

  steps: [
    {
      id: "q1",
      title: "JavaScript Fundamentals",
      subtitle: "Choose one correct answer",
      icon: "🧠",
      fields: [
        {
          id: "js_scope",
          type: "select",
          label: "Which keyword creates a block-scoped variable?",
          required: true,
          correctAnswer: "let",
          explanation:
            "`let` and `const` are block-scoped, while `var` is function-scoped.",
          options: [
            { value: "var", label: "var" },
            { value: "let", label: "let" },
            { value: "static", label: "static" },
            { value: "scope", label: "scope" },
          ],
        },
      ],
    },
    {
      id: "q2",
      title: "React/Preact Concepts",
      subtitle: "True or false",
      icon: "⚛️",
      fields: [
        {
          id: "state_mutation",
          type: "yesno",
          trueLabel: "True",
          falseLabel: "False",
          label: "Is it a good practice to mutate state directly in React/Preact?",
          required: true,
          correctAnswer: false,
          explanation:
            "State should be treated as immutable to keep updates predictable.",
        },
      ],
    },
    {
      id: "q3",
      title: "Async JavaScript",
      subtitle: "Select all that apply",
      icon: "⏱️",
      fields: [
        {
          id: "promise_states",
          type: "multiselect",
          label: "Which are valid Promise states?",
          required: true,
          correctAnswer: ["pending", "fulfilled", "rejected"],
          explanation: "A Promise can be pending, fulfilled, or rejected.",
          options: [
            { value: "pending", label: "pending" },
            { value: "fulfilled", label: "fulfilled" },
            { value: "rejected", label: "rejected" },
            { value: "resolved_forever", label: "resolved_forever" },
          ],
        },
      ],
    },
    {
      id: "q4",
      title: "Web Performance",
      subtitle: "Single choice",
      icon: "🚀",
      fields: [
        {
          id: "code_splitting",
          type: "select",
          label: "What is the main goal of code splitting?",
          required: true,
          correctAnswer: "reduce_initial_bundle",
          explanation:
            "Code splitting reduces initial JS payload and improves first-load performance.",
          options: [
            {
              value: "reduce_initial_bundle",
              label: "Load less code on first paint",
            },
            {
              value: "remove_css",
              label: "Eliminate CSS files",
            },
            {
              value: "disable_cache",
              label: "Disable browser cache",
            },
            {
              value: "increase_dom",
              label: "Increase DOM nodes",
            },
          ],
        },
      ],
    },
    {
      id: "q5",
      title: "HTTP Basics",
      subtitle: "Numeric answer",
      icon: "🌐",
      fields: [
        {
          id: "http_success_code",
          type: "number",
          label: "Enter the most common HTTP status code for success.",
          placeholder: "e.g. 200",
          required: true,
          min: 100,
          max: 599,
          correctAnswer: 200,
          explanation: "HTTP 200 means the request succeeded.",
        },
      ],
    },
    {
      id: "q6",
      title: "Testing",
      subtitle: "Single choice",
      icon: "🧪",
      fields: [
        {
          id: "e2e_scope",
          type: "select",
          label: "What do end-to-end tests validate best?",
          required: true,
          correctAnswer: "full_user_flow",
          explanation:
            "E2E tests verify complete user flows across integrated components.",
          options: [
            { value: "css_only", label: "Only visual styles" },
            { value: "full_user_flow", label: "Whole user flow through the app" },
            { value: "only_types", label: "Type definitions only" },
            { value: "only_lint", label: "Lint rules only" },
          ],
        },
      ],
    },
    {
      id: "q7",
      title: "Accessibility",
      subtitle: "True or false",
      icon: "♿",
      fields: [
        {
          id: "button_semantics",
          type: "yesno",
          trueLabel: "True",
          falseLabel: "False",
          label: "Should clickable controls be real <button> elements when possible?",
          required: true,
          correctAnswer: true,
          explanation:
            "Native controls provide semantics, keyboard support, and accessibility by default.",
        },
      ],
    },
    {
      id: "q8",
      title: "Final Question",
      subtitle: "Finish strong",
      icon: "🏁",
      fields: [
        {
          id: "vite_role",
          type: "select",
          label: "Vite is primarily used for...",
          required: true,
          correctAnswer: "build_tool",
          explanation: "Vite is a fast frontend build/dev tool with instant HMR.",
          options: [
            { value: "database", label: "Database management" },
            { value: "build_tool", label: "Frontend dev server and bundler" },
            { value: "cms", label: "Content management" },
            { value: "cdn", label: "Global CDN hosting" },
          ],
        },
      ],
    },
  ],
};
