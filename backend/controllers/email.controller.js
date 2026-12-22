import { Resend } from "resend";
import { Email } from "../models/Email.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const MAX_SUBJECT_LENGTH = 200;
const MAX_BODY_LENGTH = 50000;

const sanitizeProviderMessage = (message) => {
  if (typeof message !== "string") return "";

  return message
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/\bre_[A-Za-z0-9_-]+\b/g, "[redacted]")
    .replace(
      /(authorization|api[_ -]?key|secret)\s*[:=]\s*["']?[^"',\s}]+/gi,
      "$1: [redacted]"
    )
    .slice(0, 500);
};

const getProviderErrorDetails = (error) => ({
  statusCode: Number.isInteger(error?.statusCode)
    ? error.statusCode
    : Number.isInteger(error?.status)
      ? error.status
      : null,
  errorName:
    typeof error?.name === "string" ? error.name.slice(0, 100) : "ResendError",
  providerMessage: sanitizeProviderMessage(error?.message),
});

const logProviderError = (error) => {
  const details = getProviderErrorDetails(error);
  console.error("[Resend] Email request failed", details);
  return details;
};

export const sendEmail = asyncHandler(async (req, res) => {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const recipient = process.env.RESEND_TEST_RECIPIENT?.trim();
  if (!apiKey || !from || !recipient) {
    throw new ApiError(
      503,
      "Email could not be sent. Please try again."
    );
  }

  const { subject, body } = req.body || {};
  if (typeof subject !== "string" || !subject.trim()) {
    throw new ApiError(400, "Email subject is required");
  }
  if (subject.length > MAX_SUBJECT_LENGTH || /[\r\n]/.test(subject)) {
    throw new ApiError(
      400,
      `Email subject must be ${MAX_SUBJECT_LENGTH} characters or fewer and contain no line breaks`
    );
  }
  if (typeof body !== "string" || !body.trim()) {
    throw new ApiError(400, "Email body is required");
  }
  if (body.length > MAX_BODY_LENGTH) {
    throw new ApiError(400, `Email body must be ${MAX_BODY_LENGTH} characters or fewer`);
  }

  const email = await Email.create({
    owner: req.user._id,
    recipient,
    subject: subject.trim(),
    body,
    status: "pending",
  });

  const resend = new Resend(apiKey);
  let result;
  try {
    result = await resend.emails.send({
      from,
      to: [recipient],
      subject: email.subject,
      text: body,
    });
  } catch (error) {
    logProviderError(error);
    email.status = "unknown";
    await email.save();
    throw new ApiError(502, "Email status is being updated.");
  }

  if (result.error) {
    logProviderError(result.error);
    email.status = "failed";
    await email.save();
    throw new ApiError(502, "Email could not be sent. Please try again.");
  }

  if (!result.data?.id) {
    email.status = "unknown";
    await email.save();
    throw new ApiError(502, "Email status is being updated.");
  }

  email.status = "accepted";
  email.resendMessageId = result.data.id;
  try {
    await email.save();
  } catch {
    throw new ApiError(503, "Email status is being updated.");
  }

  res.status(202).json({
    success: true,
    message: "Email sent successfully!",
    email: {
      id: email._id,
      recipient: email.recipient,
      subject: email.subject,
      status: email.status,
      timestamp: email.createdAt,
      resendMessageId: email.resendMessageId,
    },
  });
});
