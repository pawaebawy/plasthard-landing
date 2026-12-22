(function () {
  var toTop = document.getElementById("toTop");
  if (!toTop) {
    return;
  }
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  function toggleToTop() {
    toTop.classList.toggle("is-visible", window.scrollY > 400);
  }

  window.addEventListener("scroll", toggleToTop, { passive: true });
  toggleToTop();
  toTop.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  });
})();
