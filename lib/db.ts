import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

function logDetails(details: unknown) {
  return JSON.stringify(details);
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  console.log("[DB] connectDB called", {
    hasMongoUri: Boolean(MONGODB_URI),
    readyState: mongoose.connection.readyState,
  });
  console.log(
    "[DB] connectDB details",
    logDetails({
      hasMongoUri: Boolean(MONGODB_URI),
      readyState: mongoose.connection.readyState,
    })
  );

  if (!MONGODB_URI) {
    console.error("[DB] MONGODB_URI is missing");
    throw new Error("Please define MONGODB_URI in .env.local");
  }

  if (cached.conn) {
    console.log("[DB] Reusing cached MongoDB connection", {
      name: cached.conn.connection.name,
      host: cached.conn.connection.host,
      readyState: cached.conn.connection.readyState,
    });
    console.log(
      "[DB] Reusing cached MongoDB connection details",
      logDetails({
        name: cached.conn.connection.name,
        host: cached.conn.connection.host,
        readyState: cached.conn.connection.readyState,
      })
    );
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("[DB] Creating new MongoDB connection promise");
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }

  try {
    cached.conn = await cached.promise;
    console.log("[DB] MongoDB connected", {
      name: cached.conn.connection.name,
      host: cached.conn.connection.host,
      readyState: cached.conn.connection.readyState,
    });
    console.log(
      "[DB] MongoDB connected details",
      logDetails({
        name: cached.conn.connection.name,
        host: cached.conn.connection.host,
        readyState: cached.conn.connection.readyState,
      })
    );
  } catch (error) {
    cached.promise = null;
    console.error("[DB] MongoDB connection error", error);
    throw error;
  }

  return cached.conn;
}
