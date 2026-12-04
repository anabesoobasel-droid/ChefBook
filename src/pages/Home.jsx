
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Heart,
  Leaf,
  Search,
  Sparkles,
  ChefHat,
} from 'lucide-react'
import './Home.css'

const steps = [
  {
    number: '01',
    icon: <Search size={23} />,
    title: 'Add your ingredients',
    description: 'Tell us what you already have in your kitchen.',
  },
  {
    number: '02',
    icon: <Sparkles size={23} />,
    title: 'Discover your recipes',
    description: 'Find delicious ideas that match your ingredients.',
  },
  {
    number: '03',
    icon: <ChefHat size={23} />,
    title: 'Cook something amazing',
    description: 'Follow the instructions and enjoy your creation.',
  },
]

function Home() {
  return (
    <div className="home-page">

      {/* HERO */}
      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <Sparkles size={15} />
            YOUR KITCHEN, YOUR INSPIRATION
          </span>

          <h1>
            Good food starts
            <br />
            with <span>what you have.</span>
          </h1>

          <p className="hero-description">
            Turn the ingredients in your kitchen into something
            extraordinary. Discover recipes, explore new flavors,
            and make every meal memorable.
          </p>

          <div className="hero-actions">
            <a href="#ingredient-search" className="hero-primary-btn">
              Find your recipe
              <ArrowRight size={18} />
            </a>

            <Link to="/favorites" className="hero-secondary-btn">
              <Heart size={17} />
              Your favorites
            </Link>
          </div>

          <div className="hero-note">
            <span className="hero-note-line" />
            A little inspiration. A lot of flavor.
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            <img
              src="https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=90"
              alt="Fresh homemade pasta with tomatoes and basil"
            />

            <div className="hero-image-label">
              <span className="image-label-icon">
                <Leaf size={17} />
              </span>
              <div>
                <strong>Made with inspiration</strong>
                <span>Fresh ideas, every day</span>
              </div>
            </div>
          </div>

          <div className="hero-floating-card">
            <div className="floating-icon">
              <Clock3 size={19} />
            </div>
            <div>
              <strong>Less searching</strong>
              <span>More cooking</span>
            </div>
          </div>

          <span className="hero-decoration hero-decoration-one" />
          <span className="hero-decoration hero-decoration-two" />
        </div>
      </section>

      {/* INGREDIENT SEARCH */}
      <section className="ingredient-section" id="ingredient-search">
        <div className="ingredient-heading">
          <span className="section-eyebrow">LET'S GET COOKING</span>
          <h2>What's in your kitchen?</h2>
          <p>
            Your next favorite meal might already be in your fridge.
            Start with the ingredients you have.
          </p>
        </div>

        <div className="ingredient-search-card">
          <div className="search-card-icon">
            <Search size={25} />
          </div>

          <div className="search-card-content">
            <h3>Start with your ingredients</h3>
            <p>
              Add the ingredients you have available and let
              ChefBook help you discover what you can make.
            </p>
            <span className="search-card-hint">
              Your ingredient search experience starts here
            </span>
          </div>

          <Link to="/recipes" className="search-card-link">
            Explore recipes
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">
        <div className="how-heading">
          <div>
            <span className="section-eyebrow">SIMPLE AS THAT</span>
            <h2>From ingredients to inspiration.</h2>
          </div>
          <p>
            A simpler way to decide what's cooking today.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <div className="step-card-top">
                <span className="step-number">{step.number}</span>
                <span className="step-icon">{step.icon}</span>
              </div>

              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <span className="step-bottom-line" />
            </article>
          ))}
        </div>
      </section>

      {/* DISCOVER */}
      <section className="discover-section">
        <div className="discover-image">
          <img
            src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=90"
            alt="Colorful fresh meal ready to enjoy"
          />
        </div>

        <div className="discover-content">
          <span className="section-eyebrow">A WORLD OF FLAVORS</span>
          <h2>
            Make room for
            <br />
            <span>something delicious.</span>
          </h2>
          <p>
            Save the recipes you love, come back to your favorites,
            and find inspiration for your next kitchen adventure.
          </p>

          <Link to="/favorites" className="discover-link">
            Explore your favorites
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default Home
