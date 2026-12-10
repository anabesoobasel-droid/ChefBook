import { useEffect, useState } from 'react'
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  Heart,
  ChefHat,
  Moon,
  Sun,
  Compass,
  ShoppingCart,
} from 'lucide-react'

import { useLanguage } from '../Context/LanguageContext'

import './Navbar.css'

const RECIPE_RESUME_KEY = 'chefbook_active_recipe_resume_v1'

// --------------------------------------
// READ ACTIVE RECIPE
// --------------------------------------

function readRecipeResume() {
  try {
    const saved = sessionStorage.getItem(RECIPE_RESUME_KEY)

    if (!saved) return null

    const parsed = JSON.parse(saved)

    if (
      !parsed?.recipePath ||
      !parsed?.recipeId ||
      !parsed?.sourcePath ||
      !parsed?.recipeState
    ) {
      return null
    }

    return parsed
  } catch (error) {
    console.error('Could not read last recipe:', error)
    return null
  }
}

// --------------------------------------
// CLEAR ACTIVE RECIPE
// --------------------------------------

function clearRecipeResume() {
  try {
    sessionStorage.removeItem(RECIPE_RESUME_KEY)
  } catch (error) {
    console.error('Could not clear recipe resume:', error)
  }
}

// ======================================
// NAVBAR
// ======================================

function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    language,
    toggleLanguage,
    t,
  } = useLanguage()

  const isArabic = language === 'ar'

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('chefbook_theme') === 'dark'
  )

  // --------------------------------------
  // THEME
  // --------------------------------------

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

  function toggleTheme() {
    setDarkMode((previous) => !previous)
  }

  // --------------------------------------
  // RECIPE NAVIGATION
  // --------------------------------------

  function handleNavbarNavigation(event, targetPath) {
    const savedRecipe = readRecipeResume()

    if (!savedRecipe) return

    const isCurrentlyOnSavedRecipe =
      location.pathname === savedRecipe.recipePath

    if (isCurrentlyOnSavedRecipe) {
      if (targetPath === savedRecipe.sourcePath) {
        event.preventDefault()

        clearRecipeResume()

        navigate(
          {
            pathname: savedRecipe.sourcePath,
            search: savedRecipe.sourceSearch || '',
            hash: savedRecipe.sourceHash || '',
          },
          {
            state: savedRecipe.sourceState || null,
          }
        )
      }

      return
    }

    if (targetPath === '/recipes') {
      event.preventDefault()

      navigate(savedRecipe.recipePath, {
        state: savedRecipe.recipeState,
      })
    }
  }

  // --------------------------------------
  // LANGUAGE ACCESSIBLE LABELS
  // --------------------------------------

  const languageButtonLabel = isArabic
    ? 'التبديل إلى الإنجليزية'
    : 'Switch to Arabic'

  const navigationLabel = isArabic
    ? 'القائمة الرئيسية'
    : 'Main navigation'

  // ======================================
  // UI
  // ======================================

  return (
    <header
  className="navbar"
  dir={isArabic ? 'rtl' : 'ltr'}
>
      <div className="navbar-container">

        {/* LOGO */}

        <Link
          to="/"
          className="navbar-logo"
          onClick={(event) =>
            handleNavbarNavigation(event, '/')
          }
          aria-label="ChefBook Home"
        >
          <span className="logo-icon">
            <ChefHat size={25} />
          </span>

          <span>ChefBook</span>
        </Link>

        {/* NAVIGATION */}

        <nav
          className="navbar-links"
          aria-label={navigationLabel}
          dir={isArabic ? 'rtl' : 'ltr'}
        >
          <NavLink
            to="/"
            end
            onClick={(event) =>
              handleNavbarNavigation(event, '/')
            }
          >
            {t('Home')}
          </NavLink>

          <NavLink
            to="/recipes"
            onClick={(event) =>
              handleNavbarNavigation(event, '/recipes')
            }
          >
            {t('Recipes')}
          </NavLink>

          <NavLink
            to="/explore"
            className="explore-link"
            onClick={(event) =>
              handleNavbarNavigation(event, '/explore')
            }
          >
            <Compass size={17} />
            {t('Explore')}
          </NavLink>

          <NavLink
            to="/favorites"
            className="favorites-link"
            onClick={(event) =>
              handleNavbarNavigation(event, '/favorites')
            }
          >
            <Heart size={17} />
            {t('Favorites')}
          </NavLink>

          <NavLink
            to="/shopping-list"
            className="shopping-list-link"
            onClick={(event) =>
              handleNavbarNavigation(event, '/shopping-list')
            }
          >
            <ShoppingCart size={17} />
            {t('Shopping List')}
          </NavLink>
        </nav>

        {/* THEME AND LANGUAGE */}

        <div className="navbar-actions">

          {/* DARK / LIGHT MODE */}

          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              darkMode
                ? t('Light Mode')
                : t('Dark Mode')
            }
            title={
              darkMode
                ? t('Light Mode')
                : t('Dark Mode')
            }
            type="button"
          >
            {darkMode ? (
              <Sun size={21} />
            ) : (
              <Moon size={21} />
            )}
          </button>

          {/* LANGUAGE SWITCH */}

          <button
            className="language-toggle"
            onClick={toggleLanguage}
            type="button"
            aria-label={languageButtonLabel}
            title={languageButtonLabel}
          >
            {isArabic ? 'EN' : 'AR'}
          </button>

        </div>

      </div>
    </header>
  )
}

export default Navbar