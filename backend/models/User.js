import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },

    password: {
      type: String,
      required: [function () { return !this.googleId; }, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    authProviders: {
      type: [
        {
          type: String,
          enum: ["password", "google"],
        },
      ],
      default: ["password"],
    },

    role: {
      type: String,
      enum: ["owner", "member"],
      default: "owner",
    },

    company: {
      type: String,
      trim: true,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
});


userSchema.methods.matchPassword = function (enteredPassword) {
  if (!this.password || typeof enteredPassword !== "string") {
    return false;
  }

  return bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model("User", userSchema);
