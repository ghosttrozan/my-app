"use server";

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Settings } from "@/models/Settings";
import { signupSchema, forgotPasswordSchema } from "@/lib/validations";

type SignupErrorType =
  | "Validation Error"
  | "MongoDB Connection Error"
  | "Duplicate Email Error"
  | "Duplicate Username Error"
  | "Password Hashing Error"
  | "Unexpected Server Error";

type SignupResult = { success: true } | { success: false; error: string };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function getErrorName(error: unknown) {
  return error instanceof Error ? error.name : typeof error;
}

function logDetails(details: unknown) {
  return JSON.stringify(details);
}

function isMongoDuplicateKeyError(error: unknown) {
  return isObject(error) && error.code === 11000;
}

function getDuplicateKey(error: unknown) {
  if (!isObject(error) || !isObject(error.keyPattern)) return undefined;
  return Object.keys(error.keyPattern)[0];
}

function isMongoConnectionError(error: unknown) {
  const name = getErrorName(error);
  const message = getErrorMessage(error).toLowerCase();

  return (
    name.includes("Mongo") ||
    name.includes("Mongoose") ||
    message.includes("mongodb") ||
    message.includes("mongo") ||
    message.includes("server selection") ||
    message.includes("connection") ||
    message.includes("buffering timed out") ||
    message.includes("querysrv")
  );
}

function errorResult(type: SignupErrorType, details?: string): SignupResult {
  return {
    success: false,
    error: details ? `${type}: ${details}` : type,
  };
}

