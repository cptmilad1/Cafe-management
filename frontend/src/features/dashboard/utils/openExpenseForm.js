function openExpenseForm() {
    setExpenseForm({ title: "", category: "قبوض", amount: "", date: new Date().toISOString().slice(0, 10) })
    setModal({ type: "expense" })
  }