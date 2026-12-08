const { neon } = require("@neondatabase/serverless");
const crypto = require("node:crypto");
const COOKIE = "chand_admin_session";
const db = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  return neon(process.env.DATABASE_URL);
};
function json(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(body));
}
function cookieOptions() {
  return "Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=43200";
}
function sign(value) {
  return crypto.createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(value).digest("hex");
}
function tokenHash(value) { return crypto.createHash("sha256").update(value).digest("hex"); }
async function requireAdmin(req, res) {
  const raw = req.headers.cookie || "";
  const match = raw.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  const token = match && decodeURIComponent(match.slice(COOKIE.length + 1));
  if (!token || !process.env.ADMIN_SESSION_SECRET) { json(res, 401, {error:"Please sign in"}); return false; }
  const parts = token.split(".");
  if (parts.length !== 2 || !crypto.timingSafeEqual(Buffer.from(parts[1]), Buffer.from(sign(parts[0])))) {
    json(res, 401, {error:"Session expired"}); return false;
  }
  let payload;
  try { payload = JSON.parse(Buffer.from(parts[0], "base64url").toString()); } catch { json(res,401,{error:"Invalid session"}); return false; }
  if (payload.exp < Date.now() || payload.email !== process.env.ADMIN_EMAIL) { json(res,401,{error:"Session expired"}); return false; }
  const rows = await db()`SELECT id FROM admin_sessions WHERE token_hash = ${tokenHash(token)} AND expires_at > NOW() LIMIT 1`;
  if (!rows.length) { json(res,401,{error:"Session expired"}); return false; }
  return true;
}
function method(req,res,allowed) {
  if (!allowed.includes(req.method)) { res.setHeader("Allow",allowed.join(", ")); json(res,405,{error:"Method not allowed"}); return false; }
  return true;
}
module.exports = {db,json,cookieOptions,sign,tokenHash,requireAdmin,method,COOKIE,crypto};