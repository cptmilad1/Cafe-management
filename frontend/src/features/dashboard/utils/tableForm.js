import request from "../../shared/api/createRequest"

function openTableForm(table = null, setTableForm, setModal) {
    setTableForm(table
      ? { ...table }
      : { id: "", name: "", capacity: 2, status: "available" })
    setModal({ type: "table" })
  }

async function removeTable(table, setNotice, setDashboardReload) {
    if (!window.confirm(t("میز «{{name}}» حذف شود؟", { name: t(table.name) }))) return
    try {
      await request(`dashboard/tables/${table.id}`, { method: "DELETE" })
      setNotice(t("میز حذف شد."))
      setDashboardReload((current) => current + 1)
    } catch (error) {
      setNotice(t(error.message || "حذف میز انجام نشد."))
    }
}
export {openTableForm, removeTable}