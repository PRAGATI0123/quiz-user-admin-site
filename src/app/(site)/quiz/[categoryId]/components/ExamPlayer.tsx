"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { OPTION_LETTERS, SECONDS_PER_QUESTION } from "@/lib/quiz-constants";
import type { PlayQuestion } from "@/types/quiz";
import { submitQuiz } from "../action";

// One question at a time, each with its own 15-second countdown.
// When time runs out the quiz moves on by itself (unanswered = skipped);
// on the last question it submits by itself. There is no going back.
// "Finish quiz" submits straight away and the server opens the results page.
export default function ExamPlayer({
  ticket,
  categoryName,
  questions,
}: {
  ticket: string;
  categoryName: string;
  questions: PlayQuestion[];
}) {
  const total = questions.length;
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [finishing, setFinishing] = useState(false); // submitted: timer stops, buttons lock
  const [error, setError] = useState("");
  const [isSubmitting, startTransition] = useTransition();

  // Countdown for the CURRENT question, based on a fixed deadline so it stays accurate
  const [deadline, setDeadline] = useState(() => Date.now() + SECONDS_PER_QUESTION * 1000);
  const [remainingMs, setRemainingMs] = useState(SECONDS_PER_QUESTION * 1000);

  const submittedRef = useRef(false);
  // Latest values for the timer callback, which runs outside React's render
  const latest = useRef({ current, answers });
  useEffect(() => {
    latest.current = { current, answers };
  }, [current, answers]);

  const question = questions[current];
  const isLast = current === total - 1;
  const selected = answers[current];
  const answeredCount = answers.filter((a) => a !== null).length;

  const submit = useCallback(
    (finalAnswers: (number | null)[]) => {
      if (submittedRef.current) return;
      submittedRef.current = true; // also turns off the "leave page?" warning
      setFinishing(true);
      setError("");
      startTransition(async () => {
        // On success the server redirects straight to the results page
        const response = await submitQuiz(ticket, finalAnswers);
        if (response?.error) {
          submittedRef.current = false;
          setFinishing(false);
          setError(response.error);
        }
      });
    },
    [ticket]
  );

  const goNext = useCallback(() => {
    setCurrent((c) => Math.min(c + 1, total - 1));
    setDeadline(Date.now() + SECONDS_PER_QUESTION * 1000);
    setRemainingMs(SECONDS_PER_QUESTION * 1000);
  }, [total]);

  // Ticks the countdown; at 0 moves to the next question, or submits on the last one
  useEffect(() => {
    if (finishing) return;
    const id = setInterval(() => {
      const left = Math.max(0, deadline - Date.now());
      setRemainingMs(left);
      if (left > 0 || submittedRef.current) return;

      clearInterval(id);
      if (latest.current.current < total - 1) goNext();
      else submit(latest.current.answers); // time ran out on the last question
    }, 100);
    return () => clearInterval(id);
  }, [deadline, finishing, total, goNext, submit]);

  // Warn before leaving the page in the middle of a quiz
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (submittedRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const choose = useCallback(
    (optionIndex: number) => {
      setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)));
    },
    [current]
  );

  const next = useCallback(() => {
    if (isLast) submit(answers);
    else goNext();
  }, [isLast, goNext, submit, answers]);

  // Keyboard: 1-4 or A-D to answer, Enter or → for next
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (finishing || isSubmitting || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const byNumber = ["1", "2", "3", "4"].indexOf(key);
      const byLetter = ["a", "b", "c", "d"].indexOf(key);
      if (byNumber !== -1 || byLetter !== -1) choose(byNumber !== -1 ? byNumber : byLetter);
      else if (event.key === "Enter" || event.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, next, finishing, isSubmitting]);

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const lowTime = secondsLeft <= 5;
  const timeFraction = remainingMs / (SECONDS_PER_QUESTION * 1000);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Header: category, question number, overall progress */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold text-ink">{categoryName}</p>
          <p className="text-xs text-slate-500">{answeredCount} answered</p>
        </div>
        <span className="shrink-0 rounded-full bg-primary-100 px-3 py-1 text-sm font-bold text-primary-800">
          Question {current + 1} / {total}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {questions.map((q, i) => (
          <span
            key={q.id}
            className={`h-1.5 flex-1 rounded-full ${i < current ? "bg-primary-600" : i === current ? "bg-primary-300" : "bg-accent-200"}`}
          />
        ))}
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-lg shadow-primary-100/50">
        {/* Per-question countdown */}
        <div className="h-1.5 bg-accent-100">
          <div
            className={`h-full transition-[width] duration-100 ease-linear ${lowTime ? "bg-danger-500" : "bg-primary-600"}`}
            style={{ width: `${timeFraction * 100}%` }}
          />
        </div>

        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-xl font-bold leading-snug text-ink sm:text-2xl">{question.text}</h1>
            <span
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border-4 text-lg font-extrabold tabular-nums ${
                lowTime ? "animate-pulse border-danger-500 text-danger-700" : "border-primary-600 text-primary-800"
              }`}
              aria-live="polite"
              aria-label={`${secondsLeft} seconds left`}
            >
              {secondsLeft}
            </span>
          </div>

          <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Answer options">
            {question.options.map((option, i) => {
              const isSelected = selected === i;
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => choose(i)}
                  disabled={finishing}
                  className={`group flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
                    isSelected
                      ? "border-primary-600 bg-primary-50 shadow-sm"
                      : "border-slate-200 bg-white hover:border-primary-300 hover:bg-primary-50/40"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold transition-colors ${
                      isSelected ? "bg-primary-700 text-white" : "bg-accent-100 text-accent-700 group-hover:bg-primary-100"
                    }`}
                  >
                    {OPTION_LETTERS[i]}
                  </span>
                  <span className={`font-medium ${isSelected ? "text-primary-900" : "text-slate-700"}`}>{option}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="hidden text-xs text-slate-400 sm:block">Press 1–4 to answer, Enter for next</p>
            <Button onClick={next} loading={finishing} disabled={finishing} className="ml-auto">
              {finishing ? "Submitting…" : isLast ? "Finish quiz" : selected === null ? "Skip →" : "Next →"}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
