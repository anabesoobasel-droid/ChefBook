
import { Link, useNavigate } from 'react-router-dom'

import {
  ArrowRight,
  Clock3,
  Heart,
  Leaf,
  Search,
  Sparkles,
  ChefHat,
} from 'lucide-react'

import IngredientInput from '../components/IngredientInput'
import TipOfTheDay from '../components/TipOfTheDay'
import { useLanguage } from '../Context/LanguageContext'

import './Home.css'

function Home() {
  const navigate = useNavigate()

  const { t, isArabic } = useLanguage()

  const steps = [
    {
      number: '01',
      icon: <Search size={23} />,
      title: 'Add your ingredients',
      description:
        'Tell us what you already have in your kitchen.',
    },
    {
      number: '02',
      icon: <Sparkles size={23} />,
      title: 'Discover your recipes',
      description:
        'Find delicious ideas that match your ingredients.',
    },
    {
      number: '03',
      icon: <ChefHat size={23} />,
      title: 'Cook something amazing',
      description:
        'Follow the instructions and enjoy your creation.',
    },
  ]

  function handleIngredientSearch(ingredients) {
    navigate('/recipes', {
      state: { ingredients },
    })
  }

  const arrowStyle = {
    transform: isArabic ? 'rotate(180deg)' : 'none',
  }

  return (
    <div className="home-page">

      {/* HERO */}

      <section className="home-hero">
        <div className="hero-content">

          <span className="hero-eyebrow">
            <Sparkles size={15} />
            {t('YOUR KITCHEN, YOUR INSPIRATION')}
          </span>

          <h1>
            {t('Good food starts')}
            <br />
            <span>{t('with what you have.')}</span>
          </h1>

          <p className="hero-description">
            {t(
              'Turn the ingredients in your kitchen into something extraordinary. Discover recipes, explore new flavors, and make every meal memorable.'
            )}
          </p>

          <div className="hero-actions">

            <a
              href="#ingredient-search"
              className="hero-primary-btn"
            >
              {t('Find your recipe')}

              <ArrowRight
                size={18}
                style={arrowStyle}
              />
            </a>

            <Link
              to="/favorites"
              className="hero-secondary-btn"
            >
              <Heart size={17} />
              {t('Your favorites')}
            </Link>

          </div>

          <div className="hero-note">
            <span className="hero-note-line" />
            {t('A little inspiration. A lot of flavor.')}
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-image-frame">

            <img
              src="https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=90"
              alt={t(
                'Fresh homemade pasta with tomatoes and basil'
              )}
            />

            <div className="hero-image-label">

              <span className="image-label-icon">
                <Leaf size={17} />
              </span>

              <div>
                <strong>
                  {t('Made with inspiration')}
                </strong>

                <span>
                  {t('Fresh ideas, every day')}
                </span>
              </div>

            </div>

          </div>

          <div className="hero-floating-card">

            <div className="floating-icon">
              <Clock3 size={19} />
            </div>

            <div>
              <strong>{t('Less searching')}</strong>
              <span>{t('More cooking')}</span>
            </div>

          </div>

          <span className="hero-decoration hero-decoration-one" />
          <span className="hero-decoration hero-decoration-two" />

        </div>
      </section>

      {/* TIP OF THE DAY */}

      <TipOfTheDay />

      {/* INGREDIENT SEARCH */}

      <section
        className="ingredient-section"
        id="ingredient-search"
      >

        <div className="ingredient-heading">

          <span className="section-eyebrow">
            {t("LET'S GET COOKING")}
          </span>

          <h2>
            {t("What's in your kitchen?")}
          </h2>

          <p>
            {t(
              'Your next favorite meal might already be in your fridge. Start with the ingredients you have.'
            )}
          </p>

        </div>

        <div className="ingredient-search-card">

          <IngredientInput
            variant="home"
            onSearch={handleIngredientSearch}
          />

        </div>

      </section>

      {/* HOW IT WORKS */}

      <section className="how-section">

        <div className="how-heading">

          <div>
            <span className="section-eyebrow">
              {t('SIMPLE AS THAT')}
            </span>

            <h2>
              {t('From ingredients to inspiration.')}
            </h2>
          </div>

          <p>
            {t(
              'A simpler way to decide what’s cooking today.'
            )}
          </p>

        </div>

        <div className="steps-grid">

          {steps.map((step) => (
            <article
              className="step-card"
              key={step.number}
            >

              <div className="step-card-top">

                <span className="step-number">
                  {step.number}
                </span>

                <span className="step-icon">
                  {step.icon}
                </span>

              </div>

              <h3>{t(step.title)}</h3>

              <p>{t(step.description)}</p>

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
            alt={t('Colorful fresh meal ready to enjoy')}
          />

        </div>

        <div className="discover-content">

          <span className="section-eyebrow">
            {t('A WORLD OF FLAVORS')}
          </span>

          <h2>
            {t('Make room for')}
            <br />
            <span>{t('something delicious.')}</span>
          </h2>

          <p>
            {t(
              'Save the recipes you love, come back to your favorites, and find inspiration for your next kitchen adventure.'
            )}
          </p>

          <Link
            to="/favorites"
            className="discover-link"
          >
            {t('Explore your favorites')}

            <ArrowRight
              size={18}
              style={arrowStyle}
            />
          </Link>

        </div>

      </section>

    </div>
  )
}

export default Home
