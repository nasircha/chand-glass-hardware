const {db,json,cookieOptions,sign,tokenHash,COOKIE,crypto,method} = require("../_admin");
module.exports = async (req,res) => {
  if (!method(req,res,["POST"])) return;
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH || !process.env.ADMIN_PASSWORD_SALT || !process.env.ADMIN_SESSION_SECRET) return json(res,503,{error:"Admin login is not configured yet"});
    if (email !== process.env.ADMIN_EMAIL.toLowerCase() || password.length > 200) return json(res,401,{error:"Email or password is incorrect"});
    const actual = crypto.scryptSync(password, Buffer.from(process.env.ADMIN_PASSWORD_SALT,"hex"),64);
    const expected = Buffer.from(process.env.ADMIN_PASSWORD_HASH,"hex");
    if (expected.length !== actual.length || !crypto.timingSafeEqual(actual,expected)) return json(res,401,{error:"Email or password is incorrect"});
    const payload = Buffer.from(JSON.stringify({email,exp:Date.now()+12*60*60*1000})).toString("base64url");
    const token = payload+"."+sign(payload);
    const expires = new Date(Date.now()+12*60*60*1000).toISOString();
    await db()`INSERT INTO admin_sessions(token_hash,expires_at) VALUES (${tokenHash(token)},${expires})`;
    res.setHeader("Set-Cookie",COOKIE+"="+encodeURIComponent(token)+"; "+cookieOptions());
    return json(res,200,{ok:true});
  } catch(e) { console.error("admin login error",e); return json(res,500,{error:"Could not sign in"}); }
};