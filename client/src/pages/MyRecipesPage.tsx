import { Link, useSearchParams } from 'react-router'
import { Layout } from '../components/Layout.tsx'
import { RecipeGrid } from '../components/RecipeCard.tsx'
import type { RecipeCardData } from '../types.ts'
import { useApi } from '../useApi.ts'
import './MyRecipesPage.css'

export function MyRecipesPage() {
  const { data: recipes, error } = useApi<RecipeCardData[]>('/recipes/mine')
  const [searchParams, setSearchParams] = useSearchParams()

  const showPublished = searchParams.get('tab') === 'published'
  const visible = (recipes ?? []).filter(
    (recipe) => (recipe.status === 'PUBLISHED') === showPublished,
  )
  const countLabel = showPublished
    ? `${visible.length} published`
    : `${visible.length} ${visible.length === 1 ? 'draft' : 'drafts'}`

  return (
    <Layout active="my-recipes">
      <div className="my-recipes">
        <div className="page-heading">
          <h1 className="title">My recipes</h1>
          <Link to="/recipes/new" className="button button-primary">
            New Recipe
          </Link>
        </div>

        <div className="tabs">
          <button
            className={showPublished ? 'button button-secondary' : 'button button-selected'}
            aria-pressed={!showPublished}
            onClick={() => setSearchParams({}, { replace: true })}
          >
            Drafts
          </button>
          <button
            className={showPublished ? 'button button-selected' : 'button button-secondary'}
            aria-pressed={showPublished}
            onClick={() => setSearchParams({ tab: 'published' }, { replace: true })}
          >
            Published
          </button>
        </div>

        {error && <p className="error-text">{error.message}</p>}
        {recipes && (
          <div className="results">
            <p className="small muted">{countLabel}</p>
            {visible.length > 0 ? (
              <RecipeGrid recipes={visible} />
            ) : (
              <div className="empty-state">
                <h2 className="subheading">No recipes yet</h2>
                <p className="small muted">Start by creating your first recipe.</p>
                <Link to="/recipes/new" className="button button-secondary">
                  New Recipe
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
