import { useMemo, useEffect, useRef } from "preact/hooks";
import gsap from "gsap";
import confetti from "canvas-confetti";

function normalizeArray(values) {
  return [...values].map((value) => String(value)).sort();
}

function answersEqual(expected, actual) {
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) return false;
    const left = normalizeArray(expected);
    const right = normalizeArray(actual);
    return left.length === right.length && left.every((item, index) => item === right[index]);
  }

  if (typeof expected === "string" && typeof actual === "string") {
    return expected.trim().toLowerCase() === actual.trim().toLowerCase();
  }

  return expected === actual;
}

function formatSeconds(seconds) {
  if (seconds === undefined || seconds === null) return "-";
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function formatAnswer(field, value) {
  if (value === undefined || value === null || value === "") return "No answer";

  if (Array.isArray(value)) {
    if (!field.options) return value.join(", ");
    const map = new Map(field.options.map((opt) => [opt.value, opt.label]));
    return value.map((item) => map.get(item) || String(item)).join(", ");
  }

  if (typeof value === "boolean") {
    if (field.trueLabel || field.falseLabel) {
      return value ? field.trueLabel || "True" : field.falseLabel || "False";
    }
    return value ? "True" : "False";
  }

  if (field.options) {
    const found = field.options.find((opt) => opt.value === value);
    if (found) return found.label;
  }

  return String(value);
}

export function ResultsScreen({ config, result, onRestart }) {
  const cardRef = useRef(null);

  const summary = useMemo(() => {
    const allQuestions = config.steps.flatMap((step) =>
      step.fields.map((field) => ({
        stepId: step.id,
        stepTitle: step.title,
        field,
      })),
    );

    const scoredQuestions = allQuestions.filter(
      ({ field }) => field.correctAnswer !== undefined,
    );

    const details = scoredQuestions.map(({ stepId, stepTitle, field }) => {
      const userAnswer = result.answers[field.id];
      const correct = answersEqual(field.correctAnswer, userAnswer);

      return {
        stepId,
        stepTitle,
        field,
        userAnswer,
        correctAnswer: field.correctAnswer,
        correct,
      };
    });

    const total = details.length;
    const correctCount = details.filter((item) => item.correct).length;
    const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passThreshold = config.settings.passThreshold || 70;

    return {
      details,
      total,
      correctCount,
      scorePercent,
      passThreshold,
      passed: scorePercent >= passThreshold,
    };
  }, [config, result.answers, config.settings.passThreshold]);

  useEffect(() => {
    const end = Date.now() + 1800;
    const colors = summary.passed
      ? ["#00E676", "#69F0AE", "#A78BFA"]
      : ["#FF5252", "#FFD740", "#8B85FF"];

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.65 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();

    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.86, y: 30 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.55)",
          delay: 0.2,
        },
      );
    }
  }, [summary.passed]);

  return (
    <div>
      <div ref={cardRef} class="glass-card p-6 sm:p-10 text-center" style="opacity:0">
        <div class="text-6xl sm:text-7xl mb-5 animate-bounce-in">
          {summary.passed ? "🏆" : "📘"}
        </div>

        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">
          {summary.passed ? "Test Passed" : "Test Completed"}
        </h2>

        <p class="text-white/40 text-sm mb-7 max-w-sm mx-auto">
          {summary.passed
            ? "Great result. You reached the passing score."
            : "Nice try. Review explanations below and retry to improve your score."}
        </p>

        {result.timedOut && (
          <div class="glass-panel p-3 mb-4 text-xs text-survey-warning">
            Time limit was reached. Test was submitted automatically.
          </div>
        )}

        <div class="grid grid-cols-3 gap-3 mb-7">
          <div class="glass-panel p-3 text-center">
            <div class="text-xl font-bold text-gradient">{summary.scorePercent}%</div>
            <div class="text-[10px] text-white/30 mt-0.5">Score</div>
          </div>

          <div class="glass-panel p-3 text-center">
            <div class="text-xl font-bold text-gradient-green">
              {summary.correctCount}/{summary.total}
            </div>
            <div class="text-[10px] text-white/30 mt-0.5">Correct</div>
          </div>

          <div class="glass-panel p-3 text-center">
            <div class="text-xl font-bold text-gradient">{formatSeconds(result.elapsedSec)}</div>
            <div class="text-[10px] text-white/30 mt-0.5">Time</div>
          </div>
        </div>

        <div class="text-xs mb-4">
          <span class="text-white/30">Passing threshold: </span>
          <span class="text-white/80 font-semibold">{summary.passThreshold}%</span>
        </div>

        <div class="glass-panel p-4 text-left mb-7 max-h-64 overflow-y-auto">
          <h3 class="text-[10px] font-mono text-white/25 uppercase tracking-wider mb-3">
            Answer Review
          </h3>

          <div class="space-y-3">
            {summary.details.map((item) => (
              <div key={item.field.id} class="text-xs border-b border-white/[0.06] pb-2.5 last:border-none">
                <p class="text-white/75 font-medium leading-snug mb-1">{item.field.label}</p>
                <p class="text-white/40 mb-0.5">
                  Your answer: {formatAnswer(item.field, item.userAnswer)}
                </p>
                <p class="text-white/40 mb-0.5">
                  Correct: {formatAnswer(item.field, item.correctAnswer)}
                </p>
                {item.field.explanation && (
                  <p class="text-white/30 italic">{item.field.explanation}</p>
                )}
                <p class={`mt-1 font-semibold ${item.correct ? "text-survey-success" : "text-survey-error"}`}>
                  {item.correct ? "Correct" : "Incorrect"}
                </p>
              </div>
            ))}
          </div>
        </div>

        <button onClick={onRestart} class="btn-primary w-full text-sm">
          <span class="flex items-center justify-center gap-2">
            <svg
              class="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Retake Test
          </span>
        </button>
      </div>

      <div class="text-center mt-4">
        <span class="text-[11px] text-white/15 font-mono">{config.branding.logoText}</span>
      </div>
    </div>
  );
}
