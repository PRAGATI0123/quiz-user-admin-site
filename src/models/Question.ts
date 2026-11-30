import mongoose, { Schema, model, models, type Model, type Types } from "mongoose";
import { OPTION_COUNT } from "@/lib/quiz-constants";

// A multiple-choice question that belongs to one category
export interface IQuestion {
  text: string;
  options: string[]; // always OPTION_COUNT options
  correctIndex: number; // index into options
  category: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestion>(
  {
    text: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
      maxlength: [500, "Question must be at most 500 characters"],
    },
    options: {
      type: [String],
      validate: {
        validator: (options: string[]) =>
          options.length === OPTION_COUNT && options.every((option) => option.trim().length > 0),
        message: `A question needs exactly ${OPTION_COUNT} options`,
      },
    },
    correctIndex: {
      type: Number,
      required: [true, "Choose the correct option"],
      min: 0,
      max: OPTION_COUNT - 1,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Choose a category"],
      index: true,
    },
  },
  { timestamps: true }
);

// In development, hot reload keeps the old model (with its old schema) in memory,
// so new fields would be silently dropped. Re-register it with the current schema.
if (process.env.NODE_ENV !== "production" && models.Question) {
  mongoose.deleteModel("Question");
}

const Question: Model<IQuestion> =
  (models.Question as Model<IQuestion>) || model<IQuestion>("Question", questionSchema);

export default Question;
