import mongoose from "mongoose";
import { env } from "./env";

let isConnected = false;

export async function connectDatabase(): Promise<typeof mongoose> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  mongoose.set("strictQuery", true);

  mongoose.connection.on("connected", () => {
    isConnected = true;
    console.log(
      `[MongoDB] Connected to database "${mongoose.connection.name}"`
    );
  });

  mongoose.connection.on("error", (err) => {
    isConnected = false;
    console.error("[MongoDB] Connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    isConnected = false;
    console.warn("[MongoDB] Disconnected");
  });

  await mongoose.connect(env.mongodbUri, {
    dbName: env.mongodbDbName,
    serverSelectionTimeoutMS: 10000,
  });

  isConnected = true;
  return mongoose;
}

export function getDatabaseStatus(): {
  connected: boolean;
  databaseName: string;
  readyState: number;
} {
  return {
    connected: mongoose.connection.readyState === 1,
    databaseName: mongoose.connection.name || env.mongodbDbName,
    readyState: mongoose.connection.readyState,
  };
}
