(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

function applyPhoneMask(input) {
  var digits = input.value.replace(/\D/g, "");

  if (digits.length === 0) {
    input.value = "";
    return;
  }

  if (digits.charAt(0) === "8") {
    digits = "7" + digits.slice(1);
  } else if (digits.charAt(0) !== "7") {
    digits = "7" + digits;
  }

  digits = digits.slice(0, 11);

  var out = "+7";

  if (digits.length > 1) {
    out += " (" + digits.slice(1, 4);
  }
  if (digits.length >= 4) {
    out += ")";
  }
  if (digits.length >= 5) {
    out += " " + digits.slice(4, 7);
  }
  if (digits.length >= 8) {
    out += "-" + digits.slice(7, 9);
  }
  if (digits.length >= 10) {
    out += "-" + digits.slice(9, 11);
  }

  input.value = out;
}

$$(".phone-input").forEach(function (input) {
  input.addEventListener("input", function () {
    applyPhoneMask(input);
  });
  input.addEventListener("focus", function () {
    if (!input.value) {
      input.value = "+7 (";
    }
  });
  input.addEventListener("blur", function () {
    if (input.value.replace(/\D/g, "").length <= 1) {
      input.value = "";
    }
  });
  input.addEventListener("keydown", function (e) {
    var allowed = [
      "Backspace",
      "Delete",
      "Tab",
      "Escape",
      "Enter",
      "ArrowLeft",
      "ArrowRight",
      "Home",
      "End",
    ];
    if (allowed.indexOf(e.key) !== -1 || e.ctrlKey || e.metaKey) {
      return;
    }
    if (!/^\d$/.test(e.key)) {
      e.preventDefault();
    }
  });
});
})();
