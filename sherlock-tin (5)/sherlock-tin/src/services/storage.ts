/**
 * A safe wrapper around localStorage.
 * Storage can be unavailable (private browsing, disabled cookies, quota
 * exceeded, etc). Every method here catches failures and degrades
 * gracefully instead of throwing, so the app never crashes because of
 * storage issues.
 */

let cachedAvailability: boolean | null = null

export function isStorageAvailable(): boolean {
  if (cachedAvailability !== null) return cachedAvailability
  try {
    const testKey = '__sherlock_tin_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    cachedAvailability = true
  } catch {
    cachedAvailability = false
  }
  return cachedAvailability
}

export function readStorage<T>(key: string, fallback: T): T {
  if (!isStorageAvailable()) return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  if (!isStorageAvailable()) return false
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStorage(key: string): void {
  if (!isStorageAvailable()) return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}
