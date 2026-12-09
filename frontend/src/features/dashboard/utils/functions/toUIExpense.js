function toUiExpense(expense) {
  return {
    ...expense,
    id: String(expense.id),
    amount: Number(expense.amount),
    date: String(expense.expense_date).slice(0, 10),
  }
}
export default toUiExpense