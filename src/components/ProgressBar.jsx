import { useEffect, useRef } from "preact/hooks";
import gsap from "gsap";

export function ProgressBar({ progress }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      gsap.to(ref.current, {
        width: `${progress}%`,
        duration: 0.7,
        ease: "power3.out",
      });
    }
  }, [progress]);

  return (
    <div class="w-full h-1 bg-white/[0.06] rounded-full overflow-hidden">
      <div
        ref={ref}
        class="h-full rounded-full progress-fill"
        style="width:0%"
      />
    </div>
  );
}
