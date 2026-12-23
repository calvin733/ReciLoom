import { expect, test } from 'vitest'
import { compareRows, getIngredientText, getStepText } from './compare.ts'
import type { Ingredient } from './types.ts'

function compareIngredients(items: Ingredient[], originals: Ingredient[]) {
  return compareRows(items, originals, (item) => item.name, getIngredientText)
}

const creamCheese = { name: 'Cream cheese', amount: '250 g' }
const sugar = { name: 'Gula pasir', amount: '60 g' }
const milk = { name: 'Susu', amount: '150 ml' }

test('bahan yang diganti dipasangkan dengan bahan original', () => {
  const palmSugar = { name: 'Gula palem', amount: '60 g' }
  const cream = { name: 'Krim kental', amount: '170 ml' }
  const rows = compareIngredients([creamCheese, palmSugar, cream], [creamCheese, sugar, milk])

  expect(rows).toEqual([
    { item: creamCheese, change: 'same' },
    { item: palmSugar, change: 'changed', original: sugar },
    { item: cream, change: 'changed', original: milk },
  ])
})

test('langkah sisipan tidak menggeser pasangan langkah lain', () => {
  const rows = compareRows(
    [
      { instruction: 'Lelehkan cream cheese.' },
      { instruction: 'Aduk rata.' },
      { instruction: 'Panggang dengan suhu tinggi.' },
    ],
    [{ instruction: 'Lelehkan cream cheese.' }, { instruction: 'Panggang hingga matang.' }],
    getStepText,
    getStepText,
  )
  expect(rows.map((row) => row.change)).toEqual(['same', 'added', 'changed'])
})

test('bahan original yang dihilangkan tetap terlihat', () => {
  const rows = compareIngredients([creamCheese], [creamCheese, milk])
  expect(rows).toEqual([
    { item: creamCheese, change: 'same' },
    { item: milk, change: 'removed' },
  ])
})
