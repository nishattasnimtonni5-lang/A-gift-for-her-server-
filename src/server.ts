import app from "./app";
import { connectDatabase } from "./config/db";
import { env } from "./config/env";
import { ensureDefaultUser, seedStarterWorldForUser } from "./services/seed.service";
import { Types } from "mongoose";

async function startServer() {
  try {
    await connectDatabase();

    // Ensure single-user gift profile & starter data exist on boot
    const defaultUser = await ensureDefaultUser();
    await seedStarterWorldForUser(defaultUser._id as Types.ObjectId, false);

    app.listen(env.port, () => {
      console.log(
        `[Server] Her Little World API listening on http://localhost:${env.port}`
      );
    });
  } catch (err) {
    console.error("[Server] Failed to start:", err);
    process.exit(1);
  }
}

startServer();
