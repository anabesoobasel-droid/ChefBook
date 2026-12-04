
import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            ChefBook
          </Link>

          <p>
            Discover delicious recipes and make every meal special.
          </p>
        </div>

        <nav className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/recipes">Recipes</Link>
          <Link to="/favorites">Favorites</Link>
        </nav>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ChefBook. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer
