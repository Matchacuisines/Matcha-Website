async function loadMenu() {
  const container = document.querySelector("[data-menu-items]");
  const search = document.querySelector("#menu-search");
  const categories = document.querySelector("#menu-categories");
  const resultCount = document.querySelector("#menu-result-count");

  if (!container) {
    console.error("Menu container not found.");
    return;
  }

  container.innerHTML = "<p>Brewing the menu... 🍵</p>";

  try {
    const {
      data: { session }
    } = await supabaseClient.auth.getSession();

    const { data: items, error } = await supabaseClient
      .from("menu_items")
      .select("id, name, category, description, price, image_url, is_seasonal")
      .order("category")
      .order("name");

    if (error) throw error;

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

    const priceTasks = [];

    for (const item of items) {
      const card = document.createElement("article");
      card.className = "menu-item-card";
      card.dataset.category = item.category || "Matcha Cuisine";

      
      const content = document.createElement("div");
      content.className = "menu-item-content";

      const category = document.createElement("p");
      category.className = "menu-item-category";
      category.textContent = item.category || "Matcha Cuisine";

      const title = document.createElement("h3");
      title.textContent = item.name;

      const image = document.createElement("img");
      image.className = "menu-item-image";
      image.alt = item.name;
      image.loading = "lazy";

      if (item.image_url) {
        image.src = item.image_url;
      } else {
        image.hidden = true;
      }

      const description = document.createElement("p");
      description.textContent = item.description || "";

      const price = document.createElement("p");
      price.className = "menu-item-price";
      price.textContent = "Loading price...";

      
      // Heart-only favorites button
      const favorite = document.createElement("button");
      favorite.type = "button";
      favorite.className = "favorite-button";
      favorite.dataset.itemId = item.id;

      const initiallyFavorite = favoriteIds.has(Number(item.id));

      favorite.textContent = initiallyFavorite ? "♥" : "♡";
      favorite.setAttribute("aria-pressed", String(initiallyFavorite));
      favorite.setAttribute(
        "aria-label",
        initiallyFavorite ? "Remove from favorites" : "Add to favorites"
      );
      favorite.title = favorite.getAttribute("aria-label");

      favorite.addEventListener("click", async () => {
        favorite.disabled = true;

        try {
          const {
            data: { session: currentSession }
          } = await supabaseClient.auth.getSession();

          if (!currentSession) {
            favorite.title = "Please sign in to save favorites";
            return;
          }

          const wasFavorite =
            favorite.getAttribute("aria-pressed") === "true";

          let error;

          if (wasFavorite) {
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

          if (error) throw error;

          const isFavorite = !wasFavorite;

          favorite.textContent = isFavorite ? "♥" : "♡";
          favorite.setAttribute("aria-pressed", String(isFavorite));
          favorite.setAttribute(
            "aria-label",
            isFavorite ? "Remove from favorites" : "Add to favorites"
          );
          favorite.title = favorite.getAttribute("aria-label");
        } catch (error) {
          console.error("Favorite update error:", error);
          favorite.title = "Couldn't update favorite. Please try again.";
        } finally {
          favorite.disabled = false;
        }
      });

      // Quantity input: whole numbers from 1 to 20
      const purchaseControls = document.createElement("div");
      purchaseControls.className = "menu-purchase-controls";

      const quantityLabel = document.createElement("label");
      quantityLabel.className = "menu-quantity-label";
      quantityLabel.appendChild(document.createTextNode("Qty "));

      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.className = "menu-quantity-input";
      quantityInput.min = "1";
      quantityInput.max = "20";
      quantityInput.step = "1";
      quantityInput.value = "1";
      quantityInput.inputMode = "numeric";
      quantityInput.setAttribute("aria-label", `Quantity of ${item.name}`);

      quantityInput.addEventListener("input", () => {
        quantityInput.setCustomValidity("");
      });

      quantityLabel.appendChild(quantityInput);

      const addToCartButton = document.createElement("button");
      addToCartButton.type = "button";
      addToCartButton.className = "add-to-cart-button";
      addToCartButton.textContent = "Add to cart ♡";

      addToCartButton.addEventListener("click", async () => {
        const quantity = Number(quantityInput.value);

        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 20
        ) {
          quantityInput.setCustomValidity(
            "Enter a whole number from 1 to 20."
          );
          quantityInput.reportValidity();
          return;
        }

        await addMenuItemToCart(item, addToCartButton, quantity);
      });

      purchaseControls.append(quantityLabel, addToCartButton);

      content.append(
        category,
        title,
        image,
        description,
        price,
        favorite,
        purchaseControls
      );

      card.appendChild(content);
      container.appendChild(card);

      // Queue prices separately so the filters don't wait for them.
      priceTasks.push(async () => {
        try {
          const { data, error } = await supabaseClient.rpc(
            "get_menu_item_price",
            { p_menu_item_id: item.id }
          );

          if (error) throw error;

          const value = Array.isArray(data) ? data[0] : data;
          const actualPrice =
            value && typeof value === "object"
              ? value.price
              : value;

          if (
            actualPrice !== null &&
            actualPrice !== undefined &&
            actualPrice !== "" &&
            Number.isFinite(Number(actualPrice))
          ) {
            price.textContent = `${actualPrice} BBC`;
          } else {
            price.textContent = "Price unavailable";
          }
        } catch (error) {
          console.error(`Price error for ${item.name}:`, error);
          price.textContent = "Price unavailable";
        }
      });
    }

    // Build category buttons from the cards now on the page.
    let activeCategory = "All";

    if (categories) {
      categories.innerHTML = "";

      const categoryNames = [
        ...new Set(
          items.map(item => item.category || "Matcha Cuisine")
        )
      ];

      ["All", ...categoryNames].forEach(name => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "menu-category-button";
        button.textContent = name;
        button.classList.toggle("active", name === "All");
        button.setAttribute("aria-pressed", String(name === "All"));

        button.addEventListener("click", () => {
          activeCategory = name;

          categories.querySelectorAll("button").forEach(other => {
            const selected = other === button;
            other.classList.toggle("active", selected);
            other.setAttribute("aria-pressed", String(selected));
          });

          applyFilters();
        });

        categories.appendChild(button);
      });
    }

    function applyFilters() {
      const term = search ? search.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      container.querySelectorAll(".menu-item-card").forEach(card => {
        const name =
          card.querySelector("h3")?.textContent.toLowerCase() || "";

        const category =
          card.querySelector(".menu-item-category")
            ?.textContent.trim() || "";

        const description =
          card.querySelector(".menu-item-content > p:not(.menu-item-category):not(.menu-item-price)")
            ?.textContent.toLowerCase() || "";

        const matchesSearch =
          `${name} ${category.toLowerCase()} ${description}`.includes(term);

        const matchesCategory =
          activeCategory === "All" || category === activeCategory;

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
      search.addEventListener("input", applyFilters);
    }

    applyFilters();

    // Prices can finish in any order without blocking search or categories.
    await Promise.all(priceTasks.map(task => task()));
  } catch (error) {
    console.error("Menu loading error:", error);
    container.textContent =
      "We couldn't load the menu just yet. Please refresh and try again. 🌿";
  }
}

function startMenu() {
  loadMenu();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startMenu, { once: true });
} else {
  startMenu();
}
