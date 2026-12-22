(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var header = $("#header");
var burger = $("#burger");
var nav = $("#nav");

var navScrollY = 0;

function onScrollHeader() {
  var y = document.body.classList.contains("nav-open")
    ? navScrollY
    : window.scrollY;
  if (y > 20) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}
window.addEventListener("scroll", onScrollHeader, { passive: true });
onScrollHeader();

function lockPageScroll() {
  navScrollY = window.scrollY || window.pageYOffset || 0;
  document.body.style.top = "-" + navScrollY + "px";
  document.body.classList.add("nav-open");
}

function unlockPageScroll() {
  document.body.classList.remove("nav-open");
  document.body.style.top = "";
  var root = document.documentElement;
  var previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, navScrollY);
  root.style.scrollBehavior = previous;
}

function closeNav() {
  if (!nav || !burger) {
    return;
  }
  var wasOpen = nav.classList.contains("open");
  nav.classList.remove("open");
  burger.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
  burger.setAttribute("aria-label", "Открыть меню");
  if (wasOpen) {
    unlockPageScroll();
  }
}

if (burger && nav) {
  burger.addEventListener("click", function () {
    var isOpen = !nav.classList.contains("open");
    nav.classList.toggle("open", isOpen);
    burger.classList.toggle("open", isOpen);
    burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    burger.setAttribute(
      "aria-label",
      isOpen ? "Закрыть меню" : "Открыть меню",
    );
    if (isOpen) {
      lockPageScroll();
    } else {
      unlockPageScroll();
    }
  });

  $$(".nav-link", nav).forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 990) {
      closeNav();
    }
  });
}

  window.PH.header = header;
  window.PH.closeNav = closeNav;
})();
