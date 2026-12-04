
async function loadMenu() {
  const menuContainer = document.querySelector("[data-menu-items]");
  if (!menuContainer) return;

  menuContainer.innerHTML =
    '<p class="menu-empty">Gathering our little café favourites... 🌷</p>';

  const { data, error } = await supabaseClient
    .from("menu_items")
    .select("id, name, category, description, image_url, is_seasonal")
    .order("category")
    .order("name");

  if (error) {
    console.error("Could not load menu:", error);
    menuContainer.innerHTML =
      '<p class="menu-empty">Our menu is having a little moment. Please try again soon. 🌿</p>';
    return;
  }

  if (!data?.length) {
    menuContainer.innerHTML =
      '<p class="menu-empty">Our little menu is being prepared! 🌷</p>';
    return;
  }

  const itemsWithPrices = await Promise.all(
    data.map(async (item) => {
      const { data: price, error: priceError } = await supabaseClient
        .rpc("get_menu_item_price", {
          p_menu_item_id: item.id
        });

      return {
        ...item,
        currentPrice: priceError ? null : price
      };
    })
  );

  menuContainer.innerHTML = itemsWithPrices.map((item) => `
    <article class="card menu-item-card">
      ${item.image_url
        ? `<img src="${escapeHTML(item.image_url)}"
            alt="${escapeHTML(item.name)}"
            loading="lazy">`
        : `<div class="menu-flower" aria-hidden="true">✿</div>`
      }

      <span class="menu-category">
        ${escapeHTML(item.category || "Matcha Cuisine")}
        ${item.is_seasonal
          ? '<span class="seasonal-label">Seasonal</span>'
          : ""
        }
      </span>

      <h2>${escapeHTML(item.name)}</h2>

      ${item.description
        ? `<p>${escapeHTML(item.description)}</p>`
        : ""
      }

      <p class="menu-price">${
        item.currentPrice === null
          ? "Price unavailable"
          : `${Number(item.currentPrice).toLocaleString()} BBC`
      }</p>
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
