import "dotenv/config";
import app from "../src/app.js";
import { initializeStore } from "../src/store.js";

let initialized;
const handler = async (request, response) => {
  try {
    if (!initialized) {
      initialized = initializeStore().catch((error) => {
        // Jangan simpan promise gagal: request berikutnya boleh mencoba lagi.
        initialized = undefined;
        throw error;
      });
    }
    await initialized;
    return app(request, response);
  } catch (error) {
    console.error("API initialization failed:", error);
    return response
      .status(503)
      .json({ error: "Backend belum dapat diinisialisasi." });
  }
};

export default handler;