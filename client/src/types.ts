export type User = {
  id: number
  name: string
}

export type RecipeCardData = {
  id: number
  title: string
  photoUrl: string | null
  status: 'DRAFT' | 'PUBLISHED'
  isVariation: boolean
  author: User
}

export type Ingredient = {
  name: string
  amount: string
}

export type Step = {
  instruction: string
}

export type RecipeDetail = RecipeCardData & {
  description: string
  ingredients: Ingredient[]
  steps: Step[]
  // null pada resep original, dan pada variasi yang original-nya sudah dihapus
  original: {
    id: number
    title: string
    ingredients: Ingredient[]
    steps: Step[]
  } | null
  variations: RecipeCardData[]
}
