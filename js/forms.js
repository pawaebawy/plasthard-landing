(function () {
  "use strict";

  var PH = window.PH || {};
  var $ = PH.$;
  var $$ = PH.$$;
  var formatNumber = PH.formatNumber;

var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/;

function setFieldError(input, hasError) {
  var field = input.closest(".field");
  if (field) {
    field.classList.toggle("error", hasError);
  }
}

function validateName(input) {
  var value = input.value.trim();
  var valid = value.length >= 2;
  setFieldError(input, !valid);
  return valid;
}

function validatePhone(input) {
  var digits = input.value.replace(/\D/g, "");
  var valid = digits.length === 11 && digits.charAt(0) === "7";
  setFieldError(input, !valid);
  return valid;
}

function validateEmail(input) {
  var value = input.value.trim();
  var valid = EMAIL_RE.test(value);
  setFieldError(input, !valid);
  return valid;
}

function bindLiveValidation(input, validator) {
  if (!input) {
    return;
  }
  input.addEventListener("blur", function () {
    if (input.value.trim() !== "") {
      validator(input);
    }
  });
  input.addEventListener("input", function () {
    var field = input.closest(".field");
    if (field && field.classList.contains("error")) {
      validator(input);
    }
  });
}

function initForm(form, fields, consentWrap, consentError, successEl) {
  if (!form) {
    return;
  }

  var nameInput = fields.name ? $(fields.name, form) : null;
  var phoneInput = fields.phone ? $(fields.phone, form) : null;
  var emailInput = fields.email ? $(fields.email, form) : null;
  var consentInput = fields.consent ? $(fields.consent, form) : null;

  bindLiveValidation(nameInput, validateName);
  bindLiveValidation(phoneInput, validatePhone);
  bindLiveValidation(emailInput, validateEmail);

  if (consentInput) {
    consentInput.addEventListener("change", function () {
      if (consentInput.checked) {
        if (consentWrap) {
          consentWrap.classList.remove("error");
        }
        if (consentError) {
          consentError.style.display = "none";
        }
      }
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (successEl) {
      successEl.classList.remove("show", "is-error");
    }

    var isValid = true;

    if (nameInput && !validateName(nameInput)) {
      isValid = false;
    }
    if (phoneInput && !validatePhone(phoneInput)) {
      isValid = false;
    }
    if (emailInput && !validateEmail(emailInput)) {
      isValid = false;
    }

    if (consentInput && !consentInput.checked) {
      isValid = false;
      if (consentWrap) {
        consentWrap.classList.add("error");
      }
      if (consentError) {
        consentError.style.display = "block";
      }
    } else {
      if (consentWrap) {
        consentWrap.classList.remove("error");
      }
      if (consentError) {
        consentError.style.display = "none";
      }
    }

    if (!isValid) {
      var firstError = $(
        ".field.error input, .field.error select, .field.error textarea",
        form,
      );
      if (firstError) {
        firstError.focus();
      }
      return;
    }

    var submitBtn = $('button[type="submit"]', form);
    var submitLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Отправляем…";
    }

    var payload = new FormData(form);
    payload.set("form", form.id === "modalForm" ? "callback" : "lead");
    payload.set("consent", "1");

    fetch("/send.php", {
      method: "POST",
      body: payload,
      headers: { Accept: "application/json" },
    })
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return { ok: false };
          })
          .then(function (data) {
            return res.ok && data && data.ok;
          });
      })
      .catch(function () {
        return false;
      })
      .then(function (sent) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        }

        if (!sent) {
          if (successEl) {
            successEl.textContent =
              "Не удалось отправить заявку. Позвоните нам: +7 (908) 568-57-57";
            successEl.classList.add("show", "is-error");
          }
          return;
        }

        if (typeof ym === "function") {
          ym(115012747, "reachGoal", "send_form");
        }

        var productInput = form.querySelector('[name="product"]');
        var productValue = productInput ? productInput.value : "";
        form.reset();
        if (productInput) {
          productInput.value = productValue;
        }
        $$(".field", form).forEach(function (f) {
          f.classList.remove("error");
        });
        if (consentWrap) {
          consentWrap.classList.remove("error");
        }
        if (consentError) {
          consentError.style.display = "none";
        }

        if (successEl) {
          successEl.textContent =
            form.id === "modalForm"
              ? "Спасибо! Мы свяжемся с вами в ближайшее время."
              : "Спасибо! Заявка отправлена. Наш специалист свяжется с вами в течение одного рабочего дня.";
          successEl.classList.add("show");
          window.setTimeout(function () {
            successEl.classList.remove("show");
          }, 7000);
        }
      });
  });
}

initForm(
  $("#leadForm"),
  {
    name: "#leadName",
    phone: "#leadPhone",
    email: "#leadEmail",
    consent: "#leadConsent",
  },
  $("#leadConsentWrap"),
  $("#leadConsentError"),
  $("#leadSuccess"),
);

initForm(
  $("#modalForm"),
  {
    name: "#modalName",
    phone: "#modalPhone",
    consent: "#modalConsent",
  },
  $("#modalConsentWrap"),
  $("#modalConsentError"),
  $("#modalSuccess"),
);
})();
