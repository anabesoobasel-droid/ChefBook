
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { FavoritesProvider } from './Context/FavoritesContext'

import Home from './pages/Home'
import Recipes from './pages/Recipes'
import RecipeDetails from './pages/RecipeDetails'
import Favorites from './pages/Favorites'
import ExploreRecipes from './pages/ExploreRecipes'

import './styles/global.css'

function App() {
  return (
    <BrowserRouter>
      <FavoritesProvider>
        <div className="app-layout">
          <Navbar />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/recipes" element={<Recipes />} />
              <Route path="/recipes/:id" element={<RecipeDetails />} />
              <Route path="/explore" element={<ExploreRecipes />} />
              <Route path="/favorites" element={<Favorites />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </FavoritesProvider>
    </BrowserRouter>
  )
}

export default App