export async function registerUser(data: unknown): Promise<SignupResult> {
  console.log("[Signup] registerUser called");
  console.log("[Signup] Incoming request body", logDetails(data));

  const parsed = signupSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[Signup] Validation errors", logDetails(parsed.error.issues));
    return errorResult(
      "Validation Error",
      parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
    );
  }

  const { fullName, businessName, mobile, email, username, password, gstNumber } =
    parsed.data;
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = username.toLowerCase();

  console.log("[Signup] Validation passed", {
    fullName,
    businessName,
    mobile,
    email: normalizedEmail,
    username: normalizedUsername,
    hasPassword: Boolean(password),
    hasGstNumber: Boolean(gstNumber),
  });
  console.log(
    "[Signup] Validation passed details",
    logDetails({
      fullName,
      businessName,
      mobile,
      email: normalizedEmail,
      username: normalizedUsername,
      hasPassword: Boolean(password),
      hasGstNumber: Boolean(gstNumber),
    })
  );

  try {
    console.log("[Signup] Connecting to MongoDB");
    const mongoose = await connectDB();
    console.log("[Signup] MongoDB connection verified before user creation", {
      dbName: mongoose.connection.name,
      host: mongoose.connection.host,
      readyState: mongoose.connection.readyState,
    });
    console.log(
      "[Signup] MongoDB connection details",
      logDetails({
        dbName: mongoose.connection.name,
        host: mongoose.connection.host,
        readyState: mongoose.connection.readyState,
      })
    );
    console.log("[Signup] User model import verified", {
      modelName: User.modelName,
      collection: User.collection.name,
    });
    console.log(
      "[Signup] User model details",
      logDetails({
        modelName: User.modelName,
        collection: User.collection.name,
      })
    );

    console.log("[Signup] Checking duplicate email", logDetails({ email: normalizedEmail }));
    const emailExists = await User.findOne({ email: normalizedEmail }).select("_id email").lean();
    if (emailExists) {
      console.error("[Signup] Duplicate email found", logDetails(emailExists));
      return errorResult("Duplicate Email Error", "An account with this email already exists.");
    }

    console.log(
      "[Signup] Checking duplicate username",
      logDetails({ username: normalizedUsername })
    );
    const usernameExists = await User.findOne({ username: normalizedUsername })
      .select("_id username")
      .lean();
    if (usernameExists) {
      console.error("[Signup] Duplicate username found", logDetails(usernameExists));
      return errorResult(
        "Duplicate Username Error",
        "An account with this username already exists."
      );
    }

    let hashed: string;
    try {
      console.log("[Signup] Hashing password with bcrypt");
      hashed = await bcrypt.hash(password, 12);
      console.log("[Signup] Password hashing succeeded", {
        hashLength: hashed.length,
        bcryptPrefix: hashed.slice(0, 4),
      });
      console.log(
        "[Signup] Password hashing details",
        logDetails({
          hashLength: hashed.length,
          bcryptPrefix: hashed.slice(0, 4),
        })
      );
    } catch (error) {
      console.error("[Signup] Bcrypt password hashing error", error);
      return errorResult("Password Hashing Error", getErrorMessage(error));
    }

    console.log("[Signup] Creating user document");
    const user = await User.create({
      fullName,
      businessName,
      mobile,
      email: normalizedEmail,
      username: normalizedUsername,
      password: hashed,
      gstNumber: gstNumber || undefined,
    });
    console.log("[Signup] User document saved", {
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
    });
    console.log(
      "[Signup] User document saved details",
      logDetails({
        userId: user._id.toString(),
        email: user.email,
        username: user.username,
      })
    );

    console.log("[Signup] Creating settings document");
    await Settings.create({
      userId: user._id,
      businessName,
      gstNumber: gstNumber || undefined,
      phone: mobile,
      invoiceCounter: 0,
    });
    console.log("[Signup] Settings document saved", logDetails({ userId: user._id.toString() }));

    console.log("[Signup] Registration completed successfully", {
      userId: user._id.toString(),
    });
    console.log(
      "[Signup] Registration completed successfully details",
      logDetails({
        userId: user._id.toString(),
      })
    );
    return { success: true };
  } catch (error) {
    console.error("[Signup] Exact exception causing signup failure", error);

    if (isMongoDuplicateKeyError(error)) {
      const duplicateKey = getDuplicateKey(error);
      console.error("[Signup] Duplicate key error", logDetails({ duplicateKey }));
      console.error("[Signup] Duplicate key raw error", error);

      if (duplicateKey === "email") {
        return errorResult("Duplicate Email Error", "An account with this email already exists.");
      }
      if (duplicateKey === "username") {
        return errorResult(
          "Duplicate Username Error",
          "An account with this username already exists."
        );
      }
    }

    if (isMongoConnectionError(error)) {
      console.error("[Signup] MongoDB error", error);
      return errorResult("MongoDB Connection Error", getErrorMessage(error));
    }

    return errorResult("Unexpected Server Error", getErrorMessage(error));
  }
}

export async function requestPasswordReset(data: unknown) {
  const parsed = forgotPasswordSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid email" };
  }

  try {
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (!user) {
      return {
        success: true,
        message: "If an account exists, reset instructions were generated.",
      };
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = token;
    user.resetTokenExpiry = new Date(Date.now() + 3600000);
    await user.save();

    const resetUrl = `${process.env.NEXTAUTH_URL}/forgot-password?token=${token}`;
    return {
      success: true,
      message: "Reset link generated. Use this link to reset (dev mode):",
      resetUrl,
    };
  } catch {
    return { success: false, error: "Failed to process request" };
  }
}

export async function resetPassword(data: {
  token: string;
  password: string;
  confirmPassword: string;
}) {
  if (data.password !== data.confirmPassword) {
    return { success: false, error: "Passwords do not match" };
  }
  if (data.password.length < 6) {
    return { success: false, error: "Password must be at least 6 characters" };
  }

  try {
    await connectDB();
    const user = await User.findOne({
      resetToken: data.token,
      resetTokenExpiry: { $gt: new Date() },
    });
    if (!user) return { success: false, error: "Invalid or expired reset token" };

    user.password = await bcrypt.hash(data.password, 12);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    return { success: true, message: "Password updated. You can login now." };
  } catch {
    return { success: false, error: "Failed to reset password" };
  }
}
