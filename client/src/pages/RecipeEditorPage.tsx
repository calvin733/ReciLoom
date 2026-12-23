import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { api, ApiError } from '../api.ts'
import { useAuth } from '../auth.ts'
import { BackButton } from '../components/BackButton.tsx'
import { DeletePopup } from '../components/DeletePopup.tsx'
import { Layout } from '../components/Layout.tsx'
import { RecipeBadge } from '../components/RecipeBadge.tsx'
import { RecipeForm } from '../components/RecipeForm.tsx'
import { createFormValues, getFilledRows, toFormErrors, type FormErrors } from '../recipeForm.ts'
import type { RecipeDetail } from '../types.ts'
import { useApi } from '../useApi.ts'
import { NotFoundPage } from './NotFoundPage.tsx'
import './RecipeEditorPage.css'

type Mode = 'new' | 'variation' | 'draft' | 'published'

export function NewRecipePage() {
  return <RecipeEditor mode="new" />
}

export function NewVariationPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: original, error } = useApi<RecipeDetail>(`/recipes/${id}`)

  if (error) return <LoadError error={error} />
  if (!original) return <Layout active="my-recipes">{null}</Layout>

  // Variasi hanya dari resep original milik orang lain
  if (original.isVariation || original.author.id === user?.id) {
    return <Navigate to={`/recipes/${original.id}`} replace />
  }
  return <RecipeEditor key={original.id} mode="variation" recipe={original} />
}

export function EditRecipePage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { data: recipe, error } = useApi<RecipeDetail>(`/recipes/${id}`)

  if (error) return <LoadError error={error} />
  if (!recipe) return <Layout active="my-recipes">{null}</Layout>
  if (recipe.author.id !== user?.id) return <NotFoundPage />

  const mode = recipe.status === 'DRAFT' ? 'draft' : 'published'
  return <RecipeEditor key={recipe.id} mode={mode} recipe={recipe} />
}

function LoadError({ error }: { error: ApiError }) {
  if (error.status === 404) return <NotFoundPage />
  return (
    <Layout active="my-recipes">
      <p className="error-text editor">{error.message}</p>
    </Layout>
  )
}

const headings: Record<Mode, string> = {
  new: 'New recipe',
  variation: 'New variation',
  draft: 'Edit draft',
  published: 'Edit recipe',
}

function RecipeEditor({ mode, recipe }: { mode: Mode; recipe?: RecipeDetail }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState(() => createFormValues(recipe))
  const [errors, setErrors] = useState<FormErrors>({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(location.state?.saved === true)
  const [popupOpen, setPopupOpen] = useState(false)

  // Saat membuat variasi, recipe adalah original-nya
  const original = mode === 'variation' ? recipe : recipe?.original
  const isExisting = mode === 'draft' || mode === 'published'

  async function save(status: 'DRAFT' | 'PUBLISHED') {
    const filled = getFilledRows(values)
    const body = {
      title: values.title,
      description: values.description,
      photoUrl: values.photoUrl,
      status,
      ingredients: filled.ingredients.map(({ name, amount }) => ({ name, amount })),
      steps: filled.steps.map(({ instruction }) => ({ instruction })),
    }

    setSaving(true)
    setErrors({})
    setMessage('')
    try {
      const { id } =
        isExisting && recipe
          ? await api<{ id: number }>(`/recipes/${recipe.id}`, 'PUT', body)
          : await api<{ id: number }>('/recipes', 'POST', { ...body, originalId: original?.id })

      if (status === 'PUBLISHED') {
        navigate(`/recipes/${id}`, { replace: true })
      } else if (isExisting) {
        setSaved(true)
      } else {
        // Draft pertama kali tersimpan: lanjut di alamat edit supaya tidak dobel
        navigate(`/recipes/${id}/edit`, { replace: true, state: { saved: true } })
      }
    } catch (caught) {
      if (caught instanceof ApiError && Object.keys(caught.fields).length > 0) {
        setErrors(toFormErrors(values, caught.fields))
      } else {
        setMessage(caught instanceof Error ? caught.message : 'Something went wrong.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Layout active="my-recipes">
      <div className="editor">
        {recipe && mode !== 'draft' ? (
          <BackButton
            to={`/recipes/${recipe.id}`}
            label={`Back to ${recipe.title}`}
            state={location.state}
          />
        ) : (
          <BackButton to="/my-recipes" label="Back to My recipes" />
        )}

        <div className="editor-heading">
          <div className="editor-title">
            <h1 className="title">{headings[mode]}</h1>
            {original && (
              <p className="based-on small muted">
                <RecipeBadge isVariation />
                Based on
                <Link to={`/recipes/${original.id}`} className="label text-link">
                  {original.title}
                </Link>
              </p>
            )}
            {recipe?.isVariation && !original && (
              <p className="based-on small muted">
                <RecipeBadge isVariation />
                The original recipe has been deleted.
              </p>
            )}
          </div>

          <div className="editor-actions">
            {mode === 'draft' && (
              <button className="button button-danger" onClick={() => setPopupOpen(true)}>
                Delete
              </button>
            )}
            {mode === 'published' ? (
              <button
                className="button button-primary"
                disabled={saving}
                onClick={() => save('PUBLISHED')}
              >
                Save changes
              </button>
            ) : (
              <>
                <button
                  className="button button-secondary"
                  disabled={saving}
                  onClick={() => save('DRAFT')}
                >
                  {saved ? 'Draft saved' : 'Save Draft'}
                </button>
                <button
                  className="button button-primary"
                  disabled={saving}
                  onClick={() => save('PUBLISHED')}
                >
                  Publish
                </button>
              </>
            )}
          </div>
        </div>

        {message && <p className="error-text">{message}</p>}
        <RecipeForm
          values={values}
          errors={errors}
          onChange={(next) => {
            setValues(next)
            setSaved(false)
          }}
        />
      </div>

      {popupOpen && recipe && (
        <DeletePopup recipeId={recipe.id} onClose={() => setPopupOpen(false)} />
      )}
    </Layout>
  )
}
