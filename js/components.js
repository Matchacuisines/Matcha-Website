
function renderFooter() {
  return `
    <footer class="site-footer">
      <p>🍵 Matcha Cuisine</p>
      <p>Made with love, one matcha moment at a time.</p>
      <small>© ${new Date().getFullYear()} Matcha Cuisine</small>
    </footer>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-site-footer]").forEach((element) => {
    element.innerHTML = renderFooter();
  });
});
