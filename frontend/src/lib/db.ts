import mongoose from "mongoose";

declare global {
  var __mongooseConnPromise: Promise<typeof mongoose> | null | undefined;
}

mongoose.set("sanitizeFilter", true);

export async function connectDB(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalThis.__mongooseConnPromise) {
    globalThis.__mongooseConnPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      })
      .catch((err) => {
        globalThis.__mongooseConnPromise = null;
        throw err;
      });
  }

  return globalThis.__mongooseConnPromise;
}
