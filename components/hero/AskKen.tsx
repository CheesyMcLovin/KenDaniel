"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { askChips, askFallback, askPairs } from "@/content/hero";
import styles from "./landing-hero.module.css";

const EASE = [0.2, 0.8, 0.2, 1] as const;

/** Picks the stored answer whose keywords best overlap the question. */
function findAnswer(question: string): string {
  const exact = askPairs.find((pair) => pair.question.toLowerCase() === question.trim().toLowerCase());
  if (exact) return exact.answer;
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  let best = { score: 0, answer: askFallback };
  for (const pair of askPairs) {
    const score = words.reduce(
      (sum, word) => sum + (pair.keywords.some((k) => k === word || (word.length > 3 && k.startsWith(word))) ? 1 : 0),
      0,
    );
    if (score > best.score) best = { score, answer: pair.answer };
  }
  return best.answer;
}

export function AskKen({ start, reducedMotion }: { start: boolean; reducedMotion: boolean }) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [answer, setAnswer] = useState<{ q: string; a: string } | null>(null);

  function ask(question: string) {
    if (!question.trim()) return;
    // TODO: replace with POST /api/ask (FastAPI + Gemini) once the endpoint exists; keep findAnswer as the offline fallback.
    setAnswer({ q: question, a: findAnswer(question) });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(value);
  }

  return (
    <motion.div
      className="relative w-full max-w-[34rem]"
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      animate={reducedMotion || start ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.85 }}
    >
      <AnimatePresence>
        {answer && (
          <motion.div
            key={answer.q}
            role="status"
            className={`${styles.bubble} absolute bottom-full left-0 z-20 mb-3 w-[min(100%,24rem)] rounded-2xl p-4 text-[14px] leading-relaxed shadow-[0_20px_40px_-20px_rgb(70_0_115/0.5)]`}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <p className="mb-1.5 pr-8 text-[12px] text-[var(--muted)]">{answer.q}</p>
            <p className="text-[var(--text)]">{answer.a}</p>
            <button
              type="button"
              onClick={() => setAnswer(null)}
              className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center text-lg text-[var(--muted)] hover:text-[var(--text)]"
              aria-label="Close answer"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-2.5 flex flex-wrap justify-center gap-1.5">
        {askChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setValue(chip);
              ask(chip);
            }}
            className={`${styles.iconPill} cursor-pointer rounded-full min-h-10 px-3.5 text-[13px] font-medium text-[var(--text)]`}
          >
            {chip}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className={`${styles.askField} flex items-center gap-2 rounded-full p-1.5 pl-5`}>
        <label htmlFor={inputId} className="sr-only">
          Ask Ken a question
        </label>
        <input
          id={inputId}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask me anything"
          autoComplete="off"
          className="min-w-0 flex-1 self-stretch bg-transparent text-base text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
        />
        <button type="submit" className={`${styles.pillSolid} h-10 shrink-0 cursor-pointer rounded-full px-5 text-[14px] font-medium`}>
          Ask
        </button>
      </form>
    </motion.div>
  );
}
