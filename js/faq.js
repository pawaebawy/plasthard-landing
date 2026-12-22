(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var faqItems = $$(".faq-item");
var faqTabs = $$(".faq-tab");
var faqPanels = $$("[data-faq-panel]");

function closeFaqItems() {
  faqItems.forEach(function (item) {
    item.classList.remove("open");
    var answer = $(".faq-a", item);
    if (answer) {
      answer.style.maxHeight = "0px";
    }
  });
}

faqTabs.forEach(function (tab) {
  tab.addEventListener("click", function () {
    var key = tab.dataset.faqTab;
    faqTabs.forEach(function (other) {
      var isActive = other === tab;
      other.classList.toggle("active", isActive);
      other.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    faqPanels.forEach(function (panel) {
      panel.hidden = panel.dataset.faqPanel !== key;
    });
    closeFaqItems();
  });
});

faqItems.forEach(function (item) {
  var question = $(".faq-q", item);
  var answer = $(".faq-a", item);
  if (!question || !answer) {
    return;
  }

  question.addEventListener("click", function () {
    var isOpen = item.classList.contains("open");

    faqItems.forEach(function (other) {
      if (other !== item && other.classList.contains("open")) {
        other.classList.remove("open");
        var otherAnswer = $(".faq-a", other);
        if (otherAnswer) {
          otherAnswer.style.maxHeight = "0px";
        }
      }
    });

    if (isOpen) {
      item.classList.remove("open");
      answer.style.maxHeight = "0px";
    } else {
      item.classList.add("open");
      answer.style.maxHeight = answer.scrollHeight + "px";
    }
  });
});

window.addEventListener("resize", function () {
  faqItems.forEach(function (item) {
    if (item.classList.contains("open")) {
      var answer = $(".faq-a", item);
      if (answer) {
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    }
  });
});
})();
