import { useEffect, useRef } from "preact/hooks";
import anime from "animejs";

export function QuestionRenderer({ field, value, error, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      anime({
        targets: ref.current,
        opacity: [0, 1],
        translateY: [16, 0],
        duration: 450,
        easing: "easeOutCubic",
        delay: 30,
      });
    }
  }, [field.id]);

  const textInput = (type) => (
    <input
      type={type}
      value={value || ""}
      placeholder={field.placeholder || ""}
      min={field.min}
      max={field.max}
      onInput={(e) =>
        onChange(
          type === "number"
            ? e.target.value === ""
              ? ""
              : Number(e.target.value)
            : e.target.value,
        )
      }
      class={`survey-input ${error ? "has-error" : ""}`}
    />
  );

  const textarea = () => (
    <textarea
      value={value || ""}
      placeholder={field.placeholder || ""}
      rows={3}
      onInput={(e) => onChange(e.target.value)}
      class={`survey-input resize-none ${error ? "has-error" : ""}`}
    />
  );

  const select = () => (
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {field.options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          class={`option-card text-left ${value === option.value ? "selected" : ""}`}
        >
          <div class="flex items-start gap-3">
            {option.icon && <span class="text-xl flex-shrink-0">{option.icon}</span>}
            <div class="min-w-0 flex-1">
              <div class="font-semibold text-white text-sm leading-tight">{option.label}</div>
              {option.description && (
                <div class="text-[11px] text-white/35 mt-0.5 leading-snug">
                  {option.description}
                </div>
              )}
            </div>
          </div>

          {value === option.value && (
            <div class="absolute top-2.5 right-2.5">
              <div class="w-5 h-5 rounded-full bg-survey-accent/25 flex items-center justify-center">
                <svg
                  class="w-3 h-3 text-survey-accent"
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
              </div>
            </div>
          )}
        </button>
      ))}
    </div>
  );

  const multiselect = () => {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (nextValue) => {
      onChange(
        selected.includes(nextValue)
          ? selected.filter((item) => item !== nextValue)
          : [...selected, nextValue],
      );
    };

    return (
      <div>
        <div class="text-[11px] text-white/25 mb-2 font-mono">{selected.length} selected</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {field.options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => toggle(option.value)}
              class={`option-card text-left ${selected.includes(option.value) ? "selected" : ""}`}
            >
              <div class="flex items-center gap-3">
                <div
                  class={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    selected.includes(option.value)
                      ? "border-survey-accent bg-survey-accent/20"
                      : "border-white/15 bg-transparent"
                  }`}
                >
                  {selected.includes(option.value) && (
                    <svg
                      class="w-2.5 h-2.5 text-survey-accent"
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
                  )}
                </div>
                {option.icon && <span class="text-lg">{option.icon}</span>}
                <span class="text-sm font-medium text-white">{option.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const rating = () => {
    const min = field.min || 1;
    const max = field.max || 5;
    const stars = [];

    for (let i = min; i <= max; i += 1) stars.push(i);

    return (
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {stars.map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            class={`text-2xl sm:text-3xl transition-all duration-300 cursor-pointer active:scale-90 ${
              value >= star
                ? "text-yellow-400 scale-110"
                : "text-white/15 hover:text-yellow-400/50"
            }`}
          >
            ★
          </button>
        ))}

        {value && (
          <span class="text-xs text-white/30 ml-1 font-mono">
            {value}/{max}
          </span>
        )}
      </div>
    );
  };

  const slider = () => {
    const min = field.min || 0;
    const max = field.max || 10;
    const step = field.step || 1;
    const current =
      value !== undefined && value !== "" ? value : field.defaultValue || min;

    return (
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-[11px] text-white/25 font-mono">{min}</span>
          <span class="text-xl sm:text-2xl font-bold text-gradient">{current}</span>
          <span class="text-[11px] text-white/25 font-mono">{max}</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          onInput={(e) => onChange(Number(e.target.value))}
          class="w-full cursor-pointer"
        />
      </div>
    );
  };

  const yesno = () => {
    const trueLabel = field.trueLabel || "True";
    const falseLabel = field.falseLabel || "False";

    return (
      <div class="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange(true)}
          class={`option-card text-center py-5 ${value === true ? "selected" : ""}`}
        >
          <span class="text-2xl sm:text-3xl block mb-1.5">✅</span>
          <span class="text-sm font-semibold text-white">{trueLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          class={`option-card text-center py-5 ${value === false ? "selected" : ""}`}
        >
          <span class="text-2xl sm:text-3xl block mb-1.5">❌</span>
          <span class="text-sm font-semibold text-white">{falseLabel}</span>
        </button>
      </div>
    );
  };

  const emoji = () => {
    const list = field.emojis || [
      { value: 1, emoji: "😤", label: "Bad" },
      { value: 2, emoji: "😟", label: "Poor" },
      { value: 3, emoji: "😐", label: "OK" },
      { value: 4, emoji: "😊", label: "Good" },
      { value: 5, emoji: "🤩", label: "Great" },
    ];

    return (
      <div class="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
        {list.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            class="flex flex-col items-center gap-1.5 group"
          >
            <span
              class={`text-3xl sm:text-4xl transition-all duration-300 cursor-pointer active:scale-90 ${
                value === item.value
                  ? "scale-125 drop-shadow-lg"
                  : "grayscale-[0.3] hover:scale-110"
              }`}
            >
              {item.emoji}
            </span>
            <span
              class={`text-[10px] sm:text-xs transition-colors duration-300 ${
                value === item.value
                  ? "text-survey-accent"
                  : "text-white/25 group-hover:text-white/40"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    );
  };

  const renderQuestion = () => {
    switch (field.type) {
      case "text":
        return textInput("text");
      case "email":
        return textInput("email");
      case "number":
        return textInput("number");
      case "date":
        return textInput("date");
      case "textarea":
        return textarea();
      case "select":
        return select();
      case "multiselect":
        return multiselect();
      case "rating":
        return rating();
      case "slider":
        return slider();
      case "yesno":
        return yesno();
      case "emoji":
        return emoji();
      default:
        return textInput("text");
    }
  };

  return (
    <div ref={ref} style="opacity:0">
      <label class="block mb-2">
        <span class="text-sm font-medium text-white/75 leading-snug">
          {field.label}
          {field.required && <span class="text-survey-accent ml-0.5">*</span>}
        </span>
      </label>

      {field.hint && <p class="text-xs text-white/35 mb-2.5">{field.hint}</p>}

      {renderQuestion()}

      {error && (
        <p class="text-xs text-survey-error flex items-center gap-1 mt-1.5 animate-slide-up">
          <svg
            class="w-3.5 h-3.5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.072 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
