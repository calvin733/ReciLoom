import type { Ingredient, Step } from './types.ts'

export type ComparedRow<T> = {
  item: T
  change: 'same' | 'changed' | 'added' | 'removed'
  original?: T
}

export function getIngredientText(ingredient: Ingredient) {
  return `${ingredient.name} ${ingredient.amount}`.trim()
}

export function getStepText(step: Step) {
  return step.instruction
}

function getWords(text: string) {
  return new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
}

function similarity(a: string, b: string) {
  const wordsA = getWords(a)
  const wordsB = getWords(b)
  const shared = [...wordsA].filter((word) => wordsB.has(word)).length
  return shared / Math.max(wordsA.size, wordsB.size, 1)
}

export function compareRows<T>(
  items: T[],
  originals: T[],
  getName: (item: T) => string,
  getText: (item: T) => string,
): ComparedRow<T>[] {
  const pairs = new Map<number, number>()
  const usedOriginals = new Set<number>()

  function pair(itemIndex: number, originalIndex: number) {
    pairs.set(itemIndex, originalIndex)
    usedOriginals.add(originalIndex)
  }

  items.forEach((item, i) => {
    const match = originals.findIndex(
      (original, o) => !usedOriginals.has(o) && getText(original) === getText(item),
    )
    if (match !== -1) pair(i, match)
  })

  const candidates = items.flatMap((item, i) =>
    originals.map((original, o) => ({
      i,
      o,
      score: similarity(getName(item), getName(original)),
    })),
  )
  candidates.sort((a, b) => b.score - a.score)
  for (const { i, o, score } of candidates) {
    if (score > 0 && !pairs.has(i) && !usedOriginals.has(o)) pair(i, o)
  }

  items.forEach((_, i) => {
    if (pairs.has(i)) return
    const next = originals.findIndex((_original, o) => !usedOriginals.has(o))
    if (next !== -1) pair(i, next)
  })

  const rows = items.map((item, i): ComparedRow<T> => {
    const originalIndex = pairs.get(i)
    if (originalIndex === undefined) return { item, change: 'added' }
    const original = originals[originalIndex]
    if (getText(original) === getText(item)) return { item, change: 'same' }
    return { item, change: 'changed', original }
  })

  const removed = originals
    .filter((_, o) => !usedOriginals.has(o))
    .map((item): ComparedRow<T> => ({ item, change: 'removed' }))

  return [...rows, ...removed]
}
