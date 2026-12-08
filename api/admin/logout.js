const {db,json,COOKIE,tokenHash,method} = require("../_admin");
module.exports = async (req,res) => {
  if (!method(req,res,["POST"])) return;
  try {
    const match=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="));
    const token=match&&decodeURIComponent(match.slice(COOKIE.length+1));
    if(token) await db()`DELETE FROM admin_sessions WHERE token_hash=${tokenHash(token)}`;
    res.setHeader("Set-Cookie",COOKIE+"=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0");
    return json(res,200,{ok:true});
  } catch(e) { console.error("admin logout error",e); return json(res,500,{error:"Could not sign out"}); }
};