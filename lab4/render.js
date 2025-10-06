document.addEventListener("DOMContentLoaded", () => {
  const categories = ["soup", "main", "drink"];
  const container = document.querySelector("main"); 
  const orderBox = document.querySelector("#order-box");

  const selected = {
    soup: null,
    main: null,
    drink: null
  };

  const soupInput = document.querySelector("#soupInput");
  const mainInput = document.querySelector("#mainInput");
  const drinkInput = document.querySelector("#drinkInput");

  const sortedDishes = {};
  categories.forEach(cat => {
    sortedDishes[cat] = dishes
      .filter(d => d.category === cat)
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  categories.forEach(cat => {
    const section = document.createElement("section");
    section.innerHTML = `<h2>${
      cat === "soup" ? "Выберите суп" : 
      cat === "main" ? "Выберите главное блюдо" : 
      "Выберите напиток"}</h2>`;
    
    const cards = document.createElement("div");
    cards.classList.add("cards");

    sortedDishes[cat].forEach(dish => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.dataset.dish = dish.keyword;
      card.innerHTML = `
        <img src="${dish.image}" alt="${dish.name}">
        <p><strong>${dish.price}₽</strong><br>${dish.name}<br>${dish.count}</p>
        <button type="button" class="add-btn">Добавить</button>
      `;
      cards.appendChild(card);

      card.querySelector("button").addEventListener("click", () => {
        selected[cat] = dish;
        updateOrder();
        highlightSelected(cat, dish.keyword);
      });
    });

    section.appendChild(cards);
    const orderForm = document.querySelector(".order-form");
    container.insertBefore(section, orderForm);
  });

  function updateOrder() {
    let total = 0;
    let html = "";
    let empty = true;

    for (let cat of categories) {
      if (selected[cat]) {
        empty = false;
        html += `<p><strong>${
          cat === "soup" ? "Суп" : 
          cat === "main" ? "Главное блюдо" : 
          "Напиток"}</strong><br>
          ${selected[cat].name} ${selected[cat].price}₽</p>`;
        total += selected[cat].price;
      } else {
        html += `<p><strong>${
          cat === "soup" ? "Суп" : 
          cat === "main" ? "Главное блюдо" : 
          "Напиток"}</strong><br>
          ${cat === "drink" ? "Напиток не выбран" : "Блюдо не выбрано"}</p>`;
      }
    }

    if (!empty) {
      html += `<p><strong>Стоимость заказа</strong><br>${total}₽</p>`;
    } else {
      html = `<p>Ничего не выбрано</p>`;
    }

    orderBox.innerHTML = html;

    soupInput.value = selected.soup ? selected.soup.keyword : "";
    mainInput.value = selected.main ? selected.main.keyword : "";
    drinkInput.value = selected.drink ? selected.drink.keyword : "";
  }

  function highlightSelected(cat, keyword) {
    const cards = document.querySelectorAll(`section:nth-of-type(${categories.indexOf(cat)+1}) .card`);
    cards.forEach(c => {
      if (c.dataset.dish === keyword) {
        c.style.border = "2px solid red";
      } else {
        c.style.border = "none";
      }
    });
  }
});