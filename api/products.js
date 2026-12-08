const { neon } = require("@neondatabase/serverless");

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=120");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    if (!process.env.DATABASE_URL) return res.status(503).json({ error: "Catalogue is temporarily unavailable" });
    const sql = neon(process.env.DATABASE_URL);
    const items = await sql`SELECT id, title, category, description, image_url, whatsapp_message
      FROM catalog_items WHERE active = TRUE ORDER BY sort_order ASC, id DESC`;
    return res.status(200).json({ items });
  } catch (error) {
    console.error("public catalogue error", error);
    return res.status(500).json({ error: "Could not load products" });
  }
};
