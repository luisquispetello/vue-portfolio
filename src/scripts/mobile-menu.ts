/** Cierra el menú al elegir una sección. Sin JavaScript, se cierra con el botón o tocando fuera. */
const menu = document.getElementById("mobile-menu");

menu?.addEventListener("click", ({ target }) => {
  if (target instanceof Element && target.closest("a[href^='#']")) {
    menu.hidePopover();
  }
});
