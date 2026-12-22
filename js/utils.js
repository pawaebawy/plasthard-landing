(function () {
  "use strict";

  window.PH = window.PH || {};

var $ = function (sel, ctx) {
  return (ctx || document).querySelector(sel);
};
var $$ = function (sel, ctx) {
  return Array.prototype.slice.call(
    (ctx || document).querySelectorAll(sel),
  );
};

function formatNumber(num, decimals) {
  var d = typeof decimals === "number" ? decimals : 0;
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(num);
}

  window.PH.$ = $;
  window.PH.$$ = $$;
  window.PH.formatNumber = formatNumber;
})();
