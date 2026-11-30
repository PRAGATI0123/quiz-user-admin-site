import bcrypt from "bcryptjs";
import mongoose, { Schema, model, models, type Model } from "mongoose";

// Admins are stored in their own "admins" collection and have no email
export interface IAdmin {
  username: string;
  password: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [20, "Username must be at most 20 characters"],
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
adminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// In development, hot reload keeps the old model (with its old schema) in memory,
// so new fields would be silently dropped. Re-register it with the current schema.
if (process.env.NODE_ENV !== "production" && models.Admin) {
  mongoose.deleteModel("Admin");
}

const Admin: Model<IAdmin> = (models.Admin as Model<IAdmin>) || model<IAdmin>("Admin", adminSchema);

export default Admin;
