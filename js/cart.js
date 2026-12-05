const MATCHA_CART_KEY = "matchaCuisineCart";

function getCartItems() {
  try {
    const items = JSON.parse(
      localStorage.getItem(MATCHA_CART_KEY) || "[]"
    );

    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("Could not read cart:", error);
    return [];
  }
}

function saveCartItems(items) {
  try {
    localStorage.setItem(MATCHA_CART_KEY, JSON.stringify(items));
    updateCartCount();
    return true;
  } catch (error) {
    console.error("Could not save cart:", error);
    return false;
  }
}

function updateCartCount() {
  const count = getCartItems().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  document.querySelectorAll("[data-cart-count]").forEach(badge => {
    badge.textContent = count;
    badge.hidden = count === 0;
    badge.setAttribute("aria-label", `${count} items in cart`);
  });
}


async function addMenuItemToCart(item, button, requestedQuantity = 1) {
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Adding...";

  try {
    const quantityToAdd = Number(requestedQuantity);

    if (
      !Number.isInteger(quantityToAdd) ||
      quantityToAdd < 1 ||
      quantityToAdd > 20
    ) {
      throw new Error("Choose a quantity between 1 and 20.");
    }

    const { data, error } = await supabaseClient.rpc(
      "get_menu_item_price",
      { p_menu_item_id: item.id }
    );

    if (error) throw error;

    const result = Array.isArray(data) ? data[0] : data;
    const priceValue =
      result && typeof result === "object" ? result.price : result;
    const price = Number(priceValue);

    if (
      priceValue === null ||
      priceValue === undefined ||
      priceValue === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      throw new Error("A valid price is not available.");
    }

    const cart = getCartItems();
    const existing = cart.find(
      entry => String(entry.id) === String(item.id)
    );

    const currentQuantity = existing
      ? Math.min(20, Math.max(1, Number(existing.quantity) || 1))
      : 0;

    if (currentQuantity + quantityToAdd > 20) {
      button.textContent = "Maximum 20 per item";
      return;
    }

    if (existing) {
      existing.quantity = currentQuantity + quantityToAdd;
      existing.price = price;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        image_url: item.image_url || "",
        price,
        quantity: quantityToAdd
      });
    }

    if (!saveCartItems(cart)) {
      throw new Error("Your browser could not save the cart.");
    }

    button.textContent = "Added to cart ✓";
  } catch (error) {
    console.error("Add to cart error:", error);
    button.textContent = "Couldn't add — retry";
  } finally {
    button.disabled = false;

    window.setTimeout(() => {
      button.textContent = originalText;
    }, 1800);
  }
}

function formatCartPrice(amount) {
  return `${Number(amount).toLocaleString(undefined, {
    maximumFractionDigits: 2
  })} BBC`;
}

function renderCartPage() {
  const container = document.querySelector("[data-cart-items]");
  const totalElement = document.querySelector("[data-cart-total]");

  if (!container || !totalElement) return;

  const cart = getCartItems();
  container.innerHTML = "";

  if (cart.length === 0) {
    const empty = document.createElement("div");
    empty.className = "cart-empty";

    const heading = document.createElement("h2");
    heading.textContent = "Your cart is waiting for a little sweetness ♡";

    const message = document.createElement("p");
    message.textContent =
      "You haven't added any treats yet. Let's find your favourites!";

    const link = document.createElement("a");
    link.className = "cart-button";
    link.href = "menu.html";
    link.textContent = "Explore the menu →";

    empty.append(heading, message, link);
    container.appendChild(empty);
    totalElement.textContent = formatCartPrice(0);
    return;
  }

  let total = 0;

  cart.forEach(item => {
    const quantity = Math.max(1, Number(item.quantity) || 1);
    const price = Number(item.price) || 0;
    const lineTotal = price * quantity;
    total += lineTotal;

    const row = document.createElement("article");
    row.className = "cart-item";

    if (item.image_url) {
      const image = document.createElement("img");
      image.className = "cart-item-image";
      image.src = item.image_url;
      image.alt = item.name;
      image.loading = "lazy";
      image.onerror = () => image.remove();
      row.appendChild(image);
    }

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h3");
    name.textContent = item.name;

    const unitPrice = document.createElement("p");
    unitPrice.className = "cart-unit-price";
    unitPrice.textContent = `${formatCartPrice(price)} each`;

    
    const controls = document.createElement("div");
    controls.className = "cart-quantity-controls";

    const quantityLabel = document.createElement("label");
    quantityLabel.className = "cart-quantity-label";
    quantityLabel.appendChild(document.createTextNode("Qty "));

    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.className = "cart-quantity-input";
    quantityInput.min = "1";
    quantityInput.max = "20";
    quantityInput.step = "1";
    quantityInput.value = String(quantity);
    quantityInput.inputMode = "numeric";
    quantityInput.dataset.cartQuantity = "true";
    quantityInput.dataset.itemId = item.id;
    quantityInput.setAttribute(
      "aria-label",
      `Quantity of ${item.name}, maximum 20`
    );

    quantityInput.addEventListener("input", () => {
      quantityInput.setCustomValidity("");
    });

    quantityLabel.appendChild(quantityInput);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "cart-remove";
    remove.textContent = "Remove";
    remove.dataset.cartAction = "remove";
    remove.dataset.itemId = item.id;

    controls.append(quantityLabel, remove);
    details.append(name, unitPrice, controls);

    const linePrice = document.createElement("strong");
    linePrice.className = "cart-line-price";
    linePrice.textContent = formatCartPrice(lineTotal);

    row.append(details, linePrice);
    container.appendChild(row);
  });

  totalElement.textContent = formatCartPrice(total);
}


document.addEventListener("click", event => {
  const button = event.target.closest("[data-cart-action]");
  if (!button || button.dataset.cartAction !== "remove") return;

  const itemId = button.dataset.itemId;
  const cart = getCartItems();

  saveCartItems(
    cart.filter(item => String(item.id) !== String(itemId))
  );

  renderCartPage();
});

document.addEventListener("change", event => {
  const input = event.target.closest("[data-cart-quantity]");
  if (!input) return;

  const itemId = input.dataset.itemId;
  const requestedQuantity = Number(input.value);
  const cart = getCartItems();

  const item = cart.find(
    entry => String(entry.id) === String(itemId)
  );

  if (!item) return;

  if (
    !Number.isInteger(requestedQuantity) ||
    requestedQuantity < 1 ||
    requestedQuantity > 20
  ) {
    input.value = String(
      Math.min(20, Math.max(1, Number(item.quantity) || 1))
    );
    input.setCustomValidity("Enter a whole number from 1 to 20.");
    input.reportValidity();
    return;
  }

  item.quantity = requestedQuantity;
  saveCartItems(cart);
  renderCartPage();
});

document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  renderCartPage();
});
