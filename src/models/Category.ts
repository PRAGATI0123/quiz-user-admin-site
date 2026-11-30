import mongoose, { Schema, model, models, type Model } from "mongoose";

// A group of quiz questions, e.g. "Science" or "History"
export interface ICategory {
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      minlength: [2, "Category name must be at least 2 characters"],
      maxlength: [40, "Category name must be at most 40 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [200, "Description must be at most 200 characters"],
    },
  },
  { timestamps: true }
);

// In development, hot reload keeps the old model (with its old schema) in memory,
// so new fields would be silently dropped. Re-register it with the current schema.
if (process.env.NODE_ENV !== "production" && models.Category) {
  mongoose.deleteModel("Category");
}

const Category: Model<ICategory> =
  (models.Category as Model<ICategory>) || model<ICategory>("Category", categorySchema);

export default Category;
