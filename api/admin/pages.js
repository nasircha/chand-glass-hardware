const {db,json,requireAdmin,method} = require("../_admin");
module.exports = async (req,res) => {
  try {
    if(!await requireAdmin(req,res)) return;
    const sql=db();
    if(req.method==="GET") { const rows=await sql`SELECT * FROM site_pages ORDER BY slug`; return json(res,200,{pages:rows}); }
    if(req.method==="POST") {
      const b=req.body||{}, slug=String(b.slug||"").trim().toLowerCase(), title=String(b.title||"").trim();
      if(!/^[a-z0-9-]{1,80}$/.test(slug)||!title) return json(res,400,{error:"Valid page slug and title are required"});
      const rows=await sql`INSERT INTO site_pages(slug,title,content) VALUES (${slug},${title},${JSON.stringify(b.content||{})}::jsonb) ON CONFLICT(slug) DO UPDATE SET title=EXCLUDED.title,content=EXCLUDED.content,updated_at=NOW() RETURNING *`;
      return json(res,200,{page:rows[0]});
    }
    if(req.method==="DELETE") {
      const slug=String(req.query.slug||""); if(!/^[a-z0-9-]{1,80}$/.test(slug)) return json(res,400,{error:"Valid page slug required"});
      const rows=await sql`DELETE FROM site_pages WHERE slug=${slug} RETURNING slug`;
      return rows.length?json(res,200,{ok:true}):json(res,404,{error:"Page not found"});
    }
    return method(req,res,["GET","POST","DELETE"]);
  } catch(e) { console.error("admin pages error",e); return json(res,500,{error:"Page operation failed"}); }
};