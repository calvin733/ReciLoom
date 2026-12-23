import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import type { RecipeCardData } from '../types.ts'
import { RecipeCard } from './RecipeCard.tsx'

afterEach(cleanup)

const recipe: RecipeCardData = {
  id: 7,
  title: 'Bolu Pandan',
  photoUrl: null,
  status: 'PUBLISHED',
  isVariation: false,
  author: { id: 1, name: 'Maya' },
}

function renderCard(changes: Partial<RecipeCardData> = {}) {
  render(
    <MemoryRouter>
      <RecipeCard recipe={{ ...recipe, ...changes }} />
    </MemoryRouter>,
  )
  return screen.getByRole('link')
}

test('resep published membuka Recipe Detail', () => {
  const card = renderCard()
  expect(card.getAttribute('href')).toBe('/recipes/7')
  expect(card.textContent).toContain('Original recipe')
})

test('draft membuka Recipe Editor', () => {
  const card = renderCard({ status: 'DRAFT', isVariation: true })
  expect(card.getAttribute('href')).toBe('/recipes/7/edit')
  expect(card.textContent).toContain('Variation')
})
