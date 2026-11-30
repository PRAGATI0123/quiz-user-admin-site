import mongoose, { Schema, model, models, type Model, type Types } from "mongoose";

// A snapshot of each question as it was in this game, so the results page stays
// correct even if an admin edits or deletes the question later
export interface IQuizAnswer {
  question: Types.ObjectId;
  text: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null; // null = skipped
  isCorrect: boolean;
}

export interface ScoreSnapshot {
  score: number;
  total: number;
  percentage: number;
}

// One finished game: which user played which category, and how they did
export interface IQuizResult {
  user: Types.ObjectId;
  category: Types.ObjectId;
  categoryName: string; // kept in case the category is renamed or deleted
  score: number; // correct answers
  total: number; // questions in the game
  percentage: number; // 0-100, rounded
  wrong: number;
  skipped: number;
  timeTakenSeconds: number;
  timeLimitSeconds: number;
  startedAt: Date | null; // from the game ticket; stops the same game being saved twice
  answers: IQuizAnswer[];
  isNewBest: boolean;
  previousBest: ScoreSnapshot | null; // best score before this game
  message: string; // motivating line shown on the results page
  createdAt: Date;
  updatedAt: Date;
}

const answerSchema = new Schema<IQuizAnswer>(
  {
    question: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    text: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    selectedIndex: { type: Number, default: null },
    isCorrect: { type: Boolean, required: true },
  },
  { _id: false }
);

const quizResultSchema = new Schema<IQuizResult>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    categoryName: { type: String, default: "" },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    wrong: { type: Number, default: 0 },
    skipped: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 },
    timeLimitSeconds: { type: Number, default: 0 },
    startedAt: { type: Date, default: null },
    answers: { type: [answerSchema], default: [] },
    isNewBest: { type: Boolean, default: false },
    previousBest: {
      type: new Schema<ScoreSnapshot>({ score: Number, total: Number, percentage: Number }, { _id: false }),
      default: null,
    },
    message: { type: String, default: "" },
  },
  { timestamps: true }
);

// Fast lookup of a user's best score / recent games per category
quizResultSchema.index({ user: 1, category: 1, percentage: -1, score: -1 });
quizResultSchema.index({ user: 1, category: 1, createdAt: -1 });
// "My Profile" game list, admin period filters / latest games, admin category filter
quizResultSchema.index({ user: 1, createdAt: -1 });
quizResultSchema.index({ createdAt: -1 });
quizResultSchema.index({ category: 1, createdAt: -1 });
// One saved result per game, even if it is submitted twice at the same moment
quizResultSchema.index(
  { user: 1, category: 1, startedAt: 1 },
  { unique: true, partialFilterExpression: { startedAt: { $type: "date" } } }
);

// In development, hot reload keeps the old model (with its old schema) in memory,
// so new fields would be silently dropped. Re-register it with the current schema.
if (process.env.NODE_ENV !== "production" && models.QuizResult) {
  mongoose.deleteModel("QuizResult");
}

const QuizResult: Model<IQuizResult> =
  (models.QuizResult as Model<IQuizResult>) || model<IQuizResult>("QuizResult", quizResultSchema);

export default QuizResult;
