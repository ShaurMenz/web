const API_KEY = "06b300f5-dd9c-4c90-b7d7-e7fc2e69ee94";
const STORAGE_KEY = "selectedDishes";
let selected = {};
let dishesData = [];

document.addEventListener("DOMContentLoaded", async () => {
  selected = loadSelectedFromStorage();
  const orderItemsEl = document.querySelector("#order-items");
  const formEl = document.querySelector("form");

  if (Object.keys(selected).length === 0) {
    orderItemsEl.innerHTML =
      `<p>Ничего не выбрано. Чтобы добавить блюда в заказ, перейдите на <a href="order.html">страницу Собрать ланч</a>.</p>`;
    if (formEl) formEl.style.display = "none";
    return;
  }

  const res = await fetch(`https://edu.std-900.ist.mospolytech.ru/labs/api/dishes?api_key=${API_KEY}`);
  dishesData = await res.json();

  renderCart();
});

function renderCart() {
  const orderList = document.querySelector("#order-items");
  orderList.innerHTML = "";
  let total = 0;

  Object.entries(selected).forEach(([key, sel]) => {
    const dish = dishesData.find(d => d.id === sel.id);
    if (!dish) return;
    total += Number(dish.price) || 0;
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.cat = key;
    card.innerHTML = `
      <img src="${dish.image}" alt="${dish.name}">
      <p><strong>${dish.price}₽</strong><br>${dish.name}</p>
      <button class="remove-btn">Удалить</button>
    `;
    card.querySelector(".remove-btn").addEventListener("click", () => {
      delete selected[key];
      saveSelectedToStorage(selected);
      renderCart();
    });
    orderList.appendChild(card);
  });

  const totalElExisting = document.querySelector("#order-total");
  if (totalElExisting) totalElExisting.remove();
  const totalP = document.createElement("p");
  totalP.id = "order-total";
  totalP.innerHTML = `<strong>Итого: ${total}₽</strong>`;
  orderList.appendChild(totalP);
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
    for (let key in ids) if (ids[key]) result[key] = { id: ids[key] };
    return result;
  } catch {
    return {};
  }
}

document.querySelector("#order-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  const order = Object.fromEntries(formData.entries());

  order.delivery_type = order.delivery_type || "now";

  const categoryMap = {
    soup: "soup_id",
    starter: "salad_id",
    salad: "salad_id",
    main: "main_course_id",
    "main-course": "main_course_id",
    drink: "drink_id",
    dessert: "dessert_id"
  };

  // 📦 Добавляем выбранные блюда
  for (let cat in selected) {
    const apiField = categoryMap[cat];
    if (apiField) order[apiField] = selected[cat].id;
  }

  console.log("📤 Отправляем заказ на сервер:");
  console.log(JSON.stringify(order, null, 2));

  try {
    const response = await fetch(
      `https://edu.std-900.ist.mospolytech.ru/labs/api/orders?api_key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Ошибка ${response.status}: ${err}`);
    }

    alert("✅ Заказ успешно оформлен!");
    localStorage.removeItem(STORAGE_KEY);
    window.location.href = "order.html";
  } catch (error) {
    console.error("❌ Ошибка при оформлении заказа:", error);
    alert("❌ Не удалось оформить заказ. Проверьте данные и попробуйте снова.");
  }
});