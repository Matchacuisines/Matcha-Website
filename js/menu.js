async function loadMenu() {
  const container =
    document.querySelector("#menu-items") ||
    document.querySelector("#menu-list") ||
    document.querySelector("[data-menu-items]");

  if (!container) {
    console.error("Menu container not found in pages/menu.html");
    return;
  }

  container.innerHTML = "<p>Brewing the menu... 🍵</p>";

  const { data: { session } } =
    await supabaseClient.auth.getSession();

  const { data: items, error } = await supabaseClient
    .from("menu_items")
    .select("id, name, category, description, price, image_url, is_seasonal")
    .order("category")
    .order("name");

  if (error) {
    console.error("Menu loading error:", error);
    container.textContent = "We couldn't load the menu just yet. 🌿";
    return;
  }

  if (!items || items.length === 0) {
    container.textContent = "Our menu is being prepared. 🍵";
    return;
  }

  let favoriteIds = new Set();

  if (session) {
    const { data: favorites, error: favoriteError } =
      await supabaseClient
        .from("profile_favorites")
        .select("menu_item_id")
        .eq("user_id", session.user.id);

    if (favoriteError) {
      console.error("Favorites loading error:", favoriteError);
    } else {
      favoriteIds = new Set(
        (favorites || []).map(item => Number(item.menu_item_id))
      );
    }
  }

  container.innerHTML = "";

  for (const item of items) {
    const card = document.createElement("article");
    card.className = "menu-item-card";
    card.dataset.category = item.category || "Matcha Cuisine";

    if (item.image_url) {
      const image = document.createElement("img");
      image.className = "menu-item-image";
      image.src = item.image_url;
      image.alt = item.name;
      image.loading = "lazy";
      card.appendChild(image);
    }

    const content = document.createElement("div");
    content.className = "menu-item-content";

    const category = document.createElement("p");
    category.className = "menu-item-category";
    category.textContent = item.category || "Matcha Cuisine";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const price = document.createElement("p");
    price.className = "menu-item-price";
    price.textContent = "Loading price...";

    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.className = "favorite-button";
    favorite.dataset.itemId = item.id;

    favorite.setAttribute(
      "aria-pressed",
      String(favoriteIds.has(Number(item.id)))
    );

    favorite.textContent = favoriteIds.has(Number(item.id))
      ? "♥ Favorited"
      : "♡ Add to Favorites";

    favorite.addEventListener("click", async () => {
      const { data: { session: currentSession } } =
        await supabaseClient.auth.getSession();

      if (!currentSession) {
        favorite.textContent = "Sign in to save ♡";
        return;
      }

      favorite.disabled = true;

      const isFavorite =
        favorite.getAttribute("aria-pressed") === "true";

      let error;

      if (isFavorite) {
        ({ error } = await supabaseClient
          .from("profile_favorites")
          .delete()
          .eq("user_id", currentSession.user.id)
          .eq("menu_item_id", item.id));
      } else {
        ({ error } = await supabaseClient
          .from("profile_favorites")
          .insert({
            user_id: currentSession.user.id,
            menu_item_id: item.id
          }));
      }

      favorite.disabled = false;

      if (error) {
        console.error("Favorite update error:", error);
        favorite.textContent = "Couldn't save — try again";
        return;
      }

      const nowFavorite = !isFavorite;

      favorite.setAttribute("aria-pressed", String(nowFavorite));
      favorite.textContent = nowFavorite
        ? "♥ Favorited"
        : "♡ Add to Favorites";
    });

    content.append(category, title, description, price, favorite);
    card.appendChild(content);
    container.appendChild(card);

    const { data: priceData, error: priceError } =
      await supabaseClient.rpc("get_menu_item_price", {
        p_menu_item_id: item.id
      });

    if (priceError) {
      console.error("Price loading error:", priceError);
      price.textContent = "Price unavailable";
    } else {
      const actualPrice = priceData?.price ?? priceData;

      price.textContent =
        typeof actualPrice === "number" ||
        typeof actualPrice === "string"
          ? `${actualPrice} BBC`
          : "Price unavailable";
    }
  }

  // Connect the search after all menu cards have been created.
  const searchInput = document.querySelector("#menu-search");
  const resultCount = document.querySelector("#menu-result-count");

  function filterMenu() {
    const searchTerm = searchInput?.value.trim().toLowerCase() || "";
    let visibleCount = 0;

    container.querySelectorAll(".menu-item-card").forEach(card => {
      const matches = card.textContent.toLowerCase().includes(searchTerm);

      card.hidden = !matches;

      if (matches) visibleCount++;
    });

    if (resultCount) {
      resultCount.textContent = searchTerm
        ? `${visibleCount} menu item${visibleCount === 1 ? "" : "s"} found 🍵`
        : "";
    }
  }

searchInput.addEventListener("input", () => {
  const term = searchInput.value.trim().toLowerCase();
  const cards = container.querySelectorAll(".menu-item-card");
  let matches = 0;

  cards.forEach(card => {
    const match = card.textContent.toLowerCase().includes(term);
    card.hidden = !match;

    if (match) matches++;
  });

  if (resultCount) {
    resultCount.textContent =
      `Search test: ${matches} of ${cards.length} items match ✿`;
  }
});
  }
}

document.addEventListener("DOMContentLoaded", loadMenu);
