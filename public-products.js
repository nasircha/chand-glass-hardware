(function () {
  "use strict";
  const PHONE = "918969284292";
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const pageCategory = ({
    "glass-solutions.html": "glass",
    "plywood-boards.html": "plywood",
    "hardware-fittings.html": "hardware",
    "interior-solutions.html": "interior"
  })[path] || "";

  function categoryMatches(category) {
    const c = String(category || "").toLowerCase();
    if (pageCategory === "glass") return /glass/.test(c);
    if (pageCategory === "plywood") return /ply|board|wood|panel/.test(c);
    if (pageCategory === "hardware") return /hardware|fitting|hinge|handle|accessor/.test(c);
    if (pageCategory === "interior") return /interior|modular|decor|surface/.test(c);
    return true;
  }

  function makeCard(item) {
    const card = document.createElement("article");
    card.className = "card";
    const imageUrl = String(item.image_url || "").trim();
    if (/^https?:\/\//i.test(imageUrl)) {
      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = item.title || "CHAND product";
      img.loading = "lazy";
      img.onerror = () => img.remove();
      card.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.setAttribute("aria-hidden", "true");
      placeholder.style.cssText = "height:185px;background:linear-gradient(135deg,#142219,#080d09);border-bottom:1px solid #263b2e";
      card.appendChild(placeholder);
    }

    const body = document.createElement("div");
    body.className = "card-body";
    const heading = document.createElement("h3");
    heading.textContent = item.title || "Product";
    body.appendChild(heading);

    if (item.category) {
      const category = document.createElement("div");
      category.textContent = item.category;
      category.style.cssText = "color:#27d45f;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin:0 0 7px";
      body.appendChild(category);
    }
    if (item.description) {
      const description = document.createElement("p");
      description.textContent = item.description;
      body.appendChild(description);
    }
    const message = String(item.whatsapp_message || "").trim() ||
      "Hello CHAND Glass Hardware, I am interested in " + (item.title || "your product") + ". Please share details and pricing.";
    const link = document.createElement("a");
    link.className = "wa-enquiry";
    link.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "WhatsApp Enquiry ↗";
    link.style.cssText = "display:inline-flex;margin-top:10px;padding:11px 14px;border-radius:7px;background:#20c45a;color:#061008;font-size:12px;font-weight:800;text-decoration:none";
    body.appendChild(link);
    card.appendChild(body);
    return card;
  }

  async function loadCatalogue() {
    try {
      const response = await fetch("/api/products", { headers: { "Accept": "application/json" } });
      if (!response.ok) return;
      const data = await response.json();
      const items = (Array.isArray(data.items) ? data.items : []).filter(item => !pageCategory || categoryMatches(item.category));
      if (!items.length) return;

      if (!pageCategory) {
        const grid = document.querySelector("#products .cards");
        if (!grid) return;
        items.forEach(item => grid.appendChild(makeCard(item)));
        return;
      }

      const content = document.querySelector("main .content");
      if (!content) return;
      const section = document.createElement("section");
      section.className = "wrap content";
      section.style.paddingTop = "8px";
      const eyebrow = document.createElement("div");
      eyebrow.className = "eyebrow";
      eyebrow.textContent = "Available from CHAND";
      const heading = document.createElement("h2");
      heading.textContent = "Our " + pageCategory[0].toUpperCase() + pageCategory.slice(1) + " Products";
      const grid = document.createElement("div");
      grid.className = "cards";
      items.forEach(item => grid.appendChild(makeCard(item)));
      section.append(eyebrow, heading, grid);
      content.insertAdjacentElement("afterend", section);
    } catch (error) {
      console.warn("Could not load live catalogue", error);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", loadCatalogue);
  else loadCatalogue();
})();