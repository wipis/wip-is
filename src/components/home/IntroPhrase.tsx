import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useScramble } from "use-scramble";

// HomeIntro.astro lays these out invisibly to reserve the heading's height.
export const PHRASES = [
  "a design studio",
  "making internet products",
  "shipping open source",
  "a founding partner",
  "a state of mind",
  "brand, product, and web",
  "still in progress",
  "trusting the process",
  "practicing kaizen",
];

const HOLD_MS = 2400;

// Temporary: pick a variant with ?intro=scramble|type|fade|slide|blur to
// compare them. Delete the losers once one is chosen.
const VARIANTS = ["scramble", "type", "fade", "slide", "blur"] as const;
type Variant = (typeof VARIANTS)[number];

const next = (index: number, count: number) => (index + 1) % count;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function IntroPhrase({ phrases = PHRASES }: { phrases?: string[] }) {
  // SSR always renders the scramble markup; the param is read after hydration.
  const [variant, setVariant] = useState<Variant>("scramble");

  useEffect(() => {
    const param = new URLSearchParams(location.search).get("intro");
    if (VARIANTS.includes(param as Variant)) setVariant(param as Variant);
  }, []);

  if (variant === "type") return <TypePhrase phrases={phrases} />;
  if (variant === "fade") return <FadePhrase phrases={phrases} motion="fade" />;
  if (variant === "slide") return <FadePhrase phrases={phrases} motion="slide" />;
  if (variant === "blur") return <FadePhrase phrases={phrases} motion="blur" />;
  return <ScramblePhrase phrases={phrases} />;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

function ScramblePhrase({ phrases }: { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const labelRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Whether the phrase can be seen (on screen, tab in front), and whether it
  // is mid-scramble.
  const visibleRef = useRef(false);
  const scramblingRef = useRef(false);
  const phrase = phrases[index] ?? phrases[0];
  const phraseRef = useRef(phrase);
  phraseRef.current = phrase;

  // The hold only counts down while the phrase can be seen, so it never
  // scrambles offscreen or in a background tab, and a phrase scrolled back
  // into view gets its full hold before it changes.
  const hold = () => {
    clearTimeout(timerRef.current);
    if (!visibleRef.current || scramblingRef.current) return;
    timerRef.current = setTimeout(() => {
      scramblingRef.current = true;
      setIndex((index) => next(index, phrases.length));
    }, HOLD_MS);
  };

  const { ref } = useScramble({
    text: phrase,
    // The settled phrase is already in the HTML. Scramble only when it changes.
    playOnMount: false,
    speed: 0.8,
    tick: 1,
    step: 1,
    // With reduced motion the library reveals the whole phrase in one step but
    // still scrambles about one letter in eleven; none at all makes it a clean
    // swap.
    scramble: reducedMotion ? 0 : 3,
    seed: reducedMotion ? 0 : 1,
    // Lowercase letters only, and no underscore "overdrive" fill, so the
    // in-between frames read as text rather than glitch noise.
    range: [97, 122],
    overdrive: false,
    ignore: [" ", ","],
    onAnimationEnd() {
      if (labelRef.current) labelRef.current.textContent = phraseRef.current;
      scramblingRef.current = false;
      hold();
    },
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let onScreen = false;
    const update = () => {
      visibleRef.current = onScreen && !document.hidden;
      if (visibleRef.current) hold();
      else clearTimeout(timerRef.current);
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      update();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <span className="contents">
      <span className="sr-only" ref={labelRef}>
        {phrases[0]}
      </span>
      <span ref={ref} aria-hidden="true" className="inline-block max-w-full">
        {phrases[0]}
      </span>
    </span>
  );
}

/** Backspaces the phrase, then types the next one, with a blinking caret. */
function TypePhrase({ phrases }: { phrases: string[] }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(phrases[0]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let i = 0;
      while (!cancelled) {
        await wait(HOLD_MS);
        const from = phrases[i];
        for (let n = from.length; n >= 0 && !cancelled; n--) {
          setShown(from.slice(0, n));
          await wait(28);
        }
        i = next(i, phrases.length);
        const to = phrases[i];
        await wait(160);
        for (let n = 1; n <= to.length && !cancelled; n++) {
          setShown(to.slice(0, n));
          await wait(55);
        }
        if (!cancelled) setIndex(i);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <span className="contents">
      <span className="sr-only">{phrases[index]}</span>
      <span aria-hidden="true" className="inline-block max-w-full">
        {shown}
        <span className="ms-px inline-block w-px h-[1em] translate-y-[0.15em] bg-current animate-pulse" />
      </span>
    </span>
  );
}

const OUT_STYLES = {
  fade: { opacity: 0 },
  slide: { opacity: 0, transform: "translateY(-0.4em)" },
  blur: { opacity: 0, filter: "blur(4px)" },
} as const;

const ENTER_FROM = {
  fade: { opacity: 0 },
  slide: { opacity: 0, transform: "translateY(0.4em)" },
  blur: { opacity: 0, filter: "blur(4px)" },
} as const;

const SHOWN = { opacity: 1, transform: "translateY(0)", filter: "blur(0)" };

/** Swaps whole phrases with a fade, a vertical slide, or a blur. */
function FadePhrase({ phrases, motion }: { phrases: string[]; motion: keyof typeof OUT_STYLES }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"shown" | "out" | "from">("shown");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let i = 0;
      while (!cancelled) {
        await wait(HOLD_MS);
        if (cancelled) break;
        setPhase("out");
        await wait(250);
        if (cancelled) break;
        i = next(i, phrases.length);
        setIndex(i);
        setPhase("from");
        // Let the "from" position paint before transitioning in.
        await wait(30);
        if (!cancelled) setPhase("shown");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const style =
    phase === "out"
      ? OUT_STYLES[motion]
      : phase === "from"
        ? { ...ENTER_FROM[motion], transition: "none" }
        : SHOWN;

  return (
    <span className="contents">
      <span className="sr-only">{phrases[index]}</span>
      <span
        aria-hidden="true"
        className="inline-block max-w-full transition-[opacity,transform,filter] duration-250 ease-out"
        style={style}
      >
        {phrases[index]}
      </span>
    </span>
  );
}
