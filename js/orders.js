
function initializeOrdersPage() {
  const ordersContainer = document.querySelector("[data-orders]");

  if (!ordersContainer) return;

  ordersContainer.innerHTML = `
    <p class="muted">
      Your Matcha Cuisine order experience is coming soon! 🍵
    </p>
  `;
}

document.addEventListener("DOMContentLoaded", initializeOrdersPage);
