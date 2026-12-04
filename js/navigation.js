
const navigationLinks = [
  { label: "Home", href: "index.html" },
  { label: "Menu", href: "pages/menu.html" },
  { label: "Memberships", href: "pages/memberships.html" },
  { label: "Orders", href: "pages/orders.html" }
];

function renderNavigation(currentPage = "") {
  const links = navigationLinks
    .map(({ label, href }) => {
      const active = label.toLowerCase() === currentPage.toLowerCase();

      return `
        <a
          class="nav-link${active ? " is-active" : ""}"
          href="${href}"
          ${active ? 'aria-current="page"' : ""}
        >${label}</a>
      `;
    })
    .join("");

  return `
    <header class="site-header">
      <a class="site-brand" href="index.html">Matcha Cuisine</a>
      <nav class="site-nav" aria-label="Main navigation">
        ${links}
      </nav>
    </header>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-site-navigation]").forEach((element) => {
    const currentPage = element.dataset.currentPage || "";
    element.innerHTML = renderNavigation(currentPage);
  });
});
