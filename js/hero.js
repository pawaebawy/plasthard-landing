(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var heroBg = $("#heroBg");
var orb1 = $("#orb1");
var orb2 = $("#orb2");
var mouseX = 0;
var mouseY = 0;

document.addEventListener(
  "mousemove",
  function (e) {
    mouseX = e.clientX / window.innerWidth - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  },
  { passive: true },
);

var heroTicking = false;
function updateHeroParallax() {
  var sy = window.scrollY;
  if (sy < 1200) {
    if (heroBg) {
      heroBg.style.transform =
        "translate3d(" +
        mouseX * 26 +
        "px, " +
        (sy * 0.18 + mouseY * 26) +
        "px, 0)";
    }
    if (orb1) {
      orb1.style.transform =
        "translate3d(" +
        mouseX * -46 +
        "px, " +
        (sy * 0.26 + mouseY * -40) +
        "px, 0)";
    }
    if (orb2) {
      orb2.style.transform =
        "translate3d(" +
        mouseX * 40 +
        "px, " +
        (sy * -0.14 + mouseY * 34) +
        "px, 0)";
    }
  }
  heroTicking = false;
}

window.addEventListener(
  "scroll",
  function () {
    if (!heroTicking) {
      heroTicking = true;
      window.requestAnimationFrame(updateHeroParallax);
    }
  },
  { passive: true },
);

window.addEventListener(
  "mousemove",
  function () {
    if (!heroTicking) {
      heroTicking = true;
      window.requestAnimationFrame(updateHeroParallax);
    }
  },
  { passive: true },
);
})();
