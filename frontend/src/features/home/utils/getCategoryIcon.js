import { FiCoffee, FiGrid, FiPackage, FiSun } from "react-icons/fi"


function getCategoryIcon(category) {
  if (/(coffee|espresso|قهوه)/i.test(category)) return FiCoffee
  if (/(tea|چای|دمنوش)/i.test(category)) return FiSun
  if (/(bakery|bread|pastry|شیرینی|نان)/i.test(category)) return FiPackage
  return FiGrid
}
export default getCategoryIcon