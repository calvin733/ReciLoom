import './RecipePhoto.css'

export function RecipePhoto({ photoUrl }: { photoUrl: string | null }) {
  return (
    <div className="recipe-photo">
      {photoUrl && <img src={photoUrl} alt="" />}
    </div>
  )
}
