async function loadMenu() {
  const menuContainer = document.querySelector("[data-menu-items]");
  if (!menuContainer) return;

  menuContainer.innerHTML = "<p>Loading our menu... 🍵</p>";

  const { data, error } = await supabaseClient
    .from("menu_items")
    .select("id, name, category, description, price, image_url, is_seasonal")
    .order("category")
    .order("name");

  if (error) {
    console.error("Could not load menu:", error);
    menuContainer.innerHTML =
      "<p>Our menu couldn't load just now. Please try again soon.</p>";
    return;
  }

  if (!data || data.length === 0) {
    menuContainer.innerHTML = "<p>Our menu is being prepared! 🌿</p>";
    return;
  }

  menuContainer.innerHTML = data.map((item) => `
    <article class="card">
      ${item.image_url
        ? `<img src="${escapeAttribute(item.image_url)}" alt="${escapeAttribute(item.name)}" loading="lazy" style="width:100%;border-radius:12px;object-fit:cover;">`
        : ""}
      <p class="eyebrow">${escapeHTML(item.category || "Matcha Cuisine")}</p>
      <h2>${escapeHTML(item.name)}</h2>
      ${item.description
        ? `<p>${escapeHTML(item.description)}</p>`
        : ""}
      <p><strong>${Number(item.price).toLocaleString()} Matcha Coins</strong></p>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function escapeAttribute(value) {
  return escapeHTML(value);
}

document.addEventListener("DOMContentLoaded", loadMenu);
