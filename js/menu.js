
async function loadMenu() {
  const menuContainer = document.querySelector("[data-menu-items]");

  if (!menuContainer) return;

  menuContainer.innerHTML = `
    <p class="muted">Our Matcha Cuisine menu is coming soon! 🍵</p>
  `;
}
