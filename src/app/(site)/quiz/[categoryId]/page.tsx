import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { QUESTIONS_PER_GAME, SECONDS_PER_QUESTION } from "@/lib/quiz-constants";
import { getRandomQuestions } from "@/lib/quiz-results";
import { signGameTicket } from "@/lib/quiz-token";
import Category from "@/models/Category";
import ExamPlayer from "./components/ExamPlayer";

export const metadata: Metadata = { title: "Quiz in progress | QuizApp" };

// /quiz/<categoryId>: starts a new game right away with 10 random questions
// (fewer if the category has fewer than 10)
export default async function PlayQuizPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isValidObjectId(categoryId)) notFound();

  await connectDB();
  const category = await Category.findById(categoryId).lean();
  if (!category) notFound();

  const questions = await getRandomQuestions(categoryId, QUESTIONS_PER_GAME);
  if (questions.length === 0) redirect("/quiz"); // nothing to play in this category yet

  // Total time available (15 sec × questions); caps the "time taken" on the results page
  const timeLimitSeconds = questions.length * SECONDS_PER_QUESTION;

  // Signed record of exactly which questions this game has and when it started
  const ticket = await signGameTicket({
    userId: user.id,
    categoryId,
    questionIds: questions.map((q) => q.id),
    timeLimitSeconds,
  });

  return <ExamPlayer ticket={ticket} categoryName={category.name} questions={questions} />;
}
