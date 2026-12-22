/* =========================================================
   Сайт «Видатні інформатики та програмісти»
   Основний скрипт: тема, меню, пошук і фільтр,
   анімація хронології, валідація форми
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  initBurger();
  initSearchAndFilter();
  initTimeline();
  initForm();
});

/* ---------- 1. Перемикач світлої / темної теми ---------- */
function initTheme() {
  const button = document.getElementById("themeToggle");
  if (!button) return;

  // Відновлюємо вибір користувача, збережений раніше
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  if (saved === "dark") document.body.classList.add("dark");
  updateIcon();

  button.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    const theme = document.body.classList.contains("dark") ? "dark" : "light";
    try { localStorage.setItem("theme", theme); } catch (e) {}
    updateIcon();
  });

  function updateIcon() {
    button.textContent = document.body.classList.contains("dark") ? "☀" : "☾";
  }
}

/* ---------- 2. Мобільне меню (бургер) ---------- */
function initBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;

  burger.addEventListener("click", function () {
    nav.classList.toggle("open");
  });
}

/* ---------- 3. Пошук за іменем і фільтр за регіоном ---------- */
function initSearchAndFilter() {
  const search = document.getElementById("search");
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".card");
  const empty = document.getElementById("empty");
  if (!search || cards.length === 0) return;

  let currentFilter = "all";

  // Пошук спрацьовує під час введення тексту
  search.addEventListener("input", applyFilters);

  // Кнопки фільтра
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      applyFilters();
    });
  });

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;

    cards.forEach(function (card) {
      const name = card.dataset.name.toLowerCase();
      const region = card.dataset.region;
      const matchText = name.includes(query);
      const matchRegion = currentFilter === "all" || region === currentFilter;

      if (matchText && matchRegion) {
        card.classList.remove("hidden");
        visible++;
      } else {
        card.classList.add("hidden");
      }
    });

    // Повідомлення, якщо нічого не знайдено
    empty.style.display = visible === 0 ? "block" : "none";
  }
}

/* ---------- 4. Поява подій хронології під час прокручування ---------- */
function initTimeline() {
  const events = document.querySelectorAll(".event");
  if (events.length === 0) return;

  // Якщо браузер не підтримує IntersectionObserver — показуємо все одразу
  if (!("IntersectionObserver" in window)) {
    events.forEach(function (ev) { ev.classList.add("visible"); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  events.forEach(function (ev) { observer.observe(ev); });
}

/* ---------- 5. Валідація форми зворотного зв'язку ---------- */
function initForm() {
  const form = document.getElementById("feedbackForm");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const topicInput = document.getElementById("topic");
  const messageInput = document.getElementById("message");
  const agreeInput = document.getElementById("agree");
  const counter = document.getElementById("counter");
  const success = document.getElementById("success");
  const MAX_LENGTH = 500;

  // Лічильник символів у повідомленні
  messageInput.addEventListener("input", function () {
    counter.textContent = messageInput.value.length + " / " + MAX_LENGTH;
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();          // не перезавантажуємо сторінку
    success.style.display = "none";

    let isValid = true;

    // Ім'я: щонайменше 2 літери
    if (nameInput.value.trim().length < 2) {
      showError(nameInput, "Введіть ім'я (щонайменше 2 символи)");
      isValid = false;
    } else {
      clearError(nameInput);
    }

    // Email: перевірка формату регулярним виразом
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(emailInput.value.trim())) {
      showError(emailInput, "Введіть коректну адресу, наприклад name@gmail.com");
      isValid = false;
    } else {
      clearError(emailInput);
    }

    // Тема: має бути вибрана
    if (topicInput.value === "") {
      showError(topicInput, "Оберіть тему повідомлення");
      isValid = false;
    } else {
      clearError(topicInput);
    }

    // Повідомлення: від 10 до 500 символів
    const length = messageInput.value.trim().length;
    if (length < 10 || length > MAX_LENGTH) {
      showError(messageInput, "Повідомлення має містити від 10 до " + MAX_LENGTH + " символів");
      isValid = false;
    } else {
      clearError(messageInput);
    }

    // Згода на обробку даних
    if (!agreeInput.checked) {
      showError(agreeInput, "Потрібно погодитися з умовами");
      isValid = false;
    } else {
      clearError(agreeInput);
    }

    // Якщо все правильно — показуємо повідомлення про успіх
    if (isValid) {
      success.textContent = "Дякуємо, " + nameInput.value.trim() + "! Ваше повідомлення надіслано.";
      success.style.display = "block";
      form.reset();
      counter.textContent = "0 / " + MAX_LENGTH;
    }
  });

  function showError(input, text) {
    input.classList.add("invalid");
    document.getElementById(input.id + "Error").textContent = text;
  }

  function clearError(input) {
    input.classList.remove("invalid");
    document.getElementById(input.id + "Error").textContent = "";
  }
}
