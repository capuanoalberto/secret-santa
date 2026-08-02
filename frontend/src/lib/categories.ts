/**
 * Categorie delle idee regalo.
 *
 * L'elenco è aperto: queste sono le voci suggerite, non un vincolo. Il server
 * normalizza quelle scritte a mano e riconduce alla forma canonica chi digita
 * "libri" invece di scegliere "📚 Libri".
 */
export const SUGGESTED_CATEGORIES = [
  '📚 Libri',
  '🎮 Tech & Gaming',
  '🍳 Cucina',
  '👗 Moda',
  '🎨 Arte',
  '🌿 Benessere',
  '🏋️ Sport',
  '🎵 Musica',
  '🧸 Giochi',
  '✈️ Viaggi',
] as const

export const MAX_CATEGORIES = 5
export const MAX_CATEGORY_LENGTH = 30
export const MIN_DESCRIPTION = 50

/** Le categorie sono salvate come "📚 Libri": l'emoji decora, il resto etichetta. */
export function parseCategory(category: string): { emoji: string; label: string } {
  const trimmed = category.trim()
  const separator = trimmed.indexOf(' ')
  if (separator === -1) return { emoji: '', label: trimmed }
  const head = trimmed.slice(0, separator)
  // Se la prima parola inizia con lettera o cifra non è un'emoji ma testo.
  if (/^[\p{L}\p{N}]/u.test(head)) return { emoji: '', label: trimmed }
  return { emoji: head, label: trimmed.slice(separator + 1) }
}

/** Stessa chiave di confronto del server: senza emoji, minuscola, spazi compattati. */
export function categoryKey(category: string): string {
  return parseCategory(category).label.replace(/\s+/g, ' ').trim().toLocaleLowerCase()
}

export function sameCategory(a: string, b: string): boolean {
  return categoryKey(a) === categoryKey(b)
}
