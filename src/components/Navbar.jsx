
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Heart, ChefHat, Moon, Sun, Compass } from 'lucide-react'
import './Navbar.css'

function Navbar() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('chefbook_theme') === 'dark'
  )

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      darkMode ? 'dark' : 'light'
    )

    localStorage.setItem(
      'chefbook_theme',
      darkMode ? 'dark' : 'light'
    )
  }, [darkMode])

  const toggleTheme = () => {
    setDarkMode((prev) => !prev)
  }

  return (
    <header className="navbar">
      <div className="navbar-container">

        <Link to="/" className="navbar-logo">
          <span className="logo-icon">
            <ChefHat size={25} />
          </span>
          <span>ChefBook</span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/recipes">
            Recipes
          </NavLink>

          <NavLink to="/explore" className="explore-link">
            <Compass size={17} />
            Explore
          </NavLink>

          <NavLink to="/favorites" className="favorites-link">
            <Heart size={17} />
            Favorites
          </NavLink>
        </nav>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
          type="button"
        >
          {darkMode ? <Sun size={21} /> : <Moon size={21} />}
        </button>

      </div>
    </header>
  )
}

export default Navbar
