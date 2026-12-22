(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;
  var header = PH.header;
  var closeNav = PH.closeNav || function () {};

$$('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", function (e) {
    var href = link.getAttribute("href");
    if (!href || href === "#") {
      return;
    }

    var target = document.querySelector(href);
    if (!target) {
      return;
    }

    e.preventDefault();
    closeNav();

    var headerHeight = header ? header.offsetHeight : 76;
    var top =
      target.getBoundingClientRect().top +
      window.pageYOffset -
      headerHeight -
      16;

    window.scrollTo({
      top: top,
      behavior: "smooth",
    });
  });
});
})();
