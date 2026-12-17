/**
 * Отслеживание кликов по элементам с атрибутом data-ym-event
 * и отправка соответствующих целей в Яндекс.Метрику.
 *
 * Поддерживаемые значения data-ym-event:
 *   email    -> click_email
 *   telegram -> click_telegram + click_messenger
 *   vk       -> click_vk       + click_messenger
 *   max      -> click_max      + click_messenger
 */

const COUNTER_ID = 115012747;

const EVENT_MAP = {
  email: ["click_email"],
  telegram: ["click_telegram", "click_messenger"],
  vk: ["click_vk", "click_messenger"],
  max: ["click_max", "click_messenger"],
};

const reachGoal = (goalName) => {
  if (typeof window.ym === "function") {
    window.ym(COUNTER_ID, "reachGoal", goalName);
  }
};

const handleClick = (event) => {
  const el = event.target?.closest?.("[data-ym-event]");
  if (!el) return;

  const goals = EVENT_MAP[el.dataset.ymEvent];
  if (!goals) return;

  goals.forEach(reachGoal);
};

document.addEventListener("click", handleClick, true);
