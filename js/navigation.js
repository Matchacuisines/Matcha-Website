const siteRoot = "/Matcha-Website/";

const navigationLinks = [
  { label: "Orders", href: `${siteRoot}pages/orders.html`, flower: "❋" },
{ label: "Cart", href: `${siteRoot}pages/cart.html`, flower: "♡" },
  {
    label: "Memberships",
    href: `${siteRoot}pages/memberships.html`,
    flower: "✿"
  },
  { label: "Orders", href: `${siteRoot}pages/orders.html`, flower: "❋" },
{ label: "Cart", href: `${siteRoot}pages/cart.html`, flower: "♡" },
    label: "My Profile",
    href: `${siteRoot}pages/profile.html`,
    flower: "❀"
  }
];

function renderNavigation(currentPage = "") {
  const links = navigationLinks
    .map(({ label, href, flower }) => {
      const active = label.toLowerCase() === currentPage.toLowerCase();

      return `
        <a
          class="nav-link${active ? " is-active" : ""}"
          href="${href}"
          ${active ? 'aria-current="page"' : ""}
        >
          <span class="nav-flower" aria-hidden="true">${flower}</span>
${label}
${label === "Cart" ? '<span data-cart-count hidden>0</span>' : ""}
        </a>
      `;
    })
    .join("");

  return `
    <header class="site-header">
      <a class="site-brand" href="${siteRoot}">
        <span class="brand-flower" aria-hidden="true">❀</span>
        Matcha Cuisine
      </a>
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
