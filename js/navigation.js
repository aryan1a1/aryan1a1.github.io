document.addEventListener("DOMContentLoaded", () => {
const pages = [...document.querySelectorAll(".page")];
const navItems = [...document.querySelectorAll(".nav-item")];

function openPage(name) {
  const target = document.getElementById("page-" + name);
  if (!target) return;

  pages.forEach(page => page.classList.toggle("active", page === target));
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === name));

  window.scrollTo({top: 0, behavior: "smooth"});
}

document.addEventListener("click", event => {
  const control = event.target.closest("[data-page]");
  if (!control) return;

  event.preventDefault();
  openPage(control.dataset.page);
});
});
