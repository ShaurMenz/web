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