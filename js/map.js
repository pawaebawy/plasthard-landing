(function () {
  "use strict";

  var contactMap = document.getElementById("contactMap");
  if (!contactMap) {
    return;
  }

  var mapStarted = false;
  function loadContactMap() {
    if (mapStarted) {
      return;
    }
    mapStarted = true;
    var script = document.createElement("script");
    script.src =
      "https://api-maps.yandex.ru/2.1/?apikey=b8cd1549-c5fa-452d-95b7-e7314fcd07a9&lang=ru_RU";
    script.onload = function () {
      if (!window.ymaps) {
        return;
      }
      window.ymaps.ready(function () {
        var map = new window.ymaps.Map(
          "contactMap",
          {
            center: [56.986644, 41.041408],
            zoom: 17,
            controls: ["zoomControl"],
          },
          {
            suppressMapOpenBlock: true,
          },
        );
        map.behaviors.disable("scrollZoom");
        map.geoObjects.add(
          new window.ymaps.Placemark(
            [56.986644, 41.041408],
            {
              balloonContent:
                "Производство Пласт ХАРД<br>Иваново, 11 проезд, д. 2",
            },
            {
              preset: "islands#redDotIcon",
            },
          ),
        );
      });
    };
    document.head.appendChild(script);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries, obs) {
        if (!entries[0].isIntersecting) {
          return;
        }
        loadContactMap();
        obs.disconnect();
      },
      { rootMargin: "200px" },
    ).observe(contactMap);
  } else {
    loadContactMap();
  }
})();
