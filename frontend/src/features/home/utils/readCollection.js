async function readCollection(response, collectionName) {
  const payload = await response.json()
  if (!response.ok) {
    throw new Error(payload.msg || `Could not load ${collectionName} (${response.status}).`)
  }
  if (!Array.isArray(payload.data)) {
    throw new Error(`The ${collectionName} response is invalid.`)
  }
  return payload.data
}
export default readCollection