export const menuCategories = ["All", "Espresso", "Latte", "Cold brew", "Tea", "Bakery"]

export const drinkSizes = [
  { id: "small", label: "Small", shortLabel: "S", multiplier: 0.85 },
  { id: "regular", label: "Regular", shortLabel: "R", multiplier: 1 },
  { id: "large", label: "Large", shortLabel: "L", multiplier: 1.2 },
]

export const menuItems = [
  {
    id: "espresso",
    name: "Espresso",
    description: "A bold, balanced double shot",
    category: "Espresso",
    price: 2.6,
    art: "espresso",
    isDrink: true,
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    description: "Espresso, steamed milk & silky foam",
    category: "Espresso",
    price: 3.4,
    art: "cappuccino",
    isDrink: true,
  },
  {
    id: "flat-white",
    name: "Flat White",
    description: "Velvety microfoam, double ristretto",
    category: "Espresso",
    price: 3.6,
    art: "flat-white",
    isDrink: true,
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    description: "Espresso with house-made vanilla",
    category: "Latte",
    price: 4.1,
    art: "latte",
    isDrink: true,
  },
  {
    id: "caramel-latte",
    name: "Caramel Latte",
    description: "A little sweet, a lot of comfort",
    category: "Latte",
    price: 4.4,
    art: "caramel",
    isDrink: true,
  },
  {
    id: "cold-brew",
    name: "Cold Brew",
    description: "Slow-steeped for 18 hours",
    category: "Cold brew",
    price: 3.9,
    art: "cold-brew",
    isDrink: true,
  },
  {
    id: "iced-mocha",
    name: "Iced Mocha",
    description: "Cold espresso, chocolate & milk",
    category: "Cold brew",
    price: 4.6,
    art: "mocha",
    isDrink: true,
  },
  {
    id: "matcha",
    name: "Matcha Latte",
    description: "Ceremonial green tea, gently whisked",
    category: "Tea",
    price: 4.3,
    art: "matcha",
    isDrink: true,
  },
  {
    id: "chai",
    name: "Chai Latte",
    description: "Black tea with warming spices",
    category: "Tea",
    price: 3.8,
    art: "chai",
    isDrink: true,
  },
  {
    id: "croissant",
    name: "Butter Croissant",
    description: "Flaky, golden, baked this morning",
    category: "Bakery",
    price: 3.2,
    art: "croissant",
    isDrink: false,
  },
  {
    id: "blueberry-muffin",
    name: "Blueberry Muffin",
    description: "Soft crumb with fresh blueberries",
    category: "Bakery",
    price: 3.5,
    art: "muffin",
    isDrink: false,
  },
  {
    id: "banana-bread",
    name: "Banana Bread",
    description: "Warm banana loaf with toasted pecans",
    category: "Bakery",
    price: 3.7,
    art: "banana-bread",
    isDrink: false,
  },
]

export const initialOrder = [
  { productId: "espresso", size: "regular", milk: false, quantity: 1 },
  { productId: "cold-brew", size: "regular", milk: false, quantity: 1 },
  { productId: "vanilla-latte", size: "large", milk: true, quantity: 1 },
]

export function getItemPrice(item, sizeId = "regular", withPlantMilk = false) {
  const size = drinkSizes.find((option) => option.id === sizeId)
  const basePrice = item.price * (item.isDrink ? size?.multiplier ?? 1 : 1)
  return Number((basePrice + (withPlantMilk ? 0.6 : 0)).toFixed(2))
}
