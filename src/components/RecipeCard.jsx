import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'

import { useLanguage } from '../Context/LanguageContext'
import {
  translateTextToArabic,
} from '../services/translationAPI'

import './RecipeCard.css'

function RecipeCard({ recipe }) {
  const { isArabic } = useLanguage()

  const originalTitle =
    recipe?.title || 'Untitled Recipe'

  const {
    id,
    image,
    usedIngredientCount = 0,
    missedIngredientCount = 0,
  } = recipe || {}

  const [displayTitle, setDisplayTitle] =
    useState(originalTitle)

  // ======================================
  // TRANSLATE RECIPE TITLE
  // ======================================

  useEffect(() => {
    let isActive = true

    const controller = new AbortController()

    setDisplayTitle(originalTitle)

    if (!isArabic || !originalTitle) {
      return () => {
        isActive = false
        controller.abort()
      }
    }

    async function translateTitle() {
      try {
        const translated =
          await translateTextToArabic(
            originalTitle,
            {
              signal: controller.signal,
            }
          )

        if (isActive && translated) {
          setDisplayTitle(translated)
        }
      } catch (error) {
        if (
          error.name !== 'AbortError'
        ) {
          console.warn(
            'Could not translate recipe card title:',
            originalTitle,
            error
          )
        }
      }
    }

    translateTitle()

    return () => {
      isActive = false
      controller.abort()
    }
  }, [originalTitle, isArabic])

  if (!recipe) return null

  const placeholderTitle = isArabic
    ? 'وصفة بدون عنوان'
    : 'Untitled Recipe'

  const finalTitle =
    displayTitle || placeholderTitle

  return (
    <article
      className="recipe-card"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* RECIPE IMAGE */}

      <div className="recipe-card-image">
        {image ? (
          <img
            src={image}
            alt={
              isArabic
                ? `صورة ${finalTitle}`
                : finalTitle
            }
          />
        ) : (
          <div className="recipe-image-placeholder">
            {isArabic ? 'صورة الوصفة' : 'Recipe image'}
          </div>
        )}

        <span className="recipe-match-badge">
          <CheckCircle2 size={14} />

          <span>
            {usedIngredientCount}{' '}
            {isArabic ? 'مستخدم' : 'used'}
          </span>
        </span>
      </div>

      {/* RECIPE CONTENT */}

      <div className="recipe-card-content">
        <h3 className="recipe-card-title">
          {finalTitle}
        </h3>

        <div className="recipe-card-meta">
          <span>
            <CheckCircle2 size={15} />

            {isArabic
              ? `${usedIngredientCount} مكونات مستخدمة`
              : `${usedIngredientCount} used ingredients`}
          </span>

          <span>
            <AlertCircle size={15} />

            {isArabic
              ? `${missedIngredientCount} مكونات ناقصة`
              : `${missedIngredientCount} missing ingredients`}
          </span>
        </div>

        {/* VIEW RECIPE */}

        <Link
          to={`/recipes/${id}`}
          className="recipe-card-link"
          aria-label={
            isArabic
              ? `عرض وصفة ${finalTitle}`
              : `View ${finalTitle}`
          }
        >
          <span>
            {isArabic ? 'عرض الوصفة' : 'View Recipe'}
          </span>

          <ArrowRight
            size={17}
            style={{
              transform: isArabic
                ? 'rotate(180deg)'
                : 'none',
            }}
          />
        </Link>
      </div>
    </article>
  )
}

export default RecipeCard