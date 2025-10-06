const dishes = [
  {
    keyword: "gaspacho",
    name: "Гаспачо",
    price: 195,
    category: "soup",
    kind: "вегетарианский",
    count: "350 г",
    image: "img/gaspacho.jpg"
  },
  {
    keyword: "mushroom",
    name: "Грибной суп-пюре",
    price: 185,
    category: "soup",
    kind: "вегетарианский",
    count: "330 г",
    image: "img/mashroom_soup.jpg"
  },
  {
    keyword: "norwegian",
    name: "Норвежский суп",
    price: 270,
    category: "soup",
    kind: "рыбный",
    count: "330 г",
    image: "img/norwegien_soup.jpg"
  },
  {
    keyword: "salmon_soup",
    name: "Сливочный суп с лососем",
    price: 290,
    category: "soup",
    kind: "рыбный",
    count: "350 г",
    image: "img/salmon_soup.jpg"
  },
  {
    keyword: "borsch",
    name: "Борщ с говядиной",
    price: 240,
    category: "soup",
    kind: "мясной",
    count: "340 г",
    image: "img/borsh.jpg"
  },
  {
    keyword: "chicken_noodle",
    name: "Куриный суп с лапшой",
    price: 210,
    category: "soup",
    kind: "мясной",
    count: "350 г",
    image: "img/chicken_noodle.jpg"
  },

  {
    keyword: "lasagna",
    name: "Лазанья",
    price: 385,
    category: "main",
    kind: "вегетарианское",
    count: "310 г",
    image: "img/lasania.jpg"
  },
  {
    keyword: "potatoes",
    name: "Жареная картошка",
    price: 150,
    category: "main",
    kind: "вегетарианское",
    count: "250 г",
    image: "img/fries.jpg"
  },
  {
    keyword: "cutlets",
    name: "Котлеты с пюре",
    price: 225,
    category: "main",
    kind: "мясное",
    count: "280 г",
    image: "img/kotleti.jpg"
  },
  {
    keyword: "beef_steak",
    name: "Стейк из говядины",
    price: 460,
    category: "main",
    kind: "мясное",
    count: "270 г",
    image: "img/beef_steak.jpg"
  },
  {
    keyword: "salmon_steak",
    name: "Стейк из сёмги",
    price: 520,
    category: "main",
    kind: "рыбное",
    count: "260 г",
    image: "img/salmon_steak.jpg"
  },
  {
    keyword: "cod_with_rice",
    name: "Треска с рисом",
    price: 440,
    category: "main",
    kind: "рыбное",
    count: "250 г",
    image: "img/cod_with_rice.jpg"
  },

  {
    keyword: "bruschetta",
    name: "Брускетта с томатами",
    price: 180,
    category: "starter",
    kind: "вегетарианский",
    count: "150 г",
    image: "img/bruschetta.jpg"
  },
  {
    keyword: "caprese",
    name: "Салат Капрезе",
    price: 190,
    category: "starter",
    kind: "вегетарианский",
    count: "160 г",
    image: "img/caprese.jpg"
  },
  {
    keyword: "greek",
    name: "Греческий салат",
    price: 210,
    category: "starter",
    kind: "вегетарианский",
    count: "180 г",
    image: "img/greek_salad.jpg"
  },
  {
    keyword: "veggie_rolls",
    name: "Овощные роллы",
    price: 200,
    category: "starter",
    kind: "вегетарианский",
    count: "180 г",
    image: "img/veggie_rolls.jpg"
  },
  {
    keyword: "shrimp_salad",
    name: "Салат с креветками",
    price: 260,
    category: "starter",
    kind: "рыбное",
    count: "160 г",
    image: "img/shrimp_salad.jpg"
  },
  {
    keyword: "chicken_salad",
    name: "Салат с курицей и сыром",
    price: 220,
    category: "starter",
    kind: "мясное",
    count: "170 г",
    image: "img/chicken_salad.jpg"
  },

  {
    keyword: "orange",
    name: "Апельсиновый сок",
    price: 120,
    category: "drink",
    kind: "холодный",
    count: "300 мл",
    image: "img/orange_juice.jpg"
  },
  {
    keyword: "apple",
    name: "Яблочный сок",
    price: 90,
    category: "drink",
    kind: "холодный",
    count: "300 мл",
    image: "img/apple_juice.jpg"
  },
  {
    keyword: "carrot",
    name: "Морковный сок",
    price: 110,
    category: "drink",
    kind: "холодный",
    count: "300 мл",
    image: "img/carrot_juice.jpg"
  },
  {
    keyword: "tea",
    name: "Чай с лимоном",
    price: 90,
    category: "drink",
    kind: "горячий",
    count: "250 мл",
    image: "img/tea.jpg"
  },
  {
    keyword: "espresso",
    name: "Эспрессо",
    price: 130,
    category: "drink",
    kind: "горячий",
    count: "120 мл",
    image: "img/espresso.jpg"
  },
  {
    keyword: "latte",
    name: "Латте",
    price: 160,
    category: "drink",
    kind: "горячий",
    count: "250 мл",
    image: "img/latte.jpg"
  },

  {
    keyword: "mini_cupcake",
    name: "Мини-кекс",
    price: 120,
    category: "dessert",
    kind: "маленькая порция",
    count: "80 г",
    image: "img/mini_cupcake.jpg"
  },
  {
    keyword: "macaron",
    name: "Макаруны",
    price: 150,
    category: "dessert",
    kind: "маленькая порция",
    count: "90 г",
    image: "img/macaron.jpg"
  },
  {
    keyword: "mini_tart",
    name: "Мини тарталетки",
    price: 130,
    category: "dessert",
    kind: "маленькая порция",
    count: "85 г",
    image: "img/mini_tart.jpg"
  },
  {
    keyword: "mousse",
    name: "Шоколадный мусс",
    price: 210,
    category: "dessert",
    kind: "средняя порция",
    count: "150 г",
    image: "img/mousse.jpg"
  },
  {
    keyword: "cheesecake",
    name: "Чизкейк Нью-Йорк",
    price: 230,
    category: "dessert",
    kind: "средняя порция",
    count: "160 г",
    image: "img/cheesecake.jpg"
  },
  {
    keyword: "cake_large",
    name: "Шоколадный торт",
    price: 320,
    category: "dessert",
    kind: "большая порция",
    count: "250 г",
    image: "img/cake_large.jpg"
  }
];