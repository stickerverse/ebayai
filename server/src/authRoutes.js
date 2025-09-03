import express from "express";
import logger from "./logger.js";
import { generateToken, setAuthCookie, clearAuthCookie, validateAdminCredentials } from "./auth.js";
const router = express.Router();
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ ok: false, error: "username and password required" });
    const ok = await validateAdminCredentials(username, password);
    if (!ok) return res.status(401).json({ ok: false, error: "Invalid credentials" });
    const token = generateToken({ username });
    setAuthCookie(res, token);
    res.json({ ok: true });
  } catch (err) {
    logger.error("login error", err.message || String(err));
    res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});
router.post("/logout", (req, res) => {
  try {
    clearAuthCookie(res);
    res.json({ ok: true });
  } catch (err) {
    logger.error("logout error", err.message || String(err));
    res.status(500).json({ ok: false, error: err.message || String(err) });
  }
});
router.get("/check", (req, res) => {
  try {
    const token = req.cookies?.ebay_ai_token || (req.headers.authorization ? String(req.headers.authorization).replace("Bearer ","") : null);
    if (!token) return res.status(401).json({ ok: false, authenticated: false });
    res.json({ ok: true, authenticated: true });
  } catch (err) {
    logger.error("auth check error", err.message || String(err));
    res.status(500).json({ ok: false, authenticated: false });
  }
});
export default router;
