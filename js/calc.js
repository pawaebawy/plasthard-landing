(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var calcMaterial = $("#calcMaterial");
var calcQty = $("#calcQty");
var calcQtyUnit = $("#calcQtyUnit");
var outMaterial = $("#outMaterial");
var outPack = $("#outPack");
var outTotal = $("#outTotal");

function recalculate() {
  if (!calcMaterial || !calcQty) {
    return;
  }

  var price = parseFloat(calcMaterial.value) || 0;
  var qty = parseInt(calcQty.value, 10);

  if (isNaN(qty) || qty < 0) {
    qty = 0;
  }
  if (qty > 10000) {
    qty = 10000;
  }

  var selectedOption = calcMaterial.options[calcMaterial.selectedIndex];
  var materialName = selectedOption
    ? selectedOption.getAttribute("data-name") || ""
    : "";
  var packData = selectedOption
    ? selectedOption.getAttribute("data-pack") || "—"
    : "—";
  var unitLabel = selectedOption
    ? selectedOption.getAttribute("data-unit") || "упак."
    : "упак.";

  var totalPrice = qty * price;

  if (calcQtyUnit) {
    calcQtyUnit.textContent = unitLabel;
  }
  if (outMaterial) {
    outMaterial.textContent = materialName;
  }
  if (outPack) {
    outPack.textContent = packData;
  }
  if (outTotal) {
    outTotal.textContent = formatNumber(totalPrice, 0) + " ₽";
  }
}

[calcMaterial, calcQty].forEach(function (el) {
  if (!el) {
    return;
  }
  el.addEventListener("input", recalculate);
  el.addEventListener("change", recalculate);
});

recalculate();
})();
