import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "./config.js";
const tokenName = "ebay_ai_token";
const cookieOptions = { httpOnly: true, sameSite: "lax", secure: config.EBAY_ENV === "production", maxAge: 1000 * 60 * 60 * 12 };
const adminHash = bcrypt.hashSync(String(config.ADMIN_PASSWORD), 10);
export function generateToken(payload) {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: "12h" });
}
export function verifyToken(token) {
  try {
    return jwt.verify(token, config.JWT_SECRET);
  } catch (e) {
    return null;
  }
}
export async function validateAdminCredentials(username, password) {
  if (!username || !password) return false;
  const usernameOk = String(username) === String(config.ADMIN_USERNAME);
  const passOk = await bcrypt.compare(String(password), adminHash);
  return usernameOk && passOk;
}
export function requireAuth(req, res, next) {
  const token = req.cookies?.[tokenName] || (req.headers.authorization ? String(req.headers.authorization).replace("Bearer ","") : null);
  if (!token) return res.status(401).json({ ok: false, error: "Unauthorized" });
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ ok: false, error: "Invalid or expired token" });
  req.user = payload;
  next();
}
export function setAuthCookie(res, token) {
  res.cookie(tokenName, token, cookieOptions);
}
export function clearAuthCookie(res) {
  res.clearCookie(tokenName, { httpOnly: true, sameSite: "lax", secure: config.EBAY_ENV === "production" });
}
