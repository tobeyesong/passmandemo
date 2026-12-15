/** @format */
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { createApp } from "./app.js";

dotenv.config();

const port = process.env.PORT || 5050;

// Serve the sample vault during initial connection failures. After the first
// successful connection, the MongoDB driver handles reconnection itself.
const connectSharedVault = async (delay = 5000) => {
  try {
    await connectDB();
  } catch {
    console.error(
      "Shared vault unavailable. Retrying in",
      delay / 1000,
      "seconds."
    );
    setTimeout(() => connectSharedVault(Math.min(delay * 2, 60000)), delay);
  }
};

createApp().listen(port, () => {
  console.log("PassMan listening on port", port);
  if (process.env.MONGO_URI || (process.env.DB_USER && process.env.DB_PASS)) {
    connectSharedVault();
  } else {
    console.warn(
      "Sample mode only. Configure MONGO_URI to enable the shared vault."
    );
  }
});
