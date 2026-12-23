import { getIngredientText, getStepText, type ComparedRow } from '../compare.ts'
import type { Ingredient, Step } from '../types.ts'
import './RecipeContent.css'

function getNote<T>(row: ComparedRow<T>, getText: (item: T) => string) {
  if (row.change === 'changed' && row.original) return `Original: ${getText(row.original)}`
  if (row.change === 'added') return 'Not in original recipe'
  if (row.change === 'removed') return 'Only in original recipe'
  return null
}

type Props = {
  ingredients: ComparedRow<Ingredient>[]
  steps: ComparedRow<Step>[]
}

export function RecipeContent({ ingredients, steps }: Props) {
  return (
    <div className="recipe-content">
      <section className="ingredients">
        <h2 className="heading">Ingredients</h2>
        <ul>
          {ingredients.map((row, index) => {
            const note = getNote(row, getIngredientText)
            return (
              <li key={index} className={`content-row content-row-${row.change}`}>
                <div>
                  <p>{row.item.name}</p>
                  {note && <p className="small muted">{note}</p>}
                </div>
                <p className="amount muted">{row.item.amount}</p>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="directions">
        <h2 className="heading">Directions</h2>
        <ol>
          {steps.map((row, index) => {
            const note = getNote(row, getStepText)
            return (
              <li key={index} className={`content-row content-row-${row.change}`}>
                <span className="step-number label">
                  {row.change === 'removed' ? '–' : `${index + 1}.`}
                </span>
                <div>
                  <p>{row.item.instruction}</p>
                  {note && <p className="small muted">{note}</p>}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
