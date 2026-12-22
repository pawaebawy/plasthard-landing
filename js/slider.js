(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var track = $("#sliderTrack");
var prevBtn = $("#sliderPrev");
var nextBtn = $("#sliderNext");
var dotsWrap = $("#sliderDots");

if (track && prevBtn && nextBtn) {
  var cards = $$(".product-card", track);
  var slideIndex = 0;

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      var btn = card.querySelector("[data-open-modal]");
      if (btn) {
        openModal(btn.getAttribute("data-product"));
      }
    });
  });

  function getPerView() {
    var w = window.innerWidth;
    if (w > 960) {
      return 3;
    }
    if (w > 700) {
      return 2;
    }
    return 1;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getPerView());
  }

  function buildDots() {
    if (!dotsWrap) {
      return;
    }
    dotsWrap.innerHTML = "";
    var total = getMaxIndex() + 1;
    for (var i = 0; i < total; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className =
        "slider-dot" + (i === slideIndex ? " active" : "");
      dot.setAttribute("aria-label", "Слайд " + (i + 1));
      dot.dataset.index = String(i);
      dotsWrap.appendChild(dot);
    }
  }

  function getStep() {
    if (!cards.length) {
      return 0;
    }
    var cardRect = cards[0].getBoundingClientRect();
    var trackStyle = window.getComputedStyle(track);
    var gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;
    return cardRect.width + gap;
  }

  function updateSlider() {
    var maxIndex = getMaxIndex();
    if (slideIndex > maxIndex) {
      slideIndex = maxIndex;
    }
    if (slideIndex < 0) {
      slideIndex = 0;
    }

    if (cards.length === 0) {
      return;
    }

    track.style.transition = "";
    track.style.transform =
      "translateX(" + -slideIndex * getStep() + "px)";

    prevBtn.disabled = slideIndex <= 0;
    nextBtn.disabled = slideIndex >= maxIndex;

    var sliderWrap = track.closest(".slider-wrap");
    if (sliderWrap) {
      sliderWrap.classList.toggle("is-static", maxIndex === 0);
    }

    if (dotsWrap) {
      $$(".slider-dot", dotsWrap).forEach(function (d, i) {
        d.classList.toggle("active", i === slideIndex);
      });
    }
  }

  function goTo(index) {
    slideIndex = Math.max(0, Math.min(index, getMaxIndex()));
    updateSlider();
  }

  prevBtn.addEventListener("click", function () {
    goTo(slideIndex - 1);
  });
  nextBtn.addEventListener("click", function () {
    goTo(slideIndex + 1);
  });

  if (dotsWrap) {
    dotsWrap.addEventListener("click", function (e) {
      var dot = e.target.closest(".slider-dot");
      if (dot) {
        goTo(parseInt(dot.dataset.index, 10) || 0);
      }
    });
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      buildDots();
      updateSlider();
    }, 120);
  });

  var viewport = track.closest(".slider-viewport");
  var drag = null;
  var blockClick = false;

  function beginDrag(e) {
    if (!viewport || getMaxIndex() === 0) {
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }
    if (e.target.closest("button, a, input, textarea, select, label")) {
      return;
    }
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      base: -slideIndex * getStep(),
      step: getStep(),
      axis: "",
    };
  }

  function moveDrag(e) {
    if (!drag || drag.id !== e.pointerId) {
      return;
    }
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        return;
      }
      if (Math.abs(dy) > Math.abs(dx)) {
        drag = null;
        return;
      }
      drag.axis = "x";
      track.style.transition = "none";
      viewport.classList.add("is-dragging");
      try {
        if (viewport.setPointerCapture) {
          viewport.setPointerCapture(e.pointerId);
        }
      } catch (err) {}
    }
    var minX = -getMaxIndex() * drag.step;
    var x = drag.base + dx;
    if (x > 0) {
      x *= 0.3;
    }
    if (x < minX) {
      x = minX + (x - minX) * 0.3;
    }
    track.style.transform = "translateX(" + x + "px)";
  }

  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) {
      return;
    }
    var dx = e.clientX - drag.x;
    var axis = drag.axis;
    var step = drag.step;
    drag = null;
    viewport.classList.remove("is-dragging");
    track.style.transition = "";
    if (axis !== "x") {
      return;
    }
    blockClick = true;
    var threshold = Math.min(72, step * 0.2);
    if (dx <= -threshold) {
      goTo(slideIndex + 1);
    } else if (dx >= threshold) {
      goTo(slideIndex - 1);
    } else {
      updateSlider();
    }
  }

  if (viewport) {
    viewport.addEventListener("pointerdown", beginDrag);
    viewport.addEventListener("pointermove", moveDrag);
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });
    viewport.addEventListener(
      "click",
      function (e) {
        if (!blockClick) {
          return;
        }
        blockClick = false;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );
  }

  buildDots();
  updateSlider();
  window.setTimeout(updateSlider, 220);
}
})();
