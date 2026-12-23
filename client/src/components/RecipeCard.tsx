import { Link } from 'react-router'
import type { RecipeCardData } from '../types.ts'
import { Avatar } from './Avatar.tsx'
import { RecipeBadge } from './RecipeBadge.tsx'
import { RecipePhoto } from './RecipePhoto.tsx'
import './RecipeCard.css'

export function RecipeCard({ recipe }: { recipe: RecipeCardData }) {
  const url =
    recipe.status === 'DRAFT' ? `/recipes/${recipe.id}/edit` : `/recipes/${recipe.id}`

  return (
    <Link to={url} className="recipe-card">
      <div className="recipe-card-info">
        <RecipeBadge isVariation={recipe.isVariation} />
        <h3 className="subheading">{recipe.title}</h3>
        <p className="author small muted">
          <Avatar name={recipe.author.name} />
          {recipe.author.name}
        </p>
      </div>
      <RecipePhoto photoUrl={recipe.photoUrl} />
    </Link>
  )
}

export function RecipeGrid({ recipes }: { recipes: RecipeCardData[] }) {
  return (
    <div className="recipe-grid">
      {recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} />
      ))}
    </div>
  )
}
