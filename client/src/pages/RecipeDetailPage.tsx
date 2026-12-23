import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useAuth } from '../auth.ts'
import { compareRows, getIngredientText, getStepText, type ComparedRow } from '../compare.ts'
import { Avatar } from '../components/Avatar.tsx'
import { BackButton } from '../components/BackButton.tsx'
import { DeletePopup } from '../components/DeletePopup.tsx'
import { Layout } from '../components/Layout.tsx'
import { RecipeBadge } from '../components/RecipeBadge.tsx'
import { RecipeGrid } from '../components/RecipeCard.tsx'
import { RecipeContent } from '../components/RecipeContent.tsx'
import { RecipePhoto } from '../components/RecipePhoto.tsx'
import { SlimButton } from '../components/SlimButton.tsx'
import type { RecipeDetail } from '../types.ts'
import { useApi } from '../useApi.ts'
import { NotFoundPage } from './NotFoundPage.tsx'
import './RecipeDetailPage.css'

export function RecipeDetailPage() {
  const { id } = useParams()
  const { data: recipe, error } = useApi<RecipeDetail>(`/recipes/${id}`)

  if (error?.status === 404) return <NotFoundPage />
  if (error) return <Layout><p className="error-text page-message">{error.message}</p></Layout>
  if (!recipe) return <Layout>{null}</Layout>
  // key membuat pilihan Compare kembali tertutup saat pindah ke resep lain
  return <RecipeView key={recipe.id} recipe={recipe} />
}

function showAsSame<T>(items: T[]): ComparedRow<T>[] {
  return items.map((item) => ({ item, change: 'same' }))
}

function RecipeView({ recipe }: { recipe: RecipeDetail }) {
  const { user } = useAuth()
  // Diisi oleh tombol View original recipe di halaman variasi
  const variationId: number | undefined = useLocation().state?.variationId
  const [comparing, setComparing] = useState(false)
  const [popupOpen, setPopupOpen] = useState(false)

  const isOwn = user?.id === recipe.author.id
  const { isVariation, original } = recipe

  const ingredients =
    comparing && original
      ? compareRows(
          recipe.ingredients,
          original.ingredients,
          (item) => item.name,
          getIngredientText,
        )
      : showAsSame(recipe.ingredients)
  const steps =
    comparing && original
      ? compareRows(recipe.steps, original.steps, getStepText, getStepText)
      : showAsSame(recipe.steps)

  return (
    <Layout active={isOwn ? 'my-recipes' : 'explore'}>
      <div className="recipe-page">
        {isOwn ? (
          <BackButton to="/my-recipes" label="Back to My recipes" />
        ) : (
          <BackButton to="/" label="Back to recipes" />
        )}

        <div className="recipe-summary">
          <div className="summary-text">
            <RecipeBadge isVariation={isVariation} />
            <h1 className="title">{recipe.title}</h1>
            {recipe.description && <p className="muted">{recipe.description}</p>}
            <p className="author small muted">
              <Avatar name={recipe.author.name} />
              {recipe.author.name}
            </p>
            {original && (
              <SlimButton
                to={`/recipes/${original.id}`}
                state={{ variationId: recipe.id }}
                label="View original recipe"
                icon="right"
              />
            )}
            {!isVariation && variationId && (
              <SlimButton to={`/recipes/${variationId}`} label="Back to variation" icon="left" />
            )}
            {isVariation && !original && (
              <p className="small muted">The original recipe has been deleted.</p>
            )}

            <div className="actions">
              {original && (
                <button
                  className={comparing ? 'button button-selected' : 'button button-secondary'}
                  onClick={() => setComparing(!comparing)}
                >
                  {comparing ? 'Hide comparison' : 'Compare with original'}
                </button>
              )}
              {isOwn && (
                <>
                  <Link to={`/recipes/${recipe.id}/edit`} className="button button-secondary">
                    Edit
                  </Link>
                  <button className="button button-danger" onClick={() => setPopupOpen(true)}>
                    Delete
                  </button>
                </>
              )}
              {!isVariation && !isOwn && <MakeVariationLink recipeId={recipe.id} />}
            </div>
          </div>
          <RecipePhoto photoUrl={recipe.photoUrl} />
        </div>

        <RecipeContent ingredients={ingredients} steps={steps} />

        {!isVariation && (
          <section className="variations">
            <div>
              <h2 className="heading">Variations</h2>
              <p className="small muted">
                {recipe.variations.length}{' '}
                {recipe.variations.length === 1 ? 'variation' : 'variations'}
              </p>
            </div>
            {recipe.variations.length > 0 ? (
              <RecipeGrid recipes={recipe.variations} />
            ) : (
              <div className="empty-state">
                <h3 className="subheading">No variations yet</h3>
                {!isOwn && (
                  <>
                    <p className="small muted">
                      Be the first to make your own version of this recipe.
                    </p>
                    <MakeVariationLink recipeId={recipe.id} secondary />
                  </>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      {popupOpen && <DeletePopup recipeId={recipe.id} onClose={() => setPopupOpen(false)} />}
    </Layout>
  )
}

// Guest diarahkan ke Log in dulu, lalu kembali ke resep ini
function MakeVariationLink({ recipeId, secondary }: { recipeId: number; secondary?: boolean }) {
  const { user } = useAuth()
  const { state } = useLocation()
  return (
    <Link
      to={user ? `/recipes/${recipeId}/variation` : '/login'}
      state={user ? state : { ...state, from: `/recipes/${recipeId}` }}
      className={secondary ? 'button button-secondary' : 'button button-primary'}
    >
      Make Variation
    </Link>
  )
}
