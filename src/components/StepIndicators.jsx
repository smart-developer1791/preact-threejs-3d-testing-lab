export function StepIndicators({ steps, currentStep, answers }) {
  const isComplete = (idx) => {
    if (idx >= currentStep) return false;
    return steps[idx].fields.every((f) => {
      if (!f.required) return true;
      const v = answers[f.id];
      if (v === undefined || v === null || v === "") return false;
      if (Array.isArray(v) && v.length === 0) return false;
      return true;
    });
  };

  return (
    <div class="flex items-center justify-center gap-1.5 sm:gap-2 min-w-max mx-auto">
      {steps.map((s, i) => {
        const done = isComplete(i);
        const active = i === currentStep;
        return (
          <div key={s.id} class="flex items-center">
            <div
              class={`step-dot ${done ? "completed" : active ? "active" : "pending"}`}
            >
              {done ? (
                <svg
                  class="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="3"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <span>{i + 1}</span>
              )}
            </div>
            {i < steps.length - 1 && (
              <div
                class={`w-6 sm:w-10 h-px mx-1 rounded transition-colors duration-500 ${
                  done ? "bg-survey-success/30" : "bg-white/[0.06]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
