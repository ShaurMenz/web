document.addEventListener("DOMContentLoaded", () => {
  const categories = [...new Set(dishes.map(d => d.category))];
  const container = document.querySelector("main");
  const orderBox = document.querySelector("#order-box");
  const selected = {};
  const inputs = {};
  const activeFilters = {};
  const sortedDishes = {};

  categories.forEach(cat => {
    selected[cat] = null;
    activeFilters[cat] = null;
    inputs[cat] = document.querySelector(`#${cat}Input`);
    sortedDishes[cat] = dishes
      .filter(d => d.category === cat)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  categories.forEach(cat => {
    const section = document.createElement("section");
    section.dataset.category = cat;
    const titles = {
      starter: "Выберите закуску",
      soup: "Выберите суп",
      main: "Выберите главное блюдо",
      dessert: "Выберите десерт",
      drink: "Выберите напиток"
    };
    const title = titles[cat] || `Раздел: ${cat}`;
    section.innerHTML = `<h2>${title}</h2>`;

    const kindsInCategory = [...new Set(sortedDishes[cat].map(d => d.kind))];
    if (kindsInCategory.length > 0) {
      const filterBox = document.createElement("div");
      filterBox.classList.add("filter-box");
      kindsInCategory.forEach(kind => {
        const btn = document.createElement("button");
        btn.classList.add("filter-btn");
        btn.textContent = kind;
        btn.addEventListener("click", () => toggleFilter(cat, kind, btn));
        filterBox.appendChild(btn);
      });
      section.appendChild(filterBox);
    }

    const cards = document.createElement("div");
    cards.classList.add("cards");
    section.appendChild(cards);

    const form = document.querySelector(".order-form");
    if (form) container.insertBefore(section, form);
    else container.appendChild(section);

    renderCards(cat);
  });

  function renderCards(category) {
    const section = document.querySelector(`section[data-category="${category}"]`);
    const cards = section.querySelector(".cards");
    cards.innerHTML = "";
    let filtered = sortedDishes[category];
    const filter = activeFilters[category];
    if (filter) filtered = filtered.filter(d => d.kind === filter);
    if (filtered.length === 0) {
      cards.innerHTML = `<p>Блюд не найдено.</p>`;
      updateOrder();
      return;
    }
    filtered.forEach(dish => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.dataset.dish = dish.keyword;
      card.innerHTML = `
        <img src="${dish.image}" alt="${dish.name}" class="dish-img">
        <p><strong>${dish.price}₽</strong><br>${dish.name}<br>${dish.count}</p>
        <button type="button" class="add-btn">Добавить</button>
      `;
      cards.appendChild(card);
      card.querySelector("button").addEventListener("click", () => {
        selected[category] = dish;
        updateOrder();
        highlightSelected(category, dish.keyword);
      });
    });
    updateOrder();
    highlightSelected(category, selected[category]?.keyword);
  }

  function toggleFilter(category, kind, btn) {
    const current = activeFilters[category];
    const buttons = btn.parentElement.querySelectorAll(".filter-btn");
    buttons.forEach(b => b.classList.remove("active"));
    activeFilters[category] = current === kind ? null : kind;
    if (activeFilters[category]) btn.classList.add("active");
    renderCards(category);
  }

  function updateOrder() {
    let total = 0;
    let html = "";
    let empty = true;
    for (let cat of categories) {
      if (selected[cat]) {
        empty = false;
        html += `<p><strong>${
          cat === "starter" ? "Закуска" :
          cat === "soup" ? "Суп" :
          cat === "main" ? "Главное блюдо" :
          cat === "dessert" ? "Десерт" :
          cat === "drink" ? "Напиток" : cat
        }</strong><br>
        ${selected[cat].name} ${selected[cat].price}₽</p>`;
        total += selected[cat].price;
      }
    }
    orderBox.innerHTML = empty
      ? `<p>Ничего не выбрано</p>`
      : `${html}<p><strong>Стоимость заказа</strong><br>${total}₽</p>`;
    Object.entries(inputs).forEach(([key, input]) => {
      if (input) input.value = selected[key] ? selected[key].keyword : "";
    });
  }

  function highlightSelected(cat, keyword) {
    const cards = document.querySelectorAll(`section[data-category="${cat}"] .card`);
    cards.forEach(c => {
      c.style.border = (c.dataset.dish === keyword) ? "2px solid red" : "none";
    });
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".order-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const required = ["starter", "soup", "main", "drink"];
    const missing = required.filter(cat => !document.querySelector(`#${cat}Input`).value);

    if (missing.length > 0) {
      showNotification("Ничего не выбрано. Выберите блюда для заказа");
      return;
    }

    showNotification("Заказ успешно оформлен! ✅");
  });

  function showNotification(message) {
    const wrapper = document.createElement("div");
    wrapper.className = "notification";
    wrapper.innerHTML = `
      <div class="notification-content">
        <p>${message}</p>
        <button id="notif-ok">Окей 👌</button>
      </div>
    `;
    document.body.appendChild(wrapper);
    wrapper.querySelector("#notif-ok").addEventListener("click", () => wrapper.remove());
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const combos = document.querySelectorAll(".combo");
  const sections = [...document.querySelectorAll("section[data-category]")];
  const form = document.querySelector(".order-form");

  const categoryMap = {
    "Суп": "soup",
    "Главное блюдо": "main",
    "Салат": "starter",
    "Напиток": "drink",
    "Десерт": "dessert"
  };

  let activeCombo = null;
  let dessertAdded = false;
  let allowedCategories = [];

  const comboStatus = document.createElement("div");
  comboStatus.className = "combo-status";
  comboStatus.innerHTML = "<p>Комбо не выбрано</p>";
  document.querySelector(".combo-section").appendChild(comboStatus);

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Отменить комбо";
  cancelBtn.className = "cancel-combo-btn";
  cancelBtn.style.display = "none";
  document.querySelector(".combo-section").appendChild(cancelBtn);

  combos.forEach(combo => {
    combo.addEventListener("click", () => {
      const selectedCats = [...combo.querySelectorAll("img")]
        .map(img => categoryMap[img.alt])
        .filter(Boolean);

      if (selectedCats.length === 1 && selectedCats[0] === "dessert") {
        dessertAdded = !dessertAdded;
        combo.classList.toggle("active-combo", dessertAdded);
        updateStatusText();
        return;
      }

      activeCombo = combo;
      combos.forEach(c => {
        if (![...c.querySelectorAll("img")].some(img => img.alt === "Десерт")) {
          c.classList.remove("active-combo");
        }
      });
      combo.classList.add("active-combo");
      cancelBtn.style.display = "inline-block";

      allowedCategories = dessertAdded
        ? [...selectedCats, "dessert"]
        : selectedCats;

      updateStatusText();
      highlightSections(selectedCats);
      lockSectionsExcept(allowedCategories);
    });
  });

  cancelBtn.addEventListener("click", () => {
    activeCombo = null;
    allowedCategories = dessertAdded ? ["dessert"] : [];
    cancelBtn.style.display = "none";
    combos.forEach(c => {
      if (![...c.querySelectorAll("img")].some(img => img.alt === "Десерт")) {
        c.classList.remove("active-combo");
      }
    });
    sections.forEach(s => {
      s.classList.remove("highlight-section");
      s.classList.remove("locked-section");
    });
    updateStatusText();
  });

  form.addEventListener("submit", e => {
    e.preventDefault();

    if (activeCombo) {
      const missing = allowedCategories.filter(cat => {
        if (cat === "dessert") return false;
        const input = document.querySelector(`#${cat}Input`);
        return !input?.value;
      });
      if (missing.length > 0) {
        showNotification("Ошибка", "Вы не выбрали все блюда для комбо.");
        return;
      }
    } else {
      const any = ["starter", "soup", "main", "drink", "dessert"]
        .some(cat => document.querySelector(`#${cat}Input`)?.value);
      if (!any) {
        showNotification("Ошибка", "Ничего не выбрано. Выберите блюда для заказа");
        return;
      }
    }

    showNotification("Отправка", "Ваш заказ отправлен ✅");
    setTimeout(() => form.submit(), 600);
  });

  function updateStatusText() {
    if (!activeCombo && !dessertAdded) {
      comboStatus.innerHTML = "<p>Комбо не выбрано</p>";
      return;
    }
    const baseCats = activeCombo
      ? [...activeCombo.querySelectorAll("img")].map(img => categoryMap[img.alt])
      : [];
    const totalCats = dessertAdded ? [...baseCats, "dessert"] : baseCats;
    comboStatus.innerHTML = `<p>Собираем комбо: ${formatComboList(totalCats)}</p>`;
  }

  function formatComboList(cats) {
    const names = {
      soup: "Суп",
      main: "Главное блюдо",
      starter: "Салат",
      drink: "Напиток",
      dessert: "Десерт"
    };
    return cats.map(c => names[c] || c).join(" + ");
  }

  function highlightSections(activeCats) {
    sections.forEach(sec => {
      if (activeCats.includes(sec.dataset.category)) {
        sec.classList.add("highlight-section");
      } else {
        sec.classList.remove("highlight-section");
      }
    });
  }

  function lockSectionsExcept(activeCats) {
    sections.forEach(sec => {
      const isDessert = sec.dataset.category === "dessert";
      if (isDessert && !activeCats.includes("dessert")) {
        sec.classList.add("locked-section");
        return;
      }
      if (!activeCats.includes(sec.dataset.category)) {
        sec.classList.add("locked-section");
      } else {
        sec.classList.remove("locked-section");
      }
    });
  }


  function showNotification(title, message) {
    const existing = document.querySelector(".notification");
    if (existing) existing.remove();
    const wrapper = document.createElement("div");
    wrapper.className = "notification";
    wrapper.innerHTML = `
      <div class="notification-content">
        <h3>${title}</h3>
        <p>${message}</p>
        <button id="notif-ok">Окей 👌</button>
      </div>
    `;
    document.body.appendChild(wrapper);
    wrapper.querySelector("#notif-ok").addEventListener("click", () => wrapper.remove());
  }
});