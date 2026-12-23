import { useState } from 'react'
import { BackIcon, SearchIcon } from '../components/icons.tsx'
import { Layout } from '../components/Layout.tsx'
import { RecipeGrid } from '../components/RecipeCard.tsx'
import type { RecipeCardData } from '../types.ts'
import { useApi } from '../useApi.ts'
import './ExplorePage.css'

type RecipeType = 'all' | 'originals' | 'variations'

const typeOptions: { value: RecipeType; label: string }[] = [
  { value: 'all', label: 'All recipes' },
  { value: 'originals', label: 'Originals' },
  { value: 'variations', label: 'Variations' },
]

export function ExplorePage() {
  const { data: recipes, error } = useApi<RecipeCardData[]>('/recipes')
  const [search, setSearch] = useState('')
  const [type, setType] = useState<RecipeType>('all')

  const keyword = search.trim().toLowerCase()
  const results = (recipes ?? []).filter((recipe) => {
    const matchesType =
      type === 'all' || (type === 'variations') === recipe.isVariation
    const matchesSearch =
      recipe.title.toLowerCase().includes(keyword) ||
      recipe.author.name.toLowerCase().includes(keyword)
    return matchesType && matchesSearch
  })

  return (
    <Layout>
      <section className="hero">
        <div className="hero-text">
          <h1 className="title">Recipes to make your own</h1>
          <p className="muted">
            Start with a community recipe and try your changes in a private draft.
          </p>
          <a href="#recipes" className="button button-primary hero-button">
            Explore Recipe
            <BackIcon />
          </a>
        </div>
        <div className="hero-photo" />
      </section>

      <section id="recipes" className="collection">
        <h2 className="heading">Explore Recipes</h2>

        <div className="filters">
          <div className="filter">
            <label htmlFor="search" className="label">
              Search recipes
            </label>
            <div className="search-field">
              <SearchIcon />
              <input
                id="search"
                type="search"
                placeholder="Recipe or author name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="filter" role="group" aria-labelledby="type-label">
            <span id="type-label" className="label">
              Recipe type
            </span>
            <div className="type-options">
              {typeOptions.map((option) => (
                <button
                  key={option.value}
                  className={
                    type === option.value ? 'button button-selected' : 'button button-secondary'
                  }
                  aria-pressed={type === option.value}
                  onClick={() => setType(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && <p className="error-text">{error.message}</p>}
        {recipes && (
          <div className="results">
            <p className="small muted">
              {results.length} of {recipes.length} recipes
            </p>
            {results.length > 0 ? (
              <RecipeGrid recipes={results} />
            ) : (
              <div className="empty-state">
                <h3 className="subheading">No recipes found</h3>
                <p className="small muted">Try another recipe or author name.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </Layout>
  )
}
