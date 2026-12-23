import './RecipePhoto.css'

// Kotak polos tampil kalau resep belum punya foto
export function RecipePhoto({ photoUrl }: { photoUrl: string | null }) {
  return (
    <div className="recipe-photo">
      {photoUrl && <img src={photoUrl} alt="" />}
    </div>
  )
}
