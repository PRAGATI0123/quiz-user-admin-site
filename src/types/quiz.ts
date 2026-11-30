// Shapes of categories and questions that are safe to send to the browser

export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  questionCount: number;
}

export interface QuestionItem {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  categoryId: string;
  categoryName: string;
}

// Minimal category info for <select> lists and filter chips
export interface CategoryOption {
  id: string;
  name: string;
}

// ---- User quiz ----

/** A question as sent to the player: NO correct answer included */
export interface PlayQuestion {
  id: string;
  text: string;
  options: string[];
}

export interface ScoreSummary {
  score: number;
  total: number;
  percentage: number;
}

/** A user's best game in one category, plus how many games they've played there */
export interface BestScore extends ScoreSummary {
  plays: number;
}

/** A short line in "Your recent attempts" */
export interface AttemptSummary extends ScoreSummary {
  id: string;
  createdAt: string;
  timeTakenSeconds: number;
}
