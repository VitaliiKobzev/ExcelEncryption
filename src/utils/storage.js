const SALT_KEY = 'excel-encryption:salt'
const SALT_KEY_LEGACY = 'excel-caching:salt'
const HISTORY_KEY = 'excel-encryption:history'
const HISTORY_KEY_LEGACY = 'excel-caching:history'
const MAX_HISTORY = 100

export function loadSalt() {
  try {
    const current = localStorage.getItem(SALT_KEY)
    if (current) return current

    const legacy = localStorage.getItem(SALT_KEY_LEGACY)
    if (legacy) {
      localStorage.setItem(SALT_KEY, legacy)
      return legacy
    }
    return ''
  } catch {
    return ''
  }
}

export function saveSalt(salt) {
  try {
    localStorage.setItem(SALT_KEY, salt)
  } catch (e) {
    console.warn('Не удалось сохранить salt:', e)
  }
}

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY) ?? localStorage.getItem(HISTORY_KEY_LEGACY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addHistoryEntry(entry) {
  const history = loadHistory()
  history.unshift({
    id: crypto.randomUUID(),
    ...entry,
    timestamp: new Date().toISOString(),
  })

  if (history.length > MAX_HISTORY) {
    history.length = MAX_HISTORY
  }

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch (e) {
    console.warn('Не удалось сохранить историю:', e)
  }

  return history
}

export function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch (e) {
    console.warn('Не удалось очистить историю:', e)
  }
}

export function removeHistoryEntry(id) {
  const history = loadHistory().filter((h) => h.id !== id)
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch (e) {
    console.warn('Не удалось обновить историю:', e)
  }
  return history
}
