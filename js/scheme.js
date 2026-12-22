(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;

  var schemeVisual = document.querySelector(".scheme-visual");
  var SCENE_FILES = [
    "house",
    "flat",
    "banya",
    "log",
    "tent",
    "custom",
    "industrial",
  ];

  function loadScenes() {
    if (!schemeVisual) {
      return Promise.resolve();
    }
    return Promise.all(
      SCENE_FILES.map(function (name) {
        return fetch("/assets/scheme/" + name + ".svg")
          .then(function (res) {
            if (!res.ok) {
              throw new Error("Не удалось загрузить схему: " + name);
            }
            return res.text();
          })
          .catch(function () {
            return "";
          });
      }),
    ).then(function (svgs) {
      schemeVisual.innerHTML = svgs.filter(Boolean).join("\n");
    });
  }

  var bindLoadedZones = function () {};

  function initScheme() {
    var SCHEME_DATA = {
      roof: {
        title: "Кровля и мансарда",
        desc: "Для скатных кровель и утепления мансарды применяют Пласт ХАРД Стандарт толщиной 100–150 мм и Пласт ХАРД Улучшенный до 100 мм. Плиты не сползают по скату, а низкая теплопроводность позволяет сохранить полезную высоту помещения. При укладке в два слоя стыки перекрываются с обязательным смещением.",
      },
      wall: {
        title: "Фасад и стены",
        desc: "В вентилируемых фасадах и каркасных стенах используют Пласт ХАРД Стандарт и Пласт ХАРД Улучшенный толщиной 50–100 мм. Плиты сохраняют форму в вертикальной плоскости, не дают усадки и плотно примыкают к каркасу. Паропроницаемость материала позволяет конструкции «дышать» без риска накопления конденсата.",
      },
      floor: {
        title: "Полы и фундамент",
        desc: "Пласт ХАРД Стандарт укладывают под бетонную стяжку и на фундамент. Плиты выдерживают нагрузку от раствора и мебели, не сминаются и не теряют проектную толщину. Рекомендуемая толщина — 150–200 мм для жилых помещений и 100 мм для неотапливаемых. Пласт ХАРД Улучшенный берут слоем до 100 мм.",
      },
      flat: {
        title: "Квартира",
        desc: "В квартире плиты ставят в каркас стен и перегородок под гипсокартон. Слой не забирает площадь комнаты, не пылит и не выделяет фенола. Под стяжку пола берут жёсткую марку толщиной 50 мм.",
      },
      banya: {
        title: "Дача и баня",
        desc: "На даче и в бане плиты монтируют в каркас стен, на потолок и под кровлю. Материал не содержит фенола и смол, не пылит и не теряет форму от влажности и мороза. На потолок — 100–150 мм, на стены дачи и бани — 100 мм. Для утепления межвенцовых швов используйте межвенцовый утеплитель синтетический.",
      },
      log: {
        title: "Дом из бревна и бруса",
        desc: "Стыки между брёвнами и брусом закрывают межвенцовым утеплителем синтетическим. Это термоскреплённый рулон из 100% полиэфирного волокна без клея и химических связующих — вместо джута, льна и мха. Ленту укладывают в паз венца: она заполняет щель и держится без проклейки. В наборе пять роликов 0,15×10 м.",
      },
      tent: {
        title: "Каркасно-тентовые и купольные конструкции",
        desc: "Благодаря своей низкой массе, эластичности, простоте кроя и монтажа Пласт ХАРД рекомендован для утепления быстровозводимых каркасно-тентовых сооружений, современных купольных домов и бескаркасных ангаров.",
      },
      custom: {
        title: "Нестандартное применение",
        desc: "Пласт ХАРД используют для утепления ульев, теплиц, входных дверей, применяют как траншейный утеплитель, как шумоизоляцию для трубопроводов. Материал применяют в спортивных залах в виде матов, в качестве защитных протекторов в батутных центрах и т.д.",
      },
      industrial: {
        title: "Промышленные объекты",
        desc: "На цехах, складах и производственных корпусах плиты закрывают кровлю, наружные стены и перегородки. Стандарт и Улучшенный держат тепло на больших пролётах и не теряют форму в каркасе. Пласт ХАРД ШУМ ставят у оборудования: плита снижает шум средних и высоких частот в перегородках, потолках и полах.",
      },
    };

    var SCHEME_SCENE = {
      roof: "house",
      wall: "house",
      floor: "house",
      flat: "flat",
      banya: "banya",
      log: "log",
      tent: "tent",
      custom: "custom",
      industrial: "industrial",
    };

    var SCHEME_PRODUCTS = [
      "Пласт ХАРД Стандарт · 50-200 мм",
      "Пласт ХАРД Улучшенный · 50-100 мм",
    ];

    var schemePanel = $("#schemePanel");
    var schemeTitle = $("#schemeTitle");
    var schemeDesc = $("#schemeDesc");
    var schemeProducts = $("#schemeProducts");
    var zoneEls = $$(".zone");
    var tabEls = $$(".scheme-tab");
    var zonesBound = false;

    function activateZone(zoneKey) {
      var data = SCHEME_DATA[zoneKey];
      if (!data) {
        return;
      }

      if (schemeTitle) {
        schemeTitle.textContent = data.title;
      }
      if (schemeDesc) {
        schemeDesc.textContent = data.desc;
      }
      if (schemeProducts) {
        var products =
          zoneKey === "tent"
            ? SCHEME_PRODUCTS.slice(0, 1)
            : SCHEME_PRODUCTS.slice();
        if (zoneKey === "banya") {
          products.push("Межвенцовый утеплитель синтетический");
        }
        if (zoneKey === "log") {
          products = ["Межвенцовый утеплитель синтетический"];
        }
        if (zoneKey === "industrial") {
          products.push("Пласт ХАРД ШУМ");
        }
        schemeProducts.replaceChildren.apply(
          schemeProducts,
          products.map(function (text) {
            var chip = document.createElement("div");
            chip.className = "scheme-product";
            var parts = text.split(" · ");
            parts.forEach(function (part, index) {
              var line = document.createElement("span");
              line.textContent =
                index === 0 && parts.length > 1 ? part + " ·" : part;
              chip.appendChild(line);
            });
            return chip;
          }),
        );
      }

      zoneEls.forEach(function (z) {
        z.classList.toggle("active", z.dataset.zone === zoneKey);
      });

      tabEls.forEach(function (t) {
        t.classList.toggle("active", t.dataset.tab === zoneKey);
      });

      if (schemeVisual) {
        schemeVisual.dataset.scene = SCHEME_SCENE[zoneKey] || "house";
      }

      if (schemePanel) {
        schemePanel.classList.remove("pulse");
        void schemePanel.offsetWidth;
        schemePanel.classList.add("pulse");
        window.setTimeout(function () {
          schemePanel.classList.remove("pulse");
        }, 900);
      }
    }

    function bindZones() {
      zoneEls = $$(".zone");
      if (zonesBound || !zoneEls.length) {
        return;
      }
      zonesBound = true;
      zoneEls.forEach(function (zone) {
        zone.addEventListener("mouseenter", function () {
          activateZone(zone.dataset.zone);
        });
        zone.addEventListener("mousedown", function (e) {
          e.preventDefault();
        });
        zone.addEventListener("click", function () {
          activateZone(zone.dataset.zone);
        });
        zone.addEventListener("focus", function () {
          activateZone(zone.dataset.zone);
        });
        zone.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activateZone(zone.dataset.zone);
          }
        });
      });
      var activeTab = document.querySelector(".scheme-tab.active");
      var zoneKey = activeTab ? activeTab.dataset.tab : "floor";
      zoneEls.forEach(function (zone) {
        zone.classList.toggle("active", zone.dataset.zone === zoneKey);
      });
    }

    tabEls.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activateZone(tab.dataset.tab);
      });
    });

    var schemeTabs = $("#schemeTabs");
    var schemeMore = $("#schemeMore");
    if (schemeMore && schemeTabs) {
      schemeMore.addEventListener("click", function () {
        var expanded = schemeTabs.classList.contains("is-expanded");
        if (expanded) {
          tabEls.forEach(function (tab) {
            tab.classList.remove("is-kept");
          });
          var activeTab = document.querySelector(".scheme-tab.active");
          if (
            activeTab &&
            activeTab.classList.contains("scheme-tab--extra")
          ) {
            activeTab.classList.add("is-kept");
          }
          schemeTabs.classList.remove("is-expanded");
          schemeMore.textContent = "Показать еще";
          schemeMore.setAttribute("aria-expanded", "false");
        } else {
          schemeTabs.classList.add("is-expanded");
          schemeMore.textContent = "Скрыть";
          schemeMore.setAttribute("aria-expanded", "true");
        }
      });
    }

    bindLoadedZones = bindZones;
    bindZones();
  }

  initScheme();
  loadScenes().then(function () {
    bindLoadedZones();
  });
})();
