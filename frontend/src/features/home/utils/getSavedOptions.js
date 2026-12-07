function getSavedOptions(notes) {
    if (!notes) return { size: "regular", milk: false }
    try {
      const options = JSON.parse(notes)
      const validSizes = ["small", "regular", "large"]
      if (!validSizes.includes(options.size) || typeof options.milk !== "boolean") {
        return { size: "regular", milk: false }
      }
      return { size: options.size, milk: options.milk }
    } catch {
      return { size: "regular", milk: false }
    }
  }
export default getSavedOptions