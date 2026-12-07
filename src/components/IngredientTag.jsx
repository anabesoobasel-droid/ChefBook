
function IngredientTag({ ingredient, onRemove }) {
  return (
    <span className="ingredient-tag d-inline-flex align-items-center">
      <span className="ingredient-name">{ingredient}</span>

      <button
        type="button"
        className="ingredient-remove-btn"
        onClick={onRemove}
        aria-label={`Remove ${ingredient}`}
      >
        &times;
      </button>
    </span>
  );
}

export default IngredientTag;
