import { Link } from 'react-router-dom'
import { useLanguage } from '../Context/LanguageContext'

import './Footer.css'

function Footer() {
  const { t, isArabic } = useLanguage()

  return (
    <footer
      className="footer"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            ChefBook
          </Link>

          <p>
            {t('Discover delicious recipes and make every meal special.')}
          </p>
        </div>

        <nav className="footer-links">
          <Link to="/">{t('Home')}</Link>
          <Link to="/recipes">{t('Recipes')}</Link>
          <Link to="/explore">{t('Explore')}</Link>
          <Link to="/favorites">{t('Favorites')}</Link>
          <Link to="/shopping-list">{t('Shopping List')}</Link>
        </nav>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ChefBook.{' '}
          {t('All rights reserved.')}
        </p>
      </div>
    </footer>
  )
}

export default Footer