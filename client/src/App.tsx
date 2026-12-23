import { Route, Routes } from 'react-router'
import { RequireAuth } from './components/RequireAuth.tsx'
import { ExplorePage } from './pages/ExplorePage.tsx'
import { MyRecipesPage } from './pages/MyRecipesPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { RecipeDetailPage } from './pages/RecipeDetailPage.tsx'
import { EditRecipePage, NewRecipePage, NewVariationPage } from './pages/RecipeEditorPage.tsx'
import { SignInPage } from './pages/SignInPage.tsx'
import { SignUpPage } from './pages/SignUpPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ExplorePage />} />
      <Route path="/login" element={<SignInPage />} />
      <Route path="/register" element={<SignUpPage />} />
      <Route path="/recipes/:id" element={<RecipeDetailPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/my-recipes" element={<MyRecipesPage />} />
        <Route path="/recipes/new" element={<NewRecipePage />} />
        <Route path="/recipes/:id/variation" element={<NewVariationPage />} />
        <Route path="/recipes/:id/edit" element={<EditRecipePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
