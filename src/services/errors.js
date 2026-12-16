export function errorMessage(err, fallback = 'Something went wrong') {
  const data = err?.response?.data
  if (data?.errors) {
    const messages = Object.values(data.errors).flat().filter(Boolean)
    if (messages.length) return messages.join(', ')
  }
  if (data?.message) return data.message
  if (!err?.response) return 'Cannot reach the bank server. Check that the E-Bank API is running.'
  return fallback
}
