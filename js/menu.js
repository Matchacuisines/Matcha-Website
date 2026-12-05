async function loadMenu() {
  const container =
    document.querySelector("[data-menu-items]") ||
    document.querySelector("#menu-items") ||
    document.querySelector("#menu-list");

  if (!container) {
    console.error("Menu container not found.");
    return;
  }

  container.innerHTML = "<p>Brewing the menu... 🍵</p>";

  const {
    data: { session }
  } = await supabaseClient.auth.getSession();

  const { data: items, error } = await supabaseClient
    .from("menu_items")
    .select("id, name, category, description, price, image_url, is_seasonal")
    .order("category")
    .order("name");

  if (error) {
    console.error("Menu loading error:", error);
    container.textContent =
      "We couldn't load the menu just yet. 🌿";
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
      const {
        data: { session: currentSession }
      } = await supabaseClient.auth.getSession();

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

    content.append(
      category,
      title,
      description,
      price,
      favorite
    );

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
}

function setupMenuFilters() {
  const container =
    document.querySelector("[data-menu-items]") ||
    document.querySelector("#menu-items") ||
    document.querySelector("#menu-list");

  const search = document.querySelector("#menu-search");
  const categories = document.querySelector("#menu-categories");
  const resultCount = document.querySelector("#menu-result-count");

  if (!container) {
    console.error("Menu filters couldn't find the menu.");
    return;
  }

  const cards = [
    ...container.querySelectorAll(".menu-item-card")
  ];

  let activeCategory = "All";

  if (categories) {
    const categoryNames = [
      ...new Set(
        cards
          .map(card =>
            card.querySelector(".menu-item-category")
              ?.textContent.trim()
          )
          .filter(Boolean)
      )
    ];

    categories.innerHTML = "";

    ["All", ...categoryNames].forEach(name => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "menu-category-button";
      button.textContent = name;
      button.setAttribute(
        "aria-pressed",
        String(name === "All")
      );

      if (name === "All") {
        button.classList.add("active");
      }

      button.addEventListener("click", () => {
        activeCategory = name;

        categories.querySelectorAll("button").forEach(other => {
          const isActive = other === button;

          other.classList.toggle("active", isActive);
          other.setAttribute(
            "aria-pressed",
            String(isActive)
          );
        });

        applyFilters();
      });

      categories.appendChild(button);
    });
  }

  function applyFilters() {
    const term = search
      ? search.value.trim().toLowerCase()
      : "";

    let visibleCount = 0;

    cards.forEach(card => {
      const name =
        card.querySelector("h3")?.textContent.toLowerCase() || "";

      const category =
        card.querySelector(".menu-item-category")
          ?.textContent.trim() || "";

      const description =
        card.querySelector(".menu-item-content p:not(.menu-item-category)")
          ?.textContent.toLowerCase() || "";

      const matchesSearch =
        `${name} ${category.toLowerCase()} ${description}`
          .includes(term);

      const matchesCategory =
        activeCategory === "All" ||
        category === activeCategory;

      const visible = matchesSearch && matchesCategory;

      card.hidden = !visible;

      if (visible) visibleCount++;
    });

    if (resultCount) {
      resultCount.textContent =
        term || activeCategory !== "All"
          ? `${visibleCount} treat${visibleCount === 1 ? "" : "s"} found 🍵`
          : "";
    }
  }

  if (search) {
    search.oninput = applyFilters;
  }

  applyFilters();
}

async function startMenu() {
  try {
    await loadMenu();
  } catch (error) {
    console.error("Menu initialization failed:", error);
  } finally {
    setupMenuFilters();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startMenu, {
    once: true
  });
} else {
  startMenu();
}
