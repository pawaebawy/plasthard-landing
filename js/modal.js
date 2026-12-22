(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;
  var closeNav = PH.closeNav || function () {};

var modal = $("#callbackModal");
var modalTitle = $("#modalTitle");
var lastFocused = null;

function openModal(productName) {
  if (!modal) {
    return;
  }
  lastFocused = document.activeElement;
  modal.classList.add("open");
  document.body.classList.add("modal-open");

  if (modalTitle) {
    modalTitle.textContent = productName
      ? "Заявка: " + productName
      : "Заказать звонок";
  }

  var modalProduct = $("#modalProduct");
  if (modalProduct) {
    modalProduct.value = productName || "";
  }

  var firstInput = $("#modalName");
  window.setTimeout(function () {
    if (firstInput) {
      firstInput.focus();
    }
  }, 260);
}

function closeModal() {
  if (!modal) {
    return;
  }
  modal.classList.remove("open");
  document.body.classList.remove("modal-open");
  if (lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
}

$$("[data-open-modal]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    openModal(btn.getAttribute("data-product"));
    closeNav();
  });
});

$$(".product-card").forEach(function (card) {
  card.addEventListener("click", function (e) {
    if (e.target.closest("a, [data-open-modal]")) {
      return;
    }
    var btn = card.querySelector("[data-open-modal]");
    openModal(btn ? btn.getAttribute("data-product") : "");
    closeNav();
  });
});

$$("[data-close-modal]").forEach(function (btn) {
  btn.addEventListener("click", closeModal);
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeModal();
    closeNav();
  }
});
})();
