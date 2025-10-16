
let dishes = [];

const apiKey = "06b300f5-dd9c-4c90-b7d7-e7fc2e69ee94";

async function loadDishes() {
  const apiUrl = "https://edu.std-900.ist.mospolytech.ru/labs/api/dishes";
  try {
    const response = await fetch(`${apiUrl}?api_key=${apiKey}`);
    if (!response.ok) {
      throw new Error(`Ошибка при загрузке блюд: ${response.status}`);
    }

    dishes = await response.json();
    console.log("✅ Блюда успешно загружены:", dishes);

    if (typeof renderAll === "function") {
      renderAll();
    } else {
      document.dispatchEvent(new CustomEvent("dishesLoaded"));
    }

  } catch (error) {
    console.error("❌ Не удалось загрузить блюда:", error);
    const container = document.querySelector("main") || document.body;
    const errMsg = document.createElement("p");
    errMsg.style.color = "red";
    errMsg.textContent = "Ошибка загрузки блюд. Проверьте подключение к серверу.";
    container.appendChild(errMsg);
  }
}

document.addEventListener("DOMContentLoaded", loadDishes);