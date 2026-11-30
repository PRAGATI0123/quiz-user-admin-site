"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { getErrorMessage } from "@/lib/errors";
import { OPTION_COUNT } from "@/lib/quiz-constants";
import { getBestForCategory } from "@/lib/quiz-results";
import { getMotivation } from "@/lib/quiz-messages";
import { verifyGameTicket, type GameTicket } from "@/lib/quiz-token";
import Category from "@/models/Category";
import Question from "@/models/Question";
import QuizResult, { type IQuizAnswer } from "@/models/QuizResult";
import User from "@/models/User";

/** A problem with the game itself, shown to the player as-is */
class GameError extends Error {}

/** Extra seconds allowed after the time limit (page load, slow network) */
const SUBMIT_GRACE_SECONDS = 60;

const isDuplicateKey = (error: unknown) =>
  typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;

/**
 * Scores a finished game ON THE SERVER and saves it, then redirects to the results page.
 * `answers[i]` is the chosen option for the i-th question of the ticket, or null if skipped.
 * Only returns when something is wrong (the error message is shown in the quiz).
 */
export async function submitQuiz(ticketToken: string, answers: (number | null)[]): Promise<{ error: string }> {
  const userId = await getSessionUserId();
  if (!userId) return { error: "Your session has ended. Please log in again to save your score." };

  const ticket = await verifyGameTicket(String(ticketToken));
  if (!ticket || ticket.userId !== userId) {
    return { error: "This game has expired or is invalid. Please start a new quiz." };
  }

  if (
    !Array.isArray(answers) ||
    answers.length !== ticket.questionIds.length ||
    answers.some((a) => a !== null && (!Number.isInteger(a) || a < 0 || a >= OPTION_COUNT))
  ) {
    return { error: "Your answers couldn't be read. Please start a new quiz." };
  }

  let resultId: string;
  try {
    await connectDB();
    if (!(await User.exists({ _id: userId }))) {
      return { error: "Your account no longer exists. Please sign up again." };
    }

    // Same game submitted twice (e.g. the timer and the button at once)? Reuse the saved result.
    const findSaved = () =>
      QuizResult.findOne({ user: userId, category: ticket.categoryId, startedAt: new Date(ticket.startedAt) }).select(
        "_id"
      );
    const alreadySaved = await findSaved();

    if (alreadySaved) {
      resultId = alreadySaved._id.toString();
    } else {
      // The timer runs in the browser, so check it here too (the grace covers page load and network)
      const elapsedSeconds = (Date.now() - ticket.startedAt) / 1000;
      if (elapsedSeconds > ticket.timeLimitSeconds + SUBMIT_GRACE_SECONDS) {
        return { error: "Time is up for this game, so it can't be saved. Please start a new quiz." };
      }
      try {
        resultId = await scoreAndSave(userId, ticket, answers);
      } catch (error) {
        // Two submits raced and the other one saved first (unique index): use that result
        const saved = isDuplicateKey(error) ? await findSaved() : null;
        if (!saved) throw error;
        resultId = saved._id.toString();
      }
    }
  } catch (error) {
    return { error: error instanceof GameError ? error.message : getErrorMessage(error) };
  }

  revalidatePath("/quiz", "layout"); // top scores on the category cards
  // "?new=1" = arriving straight from the quiz, so the results page also shows the Top 10
  redirect(`/quiz/results/${resultId}?new=1`);
}

async function scoreAndSave(userId: string, ticket: GameTicket, answers: (number | null)[]): Promise<string> {
  const { categoryId, questionIds } = ticket;

  const [category, questions] = await Promise.all([
    Category.findById(categoryId).lean(),
    Question.find({ _id: { $in: questionIds } }).lean(),
  ]);
  const byId = new Map(questions.map((q) => [q._id.toString(), q]));

  // Score in the order the player saw the questions. Questions an admin deleted
  // during the game are left out instead of counting against the player.
  const scored: IQuizAnswer[] = [];
  questionIds.forEach((id, i) => {
    const question = byId.get(id);
    if (!question) return;
    const selectedIndex = answers[i];
    scored.push({
      question: question._id,
      text: question.text,
      options: question.options,
      correctIndex: question.correctIndex,
      selectedIndex,
      isCorrect: selectedIndex === question.correctIndex,
    });
  });
  if (scored.length === 0) throw new GameError("The questions in this game were removed. Please start a new quiz.");

  const total = scored.length;
  const score = scored.filter((a) => a.isCorrect).length;
  const skipped = scored.filter((a) => a.selectedIndex === null).length;
  const percentage = Math.round((score / total) * 100);
  const timeTakenSeconds = Math.min(Math.round((Date.now() - ticket.startedAt) / 1000), ticket.timeLimitSeconds);

  // Compare with earlier games BEFORE saving this one
  const previous = await getBestForCategory(userId, categoryId);
  const isNewBest =
    !previous || percentage > previous.percentage || (percentage === previous.percentage && score > previous.score);

  const saved = await QuizResult.create({
    user: userId,
    category: categoryId,
    categoryName: category?.name ?? "Deleted category",
    score,
    total,
    percentage,
    wrong: total - score - skipped,
    skipped,
    timeTakenSeconds,
    timeLimitSeconds: ticket.timeLimitSeconds,
    startedAt: new Date(ticket.startedAt),
    answers: scored,
    isNewBest,
    previousBest: previous ? { score: previous.score, total: previous.total, percentage: previous.percentage } : null,
    message: getMotivation(percentage),
  });
  return saved._id.toString();
}
