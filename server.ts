import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import usersRouter from "./server/routes/users.js";
import voiceNotesRouter from "./server/routes/voiceNotes.js";
import opportunitiesRouter from "./server/routes/opportunities.js";
import interactionsRouter from "./server/routes/interactions.js";
import pushRouter from "./server/routes/push.js";
import adminRouter from "./server/routes/admin.js";

// We will expand these routes as we build out the application
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/users", usersRouter);
  app.use("/api/voice-notes", voiceNotesRouter);
  app.use("/api/opportunities", opportunitiesRouter);
  app.use("/api/interactions", interactionsRouter);
  app.use("/api/push", pushRouter);
  app.use("/api/admin", adminRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
