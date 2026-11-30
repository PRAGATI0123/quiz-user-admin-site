import bcrypt from "bcryptjs";
import mongoose, { Schema, model, models, type Model } from "mongoose";

export interface IUser {
  username: string;
  email: string;
  password: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [20, "Username must be at most 20 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never returned unless asked for with .select("+password")
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// Hash the password whenever it is created or changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// In development, hot reload keeps the old model (with its old schema) in memory,
// so new fields would be silently dropped. Re-register it with the current schema.
if (process.env.NODE_ENV !== "production" && models.User) {
  mongoose.deleteModel("User");
}

const User: Model<IUser> = (models.User as Model<IUser>) || model<IUser>("User", userSchema);

export default User;
