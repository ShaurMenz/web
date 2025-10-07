const STORAGE_KEY = "selectedDishes";

document.addEventListener("dishesLoaded", renderAll);
if (typeof dishes !== "undefined" && dishes.length > 0) renderAll();

function renderAll() {
  const categories = [...new Set(dishes.map(d => d.category))];
  const container = document.querySelector("main");
  const orderBox = document.querySelector("#order-box");
  const selected = loadSelectedFromStorage();
  const inputs = {};
  const activeFilters = {};
  const sortedDishes = {};

  function normalizeCategory(cat) {
    const map = {
      "main-course": "main",
      "main": "main",
      "salad": "starter",
      "starter": "starter",
      "soup": "soup",
      "drink": "drink",
      "dessert": "dessert"
    };
    return map[cat] || cat;
  }

  const categoryMap = {
    "Суп": "soup",
    "Главное блюдо": "main",
    "Салат": "starter",
    "Напиток": "drink",
    "Десерт": "dessert",
    "soup": "soup",
    "main-course": "main",
    "main": "main",
    "salad": "starter",
    "starter": "starter",
    "drink": "drink",
    "dessert": "dessert"
  };

  let activeCombo = null;
  let dessertAdded = false;
  let allowedCategories = [];

  const checkoutPanel = document.createElement("div");
  checkoutPanel.className = "checkout-panel";
  checkoutPanel.style.display = "none";
  checkoutPanel.innerHTML = `
    <div>
      <span id="checkout-total">0₽</span>
      <div id="combo-status">Комбо не выбрано</div>
    </div>
    <a href="checkout.html" class="checkout-btn disabled">Перейти к оформлению</a>
  `;
  container.appendChild(checkoutPanel);

  categories.forEach(cat => {
    activeFilters[cat] = null;
    inputs[cat] = document.querySelector(`#${cat}Input`);
    sortedDishes[cat] = dishes
      .filter(d => d.category === cat)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  categories.forEach(cat => {
    const section = document.createElement("section");
    section.dataset.category = cat;
    section.dataset.categoryNormalized = normalizeCategory(cat);
    const titles = {
      starter: "Выберите закуску",
      soup: "Выберите суп",
      main: "Выберите главное блюдо",
      dessert: "Выберите десерт",
      drink: "Выберите напиток"
    };
    section.innerHTML = `<h2>${titles[cat] || cat}</h2>`;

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

  const combos = document.querySelectorAll(".combo");
  const sections = [...document.querySelectorAll("section[data-category]")];

  const comboStatus = document.createElement("div");
  comboStatus.className = "combo-status";
  comboStatus.innerHTML = "<p>Комбо не выбрано</p>";
  const comboSectionEl = document.querySelector(".combo-section");
  if (comboSectionEl) comboSectionEl.appendChild(comboStatus);

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Отменить комбо";
  cancelBtn.className = "cancel-combo-btn";
  cancelBtn.style.display = "none";
  if (comboSectionEl) comboSectionEl.appendChild(cancelBtn);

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
      const isSelected = selected[category]?.id === dish.id;
      card.innerHTML = `
        <img src="${dish.image}" alt="${dish.name}">
        <p><strong>${dish.price}₽</strong><br>${dish.name}</p>
        <button type="button" class="add-btn">${isSelected ? "Убрать" : "Добавить"}</button>
      `;
      if (isSelected) card.style.border = "2px solid red";
      cards.appendChild(card);
      card.querySelector("button").addEventListener("click", () => {
        if (isSelected) delete selected[category];
        else selected[category] = dish;
        saveSelectedToStorage(selected);
        renderCards(category);
        updateOrder();
      });
    });
    updateOrder();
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
        }</strong><br>${selected[cat].name} ${selected[cat].price}₽</p>`;
        total += selected[cat].price;
      }
    }
    orderBox.innerHTML = empty
      ? `<p>Ничего не выбрано</p>`
      : `${html}<p><strong>Стоимость заказа</strong><br>${total}₽</p>`;
    Object.entries(inputs).forEach(([key, input]) => {
      if (input) input.value = selected[key] ? selected[key].keyword : "";
    });
    updateCheckoutPanel(total, empty);
  }

  function saveSelectedToStorage(obj) {
    const ids = {};
    for (let key in obj) ids[key] = obj[key]?.id || null;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function loadSelectedFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    try {
      const ids = JSON.parse(raw);
      const result = {};
      for (let key in ids) {
        if (ids[key]) {
          const dish = dishes.find(d => d.id === ids[key]);
          if (dish) result[key] = dish;
        }
      }
      return result;
    } catch {
      return {};
    }
  }

  function updateCheckoutPanel(total, empty) {
    const btn = checkoutPanel.querySelector(".checkout-btn");
    const totalEl = checkoutPanel.querySelector("#checkout-total");
    const statusEl = checkoutPanel.querySelector("#combo-status");
    if (empty) {
      checkoutPanel.style.display = "none";
      return;
    }
    checkoutPanel.style.display = "flex";
    totalEl.textContent = `${total}₽`;
    const valid = activeComboValid();
    statusEl.textContent = valid ? "Комбо корректен ✅" : "Комбо не выбрано ❌";
    btn.classList.toggle("disabled", !valid);
  }

  combos.forEach(combo => {
    combo.addEventListener("click", () => {
      const selectedCats = [...combo.querySelectorAll("img")]
        .map(img => categoryMap[img.alt] || categoryMap[img.getAttribute("alt")])
        .filter(Boolean);

      if (selectedCats.length === 1 && selectedCats[0] === "dessert") {
        dessertAdded = !dessertAdded;
        combo.classList.toggle("active-combo", dessertAdded);
        updateStatusText();
        highlightSections(allowedCategories);
        lockSectionsExcept(allowedCategories);
        updateOrder();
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
      allowedCategories = dessertAdded ? [...selectedCats, "dessert"] : selectedCats;
      updateStatusText();
      highlightSections(allowedCategories);
      lockSectionsExcept(allowedCategories);
      updateOrder();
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
      s.style.pointerEvents = "auto";
      s.style.opacity = "1";
    });
    updateStatusText();
    updateOrder();
  });

  function updateStatusText() {
    if (!activeCombo && !dessertAdded) {
      comboStatus.innerHTML = "<p>Комбо не выбрано</p>";
      return;
    }
    const baseCats = activeCombo
      ? [...activeCombo.querySelectorAll("img")].map(img => categoryMap[img.alt]).filter(Boolean)
      : [];
    const totalCats = dessertAdded ? [...baseCats, "dessert"] : baseCats;
    comboStatus.innerHTML = `<p>Собираем комбо: ${formatComboList(totalCats)}</p>`;
  }

  function activeComboValid() {
    if (!activeCombo) return false;
    const comboCats = [...activeCombo.querySelectorAll("img")]
      .map(img => categoryMap[img.alt])
      .filter(Boolean);
    const requiredCats = dessertAdded ? [...comboCats, "dessert"] : comboCats;
    const normalizedSelected = Object.keys(selected).map(k => normalizeCategory(k));
    return requiredCats.every(cat => normalizedSelected.includes(cat));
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

  function highlightSections(allowedCats) {
    const normalizedAllowed = allowedCats.map(normalizeCategory);
    sections.forEach(sec => {
      const secCat = sec.dataset.categoryNormalized || normalizeCategory(sec.dataset.category);
      sec.classList.toggle("highlight-section", normalizedAllowed.includes(secCat));
    });
  }

  function lockSectionsExcept(allowedCats) {
    const normalizedAllowed = allowedCats.map(normalizeCategory);
    sections.forEach(sec => {
      const secCat = sec.dataset.categoryNormalized || normalizeCategory(sec.dataset.category);
      if (normalizedAllowed.includes(secCat)) {
        sec.classList.remove("locked-section");
        sec.style.pointerEvents = "auto";
        sec.style.opacity = "1";
      } else {
        sec.classList.add("locked-section");
        sec.style.pointerEvents = "none";
        sec.style.opacity = "0.5";
      }
    });
  }

  updateOrder();
}