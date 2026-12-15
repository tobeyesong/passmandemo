/** @format */
import path from "path";
import express from "express";
import mongoose from "mongoose";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import passwordRoutes from "./routes/passwordRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";

export const createApp = ({
  serveFrontend = process.env.NODE_ENV === "production",
  databaseReady = () => mongoose.connection.readyState === 1,
} = {}) => {
  const app = express();
  app.use(
    "/api",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (!databaseReady()) {
        res.set("Retry-After", "5");
        return res.status(503).json({
          message:
            "The shared vault is temporarily unavailable. Try the sample vault or retry later.",
        });
      }
      next();
    },
    express.json()
  );

  app.use("/api/passwords", passwordRoutes);
  app.use("/api/notes", noteRoutes);
  app.use("/api", notFound);

  if (serveFrontend) {
    const build = path.resolve("frontend/build");
    app.use(express.static(build));
    app.get("*", (req, res) => res.sendFile(path.join(build, "index.html")));
  } else {
    app.get("/", (req, res) => res.send("API is running...."));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
};
