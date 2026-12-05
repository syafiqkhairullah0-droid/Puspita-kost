import "dotenv/config";
import app from "./app.js";
import { initializeStore } from "./store.js";

const port = Number(process.env.PORT || 4000);

try {
  await initializeStore();
  const server = app.listen(port, () => {
    console.log(`Puspita-Kost API running at http://localhost:${port}`);
    console.log("Storage: local JSON file (Backend/data/store.json)");
  });

  const shutdown = (signal) => {
    console.log(`${signal} diterima, menutup server...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
} catch (error) {
  console.error("Backend startup failed:", error);
  process.exitCode = 1;
}
