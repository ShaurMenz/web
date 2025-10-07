document.addEventListener("dishesLoaded", renderAll);

if (typeof dishes !== "undefined" && dishes.length > 0) {
  renderAll();
}

function renderAll() {
  const categories = [...new Set(dishes.map(d => d.category))];
  const container = document.querySelector("main");
  const orderBox = document.querySelector("#order-box");
  const selected = {};
  const inputs = {};
  const activeFilters = {};
  const sortedDishes = {};

  const categoryToInput = {
    "soup": "soupInput",
    "main-course": "mainInput",
    "salad": "starterInput",
    "drink": "drinkInput",
    "dessert": "dessertInput"
  };

  categories.forEach(cat => {
    selected[cat] = null;
    activeFilters[cat] = null;
    const inputId = categoryToInput[cat];
    inputs[cat] = inputId ? document.querySelector(`#${inputId}`) : null;
    sortedDishes[cat] = dishes
      .filter(d => d.category === cat)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  categories.forEach(cat => {
    const section = document.createElement("section");
    section.dataset.category = cat;
    const titles = {
      "salad": "Выберите салат",
      "soup": "Выберите суп",
      "main-course": "Выберите главное блюдо",
      "dessert": "Выберите десерт",
      "drink": "Выберите напиток"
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
          cat === "salad" ? "Салат" :
          cat === "soup" ? "Суп" :
          cat === "main-course" ? "Главное блюдо" :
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

  const combos = document.querySelectorAll(".combo");
  const sections = [...document.querySelectorAll("section[data-category]")];
  const categoryMap = {
    "Суп": "soup",
    "Главное блюдо": "main-course",
    "Салат": "salad",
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
        allowedCategories = [...new Set([...(activeCombo ? [...activeCombo.querySelectorAll("img")].map(i => categoryMap[i.alt]) : []), ...(dessertAdded ? ["dessert"] : [])])];
        updateStatusText();
        highlightSections(allowedCategories);
        lockSectionsExcept(allowedCategories);
        cancelBtn.style.display = allowedCategories.length ? "inline-block" : "none";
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

      allowedCategories = [...new Set([...selectedCats, ...(dessertAdded ? ["dessert"] : [])])];
      updateStatusText();
      highlightSections(allowedCategories);
      lockSectionsExcept(allowedCategories);
    });
  });

  cancelBtn.addEventListener("click", () => {
    activeCombo = null;
    dessertAdded = false;
    allowedCategories = [];
    cancelBtn.style.display = "none";
    combos.forEach(c => c.classList.remove("active-combo"));
    sections.forEach(s => s.classList.remove("highlight-section", "locked-section"));
    updateStatusText();
  });

  function updateStatusText() {
    if (!activeCombo && !dessertAdded) {
      comboStatus.innerHTML = "<p>Комбо не выбрано</p>";
      return;
    }
    const baseCats = activeCombo
      ? [...activeCombo.querySelectorAll("img")].map(img => categoryMap[img.alt])
      : [];
    const totalCats = [...new Set([...baseCats, ...(dessertAdded ? ["dessert"] : [])])];
    comboStatus.innerHTML = `<p>Собираем комбо: ${formatComboList(totalCats)}</p>`;
  }

  function formatComboList(cats) {
    const names = {
      "soup": "Суп",
      "main-course": "Главное блюдо",
      "salad": "Салат",
      "drink": "Напиток",
      "dessert": "Десерт"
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
      if (activeCats.includes(sec.dataset.category)) {
        sec.classList.remove("locked-section");
      } else {
        sec.classList.add("locked-section");
      }
    });
  }

  const form = document.querySelector(".order-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      let requiredCats = [];

      if (activeCombo) {
        requiredCats = [...activeCombo.querySelectorAll("img")]
          .map(img => categoryMap[img.alt])
          .filter(Boolean);
      } else {
        requiredCats = ["soup", "main-course", "salad", "drink"];
      }

      if (dessertAdded && !requiredCats.includes("dessert")) {
        requiredCats.push("dessert");
      }

      const missing = requiredCats.filter(cat => !selected[cat]);

      if (missing.length > 0) {
        showNotification("Ошибка", "Выберите все обязательные блюда для заказа");
        return;
      }

      showNotification("Успешно", "Заказ успешно оформлен ✅");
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
}
