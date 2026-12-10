import { useLanguage } from "../Context/LanguageContext";

function IngredientTag({ ingredient, onRemove }) {
  const { t, isArabic } = useLanguage();

  // Display the ingredient using the selected language.
  // The original English name remains unchanged internally.
  const displayIngredient = t(ingredient);

  return (
    <span className="ingredient-tag d-inline-flex align-items-center">
      <span className="ingredient-name" dir="auto">
        {displayIngredient}
      </span>

      <button
        type="button"
        className="ingredient-remove-btn"
        onClick={onRemove}
        aria-label={
          isArabic
            ? `إزالة ${displayIngredient}`
            : `Remove ${displayIngredient}`
        }
      >
        &times;
      </button>
    </span>
  );
}

export default IngredientTag;