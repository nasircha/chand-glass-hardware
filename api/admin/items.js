const {db,json,requireAdmin,method} = require("../_admin");
module.exports = async (req,res) => {
  try {
    if (!await requireAdmin(req,res)) return;
    const sql=db();
    if(req.method==="GET") { const rows=await sql`SELECT * FROM catalog_items ORDER BY sort_order,id`; return json(res,200,{items:rows}); }
    if(req.method==="POST") {
      const b=req.body||{}; const title=String(b.title||"").trim();
      if(!title) return json(res,400,{error:"Product name is required"});
      const rows=await sql`INSERT INTO catalog_items(title,category,description,image_url,whatsapp_message,sort_order,active) VALUES (${title},${String(b.category||"")},${String(b.description||"")},${String(b.image_url||"")},${String(b.whatsapp_message||"")},${Number(b.sort_order)||0},${b.active!==false}) RETURNING *`;
      return json(res,201,{item:rows[0]});
    }
    if(req.method==="PUT") {
      const b=req.body||{}; const id=Number(req.query.id); if(!Number.isInteger(id)||id<1) return json(res,400,{error:"Valid product id required"});
      const rows=await sql`UPDATE catalog_items SET title=${String(b.title||"").trim()},category=${String(b.category||"")},description=${String(b.description||"")},image_url=${String(b.image_url||"")},whatsapp_message=${String(b.whatsapp_message||"")},sort_order=${Number(b.sort_order)||0},active=${b.active!==false},updated_at=NOW() WHERE id=${id} RETURNING *`;
      return rows.length?json(res,200,{item:rows[0]}):json(res,404,{error:"Product not found"});
    }
    if(req.method==="DELETE") {
      const id=Number(req.query.id); if(!Number.isInteger(id)||id<1) return json(res,400,{error:"Valid product id required"});
      const rows=await sql`DELETE FROM catalog_items WHERE id=${id} RETURNING id`;
      return rows.length?json(res,200,{ok:true}):json(res,404,{error:"Product not found"});
    }
    return method(req,res,["GET","POST","PUT","DELETE"]);
  } catch(e) { console.error("admin items error",e); return json(res,500,{error:"Product operation failed"}); }
};