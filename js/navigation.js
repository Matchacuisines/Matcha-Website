
const siteRoot = "/Matcha-Website/";

const navigationLinks = [
  { label: "Home", href: siteRoot },
  { label: "Menu", href: `${siteRoot}pages/menu.html` },
  { label: "Memberships", href: `${siteRoot}pages/memberships.html` },
  { label: "Orders", href: `${siteRoot}pages/orders.html` }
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
      <a class="site-brand" href="${siteRoot}">Matcha Cuisine</a>
      <nav class="site-nav" aria-label="Main navigation">
        ${links}
      </nav>
    </header>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-site-navigation]").forEach((element) => {
    element.innerHTML = renderNavigation(
      element.dataset.currentPage || ""
    );
  });
});
