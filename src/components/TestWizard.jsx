import { useState, useEffect, useRef, useCallback } from "preact/hooks";
import gsap from "gsap";
import anime from "animejs";
import { QuestionRenderer } from "./QuestionRenderer";
import { ProgressBar } from "./ProgressBar";
import { StepIndicators } from "./StepIndicators";

function formatClock(totalSec) {
  if (totalSec === null || totalSec === undefined) return null;
  const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const ss = String(totalSec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function TestWizard({ config, onStepChange, onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState(() => {
    const defaults = {};
    config.steps.forEach((step) => {
      step.fields.forEach((field) => {
        if (field.defaultValue !== undefined) defaults[field.id] = field.defaultValue;
        if (field.type === "multiselect") defaults[field.id] = defaults[field.id] || [];
      });
    });
    return defaults;
  });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [errors, setErrors] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(
    config.settings.timeLimitSec ?? null,
  );

  const cardRef = useRef(null);
  const contentRef = useRef(null);
  const startedAtRef = useRef(Date.now());
  const completedRef = useRef(false);

  const totalSteps = config.steps.length;
  const step = config.steps[currentStep];
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const isLastStep = currentStep === totalSteps - 1;

  useEffect(() => {
    onStepChange(currentStep);
  }, [currentStep, onStepChange]);

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.92, y: 30 },
        { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "power3.out" },
      );
    }
  }, []);

  const finishTest = useCallback(
    (timedOut = false) => {
      if (completedRef.current) return;
      completedRef.current = true;

      const elapsedSec = Math.max(
        0,
        Math.floor((Date.now() - startedAtRef.current) / 1000),
      );

      onComplete({
        answers,
        timedOut,
        elapsedSec,
        secondsLeft,
      });
    },
    [answers, onComplete, secondsLeft],
  );

  useEffect(() => {
    if (secondsLeft === null || completedRef.current) return;
    if (secondsLeft <= 0) {
      finishTest(true);
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => (prev === null ? prev : prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsLeft, finishTest]);

  const animateOut = useCallback((dir) => {
    return new Promise((resolve) => {
      if (!contentRef.current) {
        resolve();
        return;
      }
      gsap.to(contentRef.current, {
        opacity: 0,
        x: -dir * 50,
        duration: 0.3,
        ease: "power2.in",
        onComplete: resolve,
      });
    });
  }, []);

  const animateIn = useCallback((dir) => {
    if (!contentRef.current) return;

    gsap.fromTo(
      contentRef.current,
      { opacity: 0, x: dir * 50 },
      { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" },
    );

    if (cardRef.current) {
      anime({
        targets: cardRef.current,
        boxShadow: [
          "0 25px 60px rgba(0,0,0,0.4)",
          "0 25px 80px rgba(108,99,255,0.25)",
          "0 25px 60px rgba(0,0,0,0.4)",
        ],
        duration: 600,
        easing: "easeInOutQuad",
      });
    }
  }, []);

  const validateStep = useCallback(() => {
    const newErrors = {};

    step.fields.forEach((field) => {
      if (!field.required) return;
      const val = answers[field.id];

      if (val === undefined || val === null || val === "") {
        newErrors[field.id] = "Answer is required";
        return;
      }

      if (field.type === "multiselect" && Array.isArray(val) && val.length === 0) {
        newErrors[field.id] = "Select at least one answer";
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      if (cardRef.current) {
        anime({
          targets: cardRef.current,
          translateX: [-6, 6, -5, 5, -3, 3, 0],
          duration: 450,
          easing: "easeInOutQuad",
        });
      }
      return false;
    }

    return true;
  }, [answers, step.fields]);

  const goNext = useCallback(async () => {
    if (isTransitioning || completedRef.current) return;
    if (!validateStep()) return;

    if (isLastStep) {
      finishTest(false);
      return;
    }

    setIsTransitioning(true);
    await animateOut(1);
    setCurrentStep((prev) => prev + 1);
    setErrors({});

    requestAnimationFrame(() => {
      animateIn(1);
      setIsTransitioning(false);
      if (cardRef.current) {
        cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }, [isTransitioning, validateStep, isLastStep, finishTest, animateOut, animateIn]);

  const goPrev = useCallback(async () => {
    if (isTransitioning || currentStep === 0 || completedRef.current) return;

    setIsTransitioning(true);
    await animateOut(-1);
    setCurrentStep((prev) => prev - 1);
    setErrors({});

    requestAnimationFrame(() => {
      animateIn(-1);
      setIsTransitioning(false);
      if (cardRef.current) {
        cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }, [isTransitioning, currentStep, animateOut, animateIn]);

  const handleChange = useCallback((fieldId, value) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
    setErrors((prev) => {
      if (!prev[fieldId]) return prev;
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
  }, []);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        goNext();
      }
    },
    [goNext],
  );

  return (
    <div onKeyDown={handleKeyDown}>
      {config.settings.showProgressBar && <ProgressBar progress={progress} />}

      {config.settings.showStepIndicators && (
        <div class="mt-4 overflow-x-auto pb-2 -mx-2 px-2">
          <StepIndicators
            steps={config.steps}
            currentStep={currentStep}
            answers={answers}
          />
        </div>
      )}

      <div ref={cardRef} class="glass-card mt-5 overflow-hidden">
        <div class="p-5 sm:p-7 md:p-9">
          <div class="flex items-center justify-between mb-5 gap-3 flex-wrap">
            {config.settings.showStepCount && (
              <span class="text-[11px] font-mono text-white/25 tracking-wider uppercase">
                Question {currentStep + 1} / {totalSteps}
              </span>
            )}

            {secondsLeft !== null && (
              <span
                class={`text-xs px-2.5 py-1 rounded-full font-mono tracking-wide border ${
                  secondsLeft <= 30
                    ? "border-survey-error/40 text-survey-error bg-survey-error/10"
                    : "border-white/10 text-white/50 bg-white/[0.03]"
                }`}
              >
                {formatClock(secondsLeft)}
              </span>
            )}

            <span class="text-xl sm:text-2xl ml-auto">{step.icon}</span>
          </div>

          <div ref={contentRef}>
            <div class="mb-6">
              <h2 class="text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">
                {step.title}
              </h2>
              {step.subtitle && (
                <p class="text-white/40 text-sm mt-1.5">{step.subtitle}</p>
              )}
            </div>

            <div class="space-y-5">
              {step.fields.map((field) => (
                <QuestionRenderer
                  key={`${currentStep}-${field.id}`}
                  field={field}
                  value={answers[field.id]}
                  error={errors[field.id]}
                  onChange={(val) => handleChange(field.id, val)}
                />
              ))}
            </div>
          </div>

          <div class="flex items-center justify-between mt-8 pt-5 border-t border-white/[0.06]">
            <button
              onClick={goPrev}
              disabled={currentStep === 0 || isTransitioning}
              class={`btn-secondary text-sm ${currentStep === 0 ? "invisible" : ""}`}
            >
              <span class="flex items-center gap-1.5">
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
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                <span class="hidden sm:inline">{config.settings.prevButtonText}</span>
              </span>
            </button>

            <button
              onClick={goNext}
              disabled={isTransitioning}
              class="btn-primary text-sm group"
            >
              <span class="flex items-center gap-1.5">
                {isLastStep
                  ? config.settings.submitButtonText
                  : config.settings.nextButtonText}
                {isLastStep ? (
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    class="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div class="text-center mt-4 pb-2">
        <span class="text-[11px] text-white/15 font-mono">{config.branding.logoText}</span>
      </div>
    </div>
  );
}
