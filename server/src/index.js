import express from "express";
import helmet from "helmet";
import compression from "compression";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import logger from "./logger.js";
import router from "./routes.js";
import authRoutes from "./authRoutes.js";
import { requireAuth } from "./auth.js";
import config from "./config.js";
const app = express();
app.use(helmet());
app.use(compression());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));
app.use("/api/auth", authRoutes);
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});
app.use("/api", requireAuth, router);
app.use(express.static("../web"));
app.use((err, req, res, next) => {
  logger.error("Unhandled error", err && err.stack ? err.stack : String(err));
  res.status(500).json({ ok: false, error: "Internal server error" });
});
const port = Number(config.PORT || 3000);
app.listen(port, () => {
  logger.info(`Server listening on port ${port}`);
});
