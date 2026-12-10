
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import { FavoritesProvider } from './Context/FavoritesContext'
import { LanguageProvider } from './Context/LanguageContext'

import Home from './pages/Home'
import Recipes from './pages/Recipes'
import RecipeDetails from './pages/RecipeDetails'
import Favorites from './pages/Favorites'
import ExploreRecipes from './pages/ExploreRecipes'
import ShoppingList from './pages/ShoppingList'
import CookMode from './pages/CookMode'

import './styles/global.css'

function AppLayout() {
  return (
    <div className="app-layout">
      <Navbar />

      <div className="main-content">
        <Outlet />
      </div>

      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <FavoritesProvider>
          <Routes>
            {/* Independent Cooking Screen */}
            <Route
              path="/recipes/:id/cook"
              element={<CookMode />}
            />

            {/* Normal Application Layout */}
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/recipes" element={<Recipes />} />
              <Route path="/recipes/:id" element={<RecipeDetails />} />
              <Route path="/explore" element={<ExploreRecipes />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/shopping-list" element={<ShoppingList />} />
            </Route>
          </Routes>
        </FavoritesProvider>
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
