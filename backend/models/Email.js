import mongoose from "mongoose";

const emailSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipient: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      required: true,
      maxlength: 50000,
      validate: {
        validator: (value) => typeof value === "string" && value.trim().length > 0,
        message: "Email body cannot be blank",
      },
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "failed", "unknown"],
      default: "pending",
      index: true,
    },
    resendMessageId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const Email = mongoose.model("Email", emailSchema);
