import { CloseIcon } from './icons.tsx'
import { PhotoField } from './PhotoField.tsx'
import { TextArea } from './TextArea.tsx'
import { TextField } from './TextField.tsx'
import { createIngredientRow, createStepRow, type FormErrors, type FormValues } from '../recipeForm.ts'
import './RecipeForm.css'

type Props = {
  values: FormValues
  errors: FormErrors
  onChange: (values: FormValues) => void
}

export function RecipeForm({ values, errors, onChange }: Props) {
  function update(changes: Partial<FormValues>) {
    onChange({ ...values, ...changes })
  }

  function updateIngredient(key: string, changes: { name?: string; amount?: string }) {
    update({
      ingredients: values.ingredients.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    })
  }

  function removeIngredient(key: string) {
    const rest = values.ingredients.filter((row) => row.key !== key)
    update({ ingredients: rest.length > 0 ? rest : [createIngredientRow()] })
  }

  function updateStep(key: string, instruction: string) {
    update({ steps: values.steps.map((row) => (row.key === key ? { ...row, instruction } : row)) })
  }

  function removeStep(key: string) {
    const rest = values.steps.filter((row) => row.key !== key)
    update({ steps: rest.length > 0 ? rest : [createStepRow()] })
  }

  return (
    <div className="recipe-form">
      <div className="form-top">
        <div className="form-texts">
          <TextField
            id="title"
            label="Recipe title"
            placeholder="e.g. Japanese Cheesecake"
            value={values.title}
            onChange={(event) => update({ title: event.target.value })}
            error={errors.title}
          />
          <TextArea
            id="description"
            label="Description"
            placeholder="Short description of the recipe"
            value={values.description}
            onChange={(event) => update({ description: event.target.value })}
            error={errors.description}
          />
        </div>
        <PhotoField photoUrl={values.photoUrl} onChange={(photoUrl) => update({ photoUrl })} />
      </div>

      <div className="form-lists">
        <section className="form-list">
          <h2 className="subheading">Ingredients</h2>
          {values.ingredients.map((row, index) => (
            <div key={row.key} className="ingredient-row">
              <TextField
                id={`${row.key}-name`}
                label={`Ingredient ${index + 1} name`}
                hideLabel
                placeholder="Ingredient name"
                value={row.name}
                onChange={(event) => updateIngredient(row.key, { name: event.target.value })}
                error={errors[row.key] ?? (index === 0 ? errors.ingredients : undefined)}
              />
              <TextField
                id={`${row.key}-amount`}
                label={`Ingredient ${index + 1} amount`}
                hideLabel
                placeholder="Amount"
                value={row.amount}
                onChange={(event) => updateIngredient(row.key, { amount: event.target.value })}
              />
              <button
                type="button"
                className="remove-button"
                aria-label={`Remove ingredient ${index + 1}`}
                onClick={() => removeIngredient(row.key)}
              >
                <CloseIcon />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button button-text add-button"
            onClick={() => update({ ingredients: [...values.ingredients, createIngredientRow()] })}
          >
            + Add ingredient
          </button>
        </section>

        <section className="form-list">
          <h2 className="subheading">Directions</h2>
          {values.steps.map((row, index) => (
            <div key={row.key} className="step-row">
              <span className="label step-row-number">{index + 1}.</span>
              <TextArea
                id={row.key}
                className="step-input"
                label={`Step ${index + 1}`}
                hideLabel
                placeholder="Describe this step"
                rows={1}
                value={row.instruction}
                onChange={(event) => updateStep(row.key, event.target.value)}
                error={errors[row.key] ?? (index === 0 ? errors.steps : undefined)}
              />
              <button
                type="button"
                className="remove-button"
                aria-label={`Remove step ${index + 1}`}
                onClick={() => removeStep(row.key)}
              >
                <CloseIcon />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="button button-text add-button"
            onClick={() => update({ steps: [...values.steps, createStepRow()] })}
          >
            + Add step
          </button>
        </section>
      </div>
    </div>
  )
}
