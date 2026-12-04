async function loadMenu() {
  const menuContainer = document.querySelector("[data-menu-items]");
  if (!menuContainer) return;

  menuContainer.innerHTML = "<p>Loading our menu... 🍵</p>";

  const { data, error } = await supabaseClient
    .from("menu_items")
    .select("id, name, category, description, image_url, is_seasonal")
    .order("category")
    .order("name");

  if (error) {
    console.error("Could not load menu:", error);
    menuContainer.innerHTML =
      "<p>Our menu couldn't load just now. Please try again soon.</p>";
    return;
  }

  if (!data?.length) {
    menuContainer.innerHTML = "<p>Our menu is being prepared! 🌿</p>";
    return;
  }

  const itemsWithPrices = await Promise.all(
    data.map(async (item) => {
      const { data: price, error: priceError } = await supabaseClient
        .rpc("get_menu_item_price", { p_menu_item_id: item.id });

      return {
        ...item,
        currentPrice: priceError ? null : price
      };
    })
  );

  menuContainer.innerHTML = itemsWithPrices.map((item) => `
    <article class="card">
      ${item.image_url
        ? `<img src="${escapeHTML(item.image_url)}" alt="${escapeHTML(item.name)}" loading="lazy" style="width:100%;border-radius:12px;object-fit:cover;">`
        : ""}
      <p class="eyebrow">${escapeHTML(item.category || "Matcha Cuisine")}</p>
      <h2>${escapeHTML(item.name)}</h2>
      ${item.description
        ? `<p>${escapeHTML(item.description)}</p>`
        : ""}
      <p><strong>${
        item.currentPrice === null
          ? "Price unavailable"
          : `${Number(item.currentPrice).toLocaleString()} Matcha Coins`
      }</strong></p>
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

document.addEventListener("DOMContentLoaded", loadMenu);
