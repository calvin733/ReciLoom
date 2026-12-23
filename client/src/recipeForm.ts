import type { RecipeDetail } from './types.ts'

export type FormValues = {
  title: string
  description: string
  photoUrl: string | null
  ingredients: { key: string; name: string; amount: string }[]
  steps: { key: string; instruction: string }[]
}

// Kunci: nama kolom (title, ingredients, ...) atau key milik satu baris
export type FormErrors = Record<string, string | undefined>

let lastKey = 0

function createKey() {
  lastKey += 1
  return `row-${lastKey}`
}

export function createIngredientRow(name = '', amount = '') {
  return { key: createKey(), name, amount }
}

export function createStepRow(instruction = '') {
  return { key: createKey(), instruction }
}

export function createFormValues(recipe?: RecipeDetail): FormValues {
  const ingredients = (recipe?.ingredients ?? []).map((item) =>
    createIngredientRow(item.name, item.amount),
  )
  const steps = (recipe?.steps ?? []).map((step) => createStepRow(step.instruction))

  return {
    title: recipe?.title ?? '',
    description: recipe?.description ?? '',
    photoUrl: recipe?.photoUrl ?? null,
    ingredients: ingredients.length > 0 ? ingredients : [createIngredientRow()],
    steps: steps.length > 0 ? steps : [createStepRow()],
  }
}

// Baris yang benar-benar kosong tidak ikut dikirim
export function getFilledRows(values: FormValues) {
  return {
    ingredients: values.ingredients.filter((row) => row.name.trim() || row.amount.trim()),
    steps: values.steps.filter((row) => row.instruction.trim()),
  }
}

// Server menjawab "ingredients.1.name", form butuh key milik baris itu
export function toFormErrors(values: FormValues, fields: Record<string, string>): FormErrors {
  const filled = getFilledRows(values)
  const errors: FormErrors = {}

  for (const [field, message] of Object.entries(fields)) {
    const [list, index] = field.split('.')
    if (index !== undefined && (list === 'ingredients' || list === 'steps')) {
      const row = filled[list][Number(index)]
      if (row) errors[row.key] = message
    } else {
      errors[field] = message
    }
  }
  return errors
}
