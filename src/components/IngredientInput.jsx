
import { useState } from "react";
import IngredientTag from "./IngredientTag";
import "../styles/ingredients.css";

function IngredientInput({
  onSearch,
  variant = "home",
  initialIngredients = [],
}) {
  const [inputValue, setInputValue] = useState("");
  const [ingredients, setIngredients] = useState(initialIngredients);
  const [error, setError] = useState("");
  const isHome = variant === "home";

  // Add ingredient
  function handleAddIngredient() {
    const ingredient = inputValue.trim();

    if (ingredient === "") {
      setError("Please enter an ingredient.");
      return;
    }

    const isDuplicate = ingredients.some(
      (item) => item.toLowerCase() === ingredient.toLowerCase()
    );

    if (isDuplicate) {
      setError("This ingredient already exists.");
      return;
    }

    setIngredients([...ingredients, ingredient]);
    setInputValue("");
    setError("");
  }

  // Add ingredient when pressing Enter
  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddIngredient();
    }
  }

  // Remove ingredient
  function handleRemoveIngredient(index) {
    setIngredients(
      ingredients.filter((_, i) => i !== index)
    );
    setError("");
  }

  // Clear all ingredients
  function handleClearAll() {
    setIngredients([]);
    setInputValue("");
    setError("");
  }

  // Search recipes
  function handleSearch() {
    const cleanedIngredients = ingredients
      .map((ingredient) => ingredient.trim())
      .filter((ingredient) => ingredient !== "");

    if (cleanedIngredients.length === 0) {
      setError("Add at least one ingredient to continue.");
      return;
    }

    setError("");

    if (typeof onSearch === "function") {
      onSearch(cleanedIngredients);
    }
  }

  return (
    <section
      className={`ingredient-section ${
        isHome ? "ingredient-home" : "ingredient-compact"
      }`}
    >
      {/* Input Section */}
      <div className="ingredient-search-box">
        <div className="ingredient-input-wrapper d-flex align-items-center gap-2">
          <i className="bi bi-search ingredient-search-icon"></i>

          <input
            type="text"
            className="form-control ingredient-input"
            placeholder={
              isHome
                ? "Enter ingredients (e.g. chicken, tomato...)"
                : "Add an ingredient (e.g. garlic, spinach, pasta...)"
            }
            value={inputValue}
            onChange={(event) => {
              setInputValue(event.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
          />

          <button
            type="button"
            className="btn ingredient-search-btn"
            onClick={handleAddIngredient}
          >
            Add
          </button>
        </div>

        {error && (
          <p className="ingredient-error" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Pantry Section */}
      <div className="pantry-box">
        <div className="pantry-header d-flex justify-content-between align-items-center">
          <div className="pantry-title d-flex align-items-center gap-2">
            <i className="bi bi-leaf"></i>
            <span>
              {isHome ? "Your pantry ingredients" : "Your ingredients"}
            </span>
          </div>

          {ingredients.length > 0 && (
            <button
              type="button"
              className="btn btn-sm clear-ingredients-btn"
              onClick={handleClearAll}
            >
              Clear all
            </button>
          )}
        </div>

        <div className="pantry-content">
          <div className="ingredients-list d-flex flex-wrap gap-2">
            {ingredients.map((ingredient, index) => (
              <IngredientTag
                key={`${ingredient}-${index}`}
                ingredient={ingredient}
                onRemove={() => handleRemoveIngredient(index)}
              />
            ))}

            {ingredients.length === 0 && (
              <p className="empty-pantry">
                Your ingredients will appear here.
              </p>
            )}
          </div>

          {isHome && (
            <button
              type="button"
              className="btn find-recipes-btn w-100"
              onClick={handleSearch}
              disabled={ingredients.length === 0}
            >
              <i className="bi bi-utensils"></i>
              <span>Find matching recipes</span>
            </button>
          )}
        </div>
      </div>

      {!isHome && (
        <button
          type="button"
          className="btn compact-search-submit w-100"
          onClick={handleSearch}
          disabled={ingredients.length === 0}
        >
          Find Recipes
        </button>
      )}
    </section>
  );
}

export default IngredientInput;
